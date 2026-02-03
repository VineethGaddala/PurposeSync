const pool = require('../utilities/db'); // Assuming you have a db.js file that exports a pg pool
 
const Status = {
    
  async UpdateProfileStatus({id, profile_status}) {
    if (!id ) {
      return null;
    }

    const query = {
      text: 'UPDATE users SET profile_status = $1 WHERE userid = $2 RETURNING  userid, fullname, profile_status',
      values: [profile_status, id],
    };

    const { rows } = await pool.query(query);
    if (rows.length > 0) {
      const user = rows[0];
      return user;
    }
    
    return null;
  },
}

module.exports = Status;