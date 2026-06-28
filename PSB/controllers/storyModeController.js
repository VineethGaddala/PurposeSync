const Groq = require("groq-sdk");
const AstroModel = require('../models/astroAPI_Model');
const ProfileModel = require('../models/profilesModel')
const Story = require('../models/storyModeModel');
const SYSTEM_INSTRUCTION = require('../utilities/prompts/storyModePrompt');
require('dotenv').config();

// Helper function to safely parse JSON that might be embedded in markdown or have extra text.
const safeJsonParse = (str) => {
    try {
        let jsonString = str;

        // 1. Attempt to extract JSON from markdown code fences.
        const match = jsonString.match(/```(json)?\s*([\s\S]*?)\s*```/);
        if (match && match[2]) {
            jsonString = match[2];
        }

        // 2. Find the first '{' and the last '}' to handle cases with leading/trailing text.
        const startIndex = jsonString.indexOf('{');
        const endIndex = jsonString.lastIndexOf('}');
        
        if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
            console.error("Could not find a valid JSON object within the AI response string.");
            console.error("Original AI response text for debugging:", str);
            return null;
        }

        jsonString = jsonString.substring(startIndex, endIndex + 1);

        // 3. Remove C-style comments, which are not valid in JSON but AIs sometimes add.
        jsonString = jsonString.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');

        // 4. Attempt to fix trailing commas, which are a common AI mistake.
        jsonString = jsonString.replace(/,\s*([}\]])/g, '$1');

        return JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse JSON from AI response:", e);
        console.error("Original AI response text for debugging:", str);
        // Also log the cleaned string that failed to parse for better debugging.
        if (typeof jsonString !== 'undefined') {
            console.error("Cleaned JSON string that failed parsing:", jsonString);
        }
        return null;
    }
};

// Initialize Groq
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY // Update env variable name
});


const generateStory = async(req, res) => {    
    try {
        const id = req.user.id;
        
        // 1. Check if story already exists for this user
        const existingStory = await Story.getStoryMode(id);
        if (existingStory && existingStory.storymode && existingStory.storymode.story_mode) {
            return res.status(200).json({ message: "Story already exists.", story: existingStory.storymode.story_mode });
        }


        // 1. Retrieve Astro Data
        const user = await AstroModel.getAstro1Data({ id });
        const personalInfo = await AstroModel.findOne({ id });
        if (!user) return res.status(404).json({ message: "Astro data not found. Please complete onboarding first." });

        // 2. Prepare AI Payload
        const aiPayload = {
            meta_info: { 
                name: req.user.fullname,
                DOB: personalInfo.dob,
                gender: personalInfo.gender,
                country: "India", // hard coded
                current_date: new Date().toISOString().split('T')[0],
            }, 
            d1: user.d1, 
            d9: user.d9, 
            shadbala: user.shadbala,
            yogas: user.yogas,
            vimsottari: user.vimsottari,
            transits: user.transits.positions,
            sade_sati: user.sade_sati,
            bhava_chalit: user.bhava_chalit,
            ashtakavarga: user.ashtakavarga,
        };


        // 3. Generate Story Narrative (Creative AI)
        const result = await groq.chat.completions.create({
            // model: "openai/gpt-oss-120b",
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "user",
                    content: `${SYSTEM_INSTRUCTION} \n\n\n\n\n ${JSON.stringify(aiPayload)}`, // groq suggests to combine system instructions within the user query 
                }
            ],
            temperature: 0.7,
            // reasoning_effort: "medium",
            // reasoning_format: "parsed",
            response_format: { type: "json_object" },
        }); 
        console.log(result.choices[0].message);
        const rawResponseText = result.choices[0].message.content;
        const storyData = safeJsonParse(rawResponseText);

        if (!storyData) {
            // The safeJsonParse function already logs the error details. story generated
            throw new Error("Failed to parse story data from AI. The response was not valid JSON.");
        }


        // 4. Save Story Content to its own column
        // This will UPSERT the story_content field in the story_mode table.
        await Story.saveStoryContent({ userId: id, storyContent: storyData });
        
        res.status(200).json({ message: "Story narrative generated successfully.", story: storyData });

    } catch(err) {
        console.error('Error generating Story Mode:', err);
        res.status(500).json({ message: "Server Error generating story." });
    }
}

// This new endpoint is the primary way to get the full, merged profile.
const getStory = async (req, res) => {
    try {
        const id = req.params.userId || req.user.id;
        const story_content = await Story.getStoryMode(id) || {};

        if (!story_content) {
            return res.status(404).json({ message: 'Profile not generated yet.' });
        }

        // Merge the two JSONB objects into the final structure for the frontend 
        const finalContent = {
            story_mode: story_content.storymode.story_mode || {},
            swot_analysis: story_content.storymode.swot_analysis, // strengths, weaknesses narratives from AI
            
        };
        
        res.status(200).json(finalContent);

    } catch (err) {
        console.error('Error getting story profile:', err);
        res.status(500).json({ message: "Server Error getting story profile." });
    }
};

module.exports = { generateStory, getStory };
