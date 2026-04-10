const Tags = require('../models/tagsModel');
const ProfileModel = require('../models/profilesModel'); // Import ProfileModel
const pool = require('../utilities/db');


const updateTagsData = async (req, res) => {
    try {
        const id = req.user.id;

        const tagsData = await Tags.getTags(id);
        const swot = tagsData.swot_analysis || {}; // Safety check
        const header_tags = tagsData.header_tags || {}; // Safety check


        // 4. Update the Profile Table
        // (Assuming you have a helper like ProfileModel.update)
        
        const profileRes = await ProfileModel.upsertProfile({
            userId: id,
            fullname: req.user.fullname,
            strength_tags : swot.strengths_tags || [],
            weakness_tags : swot.weaknesses_tags || [],
            learning_tags : swot.learning_tags || [],
            work_tags : swot.work_tags || [],
            connection_tags : swot.connections_tags || [],
            header_tags : header_tags || [],
        });





        if (!profileRes) {
            return res.status(404).json({ message: "No tags data found for this user." });
        }

        res.status(200).json(profileRes);

    } catch (error) {
        console.error("Error fetching tags data:", error);
        res.status(500).json({ message: "Failed to retrieve tags data." });
    }
};

const getProfileData = async (req, res) => {
    try {
        const id = req.user.id;
        const profile = await ProfileModel.getProfileById({id});
        if (!profile) {
            return res.status(404).json({ message: "Profile not found." });
        }
        res.status(200).json(profile);
    } catch (error) {
        console.error("Error fetching profile data:", error);
        res.status(500).json({ message: "Failed to retrieve profile data." });
    }
}


// controller/userController.js (getProfile)


const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id; // From middleware

        const { fullname, occupation, bio, username } = req.body;

        // Multer puts the file info in req.file (if uploaded)
        let bonusAwarded = 0;
        let avatarUrl = null;
        if (req.file) {
            avatarUrl = req.file.path; // The Cloudinary URL
        }

        const updatedProfile = await ProfileModel.updateProfileDetails({
            userId,
            fullname,
            username,
            occupation,
            bio,
            avatarUrl
        });

        if (!updatedProfile) {
            return res.status(404).json({ message: "Profile not found." });
        }

        // If profile update is successful AND a new avatar was uploaded, check for and award bonus
        if (avatarUrl) {
            // 1. Check if user is eligible for the bonus
            const userResult = await pool.query(
                'SELECT is_profile_bonus_claimed FROM users WHERE userid = $1',
                [userId]
            );

            // 2. If eligible, award the credit and mark the bonus as claimed
            if (userResult.rows.length > 0 && !userResult.rows[0].is_profile_bonus_claimed) {
                bonusAwarded = 1; // Award 1 credit
                await pool.query(
                    'UPDATE users SET credits = credits + $1, is_profile_bonus_claimed = true WHERE userid = $2',
                    [bonusAwarded, userId]
                );
            }
        }

        // 3. Add bonus info to the response for the frontend to display a notification
        const responseData = { ...updatedProfile, bonus_awarded: bonusAwarded };

        res.status(200).json(responseData);
    } catch (err) {
        console.error("Update Error:", err);
        // Handle custom errors with status codes from the model
        if (err.statusCode) {
            // Pass along extra info like the 'availableOn' date
            const errorResponse = { message: err.message };
            if (err.availableOn) {
                errorResponse.availableOn = err.availableOn;
            }
            return res.status(err.statusCode).json(errorResponse);
        }
        res.status(500).json({ message: "Failed to update profile." });
    }
};

module.exports = { updateTagsData, getProfileData, updateProfile,};