const bcrypt = require('bcryptjs');
const pool = require('../utilities/db'); // Assuming you have a db.js file that exports a pg pool
 
const User = {
  async countSignupsToday() {
    const query = {
      // Counts users created on the current date. Assumes a `created_at` column with a timestamp exists.
      text: 'SELECT COUNT(*) FROM users WHERE created_at::date = CURRENT_DATE',
    };
    const { rows } = await pool.query(query);
    return parseInt(rows[0].count, 10);
  },

  async create({ fullName, email, password }) { 
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // 1. Check if user already exists (using this.findOne)
    const userCheck = await this.findOne({ email });
    if (userCheck) {
      throw new Error('User already exists');
    } 

    const query = {
      text: 'INSERT INTO users(fullname, email, password_hash, profile_status) VALUES($1, $2, $3, $4) RETURNING userid, fullname, email, profile_status',
      values: [fullName, email, hashedPassword, "Basic"],
    };

    const { rows } = await pool.query(query); //extracts rows object among many objects returned by pg
    return rows[0]; // rows = array of the records returned by the database
  },

  async findOne({ email }) {
    
    if (!email ) {
      return null;
    }

    const query = {
      text: 'SELECT * FROM users WHERE email = $1',
      values: [email],
    };

    const { rows } = await pool.query(query);
    if (rows.length > 0) {
      const user = rows[0];
    
      // Attach the correctPassword method to the user object
      user.correctPassword = async (candidatePassword, userPassword) => {
        return await bcrypt.compare(candidatePassword, userPassword);
      };
      return user;
    }
    return null;
  },

  async setPasswordResetToken({ userId, token, expires }) {
    const query = {
      text: `
        UPDATE users 
        SET password_reset_token = $1, password_reset_expires = $2
        WHERE userid = $3
        RETURNING *;
      `,
      values: [token, expires, userId]
    };
    const { rows } = await pool.query(query);
    return rows[0];
  },

  async findByPasswordResetToken(token) {
    const query = {
      text: 'SELECT * FROM users WHERE password_reset_token = $1 AND password_reset_expires > NOW()',
      values: [token],
    };

    const { rows } = await pool.query(query);
    if (rows.length > 0) {
      return rows[0];
    }
    return null;
  },

  async updatePassword({ userId, newPasswordHash }) {
    const query = {
      text: `
        UPDATE users
        SET 
          password_hash = $1,
          password_reset_token = NULL,
          password_reset_expires = NULL
        WHERE userid = $2
        RETURNING userid, email, fullname, profile_status;
      `,
      values: [newPasswordHash, userId]
    };
    const { rows } = await pool.query(query);
    return rows[0];
  }
};

module.exports = User;