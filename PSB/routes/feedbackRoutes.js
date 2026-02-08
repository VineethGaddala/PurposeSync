const express = require('express');
const router = express.Router();
const { submitFeedback } = require('../controllers/feedbackController');
const authMiddleware = require('../middleware/authMiddleware'); // <-- Import the middleware

router.post('/', authMiddleware, submitFeedback);

module.exports = router;