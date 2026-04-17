const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware'); // Assuming this is your auth middleware
const { generateTags, regenerateTagsAndUpdateProfile } = require('../controllers/tagsController');

// @route   POST /tags/generate
// @desc    Generate and save user tags based on their astro data.
// @access  Private
router.post('/generateTags', authMiddleware, generateTags);
router.post('/regenerate-tags', authMiddleware, regenerateTagsAndUpdateProfile );

module.exports = router;  