const express = require('express');
const router = express.Router();
const { getAllProfiles, getProfiles } = require('../controllers/exploreProfilesController');
const authMiddleware = require('../middleware/authMiddleware');

// Route to get profiles for the explore page
router.get('/exploreProfiles', authMiddleware,  getAllProfiles);

// Routes for viewing and updating a single profile
router.get('/getProfile/:userId', authMiddleware, getProfiles);


module.exports = router;