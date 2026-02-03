const pool = require('../utilities/db');

const Tags = {
    

    async getTags (id) {
        if (!id) {
            return null;
        }
        
        const query = {
            text: "SELECT tags -> 'swot_analysis' AS swot_analysis, tags -> 'header_tags' AS header_tags FROM storymode_report WHERE userid = $1",
            values: [ id ],
        };

        const { rows } = await pool.query(query);
        if (rows.length > 0) {
            const user = rows[0];
            return user;
        }
        
        return null;
    },

    async saveTags({ userId, tagsProfile}) {
        const query = {
            text: `
                INSERT INTO storymode_report (userid, tags)
                VALUES ($1, $2)
                ON CONFLICT (userid)
                DO UPDATE SET tags = EXCLUDED.tags;
            `,
            values: [ userId, tagsProfile],
        };
        const { rows } = await pool.query(query);
        return rows[0];
    },
}

module.exports = Tags;