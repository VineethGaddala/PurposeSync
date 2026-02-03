const { GoogleGenerativeAI } = require("@google/generative-ai");
const crypto = require('crypto');
const AstroModel = require('../models/astroAPI_Model');
const ChatHistoryModel = require('../models/deepDiveHistoryModel'); // Ensure this model has the new methods
const { sendNotificationToUser } = require('../controllers/notificationController');
const SYSTEM_INSTRUCTION = require('../utilities/prompts/deepDivePrompt'); 
require('dotenv').config();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY2);
const model = genAI.getGenerativeModel({ 
    model: "gemini-robotics-er-1.5-preview", // Reverted to Flash (or Pro) as 'robotics' models are often experimental/limited
    systemInstruction: SYSTEM_INSTRUCTION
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

// --- 2. ASK NEW QUESTION (AND SAVE) ---
const askDeepDive = async (req, res) => {
    try {
        const id = req.user.id; 
        const { question } = req.body; 

        // 1. Validation
        if (!question) {
            return res.status(400).json({ message: "Please provide a question." });
        }

        // 2. [NEW] Fetch Previous Context (The Memory)
        // You need to add this method to your ChatHistoryModel
        // It should return a string of the last 3 'ai_memory_logs' joined together
        const previousContext = await ChatHistoryModel.getContext(id) || "No previous context. This is the first interaction.";

        // 3. Retrieve User's Personal & Astro Data from DB
        const user = await AstroModel.getAstro1Data({ id });
        if (!user ) {
            return res.status(404).json({ message: "Astrological data not found. Please calculate your chart first." });
        }
        const rawData = user;
        const personalInfo = await AstroModel.findOne({ id });
    
        const aiPayload = {
            meta_info: { 
                name: personalInfo.name,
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
            current_dasha: rawData.vimsottari.current_mahadasha, 
            transits: rawData.transits, 
            sade_sati: rawData.sade_sati,

            // 4. [NEW] Conversation Context
            conversation_context: previousContext
        };
        

        // 5. Construct the Final Prompt
        const finalPrompt = JSON.stringify({
            USER_QUESTION: question,
            FULL_ASTRO_PROFILE: aiPayload
        });

        // 6. Call Gemini
        const result = await model.generateContent(finalPrompt);
        const rawResponseText = result.response.text();

        // 7. [NEW] SPLIT LOGIC (Separate Answer from Memory Log)
        const splitMarker = "## MEMORY_LOG";
        let finalAnswerForUser = rawResponseText;
        let memoryToSave = `User asked: ${question}. AI Answered.`; // Fallback

        if (rawResponseText.includes(splitMarker)) {
            const parts = rawResponseText.split(splitMarker);
            finalAnswerForUser = parts[0].trim(); // The part user sees
            memoryToSave = parts[1].trim();       // The part DB stores for next time
        }


        // 8. Create an array of the 2 new messages for UI (Exclude Memory Log)
        const newMessages = [
            { id: crypto.randomUUID(), sender: 'user', text: question, timestamp: new Date() },
            { id: crypto.randomUUID(), sender: 'bot', text: finalAnswerForUser, timestamp: new Date() }
        ];

        // 9. Save Messages (Visual) AND Memory Log (Hidden)
        // You likely need to update addMessages to handle the 3rd argument 'memoryToSave'
        // OR create a separate call like ChatHistoryModel.saveContext(id, memoryToSave)
        await ChatHistoryModel.addMessages(id, newMessages, memoryToSave);

        // 10. [NEW] Send Push Notification to User
        await sendNotificationToUser(id, {
            title: 'Deep Dive Response Ready',
            body: `Your answer to: "${question}" is ready.`,
            url: '/deepdive/history' // Directs the user to their Deep Dive history
        });

        // 10. Return Clean Response to Frontend
        res.status(200).json({ 
            answer: finalAnswerForUser,
            status: "success"
        });

    } catch (err) {
        console.error("Deep Dive Error:", err);
        res.status(500).json({ message: "Failed to generate answer. Please try again." });
    }
};

module.exports = { askDeepDive, getChatHistory };