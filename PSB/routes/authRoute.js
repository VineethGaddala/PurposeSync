const express = require('express');
const router = express.Router();
const {signup, login, completeProfile, hideProfile} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware'); // <-- Import the middleware

router.post('/signup', signup);
router.post('/login', login);

router.put('/complete-profile', authMiddleware, completeProfile);
router.put('/hide-profile', authMiddleware, hideProfile);

module.exports = router;
