const pool = require('../utilities/db');

const ChatModel = {
  
  // 1. Save a new message
  async createMessage(senderId, receiverId, content) {
    const query = `
      INSERT INTO messages (sender_id, receiver_id, content)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await pool.query(query, [senderId, receiverId, content]);
    return result.rows[0];
  },

  // 2. Get chat history between two users
  async getMessagesBetweenUsers(userA, userB) {
    const query = `
      SELECT 
        id, 
        sender_id, 
        receiver_id, 
        content, 
        created_at,
        is_read
      FROM messages
      WHERE (sender_id = $1 AND receiver_id = $2)
         OR (sender_id = $2 AND receiver_id = $1)
      ORDER BY created_at ASC;
    `;
    const result = await pool.query(query, [userA, userB]);
    return result.rows;
  },

  // 3. (Optional) Get list of recent conversations for the "Inbox" page
  async getConversations(myId) {
    const query = `
      SELECT DISTINCT ON (partner_id)
        u.id AS partner_id,
        u.username,
        u.fullname,
        u.avatar_url,
        m.content AS last_message,
        m.created_at,
        m.is_read
      FROM messages m
      JOIN users u ON (u.id = m.sender_id OR u.id = m.receiver_id)
      CROSS JOIN LATERAL (
        VALUES 
          (CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END)
      ) AS p(partner_id)
      WHERE (m.sender_id = $1 OR m.receiver_id = $1) AND u.id = p.partner_id
      ORDER BY partner_id, m.created_at DESC;
    `;
    const result = await pool.query(query, [myId]);
    // Sort final list by date desc
    return result.rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  // [NEW] Mark messages from 'sender' to 'me' as read
  async markMessagesAsRead(receiverId, senderId) {
    const query = `
      UPDATE messages 
      SET is_read = TRUE 
      WHERE receiver_id = $1 AND sender_id = $2 AND is_read = FALSE
    `;
    await pool.query(query, [receiverId, senderId]);
  },

  // [NEW] Count total unread messages for me
  async countUnreadMessages(userId) {
    const query = `
      SELECT COUNT(*) FROM messages 
      WHERE receiver_id = $1 AND is_read = FALSE
    `;
    const result = await pool.query(query, [userId]);
    return result.rows[0].count;
  },
};

module.exports = ChatModel;