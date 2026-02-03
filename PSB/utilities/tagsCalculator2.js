
const calculateTags = (user) => {
    // 1. SAFE DATA EXTRACTION
    const d1 = user.d1 || {};
    const shadbala = user.shadbala || {};
    const vimsottari = user.vimsottari || {};

    const keyMap = {
        'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me', 
        'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa', 
        'Rahu': 'Ra', 'Ketu': 'Ke', 'Ascendant': 'La', 'Lagna': 'La'
    };

    // --- HELPER FUNCTIONS ---

    const getPlanet = (name) => {
        const key = keyMap[name];
        return d1[key] || {}; 
    };

    const getSign = (name) => {
        return getPlanet(name).sign || 1; 
    };

    const getHouse = (name) => {
        return getPlanet(name).house || 1;
    };

    const getNakshatra = (name) => {
        return getPlanet(name).nakshatra || "";
    };

    const getStrength = (name) => {
        const pData = shadbala[name] || shadbala[keyMap[name]];
        if (pData && pData.percentage !== undefined) {
            return parseFloat(pData.percentage);
        }
        return 0;
    };

    const getElement = (signNum) => {
        const s = parseInt(signNum);
        if ([1, 5, 9].includes(s)) return 'Fire';
        if ([2, 6, 10].includes(s)) return 'Earth';
        if ([3, 7, 11].includes(s)) return 'Air';
        if ([4, 8, 12].includes(s)) return 'Water';
        return 'Water';
    };


    // --- 2. CALCULATE TAGS (LOGIC V2) ---

    // --- SECTION A: WORK TAGS ---
    let workTags = [];
    
    // Segment 1: The Engine (Speed vs Consistency)
    const marsSign = getSign('Mars');
    const ascSign = getSign('Ascendant');
    const ascElement = getElement(ascSign);

    // *FIX: If Lagna is Earth (Capricorn/Taurus/Virgo), they are steady, even if Mars is fast.*
    if (ascElement === 'Earth') {
        workTags.push("Steady Anchor");
    } else if (getElement(marsSign) === 'Fire' || getElement(marsSign) === 'Air') {
        workTags.push("Rapid Executor");
    } else {
        workTags.push("Flow State Worker");
    }

    // Segment 2: The Role (Authority)
    const sunStr = getStrength('Sun');
    const satStr = getStrength('Saturn');
    
    // *FIX: Check for Rahu in 10th for 'Rebel'*
    const rahuHouse = getHouse('Rahu');
    
    if (rahuHouse === 10) {
        workTags.push("Rebel Disruptor");
    } else if (sunStr > satStr && sunStr > 110) {
        workTags.push("Commanding Leader");
    } else if (satStr > 115) { 
        workTags.push("Service-Oriented");
    } else {
        workTags.push("Collaborative Partner");
    }

    // Segment 3: The Focus (Perspective)
    const merStr = getStrength('Mercury');
    const jupStr = getStrength('Jupiter');
    const ascNak = getNakshatra('Ascendant');
    
    // *FIX: Virgo/Capricorn influence = Process/Detail*
    if (ascElement === 'Earth' || getSign('Mercury') === 6) { 
         workTags.push("Detail Architect");
    } else if (jupStr > merStr) {
        workTags.push("Big Picture Thinker");
    } else {
        workTags.push("Process Master");
    }

    // Segment 4: The Drive (Motivation)
    const ketuHouse = getHouse('Ketu');
    const moonElement = getElement(getSign('Moon'));

    // *FIX: Ketu in 10th = Detachment/System over People*
    if (ketuHouse === 10) {
        workTags.push("System-Optimizer"); // Custom Tag
    } else if (ascElement === 'Earth') {
        workTags.push("Stability-Seeker");
    } else if (moonElement === 'Fire') {
        workTags.push("Impact-Driven");
    } else if (moonElement === 'Air' || moonElement === 'Water') {
        workTags.push("People-Focused");
    } else {
        workTags.push("Goal-Oriented");
    }


    // --- SECTION B: LEARNING TAGS ---
    let learningTags = [];

    // Segment 1: Input (Senses)
    const merElement = getElement(getSign('Mercury'));
    const moonNak = getNakshatra('Moon');

    // *FIX: Nakshatra Check for Shravana (The Ear)*
    if (ascNak.includes('Shravana') || moonNak.includes('Shravana')) {
        learningTags.push("Auditory Learner");
    } else if (merElement === 'Fire') {
        learningTags.push("Visual Learner");
    } else if (merElement === 'Earth') {
        learningTags.push("Text-Based Learner");
    } else {
        learningTags.push("Kinesthetic Doer"); 
    }

    // Segment 2: Process
    // *FIX: Earth Lagna = Structured*
    if (ascElement === 'Earth' || satStr > jupStr) {
        learningTags.push("Step-by-Step");
    } else {
        learningTags.push("Conceptual Abstract");
    }

    // Segment 3: Scope
    // *FIX: Rahu/Ketu in 1st/10th often obsesses over niches*
    if (rahuHouse === 1 || rahuHouse === 10) {
        learningTags.push("Deep Specialist");
    } else {
        const mSign = parseInt(getSign('Mercury'));
        if ([2, 5, 8, 11].includes(mSign)) learningTags.push("Deep Specialist");
        else if ([3, 6, 9, 12].includes(mSign)) learningTags.push("Variety Generalist");
        else learningTags.push("Systemic Connector");
    }

    // Segment 4: Setting
    const marsHouse = getHouse('Mars');
    
    // *FIX: 12th House Mars/Saturn = Solitude*
    if (marsHouse === 12 || getHouse('Saturn') === 12) {
        learningTags.push("Solitary Scholar");
    } else if (['Fire', 'Air'].includes(merElement)) {
        learningTags.push("Group Learner");
    } else {
        learningTags.push("Self-Taught Experimenter");
    }


    // --- SECTION C: SWOT ANALYSIS ---
    const planetsList = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    
    const sortedPlanets = planetsList.map(p => ({
        name: p,
        score: getStrength(p)
    })).sort((a, b) => b.score - a.score);

    const top4 = sortedPlanets.slice(0, 4);
    const bottom3 = sortedPlanets.slice(-3).reverse();

    const strengthsMap = {
        Sun: "Charismatic", Moon: "Empathetic", Mars: "Decisive",
        Mercury: "Analytical", Jupiter: "Visionary", Venus: "Creative",
        Saturn: "Disciplined"
    };
    
    // *FIX: Context-Aware Weaknesses*
    const weaknessesMap = {
        Sun: "Ego-Driven", Moon: "Moody", Mars: "Impulsive",
        Mercury: "Overthinker", Venus: "Indulgent", Saturn: "Rigid"
    };

    // Special logic for Jupiter Weakness:
    // If Lagna is Earth (Realistic), weak Jupiter is 'Skeptical', not 'Unrealistic'
    if (ascElement === 'Earth') {
        weaknessesMap['Jupiter'] = "Skeptical";
    } else {
        weaknessesMap['Jupiter'] = "Unrealistic";
    }

    const strengthsTags = top4.map(p => strengthsMap[p.name]);
    const weaknessesTags = bottom3.map(p => weaknessesMap[p.name]);


    // --- SECTION D: LIFE PHASE ---
    let currentLord = 'Saturn'; 
    if (vimsottari.current_antardasha && vimsottari.current_antardasha.lord) {
        currentLord = vimsottari.current_antardasha.lord;
    } else if (vimsottari.current_antardasha_lord) {
        currentLord = vimsottari.current_antardasha_lord;
    }
    
    // Traverse timeline if available
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const todayStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
    
    // (Timeline traversal logic remains same as previous step...)
    for (const key in vimsottari) {
        if (vimsottari[key] && vimsottari[key].timeline) {
            for (const sub of vimsottari[key].timeline) {
                if (todayStr >= sub.start && todayStr <= sub.end) {
                    currentLord = sub.sub;
                }
            }
        }
    }

    // Name Normalization
    currentLord = keyMap[currentLord] ? keyMap[currentLord] : currentLord; 
    // If mapped to 'Sa', map back to 'Saturn' for readability or direct map below
    const reverseMap = { 'Su':'Sun', 'Mo':'Moon', 'Ma':'Mars', 'Me':'Mercury', 'Ju':'Jupiter', 'Ve':'Venus', 'Sa':'Saturn', 'Ra':'Rahu', 'Ke':'Ketu' };
    const lordName = reverseMap[currentLord] || currentLord;

    const phaseMap = {
        'Saturn': "Building Foundations",
        'Jupiter': "Rapid Growth",
        'Mars': "Career Peak",
        'Sun': "Career Peak",
        'Mercury': "Exploration & Learning",
        'Venus': "Creative Flow",
        'Rahu': "Deep Transformation",
        'Ketu': "Seeking Clarity",
        'Moon': "Introspection & Healing"
    };
    
    const currentPhase = phaseMap[lordName] || "Building Foundations";


    return {
        header_tags: {
            archetype_title: "The " + workTags[1], 
            energy_signature: `${ascElement} & ${moonElement}`, // e.g. Earth & Air
            current_life_phase_tag: currentPhase
        },
        swot_analysis: {
            strengths_tags: strengthsTags,
            weaknesses_tags: weaknessesTags,
            learning_tags: learningTags,
            work_tags: workTags
        }
    };
};

module.exports = { calculateTags };