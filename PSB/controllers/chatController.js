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