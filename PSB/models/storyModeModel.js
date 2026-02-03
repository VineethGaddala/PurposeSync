const pool = require('../utilities/db');

const Story = {
    

    async getStoryMode (id) {
        if (!id) {
            return null;
        }
        
        const query = {
            text: 'SELECT storymode FROM storymode_report WHERE userid = $1 ',
            values: [ id ],
        };

        const { rows } = await pool.query(query);
            return rows[0]; //new change
        // if (rows.length > 0) {
        //     return rows[0];
        // }
        
        // return null;
    },

    async saveStoryContent({ userId, storyContent }) {
        const query = {
            text: `
                INSERT INTO storymode_report (userid, storymode)
                VALUES ($1, $2)
                ON CONFLICT (userid)
                DO UPDATE SET storymode = EXCLUDED.storymode;
            `,
            values: [ userId, storyContent],
        };
        const { rows } = await pool.query(query);
        return rows[0];
    },


}

module.exports = Story;