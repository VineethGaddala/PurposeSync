const pool = require('../utilities/db');

const ConnectionModel = {
  
  // Check if a connection already exists (in either direction)
  async findConnection(userA, userB) {
    const query = `
      SELECT * FROM connections 
      WHERE (requester_id = $1 AND recipient_id = $2)
      OR (requester_id = $2 AND recipient_id = $1)
    `;
    const { rows } = await pool.query(query, [userA, userB]);
    return rows[0]; // Returns undefined if no connection exists
  },

  // Create a new request
  async sendRequest(requesterId, recipientId) {
    const query = `
      INSERT INTO connections (requester_id, recipient_id, status)
      VALUES ($1, $2, 'pending')
      RETURNING *
    `;
    const { rows } = await pool.query(query, [requesterId, recipientId]);
    return rows[0];
  },

  // Get all accepted connections for a user
  async getAcceptedConnections(userId) {
    // const query = `
    //   SELECT p.userid, p.fullname, p.username, p.occupation
    //   FROM profiles p
    //   JOIN connections c ON 
    //     (c.recipient_id = p.userid AND c.requester_id = $1) OR 
    //     (c.requester_id = p.userid AND c.recipient_id = $1)
    //   WHERE 
    //     c.status = 'accepted' AND 
    //     p.userid != $1
    // `;

  // In userController.js (getConnections)

const query = `
  SELECT 
    u.userid, 
    u.fullname, 
    p.avatar_url,
    -- 1. Unread Count
    (
      SELECT COUNT(*)::int 
      FROM messages m 
      WHERE m.sender_id = u.userid 
      AND m.receiver_id = $1 
      AND m.is_read = FALSE
    ) AS unread_count,
    -- 2. Last Message Content
    (
      SELECT content 
      FROM messages m 
      WHERE (m.sender_id = u.userid AND m.receiver_id = $1) 
         OR (m.sender_id = $1 AND m.receiver_id = u.userid)
      ORDER BY m.created_at DESC 
      LIMIT 1
    ) AS last_message,
    -- 3. Last Message Time (For Sorting)
    (
      SELECT created_at 
      FROM messages m 
      WHERE (m.sender_id = u.userid AND m.receiver_id = $1) 
         OR (m.sender_id = $1 AND m.receiver_id = u.userid)
      ORDER BY m.created_at DESC 
      LIMIT 1
    ) AS last_message_time
  FROM connections c
  JOIN users u ON (c.requester_id = u.userid OR c.recipient_id = u.userid)
  LEFT JOIN profiles p ON u.userid = p.userid
  WHERE (c.requester_id = $1 OR c.recipient_id = $1)
  AND c.status = 'accepted'
  AND u.userid != $1
  -- 4. SORT BY TIME (Newest First). 
  -- NULLS LAST ensures friends you haven't chatted with yet appear at the bottom.
  ORDER BY last_message_time DESC NULLS LAST
`;

    const { rows } = await pool.query(query, [userId]);
    return rows;
  },

  // Get all pending requests for a user
  async getPendingRequests(userId) {
    const query = `
      SELECT 
        c.requester_id, 
        p.fullname, 
        p.username,
        p.occupation,
        p.avatar_url,
        c.created_at,
        c.status
      FROM connections c
      JOIN profiles p ON c.requester_id = p.userid
      WHERE c.recipient_id = $1 
      ORDER BY c.created_at DESC
    `;
    const { rows } = await pool.query(query, [userId]);
    return rows;
  },

  // Update the status of a connection
  async updateConnectionStatus(requesterId, recipientId, newStatus) {
    // We only update if the recipient is the one making this request
    // and the current status is 'pending'.
    const query = `
      UPDATE connections
      SET status = $3
      WHERE requester_id = $1 AND recipient_id = $2 AND status = 'pending'
      RETURNING *
    `;
    const { rows } = await pool.query(query, [requesterId, recipientId, newStatus]);
    
    // If a connection was accepted, increment the connections_count for both users
    if (newStatus === 'accepted' && rows.length > 0) {
      const incrementQuery = `
        UPDATE profiles
        SET connections_count = connections_count + 1
        WHERE userid = $1 OR userid = $2
      `;
      await pool.query(incrementQuery, [requesterId, recipientId]);
    }
    
    return rows[0];
  },

  // Delete a connection request (when rejected)
  async deleteConnection(requesterId, recipientId) {
    // We only delete if the recipient is the one making this request
    // and the current status is 'pending'.
    const query = `
      DELETE FROM connections
      WHERE requester_id = $1 AND recipient_id = $2 AND status = 'pending'
      RETURNING *
    `;
    const { rows } = await pool.query(query, [requesterId, recipientId]);
    return rows[0];
  },

  // UPDATED: Save the whole scores object into the JSONB column
  async updateConnectionScores(connectionId, scoresObject) {
    const query = `
      UPDATE connections 
      SET sync_scores = $2
      WHERE id = $1
    `;
    // PostgreSQL driver automatically converts the JS object to JSON
    await pool.query(query, [connectionId, scoresObject]);
  },

  
};

module.exports = ConnectionModel;