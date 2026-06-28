const Groq = require("groq-sdk");
const crypto = require('crypto');
const AstroModel = require('../models/astroAPI_Model');
const ChatHistoryModel = require('../models/deepDiveHistoryModel'); // Ensure this model has the new methods
const pool = require('../utilities/db'); // For direct DB access for credits
const { sendNotificationToUser } = require('../controllers/notificationController');
const SYSTEM_INSTRUCTION = require('../utilities/prompts/deepDivePrompt'); 
require('dotenv').config();

// Initialize Groq
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY // Update env variable name
});

// --- 1. GET CHAT HISTORY ---
const getChatHistory = async (req, res) => {
    try {
        const id = req.user.id;
        // This fetches the visual history for the Frontend UI
        const messages = await ChatHistoryModel.getHistory(id);
        
        res.status(200).json({ messages: messages || [] });
    } catch (err) {
        console.error("Get Chat History Error:", err);
        res.status(500).json({ message: "Failed to load chat history." });
    }
};

// --- NEW: GET USER CREDITS ---
const getUserCredits = async (req, res) => {
    try {
        const id = req.user.id;
        const creditResult = await pool.query('SELECT credits FROM users WHERE userid = $1', [id]);

        if (!creditResult.rows[0]) {
            return res.status(404).json({ message: "User not found." });
        }

        res.status(200).json({ credits: creditResult.rows[0].credits });
    } catch (err) {
        console.error("Get User Credits Error:", err);
        res.status(500).json({ message: "Failed to load user credits." });
    }
};

// --- 2. ASK NEW QUESTION (AND SAVE) ---
const askDeepDive = async (req, res) => {
    try {
        const id = req.user.id; 
        const { question } = req.body; 

        // 1. Validation
        if (!question) {
            return res.status(400).json({ message: "Please provide a question." });
        }

        // 2. GET CURRENT CREDITS & CHECK BALANCE (The Gatekeeper) 🛑
        const creditResult = await pool.query('SELECT credits FROM users WHERE userid = $1', [id]);

        const userCredits = creditResult.rows[0].credits;

        if (userCredits <= 0) {
            return res.status(403).json({ // 403 Forbidden is more appropriate for billing issues.
                status: 'fail',
                message: 'You have used all your Deep Dive queries! Please upgrade to continue.',
                code: 'LIMIT_REACHED' // Frontend can use this to show a "Buy Now" modal
            });
        }

        // 3. Fetch Previous Conversation History (Sliding Window)
        // Fetches the most recent 10 messages (5 user/bot pairs) to create a conversational context.
        const fullHistory = await ChatHistoryModel.getHistory(id);
        const conversationHistory = fullHistory ? fullHistory.slice(-10) : [];

        // 4. Retrieve User's Personal & Astro Data from DB
        const user = await AstroModel.getAstro1Data({ id });
        if (!user ) {
            return res.status(404).json({ message: "Astrological data not found. Please calculate your chart first." });
        }
        const rawData = user;
        const personalInfo = await AstroModel.findOne({ id });
    
        const aiPayload = {
            meta_info: { 
                user_name: req.user.fullname,
                DOB: personalInfo.dob,
                city: personalInfo.city,
                country: personalInfo.country,
                current_date: new Date().toISOString().split('T')[0],
            }, 
            
            // 1. Charts
            d1_chart: rawData.d1,
            d9_chart: rawData.d9,
            bhava_chalit: rawData.bhava_chalit, 

            // 2. Strengths & Special Features
            shadbala: rawData.shadbala, 
            yogas: rawData.yogas, 
            ashtakavarga: rawData.ashtakavarga, 

            // 3. Timing 
            vimsottari: rawData.vimsottari, 
            transits: rawData.transits, 
            sade_sati: rawData.sade_sati,

            // 4. [MODIFIED] Conversation History
            conversation_history: conversationHistory // Send the last few messages
        };
        

        // 5. Construct the Final Prompt for Gemini
        const finalPrompt = JSON.stringify({
            USER_QUESTION: question,
            FULL_ASTRO_PROFILE: aiPayload
        });

        // 6. Call Gemini API
        const result = await groq.chat.completions.create({
            // model: "openai/gpt-oss-120b",
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "user",
                    content: SYSTEM_INSTRUCTION
                },
                {
                    role: "user",
                    content: finalPrompt // groq suggests to combine system instructions within the user query 
                }
            ],
            temperature: 0.6,
            // reasoning_effort: "medium",
            // reasoning_format: "hidden",
            // max_completion_tokens: 2000
        }); 
        console.log(result)
        const finalAnswerForUser = result.choices[0].message.content;
        console.log(finalAnswerForUser)

        // 8. Create an array of the new messages for UI
        const newMessages = [
            { id: crypto.randomUUID(), sender: 'user', text: question, timestamp: new Date() },
            { id: crypto.randomUUID(), sender: 'bot', text: finalAnswerForUser, timestamp: new Date() }
        ];

        // 9. Save the new messages to the history.
        // The model method `addMessages` now just needs to append the new messages.
        await ChatHistoryModel.addMessages(id, newMessages);

        // DEDUCT CREDIT (Only if AI succeeds) 📉
        const newCredits = userCredits - 1;
        try {
            await pool.query('UPDATE users SET credits = $1 WHERE userid = $2', [newCredits, id]);
        } catch (updateError) {
            // If credit deduction fails, log it but don't fail the request for the user.
            console.error("Failed to deduct credit for user:", id, updateError);
        }

        // 10. Send a Push Notification to the User
        await sendNotificationToUser(id, {
            title: 'Deep Dive Response Ready',
            body: `Your answer to: "${question}" is ready.`,
            url: 'https://purposesync.onrender.com/user/AssistantChat' // Directs the user to their Deep Dive history
        });

        // 11. Return the clean response to the Frontend
        res.status(200).json({ 
            answer: finalAnswerForUser,
            status: "success",
            remainingCredits: newCredits
        });

    } catch (err) {
        console.error("Deep Dive Error:", err.message);
        // A "fetch failed" TypeError typically indicates a network-level issue.
        // Logging the 'cause' can provide more specific details (e.g., DNS resolution, connection refused).
        if (err.cause) {
            console.error("Underlying Cause:", err.cause);
        }

        if (err instanceof TypeError && err.message.includes('fetch failed')) {
            // Return a 503 Service Unavailable for network-related issues.
            return res.status(503).json({ message: "The AI service is temporarily unavailable due to a network issue. Please try again later." });
        }
        res.status(500).json({ message: "An unexpected error occurred while generating an answer. Please try again." });
    }
};

module.exports = { askDeepDive, getChatHistory, getUserCredits };