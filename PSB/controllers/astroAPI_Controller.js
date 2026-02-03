const AstroModel = require('../models/astroAPI_Model');
require('dotenv').config();
const axios = require('axios'); // Still needed for Shadbala/Vimsottari

// --- IMPORT LOCAL ENGINE ---
const { calculateAstroLogic } = require('../utilities/astro-engine/localEngine'); 

const { getThreeChapterTimeline } = require('../utilities/optimizedStorage/vimsottariCompress'); 
const { getCurrentTransits, calculateSadeSati } = require('../utilities/optimizedStorage/transitLogic');
const { getOptimizeShadbala } = require('../utilities/optimizedStorage/shadbala');
const { optimizeChartData } = require('../utilities/optimizedStorage/d1Compress');
const { optimizeD9Data } = require('../utilities/optimizedStorage/d9Compress');
const { optimizeYogas } = require('../utilities/optimizedStorage/yogas');
const { optimizeBhavaData } = require('../utilities/optimizedStorage/bhavaChalith');

// Helper for retries (for External APIs only)
const callApiWithRetry = async (apiCallFunction, maxRetries = 3, initialDelay = 1200) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await apiCallFunction(); 
        } catch (error) {
            if (error.response && error.response.status === 429 && i < maxRetries - 1) {
                const delay = initialDelay * Math.pow(2, i);
                console.warn(`[API Rate Limit] Retrying in ${delay / 1000}s...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
};

const callAPI = async (req, res) => {
    try {
        const id = req.user.id;
        const userDetails = await AstroModel.findOne({ id });

        // --- 1. PRE-FLIGHT CHECK ---
        const existingAstroData = await AstroModel.getAstro1Data({ id });
        if (existingAstroData) {
            return res.status(200).json({ message: "Data already exists." });
        }

        if (!userDetails || !userDetails.dob || !userDetails.tob || !userDetails.longitude || !userDetails.latitude) {
            return res.status(400).json({ message: 'Missing required user details.' });
        }

        // --- 2. PREPARE INPUTS ---
        const { dob, tob, longitude, latitude } = userDetails;
        
        // Format for FreeAstrologyAPI
        const dateOfBirth = new Date(dob);
        const [hours, minutes] = tob.split(':').map(Number);
        
        const freeApiPayload = {
            "year": dateOfBirth.getFullYear(),
            "month": dateOfBirth.getMonth() + 1,
            "date": dateOfBirth.getDate(),
            "hours": hours,
            "minutes": minutes,
            "seconds": 0,
            "latitude": parseFloat(latitude),
            "longitude": parseFloat(longitude),
            "timezone": 5.5,
            "settings": { "ayanamsha": "lahiri", "language": "en" }
        };

        // Format for Local Engine
        const tz = userDetails.timezone ? parseFloat(userDetails.timezone) : 5.5; 
        const dateObj = new Date(dob);
        // Date Fix for Timezone shifts
        const localDateObj = new Date(dateObj.getTime() + (tz * 60 * 60 * 1000));
        const year = localDateObj.getUTCFullYear();
        const month = String(localDateObj.getUTCMonth() + 1).padStart(2, '0');
        const day = String(localDateObj.getUTCDate()).padStart(2, '0');
        const localDateString = `${year}-${month}-${day}`; 

        const psEnginePayload = {
            dateString: localDateString,
            timeString: tob,
            lat: parseFloat(latitude),
            lng: parseFloat(longitude),
            timezone: tz
        };

        // --- 3. EXECUTE CALCULATIONS ---
        console.log("Starting calculations...");

        // A. Start Local Engine (Direct Function Call)
        // No Axios, No Network, No Timeout issues.
        console.log("🚀 Running Local Engine Logic...");
        let engineData;
        try {
            engineData = await calculateAstroLogic(psEnginePayload);
            console.log("✅ Local Engine Finished.");
        } catch (engineError) {
             throw new Error("Local Engine Calculation Failed: " + engineError.message);
        }

        // B. Call Shadbala (External API)
        console.log("Fetching Shadbala...");
        let shadbalaRes = { data: {} };
        try {
            shadbalaRes = await callApiWithRetry(() => axios.post('https://json.freeastrologyapi.com/shadbala/summary', freeApiPayload, {
                headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ASTRO_API_KEY }
            }));
        } catch (err) {
            console.error("❌ Shadbala Failed (Skipping):", err.message);
        }

        // C. Call Vimsottari (External API)
        console.log("Fetching Vimsottari...");
        let vimsottariRes = { data: {} };
        try {
            vimsottariRes = await callApiWithRetry(() => axios.post('https://json.freeastrologyapi.com/vimsottari/maha-dasas-and-antar-dasas', freeApiPayload, {
                headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ASTRO_API_KEY }
            }));
        } catch (err) {
            console.error("❌ Vimsottari Failed (Skipping):", err.message);
        }

        console.log("✅ All Data Gathered.");

        // --- 4. PROCESS RESPONSE DATA ---
        // Note: engineData is now the direct object, not 'res.data.data'
        
        const optimizedVimsottari = vimsottariRes.data ? getThreeChapterTimeline(vimsottariRes.data) : [];
        const optimizeShadbala = shadbalaRes.data ? getOptimizeShadbala(shadbalaRes.data) : {};
        
        // Safety checks for engine data
        const optimized1 = engineData.charts ? optimizeChartData(engineData.charts.d1) : {};
        const optimized9 = engineData.charts ? optimizeD9Data(engineData.charts.d9) : {};
        const optimizedBhava = engineData.bhava_chalit ? optimizeBhavaData(engineData.bhava_chalit) : {};
        const optimizedYogas = engineData.yogas ? optimizeYogas(engineData.yogas) : {};
        const ashtakavarga = engineData.strengths ? engineData.strengths.ashtakavarga : [];

        // --- 5. CALCULATE TRANSITS ---
        const transitInfo = getCurrentTransits() || {};
        const natalMoonSign = engineData.charts && engineData.charts.d1.Mo ? engineData.charts.d1.Mo.sign : 0;
        const currentSaturnSign = transitInfo.positions.Saturn || 0;
        const sadeSatiStatus = calculateSadeSati(natalMoonSign, currentSaturnSign) || 'Unknown';

        // --- 6. CONSTRUCT FINAL DB OBJECT ---
        const finalAstroData = {
            d1: optimized1,
            d9: optimized9,
            bhava_chalit: optimizedBhava,
            yogas: optimizedYogas,
            ashtakavarga: ashtakavarga,
            shadbala: optimizeShadbala,
            vimsottari: optimizedVimsottari,
            transits: {
                positions: transitInfo.positions || {},
                expires_at: transitInfo.expires_at || null
            },
            sade_sati: sadeSatiStatus,
            meta: engineData.meta || {}
        };

        // --- 7. SAVE TO DB --- 
        await AstroModel.insertAstroData({ id: id, astroData: finalAstroData });
        
        res.status(200).json({ message: 'Astrological data generated successfully.' });

    } catch (err) {
        console.error('[Controller Error]', err.message);
        res.status(500).json({ message: err.message });
    }
}

module.exports = { callAPI };