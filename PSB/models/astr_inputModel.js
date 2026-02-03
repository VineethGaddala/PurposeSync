const pool = require('../utilities/db'); // Assuming you have a db.js file that exports a pg pool

const User = {
    async findById(userId) {
        const query = {
            text: 'SELECT * FROM astroinput WHERE userid = $1',
            values: [userId],
        };

        const { rows } = await pool.query(query);
        if (rows.length > 0) {
            return rows[0];
        }
        return null;
    },

    async InsertDetails({ userId, city, state, country, longitude, latitude, tob, dob, gender }) {
        const query = {
            text: `
                INSERT INTO astroinput(userid, dob, tob, city, country, latitude, longitude, gender, state)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING dob, tob, city, country, latitude, longitude, gender, state;
            `,
            values: [ userId, dob, tob, city, country, latitude, longitude, gender,  state ],
        };

        const { rows } = await pool.query(query);
        if (rows.length === 0) {
            throw new Error('User not found or details not updated.');
        }
        return rows[0];
    },
    // async updateTheme({ userId, theme }) {
    //     const query = {
    //         text: `
    //             UPDATE users
    //             SET astrology = $1
    //             WHERE userid = $2
    //             RETURNING userid, astrology
    //         `,
    //         values: [theme, userId],
    //     };

    //     const { rows } = await pool.query(query);
    //     if (rows.length === 0) {
    //         throw new Error('User not found or theme not updated.');
    //     }
    //     return rows[0];
    // },
}

module.exports = User;