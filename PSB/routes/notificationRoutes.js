const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController'); // The file we just made
const authenticateToken = require('../middleware/authMiddleware'); // Your JWT middleware

// Route: POST /api/notifications/subscribe
router.post('/subscribe', authenticateToken, notificationController.subscribeUser);
router.post('/unsubscribe', authenticateToken, notificationController.unsubscribeUser);
router.post('/broadcast', notificationController.sendBroadcast);

module.exports = router;