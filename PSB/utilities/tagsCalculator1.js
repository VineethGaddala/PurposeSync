const calculateTags1 = (user) => { // remove comment in production

    // 1. DATA EXTRACTION (4-Chart Architecture)
    const d1 = user.d1 || {};          
    const d9 = user.d9 || {};          
    const shadbala = user.shadbala || {}; 
    const chalit = user.bhavaChalit || {};

    // --- INTERNAL HELPERS ---
    const keyMap = { Su: "Sun", Mo: "Moon", Ma: "Mars", Me: "Mercury", Ju: "Jupiter", Ve: "Venus", Sa: "Saturn" };
    
    // Logic: Use Chalit House for functional "Where", D1 House as fallback
    const getHouse = (pKey) => (chalit[pKey] ? chalit[pKey].house : (d1[pKey] ? d1[pKey].house : 0));

    const getWeight = (pKey) => {
        const name = keyMap[pKey];
        return shadbala[name] ? shadbala[name].percentage / 100 : 1.0;
    };

    const isVargottama = (pKey) => (d1[pKey] && d9[pKey] && d1[pKey].sign === d9[pKey].sign);

    const getModality = (sign) => {
        if ([1, 4, 7, 10].includes(sign)) return "movable";
        if ([2, 5, 8, 11].includes(sign)) return "fixed";
        return "dual";
    };

    const getElement = (sign) => {
        if ([1, 5, 9].includes(sign)) return "fire";
        if ([2, 6, 10].includes(sign)) return "earth";
        if ([3, 7, 11].includes(sign)) return "air";
        return "water";
    };

    // --- CORPUS & CATEGORY MAPPING ---
    const CORPUS = {
        work_style: ["Executor", "Architect", "Pivoter", "Anchor", "Improviser", "Strategist", "Polisher", "Disruptor"],
        learning_style: ["Specialist", "Scanner", "Practitioner", "Theorist", "Visualizer", "Listener", "Collaborator", "Observer"],
        strengths: ["Visionary", "Analyst", "Empath", "Resilient", "Charismatic", "Principled", "Intuitive", "Finisher"],
        weaknesses: ["Impulsive", "Rigid", "Detached", "Volatile", "Dominant", "Procrastinator", "Wanderer", "Pretentious","Anxious", "Calculating", "Aggressive", "Escapist", "Opinionated", "Secretive", "Indecisive", "Competitive"],        
        communication_style: ["Direct", "Diplomatic", "Persuader", "Mentor", "Supporter", "Promoter", "Inquisitor", "Silent"]
    };

    const getTopTwo = (category) => {
        const scores = [];
        const maWt = getWeight("Ma"), saWt = getWeight("Sa"), meWt = getWeight("Me");
        const juWt = getWeight("Ju"), suWt = getWeight("Su"), veWt = getWeight("Ve"), moWt = getWeight("Mo");

        CORPUS[category].forEach(tag => {
            let score = 0;
            switch (tag) {
                // --- WORK STYLE (Action Methodology) ---
                case "Executor": if ([1, 10].includes(getHouse("Ma"))) score += 50 * maWt; if (getElement(d1.Ma.sign) === "fire") score += 20; break;
                case "Architect": if ([4, 10].includes(getHouse("Sa"))) score += 50 * saWt; if (isVargottama("Sa")) score += 30; break;
                case "Pivoter": if (getModality(d1.La.sign) === "movable") score += 30; if (getHouse("Ra") === 10) score += 40; break;
                case "Anchor": if (getModality(d1.La.sign) === "fixed") score += 40; if (getElement(d1.Sa.sign) === "earth") score += 30; break;
                case "Improviser": if (getModality(d1.Me.sign) === "dual") score += 40 * meWt; if (getHouse("Ra") === 3) score += 30; break;
                case "Strategist": if ([9, 10].includes(getHouse("Ju"))) score += 40 * juWt; if (getHouse("Me") === 10) score += 30 * meWt; break;
                case "Polisher": if (getHouse("Ve") === 10 || d1.Ve.dignity === "Exalted") score += 50 * veWt; break;
                case "Disruptor": if ([10, 8].includes(getHouse("Ke"))) score += 50; if ([8, 1].includes(d1.Ma.sign)) score += 20; break;

                // --- LEARNING STYLE (Cognitive) ---
                case "Specialist": if (d1.Me.sign === 6 || getHouse("Sa") === 5) score += 50; if (getHouse("Ke") === 5) score += 30; break;
                case "Scanner": if (getHouse("Ra") === 5 || getModality(d1.Me.sign) === "movable") score += 50; break;
                case "Practitioner": if ([3, 5].includes(getHouse("Ma"))) score += 50 * maWt; break;
                case "Theorist": if ([5, 9].includes(getHouse("Ju"))) score += 50 * juWt; if (getElement(d1.Me.sign) === "air") score += 30; break;
                case "Visualizer": if ([5, 2].includes(getHouse("Ve"))) score += 40 * veWt; if ([2, 7].includes(d1.Me.sign)) score += 30; break;
                case "Listener": if (["Shravana", "Swati"].includes(d1.Me.nakshatra)) score += 50; if (getHouse("Me") === 2) score += 20; break;
                case "Collaborator": if ([7, 11].includes(getHouse("Me"))) score += 40; if (getHouse("Mo") === 11) score += 30 * moWt; break;
                case "Observer": if (getHouse("Me") === 12 || getHouse("Mo") === 12) score += 50; break;

                // --- STRENGTHS (Core Impact) ---
                case "Visionary": if ([1, 9].includes(getHouse("Su"))) score += 50 * suWt; if (getHouse("Ju") === 1) score += 30 * juWt; break;
                case "Analyst": if ([2, 5].includes(getHouse("Me"))) score += 50 * meWt; if (getHouse("Sa") === 5) score += 20; break;
                case "Empath": if ([1, 4].includes(getHouse("Mo"))) score += 50 * moWt; if (getHouse("Ve") === 4) score += 30 * veWt; break;
                case "Resilient": if ([6, 8].includes(getHouse("Sa"))) score += 40 * saWt; if (maWt > 1.2) score += 30; break;
                case "Charismatic": if ([1, 10].includes(getHouse("Ve"))) score += 50 * veWt; break;
                case "Principled": if (["Exalted", "Own House"].includes(d1.Ju.dignity)) score += 50 * juWt; break;
                case "Intuitive": if ([8, 12].includes(getHouse("Mo"))) score += 50 * moWt; break;
                case "Finisher": if (getHouse("Sa") === 10 && maWt > 1.1) score += 60; break;

                // --- WEAKNESSES (Shadows) ---
                case "Impulsive": if (maWt > 1.3 && saWt < 1.0) score += 60; break;
                case "Rigid": if (getHouse("Sa") === 1 || getModality(d1.Sa.sign) === "fixed") score += 50 * saWt; break;
                case "Detached": if (getHouse("Ke") === 1 || getHouse("Sa") === 12) score += 50; break;
                case "Volatile": if (moWt < 0.9 || getHouse("Mo") === 8) score += 60; break;
                case "Dominant": if (suWt > 1.2 && getHouse("Su") === 1) score += 60; break;
                case "Procrastinator": if (getHouse("Sa") === 1 && suWt < 1.0) score += 50; break;
                case "Wanderer": if (getHouse("Ra") === 9 || getHouse("Ra") === 3) score += 50; break;
                case "Pretentious": if (getHouse("Ra") === 1 && suWt < 1.1) score += 50; break;
                // New Tags
                case "Anxious": if ([8, 12].includes(getHouse("Me")) || [8, 12].includes(getHouse("Mo"))) score += 50; break;
                case "Calculating": if (getHouse("Ra") === 11 || (getHouse("Me") === 10 && maWt < 1.0)) score += 50; break;
                case "Aggressive": if (maWt > 1.4 && [1, 2, 7, 8].includes(getHouse("Ma"))) score += 60; break;
                case "Escapist": if (getHouse("Ke") === 12 || [12, 8].includes(getHouse("Mo"))) score += 50; break;
                case "Opinionated": if (getHouse("Ju") === 9 && suWt > 1.2) score += 50; break;
                case "Secretive": if (getHouse("Sa") === 8 || [8].includes(getHouse("Me"))) score += 50; break;
                case "Indecisive": if (getModality(d1.Mo.sign) === "dual" && juWt < 1.0) score += 50; break;
                case "Competitive": if (getHouse("Ra") === 6 || getHouse("Ma") === 6) score += 60; break;
                
                // --- COMMUNICATION (Interaction) ---
                case "Direct": if (getHouse("Ma") === 2 || getElement(d1.Me.sign) === "fire") score += 50 * maWt; break;
                case "Diplomatic": if (getHouse("Ve") === 2 || d1.Ve.sign === 7) score += 50 * veWt; break;
                case "Persuader": if (getHouse("Ra") === 2 || getHouse("Me") === 11) score += 50; break;
                case "Mentor": if ([2, 9].includes(getHouse("Ju"))) score += 50 * juWt; break;
                case "Supporter": if (getHouse("Mo") === 2 || d1.Me.sign === 4) score += 50 * moWt; break;
                case "Promoter": if (getHouse("Su") === 2 || d1.Me.sign === 5) score += 50 * suWt; break;
                case "Inquisitor": if (getHouse("Sa") === 2 || getHouse("Ke") === 2) score += 50; break;
                case "Silent": if (getHouse("Me") === 12 || getHouse("Sa") === 2) score += 60; break;

                default: score += 5;
            }
            scores.push({ name: tag, score: score });
        });
        return scores.filter(t => t.score > 0).sort((a, b) => b.score - a.score).slice(0, 2).map(t => t.name);
    };

    

    // 2. FINAL OBJECT GENERATION
    const finalTags = {
        work_style: getTopTwo("work_style"),
        learning_style: getTopTwo("learning_style"),
        strengths: getTopTwo("strengths"),
        weaknesses: getTopTwo("weaknesses"),
        communication_style: getTopTwo("communication_style")
    };

    
    return finalTags;
};


module.exports = { calculateTags1 };