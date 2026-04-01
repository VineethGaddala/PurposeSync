const calculateTags = (user) => { //remove comment in production.
    
// const calculateTags = () => { //remove comment in testing
    // const user = require('./testUser.json'); //remove comment in testing

    // 1. DATA EXTRACTION (3-Chart Architecture)
    const bc = user.bhava_chalit || {}; 
    const d1 = user.d1 || {};          
    const d9 = user.d9 || {};          
    const shadbala = user.shadbala || {}; 
    const vimsottari = user.vimsottari || {};
    const lagna = parseInt(d1.La?.sign || null);
    console.log(lagna);


    const keyMap = { 'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me', 'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa' };
    const reverseMap = { 'Su':'Sun', 'Mo':'Moon', 'Ma':'Mars', 'Me':'Mercury', 'Ju':'Jupiter', 'Ve':'Venus', 'Sa':'Saturn' };

    // Identify Lagna Lord for strict Strength filtering
    const lagnaRulers = { 1: 'Mars', 2: 'Venus', 3: 'Mercury', 4: 'Moon', 5: 'Sun', 6: 'Mercury', 7: 'Venus', 8: 'Mars', 9: 'Jupiter', 10: 'Saturn', 11: 'Saturn', 12: 'Jupiter' };
    const myLagnaLord = lagnaRulers[lagna];

    // --- LAYER 1: FUNCTIONAL FILTER (BPHS Ch. 34) ---
    const getFunctionalNature = (planet, asc) => {
        /**
         * Functional Nature Codes:
         * B = Benefic (Positive influence for this specific Ascendant)
         * M = Malefic (Challenging influence for this specific Ascendant)
         * Y = Yoga Karaka (Most powerful beneficial planet, combining power of Angle and Trine)
         * N = Neutral
         */
        const functionalMap = {
            1: { Su: 'B', Mo: 'B', Ma: 'Y', Me: 'M', Ju: 'B', Ve: 'M', Sa: 'M' },
            2: { Su: 'N', Mo: 'M', Ma: 'M', Me: 'B', Ju: 'M', Ve: 'B', Sa: 'Y' },
            3: { Su: 'M', Mo: 'M', Ma: 'M', Me: 'B', Ju: 'M', Ve: 'B', Sa: 'B' },
            4: { Su: 'B', Mo: 'B', Ma: 'Y', Me: 'M', Ju: 'B', Ve: 'M', Sa: 'M' },
            5: { Su: 'B', Mo: 'M', Ma: 'Y', Me: 'N', Ju: 'B', Ve: 'M', Sa: 'M' },
            6: { Su: 'M', Mo: 'M', Ma: 'M', Me: 'B', Ju: 'M', Ve: 'B', Sa: 'B' },
            7: { Su: 'M', Mo: 'M', Ma: 'M', Me: 'B', Ju: 'M', Ve: 'B', Sa: 'Y' },
            8: { Su: 'B', Mo: 'B', Ma: 'B', Me: 'M', Ju: 'B', Ve: 'M', Sa: 'M' },
            9: { Su: 'B', Mo: 'M', Ma: 'B', Me: 'M', Ju: 'B', Ve: 'M', Sa: 'N' },
            10:{ Su: 'M', Mo: 'M', Ma: 'M', Me: 'B', Ju: 'M', Ve: 'Y', Sa: 'B' },
            11:{ Su: 'M', Mo: 'M', Ma: 'B', Me: 'B', Ju: 'M', Ve: 'Y', Sa: 'B' },
            12:{ Su: 'N', Mo: 'B', Ma: 'B', Me: 'M', Ju: 'B', Ve: 'M', Sa: 'M' }
        };
        const type = functionalMap[asc]?.[keyMap[planet]] || 'N';
        return type === 'Y' || type === 'B' ? 'Benefic' : 'Malefic';
    };

    // --- LAYER 2: STRENGTH SCORING (BPHS Ch. 27 & 28) ---
    const calculateStrength = (planet) => {
        const pKey = keyMap[planet]; // 'Su', 'Mo', etc.
        const pData = shadbala[planet]; // Accesses 'Sun', 'Moon', etc.
        
        // 1. RAW STRENGTH: Use 'percentage' as the base score
        // If percentage is 122.9, it means the planet is 22.9% above its required minimum.
        const rawShad = pData?.percentage || 0; 
        
        // 2. FRUITFULNESS (Ishta/Kashta)
        // Even a strong planet can be 'stressful' if 'bad' > 'good'.
        const fruitfulness = (pData?.good > pData?.bad) ? 1.1 : 0.9;

        // 3. D9 TRUTH FILTER (Validation Layer)
        // Confirms if physical D1 strength is internally supported in D9.
        const d9Dignity = d9[pKey]?.dignity === 'Exalted' ? 1.4 : 
                        (d9[pKey]?.dignity === 'Debilitated' ? 0.6 : 1.0);
        
        // 4. VARGOTTAMA CHECK: Double the weight (2.0x) per documentation
        const vargottamaMod = d1[pKey]?.sign === d9[pKey]?.sign ? 2.0 : 1.0;
        
        // Final Calculation
        console.log(`Calculating Strength for ${planet}: Raw=${rawShad}, Fruitfulness=${fruitfulness}, D9Dignity=${d9Dignity}, VargottamaMod=${vargottamaMod}`);
        return rawShad * fruitfulness * d9Dignity * vargottamaMod;
    };

    // --- LAYER 4: NAKSHATRA BRANDING (Mirror Library) ---
    const getNakshatraMirror = (nak) => {
        const library = {
            'Ashwini': { core: 'Rapid Trailblazer', shadow: 'Impatient Starter' },
            'Bharani': { core: 'Intense Producer', shadow: 'Burden Bearer' },
            'Krittika': { core: 'Sharp Analyst', shadow: 'Harsh Critic' },
            'Rohini': { core: 'Aesthetic Grower', shadow: 'Luxury Obsessed' },
            'Mrigashira': { core: 'Curious Searcher', shadow: 'Chronic Wanderer' },
            'Ardra': { core: 'Storm Breaker', shadow: 'Chaos Agent' },
            'Punarvasu': { core: 'Adaptive Restorer', shadow: 'Repetitive Spirit' },
            'Pushya': { core: 'Disciplined Nurturer', shadow: 'Rigid Protector' },
            'Ashlesha': { core: 'Strategic Penetrator', shadow: 'Manipulative Planner' },
            'Magha': { core: 'Traditional Authority', shadow: 'Ego-Driven Royal' },
            'Purva Phalguni': { core: 'Creative Relaxer', shadow: 'Pleasure Seeker' },
            'Uttara Phalguni': { core: 'Devoted Ally', shadow: 'Workaholic Fixer' },
            'Hasta': { core: 'Precision Craftsman', shadow: 'High-Anxiety Performer' },
            'Chitra': { core: 'Brilliant Architect', shadow: 'Shallow Perfectionist' },
            'Swati': { core: 'Independent Mover', shadow: 'Directionless Drifter' },
            'Vishakha': { core: 'Determined Achiever', shadow: 'Competitive Obsessive' },
            'Anuradha': { core: 'Loyal Networker', shadow: 'Secretive Strategist' },
            'Jyeshtha': { core: 'Protective Master', shadow: 'Power-Hungry Elder' },
            'Mula': { core: 'Radical Root-Breaker', shadow: 'Destructive Truth-Seeker' },
            'Purva Ashadha': { core: 'Confident Strategist', shadow: 'Over-Ambitious Rival' },
            'Uttara Ashadha': { core: 'Enduring Leader', shadow: 'Unyielding Stoic' },
            'Shravana': { core: 'Astute Listener', shadow: 'Information Hoarder' },
            'Dhanishta': { core: 'Rhythmic High-Achiever', shadow: 'Materialistic Driver' },
            'Shatabhisha': { core: 'Reclusive Healer', shadow: 'Socially Detached' },
            'Purva Bhadrapada': { core: 'Intense Visionary', shadow: 'Dark Idealist' },
            'Uttara Bhadrapada': { core: 'Deep Contemplator', shadow: 'Passive Dreamer' },
            'Revati': { core: 'Compassionate Guide', shadow: 'Boundless Escapist' }
        };
        return library[nak] || { core: 'Universal Soul', shadow: 'Identity Seeker' };
    };

    // --- HELPERS ---
    const getHouseLord = (houseNum, lagnaSign) => {
        const houseSign = ((lagnaSign + houseNum - 2) % 12) + 1;
        const signOwners = { 1: 'Mars', 2: 'Venus', 3: 'Mercury', 4: 'Moon', 5: 'Sun', 6: 'Mercury', 7: 'Venus', 8: 'Mars', 9: 'Jupiter', 10: 'Saturn', 11: 'Saturn', 12: 'Jupiter' };
        return signOwners[houseSign];
    };

    // --- HELPER: LIFE PHASE CALCULATION --- 
    const getCurrentMahadashaLord = (vimsottariData) => {
        const now = new Date();

        // Iterate over maha_dasha_1, maha_dasha_2, etc.
        for (const key in vimsottariData) {
            if (key.startsWith('maha_dasha_')) {
                const dasha = vimsottariData[key];
                const timeline = dasha.timeline;

                if (Array.isArray(timeline) && timeline.length > 0) {
                    const startDateStr = timeline[0].start;
                    const endDateStr = timeline[timeline.length - 1].end;

                    // Create Date objects for comparison. new Date("YYYY-MM") defaults to the 1st of the month.
                    const startDate = new Date(startDateStr);
                    
                    // To get the end of the end-month, we find the 0th day of the *next* month.
                    const [endYear, endMonth] = endDateStr.split('-').map(Number);
                    const endDate = new Date(endYear, endMonth, 0);

                    console.log(`Checking Dasha: ${dasha.lord} from ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`);
                    if (now >= startDate && now <= endDate) {
                        return dasha.lord; // e.g., "Jupiter"
                    }
                }
            }
        }
        return 'null'; // Fallback if no current dasha is found
    };

    // --- PROCESSING: MAPPING & FILTERING ---
    let swot = { strengths: [], weaknesses: [], learning: [], work: [], connections: [] };
    const categories = [
        { name: 'work', houses: [10] },
        { name: 'learning', houses: [4, 5] },
        { name: 'strengths', houses: [1, 9] },
        { name: 'connections', houses: [7, 11] }
    ];

    categories.forEach(cat => {
        // STEP A: Find all planets physically in these houses (Bhava Chalit)
        const occupants = Object.keys(keyMap).filter(p => cat.houses.includes(bc[keyMap[p]]?.house));
        
        // STEP B: Find the Lords of these houses (Guaranteed fallback)
        const lords = cat.houses.map(h => getHouseLord(h, lagna));
        
        // Combine and remove duplicates
        const relevantPlanets = [...new Set([...occupants, ...lords])];

        relevantPlanets.forEach(p => {
            const nature = getFunctionalNature(p, lagna); // Use Layer 1 Filter
            const totalStrength = calculateStrength(p);
            const branding = getNakshatraMirror(d1[keyMap[p]]?.nakshatra);

            // Layer 4 Branding Logic
            if (nature === 'Benefic' && totalStrength > 110) {
                swot[cat.name].push(`${branding.core} (Core Pillar)`);
            } else if (nature === 'Malefic' && totalStrength > 110) {
                swot.weaknesses.push(`${branding.shadow} (Shadow Power)`);
            } else if (totalStrength >= 90 && totalStrength <= 110) {
                swot[cat.name].push(`${branding.core} (Stable Foundation)`);
            } else {
                swot.weaknesses.push(`${branding.shadow} (Blind Spot)`);
            }
        });
    });


    // --- LIFE PHASE CALCULATION ---
    const phaseMap = { 'Saturn': "Building Foundations", 'Jupiter': "Rapid Growth", 'Mars': "Career Peak / Action", 'Sun': "Identity & Authority", 'Mercury': "Exploration & Learning", 'Venus': "Creative Flow & Comfort", 'Rahu': "Deep Transformation", 'Ketu': "Seeking Clarity", 'Moon': "Introspection & Healing" };
    const lordFullName = getCurrentMahadashaLord(vimsottari);

    // --- DEBUG LOGGING FOR TESTING --- Rapid Growth
    console.log(`--- SWOT TAGS GENERATION REPORT ---`);
    console.log(`Current Life Phase: ${phaseMap[lordFullName] || "Building Foundations"}`);
    
    Object.keys(swot).forEach(category => {
        if (swot[category].length > 0) {
            console.log(`[${category.toUpperCase()}]`);
            swot[category].forEach(tag => console.log(` - ${tag}`));
        } else {
            console.log(`[${category.toUpperCase()}] No tags generated.`);
        }
    });

    return {
        header_tags: {
            archetype: swot.work[0] || swot.strengths[0] || "The Seeker",
            current_life_phase_tag: phaseMap[lordFullName] || "Building Foundations"
        },
        swot_analysis: {
            strengths_tags: swot.strengths.slice(0, 4),
            weaknesses_tags: swot.weaknesses.slice(0, 4),
            learning_tags: swot.learning.slice(0, 4),
            work_tags: swot.work.slice(0, 4),
            connections_tags: swot.connections.slice(0, 4)
        }
    };
};

calculateTags(); // For testing purposes, we can call the function directly. In production, this will be called with user data as an argument.

module.exports = { calculateTags };