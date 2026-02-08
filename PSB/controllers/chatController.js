const ChatModel = require('../models/ChatModel');
const { sendNotificationToUser } = require('../controllers/notificationController');
const ProfileModel = require('../models/profilesModel'); // To verify user exists

const chatController = {

  // 1. MODIFIED: Fetch History AND Mark as Read
  getChatHistory: async (req, res) => {
    try {
      const myId = req.user.id;
      const otherUserId = req.params.userId;

      // A. Fetch the messages
      const messages = await ChatModel.getMessagesBetweenUsers(myId, otherUserId);
      
      // B. [NEW] Mark these messages as read (if I am the receiver)
      // We run this in background (no await needed for response speed, but safer to await)
      await ChatModel.markMessagesAsRead(myId, otherUserId);

      res.json({ messages });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server Error" });
    }
  },

sendMessage: async (req, res) => {
    try {
      const myId = req.user.id;
      const { recipientId, content } = req.body;

      // 1. Save to Database (PostgreSQL)
      const newMessage = await ChatModel.createMessage(myId, recipientId, content);

      // 2. [NEW] Send Real-Time Alert via Socket.io
      // We check if 'global.io' exists (it should, thanks to app.js)
      if (global.io) {
        // Send to the recipient's specific room
        // Force String conversion here (userid in db is stored in int)
        const roomName = String(recipientId);
        global.io.to(roomName).emit('receive_message', {
            id: newMessage.id,
            sender_id: myId, 
            content: newMessage.content,
            created_at: newMessage.created_at
        }); 
      }
      
      // 3. Send Push Notification to Recipient
      await sendNotificationToUser(recipientId, {
          title: 'New Message',
          body: `${req.user.fullname}: ${newMessage.content}`, // Assuming req.user.fullname is available
          url: `https://purposesync.onrender.com/user/chat/${myId}` // Directs the user to their chat with the sender
      });

      res.json({ message: newMessage });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // 2. [NEW] Get Total Unread Count
  getUnreadCount: async (req, res) => {
    try {
      const myId = req.user.id;
      // You need to add this method to your ChatModel (see Step 2 below)
      const count = await ChatModel.countUnreadMessages(myId);
      res.json({ count: parseInt(count) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server Error" });
    }
  },
};

module.exports = chatController;