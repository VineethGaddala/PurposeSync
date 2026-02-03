const express = require('express');
const router = express.Router();
const { askDeepDive, getChatHistory } = require('../controllers/deepDiveController');

// 👇 IMPORT YOUR MIDDLEWARE HERE
const authMiddleware = require('../middleware/authMiddleware');

router.post('/DeepDive', authMiddleware, askDeepDive );
router.get('/DeepDive/history', authMiddleware, getChatHistory );
// router.get('/storyMode', authMiddleware, getStory );

module.exports = router;