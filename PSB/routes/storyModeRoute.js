const express = require('express');
const router = express.Router();
const { generateStory, getStory } = require('../controllers/storyModeController');

// 👇 IMPORT YOUR MIDDLEWARE HERE
const authMiddleware = require('../middleware/authMiddleware');

router.post('/reportGeneration', authMiddleware, generateStory);

router.get('/storyMode', authMiddleware, getStory );

module.exports = router;