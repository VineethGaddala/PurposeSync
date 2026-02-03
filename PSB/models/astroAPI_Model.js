const pool = require('../utilities/db');

const AstroModel = {
    async findOne({ id }){
        const query = {
            text: 'SELECT dob, tob, latitude, longitude, gender FROM astroinput WHERE userid = $1',
            values: [id],
        };

        const { rows } = await pool.query(query);
        if (rows.length > 0) {
            return rows[0];
        }
        return null;
    },

    async insertAstroData({ id, astroData }) {
        // This query performs an "upsert".
        // It inserts a new row. If a row with the same `userid` already exists,
        // it updates that row instead. This prevents duplicate entries for the same user.
        const query = {
            text: `
                INSERT INTO astro_data (userid, astro1)
                VALUES ($1, $2) 
                ON CONFLICT (userid) 
                DO UPDATE SET astro1 = EXCLUDED.astro1
                RETURNING *; 
            `,
            values: [id, astroData],
        };

        const { rows } = await pool.query(query);
        return rows[0];
    },

    async getAstro1Data({ id }) {
        const query = {
            text: `
                SELECT astro1
                FROM astro_data
                WHERE userid = $1;
            `,
            values: [id],
        };

        const { rows } = await pool.query(query);
        if (rows.length > 0) {
            return rows[0].astro1;
        }
        return null;
    },

    async updateAstroData({ id, astroData }) {
        // This query updates the astro1 JSONB field for a specific user.
        // It merges the existing JSON with the new data provided.
        // jsonb_set is used to update specific keys within the JSON object.
        const query = {
            text: `
                UPDATE astro_data
                SET astro1 = jsonb_set(
                                jsonb_set(astro1, '{transits}', $2::jsonb),
                                '{sade_sati}', $3::jsonb
                             )
                WHERE userid = $1
                RETURNING *;
            `,
            values: [id, JSON.stringify(astroData.transits), JSON.stringify(astroData.sade_sati)],
        };

        const { rows } = await pool.query(query);
        return rows[0];
    }
}

module.exports = AstroModel;