const pool = require('../utilities/db'); 

const ExploreModel = {
    async getAllProfiles(currentUserId){
        const query = {
            text: `
                SELECT p.fullname, p.username, p.avatar_url, p.userid, p.categorical_tags,  c.status as connection_status
                FROM profiles p
                LEFT JOIN connections c ON 
                    (c.requester_id = $1 AND c.recipient_id = p.userid) OR 
                    (c.requester_id = p.userid AND c.recipient_id = $1)
                WHERE p.userid != $1 
                AND (c.status IS NULL or c.status = 'rejected' )
            `,
            values: [currentUserId],
        };

        const { rows } = await pool.query(query);
        return rows;
    },

    async findOne(profileId, currentUserId){
        const query = {
            text: `
                SELECT p.*, c.status as connection_status
                FROM profiles p
                LEFT JOIN connections c ON 
                    (c.requester_id = $2 AND c.recipient_id = p.userid) OR 
                    (c.requester_id = p.userid AND c.recipient_id = $2)
                WHERE p.userid = $1
            `,
            values: [profileId, currentUserId],
        };

        const { rows } = await pool.query(query);
        if (rows.length > 0) {
            return rows[0];
        }
        return null;
    },
    
};


module.exports = ExploreModel;