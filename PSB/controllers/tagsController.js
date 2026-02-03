const AstroModel = require('../models/astroAPI_Model');
const TagsModel = require('../models/tagsModel');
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
            d1: user.d1,
            shadbala: user.shadbala,
            vimsottari: user.vimsottari
        });

        // 3. Save/Update tags to the new 'tags_profile' column in the story_mode table
        await TagsModel.saveTags({ userId: id, tagsProfile: calculatedTags });

        res.status(200).json({ message: "Tags generated and saved successfully.", tags: calculatedTags });

    } catch (err) {
        console.error('Error generating tags:', err);
        res.status(500).json({ message: "Server Error generating tags." });
    }
};

module.exports = { generateTags };