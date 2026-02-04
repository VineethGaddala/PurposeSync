const db = require('./utilities/db'); // Ensure this path is correct
const { sendNotificationToUser } = require('./controllers/notificationController');

const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    // Authentication Check
    if (!socket.user) {
      console.error("Socket connected without user authentication.");
      return socket.disconnect();
    }
    const authenticatedUserId = socket.user.id;

    // 1. Join user's private room
    const roomName = String(authenticatedUserId);
    socket.join(roomName);

    // 2. Broadcast online status
    socket.broadcast.emit('user_online', { userId: authenticatedUserId });

    // 3. Typing Events
    socket.on('typing', ({ recipientId }) => {
      socket.to(String(recipientId)).emit('user_typing', { senderId: authenticatedUserId });
    });

    socket.on('stop_typing', ({ recipientId }) => {
      socket.to(String(recipientId)).emit('user_stopped_typing', { senderId: authenticatedUserId });
    });

    // 4. User Status Requests
    socket.on('get_user_status', ({ userId }) => {
      const room = io.sockets.adapter.rooms.get(String(userId));
      const isOnline = !!room && room.size > 0;
      socket.emit('user_status', { userId, isOnline });
    });

    socket.on('get_friends_status', async () => {
      // ... (Your existing get_friends_status logic remains here) ...
      try {
        const client = await db.getClient();
        const connectionsResult = await client.query(
          `SELECT CASE WHEN requester_id = $1 THEN recipient_id ELSE requester_id END AS friend_id
           FROM connections WHERE (requester_id = $1 OR recipient_id = $1) AND status = 'accepted'`,
          [authenticatedUserId]
        );
        client.release();
        const friendIds = connectionsResult.rows.map(row => row.friend_id);
        const onlineFriendIds = friendIds.filter(friendId => {
          const friendRoom = io.sockets.adapter.rooms.get(String(friendId));
          return !!friendRoom && friendRoom.size > 0;
        });
        socket.emit('friends_status', onlineFriendIds);
      } catch (error) {
        console.error('Error fetching friends status:', error);
      }
    });

    // ============================================================
    // 👇 THIS IS THE MISSING PART YOU NEED TO ADD 👇
    // ============================================================
    
    // 5. Handle Sending Messages
    socket.on('send_message', async ({ recipientId, content }, callback) => {
      // Basic Validation
      if (!recipientId || !content) {
        return callback(null, { success: false, error: "Missing recipient or content" });
      }

      try {
        // A. Save to Database
        const client = await db.getClient();
        const result = await client.query(
          `INSERT INTO messages (sender_id, receiver_id, content) 
           VALUES ($1, $2, $3) 
           RETURNING id, sender_id, receiver_id, content, created_at, is_read`,
          [authenticatedUserId, recipientId, content]
        );
        client.release();

        const savedMessage = result.rows[0];

        // B. Emit to Recipient (Real-time)
        // We emit to the room named after the Recipient's ID
        socket.to(String(recipientId)).emit('receive_message', savedMessage);
        
        // C. Send Push Notification if the recipient is offline
        const recipientRoom = io.sockets.adapter.rooms.get(String(recipientId));
        const isRecipientOnline = !!recipientRoom && recipientRoom.size > 0;
        
        if (!isRecipientOnline) {
            const senderFullname = socket.user.fullname || 'A user';
            console.log(`Recipient ${recipientId} is offline. Sending push notification.`);
            // This is an async function, but we don't need to wait for it to send the client's callback
            sendNotificationToUser(recipientId, {
                title: 'New Message',
                body: `${senderFullname}: ${savedMessage.content}`,
                url: `/user/chat/${authenticatedUserId}` // URL to open the chat with the sender
            });
        }
        
        // D. Acknowledge to Sender (Triggers the callback in UserChat.jsx)
        callback(null, { success: true, message: savedMessage });
      } catch (err) {
        console.error("Error sending message:", err);
        // Acknowledge Failure
        callback(null, { success: false, error: "Database error while sending message." });
      }
    });
    // ============================================================

    // 6. Disconnect
    socket.on('disconnect', () => {
      setTimeout(() => {
        const room = io.sockets.adapter.rooms.get(String(authenticatedUserId));
        if (!room || room.size === 0) {
          socket.broadcast.emit('user_offline', { userId: authenticatedUserId });
        }
      }, 1000);
    });
  });
};

module.exports = initializeSocket;