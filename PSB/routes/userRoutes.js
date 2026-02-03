const express = require('express');
const router = express.Router();
const { sendConnectionRequest, getConnections } = require('../controllers/connectionController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/connect', authMiddleware, sendConnectionRequest);
router.get('/connections', authMiddleware, getConnections);

module.exports = router;