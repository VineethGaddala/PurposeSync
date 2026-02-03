const express = require('express');
const router = express.Router();
const { generateStory, getStory } = require('../controllers/storyModeController');

// 👇 IMPORT YOUR MIDDLEWARE HERE
const authMiddleware = require('../middleware/authMiddleware');

router.post('/reportGeneration', authMiddleware, (req, res, next) => {
    // In Express, middleware must call next() to pass control to the next handler.
    next();
}, generateStory);

router.get('/storyMode', authMiddleware, getStory );

module.exports = router;