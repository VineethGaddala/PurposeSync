const express = require('express');
const router = express.Router();
const { askDeepDive, getChatHistory, getUserCredits } = require('../controllers/deepDiveController');
const creditController = require('../controllers/creditController');

// 👇 IMPORT YOUR MIDDLEWARE HERE
const authMiddleware = require('../middleware/authMiddleware');

router.post('/DeepDive', authMiddleware, askDeepDive );
router.get('/DeepDive/history', authMiddleware, getChatHistory );
router.post('/request-credits', authMiddleware, creditController.requestMoreCredits);
router.get('/credits', authMiddleware, getUserCredits);

// router.get('/storyMode', authMiddleware, getStory );

module.exports = router;