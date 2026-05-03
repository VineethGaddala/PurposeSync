// controllers/chatController.js
const AstroModel = require('../models/astroAPI_Model');
const { getCurrentTransits, calculateSadeSati } = require('../utilities/transitLogic');

const handleChatSession = async (req, res) => {
    try {
        const id = req.user.id;
        const user = await AstroModel.getAstro1Data({ id });

        // --- THE LEASE CHECK LOGIC ---
        
        const today = new Date();
        const expiryDate = new Date(user.astro1.transits.expires_at);
        
        // Define variables to hold the data we will send to Gemini
        let activeTransits = user.astro1.transits.positions;
        let activeSadeSati = user.astro1.sade_sati;

        // CHECK: Is the lease expired?
        if (today >= expiryDate) {
            
            // 1. Get Fresh Data
            const newData = getCurrentTransits(); // Returns new positions & new date
            
            // 2. Recalculate Sade Sati (since Saturn might have moved)
            const newSadeSati = calculateSadeSati(user.astro1.d1.Moon.sign, newData.positions.Saturn);

            // 3. Update Local Variables (for immediate use)
            activeTransits = newData.positions;
            activeSadeSati = newSadeSati;

            // 4. Update Database (Run in background, don't await/block the user)
            // Fire-and-forget: start the update but don't wait for it to complete.
            AstroModel.updateAstroData({ 
                id, 
                astroData: {
                    transits: { positions: newData.positions, expires_at: newData.expires_at },
                    sade_sati: newSadeSati
                }
            }).catch(err => console.error(`[BG Update Failed] for user ${id}:`, err));
        } 
        

        // --- PROCEED TO CALL GEMINI ---
        
        const contextPayload = {
            static_profile: {
                d1: user.astro1.d1,
                d9: user.astro1.d9,
                shadbala: user.astro1.shadbala,
                vimsottari: user.astro1.vimsottari
            },
            current_weather: {
                date:today,
                note: "the transits and sade_sati provided here are as on this date",
                transits: activeTransits, // This is guaranteed fresh
                sade_sati: activeSadeSati
            }
        };

        // Call your Gemini Logic here...
        // const aiResponse = await generateAIResponse(..., contextPayload);

        res.json({ message: "Context Ready", context: contextPayload });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Chat Error" });
    }
};

module.exports = { handleChatSession };