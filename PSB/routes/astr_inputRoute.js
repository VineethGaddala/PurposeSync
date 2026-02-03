const express = require('express');
const router = express.Router();
const details = require('../controllers/astr_inputController');
const authMiddleware = require('../middleware/authMiddleware'); // <-- Import the middleware

router.post('/detail1', authMiddleware, details.detail1);
router.post('/detail2', authMiddleware, details.detail2);
 
module.exports = router; 