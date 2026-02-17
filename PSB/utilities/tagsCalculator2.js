const calculateTags = (user) => {
    // 1. SAFE DATA EXTRACTION
    const d = user.d1 || {}; 
    const shadbala = user.shadbala || {}; 
    const vimsottari = user.vimsottari || {}; 
    
    const keyMap = {
        'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me', 
        'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa', 
        'Rahu': 'Ra', 'Ketu': 'Ke', 'Ascendant': 'La', 'Lagna': 'La'
    };

    const REQUIRED_STRENGTH = {
        Sun: 6.5, Moon: 6.0, Mars: 5.0, Mercury: 7.0, Jupiter: 6.5, Venus: 5.5, Saturn: 5.0
    };

    // --- HELPER FUNCTIONS ---
    const getElement = (signNum) => {
        const s = parseInt(signNum || 1);
        if ([1, 5, 9].includes(s)) return 'Fire';
        if ([2, 6, 10].includes(s)) return 'Earth';
        if ([3, 7, 11].includes(s)) return 'Air';
        if ([4, 8, 12].includes(s)) return 'Water';
        return 'Water';
    };

    const getConjunction = (planetName) => {
        const pKey = keyMap[planetName];
        const pSign = d[pKey]?.sign;
        if (!pSign) return [];
        let conj = [];
        for (let pName in keyMap) {
            const otherKey = keyMap[pName];
            if (pName !== planetName && ['Ascendant', 'Rahu', 'Ketu'].indexOf(pName) === -1) {
                if (d[otherKey]?.sign === pSign) conj.push(pName);
            }
        }
        return conj;
    };

    // --- NEW LOGIC: FUNCTIONAL NATURE (The "Lagna Correction") ---
    const ascSign = parseInt(d.La?.sign || 1);
    
    // Multipliers based on Ascendant (Good planets get boosted, Bad ones get dampened)
    // 1=Aries, 10=Capricorn, etc.
    const getFunctionalModifier = (planet, asc) => {
        const map = {
            // Aries
            1: { Sun: 1.2, Mars: 1.2, Jup: 1.2, Sat: 0.8, Mer: 0.8, Ven: 0.9, Moon: 1.0 },
            // Taurus
            2: { Sat: 1.3, Ven: 1.2, Mer: 1.1, Jup: 0.7, Mars: 0.7, Sun: 0.9, Moon: 1.0 },
            // Gemini
            3: { Mer: 1.2, Ven: 1.2, Sat: 1.1, Mars: 0.7, Jup: 0.8, Sun: 0.9, Moon: 1.0 },
            // Cancer
            4: { Moon: 1.2, Mars: 1.2, Jup: 1.2, Sat: 0.7, Mer: 0.8, Ven: 0.8, Sun: 1.1 },
            // Leo
            5: { Sun: 1.3, Mars: 1.2, Jup: 1.2, Sat: 0.7, Ven: 0.8, Mer: 0.9, Moon: 1.0 },
            // Virgo
            6: { Mer: 1.3, Ven: 1.2, Sat: 1.1, Mars: 0.7, Jup: 0.8, Moon: 0.9, Sun: 0.9 },
            // Libra
            7: { Ven: 1.2, Sat: 1.3, Mer: 1.1, Sun: 0.7, Mars: 0.7, Jup: 0.8, Moon: 0.9 },
            // Scorpio
            8: { Mars: 1.2, Jup: 1.2, Moon: 1.2, Mer: 0.7, Ven: 0.8, Sat: 0.8, Sun: 1.2 },
            // Sagittarius
            9: { Jup: 1.3, Mars: 1.2, Sun: 1.2, Ven: 0.7, Mer: 0.7, Sat: 0.9, Moon: 1.0 },
            // Capricorn (YOU)
            10: { Ven: 1.3, Sat: 1.2, Mer: 1.1, Mars: 0.7, Jup: 0.7, Sun: 0.8, Moon: 0.9 },
            // Aquarius
            11: { Ven: 1.3, Sat: 1.2, Mer: 1.0, Jup: 0.8, Mars: 0.7, Sun: 0.7, Moon: 0.9 },
            // Pisces
            12: { Jup: 1.2, Mars: 1.2, Moon: 1.2, Mer: 0.6, Ven: 0.8, Sat: 0.9, Sun: 1.0 }
        };
        return map[asc]?.[planet] || 1.0;
    };

    // --- SECTION A: RANKING (Using Functional Modifiers) ---
    const planetsList = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    
    const weightedPlanets = planetsList.map(p => {
        const pData = shadbala[p] || shadbala[keyMap[p]];
        const rawScore = pData?.score || pData?.total || 0; 
        const functionalMod = getFunctionalModifier(p, ascSign);
        
        // The Formula: (Raw / Required) * FunctionalModifier
        // Example: Your Sun (High Raw) * 0.8 (Bad for Cap) = Lower Rank
        const ratio = (rawScore / REQUIRED_STRENGTH[p]) * functionalMod;    
        
        return { name: p, ratio: ratio, raw: rawScore };
    }).sort((a, b) => b.ratio - a.ratio); 

    const strongP1 = weightedPlanets[0]; 
    const strongP2 = weightedPlanets[1];
    const strongP3 = weightedPlanets[2];
    const strongP4 = weightedPlanets[3];

    // Weakest
    const weakP1 = weightedPlanets[weightedPlanets.length - 1];
    const weakP2 = weightedPlanets[weightedPlanets.length - 2];
    const weakP3 = weightedPlanets[weightedPlanets.length - 3];
    const weakP4 = weightedPlanets[weightedPlanets.length - 4];


    // --- SECTION B: WORK TAGS (Lagna & House Aware) ---
    let workTags = [];
    
    const ascElement = getElement(ascSign);
    const marsSign = d.Ma?.sign;
    const satSign = d.Sa?.sign;

    // 1. Archetype (Correction for "Leader")
    // If Sun is strong but functionally bad (multiplier < 1), we don't call them "Natural Leader"
    const sunMod = getFunctionalModifier('Sun', ascSign);

    if (marsSign === satSign) workTags.push("Disciplined Strategist");
    else if (strongP1.name === 'Mars') workTags.push("High-Octane Doer");
    else if (strongP1.name === 'Saturn') workTags.push("System Architect"); // Better for Cap
    else if (strongP1.name === 'Mercury') workTags.push("Rapid Processor");
    else if (strongP1.name === 'Jupiter') workTags.push("Visionary Planner");
    else if (strongP1.name === 'Sun' && sunMod >= 1.0) workTags.push("Natural Leader");
    else if (strongP1.name === 'Sun' && sunMod < 1.0) workTags.push("Authority Challenger"); // Corrected
    else if (strongP1.name === 'Venus') workTags.push("Creative Diplomat");
    else workTags.push("Intuitive Creator"); 

    // 2. Pace (Lagna Correction)
    if (ascElement === 'Earth') workTags.push("Steady Anchor"); // For Capricorn
    else if (ascElement === 'Fire') workTags.push("Rapid Executor");
    else if (ascElement === 'Air') workTags.push("Flow State Worker");
    else workTags.push("Adaptive Mover");

    // 3. Role (House Correction)
    // Check if key planets are in "Hidden Houses" (6, 8, 12)
    const strongHouse = d[keyMap[strongP1.name]]?.house;
    
    if ([6, 8, 12].includes(strongHouse)) workTags.push("Behind-the-Scenes Strategist");
    else if (d.Ra?.house === 10) workTags.push("Disruptive Innovator");
    else if (d.Su?.house === 10 || d.Ma?.house === 10) workTags.push("Commanding Leader");
    else workTags.push("Collaborative Partner");

    // 4. Nakshatra (Unchanged)
    const nakshatraMap = {
        'Ashwini': 'Initiator', 'Bharani': 'Incubator', 'Krittika': 'Cutter',
        'Rohini': 'Grower', 'Mrigashira': 'Searcher', 'Ardra': 'Storm-Breaker',
        'Punarvasu': 'Renewer', 'Pushya': 'Nurturer', 'Ashlesha': 'Entangler',
        'Magha': 'Royal', 'Purva Phalguni': 'Enjoyer', 'Uttara Phalguni': 'Helper',
        'Hasta': 'Craftsman', 'Chitra': 'Architect', 'Swati': 'Independent',
        'Vishakha': 'Goal-Fixer', 'Anuradha': 'Loyal Ally', 'Jyeshtha': 'Elder',
        'Mula': 'Root-Breaker', 'Purva Ashadha': 'Invincible', 'Uttara Ashadha': 'Unstoppable',
        'Shravana': 'Listener', 'Dhanishta': 'Rhythm-Keeper', 'Shatabhisha': 'Healer',
        'Purva Bhadrapada': 'Visionary', 'Uttara Bhadrapada': 'Deep Diver', 'Revati': 'Shepard'
    };
    const moonNak = d.Mo?.nakshatra;
    workTags.push(nakshatraMap[moonNak] || "Universal Adapter");


    // --- SECTION C: LEARNING TAGS (House Aware) ---
    let learningTags = [];
    const merElement = getElement(d.Me?.sign);
    const moonHouse = d.Mo?.house;

    // 1. Social Setting (The Fix for "Group Learner")
    // If Moon/Mercury is in 6/8/12, they prefer solitude, even if Element is Air
    if ([6, 8, 12].includes(moonHouse) || [6, 8, 12].includes(d.Me?.house)) {
        learningTags.push("Solitary Researcher");
    } else if (['Fire', 'Air'].includes(merElement)) {
        learningTags.push("Group Learner");
    } else {
        learningTags.push("Self-Taught");
    }

    // 2. Input Style
    const ascNak = d.La?.nakshatra || "";
    if ((ascNak && ascNak.includes('Shravana')) || moonNak?.includes('Shravana')) learningTags.push("Auditory Learner");
    else if (merElement === 'Fire') learningTags.push("Visual Learner");
    else if (merElement === 'Earth') learningTags.push("Text-Based Learner");
    else learningTags.push("Kinesthetic Doer"); 

    // 3. Process
    if (ascElement === 'Earth' || strongP1.name === 'Saturn') learningTags.push("Structured Step-by-Step");
    else if (strongP1.name === 'Jupiter') learningTags.push("Conceptual Abstract");
    else learningTags.push("Experimental");

    // 4. Superpower
    const merHouse = d.Me?.house || 1;
    if ([6, 8, 12].includes(merHouse)) learningTags.push("Deep Diver");
    else if ([1, 5, 9].includes(merHouse)) learningTags.push("Fast Absorber");
    else if ([2, 6, 10].includes(merHouse)) learningTags.push("Practical Applier");
    else learningTags.push("Networked Connector");


    // --- SECTION D: STRENGTHS (Functional Modifiers) ---
    // Update Maps to be more accurate
    const strengthsMap = {
        Sun: { standard: "Charismatic", withSaturn: "Authoritative" },
        Mars: { standard: "Decisive", withSaturn: "Disciplined" },
        Mercury: { standard: "Analytical", withSun: "Intellectual" },
        Jupiter: { standard: "Wise", withMars: "Crusader" },
        Venus: { standard: "Creative", withSaturn: "Artistic Structure" },
        Saturn: { standard: "Resilient", withMars: "Tenacious" }, // Changed 'Patient' to 'Resilient'
        Moon: { standard: "Empathetic", withSaturn: "Stoic" }
    };

    const getNuancedTag = (planetName) => {
        let tag = strengthsMap[planetName].standard;
        const conj = getConjunction(planetName);
        if (conj.includes('Saturn') && planetName !== 'Saturn') tag = strengthsMap[planetName].withSaturn || tag;
        return tag;
    };

    const finalStrengths = [
        getNuancedTag(strongP1.name),
        strengthsMap[strongP2.name].standard,
        strengthsMap[strongP3.name].standard,
        strengthsMap[strongP4.name].standard
    ];

// --- SECTION E: WEAKNESSES (Universal Dominance Fix) ---
    
    // 1. Primary Weakness (Lagna Aware)
    let weak1 = "";
    const lagnaElement = getElement(d.La?.sign); 
    
    if (weakP1.name === 'Saturn') {
        if (lagnaElement === 'Earth') weak1 = "Prone to Anxiety"; 
        else if (lagnaElement === 'Air') weak1 = "Inconsistent Focus";
        else weak1 = "Structure-Averse"; 
    } 
    else if (weakP1.name === 'Jupiter') {
        if (lagnaElement === 'Earth') weak1 = "Skeptical of Optimism"; 
        else weak1 = "Over-Extending";
    }
    else {
        const wMap = { Sun: "Ego Sensitive", Mars: "Conflict-Avoidant", Moon: "Over-Logical", Mercury: "Detail-Blind", Venus: "Rough Edges" };
        weak1 = wMap[weakP1.name] || "Seeking Balance";
    }

    // 2. Secondary Weakness (Standard)
    const wMapStandard = { 
        Sun: "Ego Sensitive", Mars: "Impatience", Mercury: "Overthinking", 
        Jupiter: "Over-Extending", Venus: "Indulgence", Saturn: "Rigidity", Moon: "Moodiness" 
    };
    
    // 3. Blind Spot (The Universal Dominance Logic)
    let blindSpot = "Balanced View";
    
    // Collect the Top 4 Influences (Ascendant + Top 3 Planets)
    const dominantElements = [
        lagnaElement, // The Body
        getElement(d[keyMap[strongP1.name]]?.sign),
        getElement(d[keyMap[strongP2.name]]?.sign),
        getElement(d[keyMap[strongP3.name]]?.sign)
    ];

    // Count frequency
    const counts = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
    dominantElements.forEach(e => counts[e] = (counts[e] || 0) + 1);

    // LOGIC A: Check for MISSING Elements (The "Gap")
    if (counts.Earth === 0) blindSpot = "Practicality Gap";
    else if (counts.Water === 0) blindSpot = "Emotional Detachment";
    else if (counts.Fire === 0) blindSpot = "Initiative Lag";
    else if (counts.Air === 0) blindSpot = "Adaptability Issue";

    // LOGIC B: Check for EXCESS (The "Overdose") - This Overrides Gaps
    // If 3 or more out of 4 are the same element, that is the defining struggle.
    
    if (counts.Fire >= 3) {
        blindSpot = "Burnout / Impatience"; // Too much Fire
    } else if (counts.Air >= 3) {
        blindSpot = "Analysis Paralysis"; // Too much Air
    } else if (counts.Water >= 3) {
        blindSpot = "Over-Sensitivity"; // Too much Water
    } else if (counts.Earth >= 3) {
        blindSpot = "Cynicism / Rigidity"; // Too much Earth (Your Case)
    }

    const finalWeaknesses = [
        weak1,
        wMapStandard[weakP2.name], // Weakest Planet
        wMapStandard[weakP3.name], // 2nd Weakest
        blindSpot
    ];

    // --- SECTION F: LIFE PHASE (TIMING) ---
    // Calculates the current "Season" of life based on Vimshottari Dasha
    
    let currentLord = 'Saturn'; // Default fallback
    
    // 1. Try to get explicit current lord from DB
    if (vimsottari.current_antardasha && vimsottari.current_antardasha.lord) {
        currentLord = vimsottari.current_antardasha.lord;
    } else if (vimsottari.current_antardasha_lord) {
        currentLord = vimsottari.current_antardasha_lord;
    }
    
    // 2. Precise Timeline Traversal (If timeline data exists)
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const todayStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}`; // e.g., "2026-02"
    
    for (const key in vimsottari) {
        // Check if this key holds a timeline array (e.g., Mahadasha object)
        if (vimsottari[key] && Array.isArray(vimsottari[key].timeline)) {
            for (const sub of vimsottari[key].timeline) {
                // Check if today falls within this period
                if (todayStr >= sub.start && todayStr <= sub.end) {
                    // Some APIs call it 'sub', some 'lord'
                    currentLord = sub.sub || sub.lord || currentLord;
                }
            }
        }
    }

    // 3. Normalize Name (Map 'Sa' -> 'Saturn')
    const reverseMap = { 
        'Su':'Sun', 'Mo':'Moon', 'Ma':'Mars', 'Me':'Mercury', 
        'Ju':'Jupiter', 'Ve':'Venus', 'Sa':'Saturn', 'Ra':'Rahu', 'Ke':'Ketu' 
    };
    // Ensure we have the full name
    const lordName = reverseMap[currentLord] || (keyMap[currentLord] ? currentLord : reverseMap[keyMap[currentLord]] || currentLord);

    // 4. Map Lord to Psychological Phase
    const phaseMap = {
        'Saturn': "Building Foundations", // Hard work, structure
        'Jupiter': "Rapid Growth",        // Wisdom, expansion
        'Mars': "Career Peak / Action",   // High energy, drive
        'Sun': "Identity & Authority",    // Recognition, ego
        'Mercury': "Exploration & Learning", // Business, skills
        'Venus': "Creative Flow & Comfort", // Relationships, luxury
        'Rahu': "Deep Transformation",    // Obsession, change
        'Ketu': "Seeking Clarity",        // Detachment, spirituality
        'Moon': "Introspection & Healing" // Emotional depth
    };
    
    const currentPhase = phaseMap[lordName] || "Building Foundations";

    return {
        header_tags: {
            archetype: workTags[0],
            // power_planet: strongP1.name, // need more accuracy before adding this
            // elemental_balance: `${ascElement} Dominant`, // need more accuracy before adding this
            current_life_phase_tag: currentPhase
        },
        swot_analysis: {
            strengths_tags: finalStrengths,
            weaknesses_tags: finalWeaknesses,
            learning_tags: learningTags,
            work_tags: workTags
        }
    };
};

module.exports = { calculateTags };