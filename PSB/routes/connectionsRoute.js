const express = require('express');
const router = express.Router();
const { sendConnectionRequest, getConnections, getPendingRequests, respondToRequest } = require('../controllers/connectionController');
const authMiddleware = require('../middleware/authMiddleware');

// Route for sending a connection request
router.post('/connect', authMiddleware, sendConnectionRequest);

// Route for getting a user's established connections (for the Friends page)
router.get('/connections', authMiddleware, getConnections);
 
// Route for getting pending connection requests
router.get('/requests', authMiddleware, getPendingRequests);

// Route for responding to a connection request (accept/reject)
router.post('/respond', authMiddleware, respondToRequest);

module.exports = router;