const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware'); // Your JWT auth


router.get('/history/:userId', authMiddleware, chatController.getChatHistory);
router.post('/send', authMiddleware, chatController.sendMessage);
router.get('/unread', authMiddleware, chatController.getUnreadCount);

module.exports = router;