const AstroModel = require('../models/astroAPI_Model');
const ProfileModel = require('../models/profilesModel');
const { calculateTags } = require('../utilities/tagsCalculator2');
const { calculateTags1 } = require('../utilities/tagsCalculator1');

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

        console.log('Calculated general Tags:', calculatedTags); // Debug log

        const categoricalTags = calculateTags1({
            d1: user.d1,
            d9: user.d9,
            shadbala: user.shadbala,
            bhavaChalit: user.bhavaChalit
        });


        const profileRes = await ProfileModel.upsertProfile({
            userId: id,
            fullname: req.user.fullname,
            strength_tags : calculatedTags.swot_analysis.strengths_tags || [],
            weakness_tags : calculatedTags.swot_analysis.weaknesses_tags || [],
            learning_tags : calculatedTags.swot_analysis.learning_tags || [],
            work_tags : calculatedTags.swot_analysis.work_tags || [],
            connection_tags : calculatedTags.swot_analysis.connections_tags || [],
            header_tags : calculatedTags.header_tags || [],
            categorical_tags : categoricalTags || [],
        });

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

        const categoricalTags = calculateTags1({
            d9: userAstroData.d9,
            d1: userAstroData.d1,
            shadbala: userAstroData.shadbala,
            bhavaChalit: userAstroData.bhavaChalit
        });

        const profileRes = await ProfileModel.upsertProfile({
            userId: id,
            fullname: req.user.fullname,
            strength_tags : calculatedTags.swot_analysis.strengths_tags || [],
            weakness_tags : calculatedTags.swot_analysis.weaknesses_tags || [],
            learning_tags : calculatedTags.swot_analysis.learning_tags || [],
            work_tags : calculatedTags.swot_analysis.work_tags || [],
            connection_tags : calculatedTags.swot_analysis.connections_tags || [],
            header_tags : calculatedTags.header_tags || [],
            categorical_tags : categoricalTags || [],
        });

        res.status(200).json({ message: "Tags have been regenerated and profile updated successfully." });

    } catch (err) {
        console.error('Error regenerating tags and updating profile:', err);
        res.status(500).json({ message: "Server Error during tag regeneration." });
    }
};

module.exports = { generateTags, regenerateTagsAndUpdateProfile };