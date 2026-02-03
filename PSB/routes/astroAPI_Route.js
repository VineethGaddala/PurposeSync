const express = require('express');
const router = express.Router();
const { callAPI } = require('../controllers/astroAPI_Controller');
const authMiddleware = require('../middleware/authMiddleware'); // <-- Import the middleware


router.post('/astrology', authMiddleware, callAPI );

module.exports = router;  