const express = require('express');
const router = express.Router();
const { updateTagsData, getProfileData, updateProfile } = require('../controllers/profilesController');
const authMiddleware = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinaryConfig');

// Route to get tags data for a user
router.post('/updateTags', authMiddleware, updateTagsData);
router.get('/getProfile', authMiddleware, getProfileData);
router.post('/updateProfile', authMiddleware, upload.single('avatar'), updateProfile);


module.exports = router;