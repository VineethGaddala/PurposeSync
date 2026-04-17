const pool = require('../utilities/db'); 

const ProfileModel = {

  // Helper: Generates a unique username
  async _generateUniqueUsername(fullname) {
    let baseName = (fullname || '').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    if (!baseName) baseName = 'user';

    let candidate = baseName;
    let isUnique = false;

    while (!isUnique) {
      const query = {
        text: 'SELECT 1 FROM profiles WHERE username = $1',
        values: [candidate]
      };
      
      const { rows } = await pool.query(query);

      if (rows.length === 0) {
        isUnique = true;
      } else {
        // Name taken? Append random 4 digits
        candidate = `${baseName}_${Math.floor(1000 + Math.random() * 9000)}`;
      }
    }
    return candidate;
  },

  // Main Function: Update or Insert Profile
  async upsertProfile({ userId, fullname, strength_tags, weakness_tags, work_tags, learning_tags, connection_tags, header_tags, categorical_tags}) {
    if (!userId) return null;




    // 1. Check if profile exists
    const checkQuery = {
      text: 'SELECT userid FROM profiles WHERE userid = $1',
      values: [userId]
    };
    const { rows: existingRows } = await pool.query(checkQuery);

    if (existingRows.length > 0) {
      // --- UPDATE CASE ---
      const updateQuery = {
        text: `
          UPDATE profiles 
          SET 
            fullname = COALESCE($2, fullname),
            strength_tags = $3,
            weakness_tags = $4,
            work_tags = $5,
            learning_tags = $6,  
            connection_tags = $7,          
            header_tags = $8,
            categorical_tags = $9,
            updated_at = NOW()
          WHERE userid = $1
          RETURNING *
        `,
        values: [userId, fullname, strength_tags, weakness_tags, work_tags, learning_tags, connection_tags, header_tags, categorical_tags]
      };

      const { rows } = await pool.query(updateQuery);
      return rows[0];

    } else {
      // --- INSERT CASE ---
      const newUsername = await this._generateUniqueUsername(fullname);

      const insertQuery = {
        text: `
          INSERT INTO profiles (
            userid, fullname, username, 
            strength_tags, weakness_tags, work_tags, learning_tags, connection_tags, header_tags, categorical_tags,
            connections_count
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 0)
          RETURNING *
        `,
        values: [userId, fullname, newUsername, strength_tags, weakness_tags, work_tags, learning_tags, connection_tags, header_tags, categorical_tags]
      };

      const { rows } = await pool.query(insertQuery);
      return rows[0];
    }
  },

  async getProfileById({id}) {
    if (!id) {
      return null;
    }
    const query = {
      text: 'SELECT * FROM profiles WHERE userid = $1',
      values: [id],
    };
    const { rows } = await pool.query(query);
    if (rows.length > 0) {
      return rows[0];
    }
    return null;
  },

  // ... inside ProfileModel object ...

  // Function to update user-editable details
    async updateProfileDetails({ userId, fullname, username, occupation, bio,  avatarUrl }) {
        if (!userId) return null;


        // 1. Get current profile to check username and last update time
        const currentProfile = await this.getProfileById({id: userId});
        if (!currentProfile) {
            const notFoundError = new Error("Profile not found.");
            notFoundError.statusCode = 404;
            throw notFoundError;
        }


        const isUsernameChanging = username && username !== currentProfile.username;
        let updateUsernameTimestamp = false;

        if (isUsernameChanging) {
            // A. Check if new username is already taken by another user
            const userExistsQuery = {
                text: 'SELECT 1 FROM profiles WHERE username = $1 AND userid != $2',
                values: [username, userId]
            };
            const { rows: existingUser } = await pool.query(userExistsQuery);
            if (existingUser.length > 0) {
                const conflictError = new Error('This username is already taken.');
                conflictError.statusCode = 409; // Conflict
                throw conflictError;
            }

            // B. Check 30-day cooldown. Assumes a 'updated_at' column exists.
            const lastUpdated = currentProfile.updated_at;
            if (lastUpdated) {
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                const lastUpdatedDate = new Date(lastUpdated);

                if (lastUpdatedDate > thirtyDaysAgo) {
                    const cooldownError = new Error('Username can only be changed once every 30 days.');
                    cooldownError.statusCode = 400; // Bad Request

                    // Calculate when the cooldown ends and attach it to the error
                    const availableDate = new Date(lastUpdatedDate);
                    availableDate.setDate(availableDate.getDate() + 30);
                    cooldownError.availableOn = availableDate.toISOString();
                    throw cooldownError;
                }
            }
            updateUsernameTimestamp = true;
        }

        const setClauses = [
            'fullname = COALESCE($2, fullname)',
            'occupation = $3',
            'bio = $4',
            'username = $5',
            'updated_at = NOW()'
        ];
        const values = [userId, fullname, occupation, bio, username];

        // DYNAMICALLY add avatar update if it exists
        if (avatarUrl) {
            setClauses.push(`avatar_url = $${values.length + 1}`);
            values.push(avatarUrl);
        }

        const query = {
            text: `UPDATE profiles SET ${setClauses.join(', ')} WHERE userid = $1 RETURNING *`,
            values: values
        };

        const { rows } = await pool.query(query);
        return rows[0];
    },

};

module.exports = ProfileModel;