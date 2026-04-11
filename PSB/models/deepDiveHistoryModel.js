const pool = require('../utilities/db');

const ChatHistoryModel = {
    // --- 1. Fetch Visual History (For Frontend) ---
    async getHistory(id) {
        const query = `SELECT messages FROM deep_dive_chat_histories WHERE user_id = $1`;
        const result = await pool.query(query, [id]);
        return result.rows[0] ? result.rows[0].messages : [];
    },

    // --- 2. [NEW] Fetch Context (For AI) ---
    // Extract the last 3 items from the 'memory_logs' JSON array
    async getContext(id) {
        const query = `SELECT memory_logs FROM deep_dive_chat_histories WHERE user_id = $1`;
        const result = await pool.query(query, [id]);
        
        if (!result.rows[0] || !result.rows[0].memory_logs) return "";

        const logs = result.rows[0].memory_logs;

        // Slice the last 3 logs
        const recentLogs = logs.slice(-3); 

        // Format them as a single string
        return recentLogs
            .map((log, index) => `[Interaction ${index + 1}]: ${log.summary}`)
            .join("\n");
    },

    // --- 3. Add Messages to History ---
    async addMessages(id, newMessagesArray) {

        const query = `
            INSERT INTO deep_dive_chat_histories (user_id, messages)
            VALUES ($1, $2::jsonb)
            ON CONFLICT (user_id) 
            DO UPDATE SET 
                messages = COALESCE(deep_dive_chat_histories.messages, '[]'::jsonb) || $2::jsonb,
                last_updated = NOW()
            RETURNING messages;
        `;

        const values = [id, JSON.stringify(newMessagesArray)];
        
        console.log('addMessages called with id:', id, 'newMessagesArray length:', newMessagesArray.length);
        
        try {
            const result = await pool.query(query, values);
            console.log("Updated Chat History for user_id:", id, 'messages length now:', result.rows[0].messages.length);
            return result.rows[0].messages;
        } catch (err) {
            console.error("Error saving chat + memory:", err);
            throw err;
        }
    },

    // --- 4. Count User Queries ---
    async countUserQueries(id) {
        const query = `
            SELECT COUNT(*)::int
            FROM (
                SELECT jsonb_array_elements(messages) as message
                FROM deep_dive_chat_histories
                WHERE user_id = $1
            ) as user_messages
            WHERE message->>'sender' = 'user';
        `;
        const result = await pool.query(query, [id]);
        // If no history, the inner query returns no rows, and COUNT is 0.
        // The result will be a single row with count: '0'.
        return result.rows[0] ? parseInt(result.rows[0].count, 10) : 0;
    }
};

module.exports = ChatHistoryModel;