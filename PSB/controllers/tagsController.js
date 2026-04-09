const AstroModel = require('../models/astroAPI_Model');
const TagsModel = require('../models/tagsModel');
const ProfileModel = require('../models/profilesModel');
const { calculateTags } = require('../utilities/tagsCalculator2');

const generateTags = async (req, res) => {
    try {
        const id = req.user.id;

        // 1. Retrieve Astro Data
        const user = await AstroModel.getAstro1Data({ id });
        if (!user) {
            return res.status(404).json({ message: "Astro data not found. Please complete onboarding first." });
        }

        // 2. Calculate Tags using the deterministic algorithm
        const calculatedTags = calculateTags({
            bhavaChalit: user.bhavaChalit,
            d1: user.d1,
            shadbala: user.shadbala,
            vimsottari: user.vimsottari
        });

        console.log('Calculated Tags:', calculatedTags); // Debug log

        // 3. Save/Update tags to the new 'tags_profile' column in the story_mode table
        await TagsModel.saveTags({ userId: id, tagsProfile: calculatedTags });

        res.status(200).json({ message: "Tags generated and saved successfully.", tags: calculatedTags });

    } catch (err) {
        console.error('Error generating tags:', err);
        res.status(500).json({ message: "Server Error generating tags." });
    }
};

const regenerateTagsAndUpdateProfile = async (req, res) => {
    try {
        const id = req.user.id;

        // --- Part 1: Logic from generateTags (Calculate and save to story_mode) ---
        const userAstroData = await AstroModel.getAstro1Data({ id });
        if (!userAstroData) {
            return res.status(404).json({ message: "Astro data not found. Please complete onboarding first." });
        }

        const calculatedTags = calculateTags({
            bhavaChalit: userAstroData.bhavaChalit,
            d1: userAstroData.d1,
            shadbala: userAstroData.shadbala,
            vimsottari: userAstroData.vimsottari
        });

        // This saves the full tag object to the 'story_mode' table
        await TagsModel.saveTags({ userId: id, tagsProfile: calculatedTags });

        // --- Part 2: Logic from updateTagsData (Update the 'profiles' table) ---
        const swot = calculatedTags.swot_analysis || {};
        const header_tags = calculatedTags.header_tags || {};

        // The user's fullname is needed for the upsert logic if it's a new profile
        const fullname = req.user.fullname;

        await ProfileModel.upsertProfile({
            userId: id,
            fullname: fullname,
            strength_tags : swot.strengths_tags || [],
            weakness_tags : swot.weaknesses_tags || [],
            learning_tags : swot.learning_tags || [],
            work_tags : swot.work_tags || [],
            connection_tags : swot.connections_tags || [],
            header_tags : header_tags || {},
        });

        res.status(200).json({ message: "Tags have been regenerated and profile updated successfully." });

    } catch (err) {
        console.error('Error regenerating tags and updating profile:', err);
        res.status(500).json({ message: "Server Error during tag regeneration." });
    }
};

module.exports = { generateTags, regenerateTagsAndUpdateProfile };