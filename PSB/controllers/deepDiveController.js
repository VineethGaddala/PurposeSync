const OpenAI = require('openai');
const crypto = require('crypto');
const AstroModel = require('../models/astroAPI_Model');
const ChatHistoryModel = require('../models/deepDiveHistoryModel'); // Ensure this model has the new methods
const { sendNotificationToUser } = require('../controllers/notificationController');
const SYSTEM_INSTRUCTION = require('../utilities/prompts/deepDivePrompt'); 
require('dotenv').config();

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.DEEP_SEEK_DD,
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

        // 3. Retrieve User's Personal & Astro Data from DB and check before initializing AI
        const user = await AstroModel.getAstro1Data({ id });
        if (!user ) {
            return res.status(404).json({ message: "Astrological data not found. Please calculate your chart first." });
        }

        // 2. [MODIFIED] Fetch Previous Conversation History (Sliding Window)
        // Fetches the most recent 10 messages (5 user/bot pairs) to create a conversational context.
        const fullHistory = await ChatHistoryModel.getHistory(id);
        const conversationHistory = fullHistory ? fullHistory.slice(-10) : []; 
        const historyMessages = conversationHistory.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
        }));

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
        };
        

        // 5. Construct the Final Prompt
        const userPromptContent = JSON.stringify({
            USER_QUESTION: question,
            FULL_ASTRO_PROFILE: aiPayload
        });

        // 6. Call OpenRouter
        const messages = [
            { role: 'system', content: SYSTEM_INSTRUCTION },
            ...historyMessages,
            { role: 'user', content: userPromptContent }
        ];

        const completion = await openai.chat.completions.create({
            model: 'google/gemini-3-flash-preview',
            messages: messages,
            stream: false,
        });

        const finalAnswerForUser = completion.choices[0].message.content;

        // 8. Create an array of the 2 new messages for UI
        const newMessages = [
            { id: crypto.randomUUID(), sender: 'user', text: question, timestamp: new Date() },
            { id: crypto.randomUUID(), sender: 'bot', text: finalAnswerForUser, timestamp: new Date() }
        ];

        // 9. [MODIFIED] Save the new messages to the history. await openai.chat.completions
        // The model method `addMessages` now just needs to append the new messages.
        await ChatHistoryModel.addMessages(id, newMessages);

        // 10. Send Push Notification to User
        await sendNotificationToUser(id, {
            title: 'Deep Dive Response Ready',
            body: `Your answer to: "${question}" is ready.`,
            url: 'https://purposesync.onrender.com/user/AssistantChat' // Directs the user to their Deep Dive history
        });

        // 11. Return Clean Response to Frontend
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