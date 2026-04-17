const ExploreModel = require('../models/exploreProfilesModel');
const ProfileModel = require('../models/profilesModel');
const SyncScoreCalculator = require('../utilities/SyncScore/SyncScoreCalculator');
const ConnectionModel = require('../models/ConnectionModel');

/**
 * A helper function to get or calculate sync scores for a given candidate.
 * @param {number} currentUserId - The ID of the user viewing the profile.
 * @param {object} currentUserProfile - The full profile object of the current user.
 * @param {object} candidateProfile - The full profile object of the candidate.
 * @returns {Promise<object>} - The sync scores.
 */

const getOrCalculateScores = async (currentUserId, currentUserProfile, candidateProfile) => {
    const connection = await ConnectionModel.findConnection(currentUserId, candidateProfile.userid);
    let scores;

    // OPTIMIZATION: Use cached scores if they exist on the connection record.
    if (connection && connection.sync_scores !== null) {
        scores = connection.sync_scores;
    } else {
        // CALCULATION: If no cached score, calculate a fresh one.
        const myTags = {
            strenght_tags: currentUserProfile.categorical_tags.strengths,
            weakness_tags: currentUserProfile.categorical_tags.weaknesses,
            learning_tags: currentUserProfile.categorical_tags.learning_style,
            work_tags: currentUserProfile.categorical_tags.work_style,
            communication_tags: currentUserProfile.categorical_tags.communication_style
        }

        const candidateTags = {
            strength_tags: candidateProfile.categorical_tags.strengths,
            weakness_tags: candidateProfile.categorical_tags.weaknesses,
            learning_tags: candidateProfile.categorical_tags.learning_style,
            work_tags: candidateProfile.categorical_tags.work_style,
            communication_tags: candidateProfile.categorical_tags.communication_style
        }

        scores = SyncScoreCalculator.getSyncScore(myTags, candidateTags);

    } 

    return scores;
};

const getAllProfiles = async(req, res) => {
    try{

        const currentUserId = req.user.id;

        // 1. Get the current user's full profile, which is needed for score calculation.
        const me = await ProfileModel.getProfileById({ id: currentUserId });
        // console.log("Current user's profile (for debugging):", me);
        if (!me) {
            // This case should be rare if the user is logged in, but it's a good safeguard.
            return res.status(404).json({ message: "Current user profile not found." });
        }

        // 2. Get all other user profiles.
        let allProfiles = [];
        try {
            allProfiles = await ExploreModel.getAllProfiles(currentUserId);
        } catch (dbErr) {
            console.error("Error fetching all profiles from DB:", dbErr);
            return res.status(500).json({ message: "Error retrieving profiles." });
        }


        // 3. Map over each profile to calculate and integrate the SyncScore.
        // We use Promise.all to run these operations in parallel for better performance.
        const profilesWithScores = await Promise.all(allProfiles.map(async (candidate) => {
            try {
                const scores = await getOrCalculateScores(currentUserId, me, candidate);
                // Return a new object that merges the original profile data with its sync score.
                return { ...candidate, scores };
            } catch (scoreErr) {
                console.error(`Error calculating score for user ${candidate.userid}:`, scoreErr);
                return { ...candidate, scores: null };
            }
        }));

        res.status(200).json(profilesWithScores);
        
    } catch(err) {
        res.status(500).json({message : "exploreModel - controller error"});
    }
}

const getProfiles = async (req, res) => { 
    try {
        const myId = req.user.id; 
        const targetUserId = req.params.userId  ;


        // --- CASE 1: VIEWING SELF ---
        if (myId === targetUserId) {
            const me = await ProfileModel.getProfileById({id: myId});
            return res.status(200).json({ profile: me, isSelf: true });
        }

        // --- CASE 2: VIEWING OTHERS ---
        const me = await ProfileModel.getProfileById({id: myId});
        const candidate = await ProfileModel.getProfileById({id: targetUserId});


        if (!candidate) {
            return res.status(404).json({ message: "User not found" });
        }

        // 2. Check for Existing Connection
        const connection = await ConnectionModel.findConnection(myId, targetUserId);

        let scores;

        // OPTIMIZATION: Check if 'sync_scores' JSON exists and has data
        if (connection && connection.sync_scores != null) {
            scores = connection.sync_scores; // It's already an object!
        } else {
            // CALCULATION: Run the Algorithm (Fresh)
           
            scores = await getOrCalculateScores( myId, me, candidate);

            // CACHING: Update the JSONB column
            if (connection) {
                await ConnectionModel.updateConnectionScores(
                    connection.id, 
                    scores // Pass the whole object { resonance, harmony, overall }
                );
            }
        }

        return res.json({
            profile: candidate,
            connection_status: connection ? connection.status : null,
            scores: scores 
        });

    } catch (err) {
        console.error("Error in getProfiles:", err);
        res.status(500).json({ message: "server error in getProfiles" });
    }
};

module.exports = { getAllProfiles, getProfiles };