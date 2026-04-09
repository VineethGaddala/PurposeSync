const calculateTags = (user) => { //remove comment in production.
    
// const calculateTags = () => { //remove comment in testing
//     const user = require('./testUser.json'); //remove comment in testing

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
            'Ashwini': {
                work: { core: 'Fast-Paced Innovator', shadow: 'Impulsive Starter' },
                learning: { core: 'Rapid Concept Absorber', shadow: 'Surface-Level Student' },
                connections: { core: 'Dynamic Networker', shadow: 'Tactless Friend' },
                strengths: { core: 'Swift Decision Maker', shadow: 'Reckless Risk-Taker' },
                weakness: { core: 'Premature Execution', shadow: 'Fear of Boredom/Stillness' }
            },
            'Bharani': {
                work: { core: 'Methodical Executioner', shadow: 'Burdened Over-Worker' },
                learning: { core: 'Deep Discipline Scholar', shadow: 'Stagnant Researcher' },
                connections: { core: 'Intense Bond-Maker', shadow: 'Possessive Partner' },
                strengths: { core: 'Resilient Producer', shadow: 'Stubborn Perfectionist' },
                weakness: { core: 'Emotional Extremism', shadow: 'Inability to Let Go' }
            },
            'Krittika': {
                work: { core: 'Decisive Leader', shadow: 'Harsh Manager' },
                learning: { core: 'Sharp Logic Analyst', shadow: 'Sarcastic Peer' },
                connections: { core: 'Direct Truth-Teller', shadow: 'Blunt Critic' },
                strengths: { core: 'Focused Purifier', shadow: 'Angry Reformer' },
                weakness: { core: 'Combative Defense', shadow: 'Fragile Internal Worth' }
            },
            'Rohini': {
                work: { core: 'Creative Visionary', shadow: 'Luxury Obsessed' },
                learning: { core: 'Sensory Absorber', shadow: 'Distracted Student' },
                connections: { core: 'Nurturing Friend', shadow: 'Possessive Ally' },
                strengths: { core: 'Organic Grower', shadow: 'Materialistic Clinger' },
                weakness: { core: 'Material Addiction', shadow: 'Emotional Shallowness' }
            },
            'Mrigashira': {
                work: { core: 'Agile Explorer', shadow: 'Chronic Wanderer' },
                learning: { core: 'Multi-Disciplinary Scholar', shadow: 'Shallow Researcher' },
                connections: { core: 'Friendly Debater', shadow: 'Uncommitted Partner' },
                strengths: { core: 'Inquisitive Mind', shadow: 'Anxious Searcher' },
                weakness: { core: 'Decision Paralysis', shadow: 'Chronic Discontent' }
            },
            'Ardra': {
                work: { core: 'Systems Disruptor', shadow: 'Chaos Driver' },
                learning: { core: 'Tech-Savvy Learner', shadow: 'Cynical Debater' },
                connections: { core: 'Authentic Mirror', shadow: 'Emotional Disruptor' },
                strengths: { core: 'Storm-Breaker', shadow: 'Self-Destructive Catalyst' },
                weakness: { core: 'Rehabilitative Chaos', shadow: 'Addiction to Crisis' }
            },
            'Punarvasu': {
                work: { core: 'Resilient Fixer', shadow: 'Repetitive Planner' },
                learning: { core: 'Holistic Learner', shadow: 'Stuck in Basics' },
                connections: { core: 'Rejuvenating Guide', shadow: 'Over-Protective Parent' },
                strengths: { core: 'Adaptive Restorer', shadow: 'Insecure Traditionalist' },
                weakness: { core: 'Comfort-Zone Stagnation', shadow: 'Fear of Originality' }
            },
            'Pushya': {
                work: { core: 'Principled Mentor', shadow: 'Rigid Bureaucrat' },
                learning: { core: 'Structured Scholar', shadow: 'Narrow-Minded Student' },
                connections: { core: 'Loyal Guardian', shadow: 'Over-Critical Peer' },
                strengths: { core: 'Disciplined Nurturer', shadow: 'Moralistic Controller' },
                weakness: { core: 'Smothering Control', shadow: 'Need for Moral Superiority' }
            },
            'Ashlesha': {
                work: { core: 'Strategic Negotiator', shadow: 'Manipulative Player' },
                learning: { core: 'Investigative Thinker', shadow: 'Paranoid Researcher' },
                connections: { core: 'Insightful Ally', shadow: 'Calculating Partner' },
                strengths: { core: 'Intense Protector', shadow: 'Cold Strategist' },
                weakness: { core: 'Calculated Deception', shadow: 'Fundamental Distrust of Others' }
            },
            'Magha': {
                work: { core: 'Legacy Builder', shadow: 'Ego-Driven Boss' },
                learning: { core: 'Contextual Historian', shadow: 'Elitist Student' },
                connections: { core: 'Respectful Peer', shadow: 'Status-Conscious Friend' },
                strengths: { core: 'Traditional Authority', shadow: 'Arrogant Royal' },
                weakness: { core: 'Authoritarian Rigidity', shadow: 'Terror of Being Irrelevant' }
            },
            'Purva Phalguni': {
                work: { core: 'Effortless Producer', shadow: 'Indulgent Procrastinator' },
                learning: { core: 'Social Concept Learner', shadow: 'Lazy Scholar' },
                connections: { core: 'Fun-Loving Companion', shadow: 'Vain Socialite' },
                strengths: { core: 'Creative Relaxer', shadow: 'Hedonistic Spirit' },
                weakness: { core: 'Narcissistic Indulgence', shadow: 'Aversion to Effort' }
            },
            'Uttara Phalguni': {
                work: { core: 'Reliable Partner', shadow: 'Workaholic Fixer' },
                learning: { core: 'Practical Scholar', shadow: 'Over-Responsible Student' },
                connections: { core: 'Devoted Helper', shadow: 'Self-Sacrificing Ally' },
                strengths: { core: 'Noble Servant', shadow: 'Burnout-Prone Giver' },
                weakness: { core: 'Martyr Complex', shadow: 'Inability to Set Boundaries' }
            },
            'Hasta': {
                work: { core: 'Precision Craftsman', shadow: 'Micro-Manager' },
                learning: { core: 'Kinesthetic Master', shadow: 'High-Anxiety Learner' },
                connections: { core: 'Skilled Supporter', shadow: 'Controlling Assistant' },
                strengths: { core: 'Manifestation Expert', shadow: 'Insecure Performer' },
                weakness: { core: 'Manipulative Dexterity', shadow: 'Deep-Seated Insecurity' }
            },
            'Chitra': {
                work: { core: 'Brilliant Architect', shadow: 'Shallow Perfectionist' },
                learning: { core: 'Visual Design Learner', shadow: 'Form-over-Function Student' },
                connections: { core: 'Charismatic Socialite', shadow: 'Image-Conscious Ally' },
                strengths: { core: 'Creative Problem Solver', shadow: 'Criticizing Spirit' },
                weakness: { core: 'Aesthetic Superficiality', shadow: 'Fixation on Appearances' }
            },
            'Swati': {
                work: { core: 'Independent Strategist', shadow: 'Directionless Drifter' },
                learning: { core: 'Flexible Thinker', shadow: 'Unsteady Student' },
                connections: { core: 'Diplomatic Peer', shadow: 'Fickle Associate' },
                strengths: { core: 'Adaptive Soul', shadow: 'Indecisive Individualist' },
                weakness: { core: 'Chronic Indecision', shadow: 'Lack of Internal Core' }
            },
            'Vishakha': {
                work: { core: 'High-Yield Achiever', shadow: 'Competitive Obsessive' },
                learning: { core: 'Goal-Oriented Scholar', shadow: 'Ruthless Competitor' },
                connections: { core: 'Ambitious Partner', shadow: 'Jealous Peer' },
                strengths: { core: 'Focused Conqueror', shadow: 'Single-Minded Rival' },
                weakness: { core: 'Ruthless Ambition', shadow: 'Internal Void of Emptiness' }
            },
            'Anuradha': {
                work: { core: 'Collaborative Weaver', shadow: 'Secretive Lobbyist' },
                learning: { core: 'Collaborative Learner', shadow: 'Hidden Strategist' },
                connections: { core: 'Devoted Networker', shadow: 'Secretive Friend' },
                strengths: { core: 'Loyal Revolutionary', shadow: 'Passive-Aggressive Ally' },
                weakness: { core: 'Emotional Secrecy', shadow: 'Fear of Vulnerability' }
            },
            'Jyeshtha': {
                work: { core: 'Executive Master', shadow: 'Power-Hungry Controller' },
                learning: { core: 'Master of Complexity', shadow: 'Arrogant Scholar' },
                connections: { core: 'Empowering Mentor', shadow: 'Domineering Leader' },
                strengths: { core: 'Protective Power', shadow: 'Insecure Superior' },
                weakness: { core: 'Paranoid Dominance', shadow: 'Fragile Ego Protection' }
            },
            'Mula': {
                work: { core: 'Radical Truth-Seeker', shadow: 'Destructive Innovator' },
                learning: { core: 'Deep Root Researcher', shadow: 'Nihilistic Learner' },
                connections: { core: 'Truth-Seeking Ally', shadow: 'Destructive Partner' },
                strengths: { core: 'Foundation Breaker', shadow: 'Chaos-Prone Searcher' },
                weakness: { core: 'Nihilistic Sabotage', shadow: 'Rage Against Existence' }
            },
            'Purva Ashadha': {
                work: { core: 'Confident Tactician', shadow: 'Over-Ambitious Rival' },
                learning: { core: 'Visionary Student', shadow: 'Stubborn Believer' },
                connections: { core: 'Inspiring Friend', shadow: 'Arrogant Peer' },
                strengths: { core: 'Invincible Will', shadow: 'Fanatical Dreamer' },
                weakness: { core: 'Blind Over-Confidence', shadow: 'Delusional Ego' }
            },
            'Uttara Ashadha': {
                work: { core: 'Unyielding Leader', shadow: 'Stoic Workaholic' },
                learning: { core: 'Enduring Scholar', shadow: 'Dry Academic' },
                connections: { core: 'Steady Rock', shadow: 'Cold Companion' },
                strengths: { core: 'Timeless Authority', shadow: 'Unyielding Traditionalist' },
                weakness: { core: 'Cold Isolation', shadow: 'Inability to Process Emotion' }
            },
            'Shravana': {
                work: { core: 'Strategic Consultant', shadow: 'Information Hoarder' },
                learning: { core: 'Auditory Scholar', shadow: 'Passive Listener' },
                connections: { core: 'Empathetic Counselor', shadow: 'Over-Sensitive Peer' },
                strengths: { core: 'Deep Wisdom Access', shadow: 'Socially Detached' },
                weakness: { core: 'Passive Observation', shadow: 'Fear of Taking Action' }
            },
            'Dhanishta': {
                work: { core: 'Rhythmic Executor', shadow: 'Materialistic Driver' },
                learning: { core: 'Pattern Recognizer', shadow: 'Status-Driven Learner' },
                connections: { core: 'Reliable Ally', shadow: 'Social Climber' },
                strengths: { core: 'High-Frequency Achiever', shadow: 'Cold Ambitionist' },
                weakness: { core: 'Materialistic Coldness', shadow: 'Validation via Assets' }
            },
            'Shatabhisha': {
                work: { core: 'Complex Problem Solver', shadow: 'Socially Detached' },
                learning: { core: 'Scientific Researcher', shadow: 'Cold Analyst' },
                connections: { core: 'Guarded Healer', shadow: 'Detached Observer' },
                strengths: { core: 'Network Visionary', shadow: 'Isolated Thinker' },
                weakness: { core: 'Cynical Isolation', shadow: 'Fundamental Alienation' }
            },
            'Purva Bhadrapada': {
                work: { core: 'Intense Visionary', shadow: 'Dark Idealist' },
                learning: { core: 'Esoteric Thinker', shadow: 'Overwhelmed Student' },
                connections: { core: 'Deep Soul-Mate', shadow: 'Melancholic Ally' },
                strengths: { core: 'Sacrificial Fire', shadow: 'Self-Tormenting Soul' },
                weakness: { core: 'Fanatical Extremism', shadow: 'Internal Darkness' }
            },
            'Uttara Bhadrapada': {
                work: { core: 'Deep Systems Thinker', shadow: 'Passive Dreamer' },
                learning: { core: 'Philosophical Scholar', shadow: 'Lazy Contemplator' },
                connections: { core: 'Calm Support', shadow: 'Indifferent Friend' },
                strengths: { core: 'Wisdom Anchor', shadow: 'Procrastinating Visionary' },
                weakness: { core: 'Emotional Paralysis', shadow: 'Aversion to Reality' }
            },
            'Revati': {
                work: { core: 'Empathetic Guide', shadow: 'Boundless Escapist' },
                learning: { core: 'Intuitive Polymath', shadow: 'Daydreaming Student' },
                connections: { core: 'Kind Shepherd', shadow: 'Boundary-less Partner' },
                strengths: { core: 'Universal Protector', shadow: 'Gullible Giver' },
                weakness: { core: 'Total Boundary Loss', shadow: 'Addiction to Fantasy' }
            }
        };
        const defaultBranding = {
            work: { core: 'Versatile Contributor', shadow: 'Unfocused Worker' },
            learning: { core: 'Adaptable Learner', shadow: 'Scattered Student' },
            connections: { core: 'Open Networker', shadow: 'Detached Peer' },
            strengths: { core: 'Universal Soul', shadow: 'Identity Seeker' }
        };
        return library[nak] || defaultBranding;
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
    let swot = {
        strengths: { "Core Pillar": [], "Shadow Power": [], "Stable Foundation": [], "Blind Spot": [] },
        weaknesses: { "Core Pillar": [], "Shadow Power": [], "Stable Foundation": [], "Blind Spot": [] },
        learning: { "Core Pillar": [], "Shadow Power": [], "Stable Foundation": [], "Blind Spot": [] },
        work: { "Core Pillar": [], "Shadow Power": [], "Stable Foundation": [], "Blind Spot": [] },
        connections: { "Core Pillar": [], "Shadow Power": [], "Stable Foundation": [], "Blind Spot": [] }
    };
    const categories = [
        // 10 = Career Peak, 6 = Daily Grind/Problem Solving, 2 = Wealth Generation
        { name: 'work', houses: [10, 6, 2] }, 
        
        // 4 = Basic Edu, 5 = Intelligence/Algorithms, 3 = Hands-on Skills, 9 = Higher Wisdom
        { name: 'learning', houses: [4, 5, 3, 9] }, 
        
        // 1 = Self, 9 = Luck, 5 = Creative Mind
        { name: 'strengths', houses: [1, 9, 5] }, 
        
        // 7 = Partnerships, 11 = Networks/Masses, 3 = Peers/Classmates
        { name: 'connections', houses: [7, 11, 3] },

        { name: 'weaknesses', houses: [6, 8, 12] } // Add this line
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
            const planetNak = d1[keyMap[p]]?.nakshatra;
            const branding = getNakshatraMirror(planetNak);
            const planetFullName = reverseMap[p];

            // Get the category-specific branding. Fallback to 'strengths' if a specific category isn't defined.
            const categoryBranding = branding[cat.name] || branding.strengths;

            if (cat.name === 'weaknesses') {
                // --- Special Logic for Weaknesses Category ---
                // Planets in houses 6, 8, 12 are inherently challenging.
                // We classify them only as Shadow Power (if strong) or Blind Spot (if weak).
                const weaknessBranding = branding.weakness || branding.strengths; // Use specific 'weakness' branding if available

                if (totalStrength > 100) { // A strong planet in a dusthana is a "Shadow Power"
                    swot.weaknesses["Shadow Power"].push({ name: `${weaknessBranding.shadow}`, subdivision: "Shadow Power" });
                } else { // A weaker planet is a "Blind Spot"
                    swot.weaknesses["Blind Spot"].push({ name: `${weaknessBranding.shadow}`, subdivision: "Blind Spot" });
                }
            } else {
                // --- Standard Logic for all other categories ---
                if (nature === 'Benefic' && totalStrength > 110) {
                    swot[cat.name]["Core Pillar"].push({ name: `${categoryBranding.core}`, subdivision: "Core Pillar" });
                } else if (totalStrength >= 90 && totalStrength <= 110) {
                    swot[cat.name]["Stable Foundation"].push({ name: `${categoryBranding.core}`, subdivision: "Stable Foundation" });
                } else if (nature === 'Malefic' && totalStrength > 110) {
                    swot[cat.name]["Shadow Power"].push({ name: `${categoryBranding.shadow}`, subdivision: "Shadow Power" });
                } else {
                    swot[cat.name]["Blind Spot"].push({ name: `${categoryBranding.shadow}`, subdivision: "Blind Spot" });
                }
            }
        });
    });


    // --- LIFE PHASE CALCULATION ---
    const phaseMap = { 'Saturn': "Building Foundations", 'Jupiter': "Rapid Growth", 'Mars': "Career Peak / Action", 'Sun': "Identity & Authority", 'Mercury': "Exploration & Learning", 'Venus': "Creative Flow & Comfort", 'Rahu': "Deep Transformation", 'Ketu': "Seeking Clarity", 'Moon': "Introspection & Healing" };
    const lordFullName = getCurrentMahadashaLord(vimsottari);

    // // --- DEBUG LOGGING FOR TESTING --- Rapid Growth
    // console.log(`--- SWOT TAGS GENERATION REPORT ---`);
    // console.log(`Current Life Phase: ${phaseMap[lordFullName] || "Building Foundations"}`);
    
    // for (const categoryName in swot) {
    //     console.log(`[${categoryName.toUpperCase()}]`);
    //     let hasTags = false;
    //     for (const subDivision in swot[categoryName]) {
    //         if (swot[categoryName][subDivision].length > 0) {
    //             hasTags = true;
    //             console.log(`  ${subDivision}:`);
    //             swot[categoryName][subDivision].forEach(tag => console.log(`- ${tag}`));
    //         }
    //     }
    //     if (!hasTags) {
    //         console.log(`  No tags generated.`);
    //     }
    // }

    return {
        header_tags: {
            // Archetype logic needs to be updated to pick from sub-divisions
            archetype: (swot.work["Core Pillar"][0]?.name) || (swot.work["Stable Foundation"][0]?.name) || 
                       (swot.strengths["Core Pillar"][0]?.name) || (swot.strengths["Stable Foundation"][0]?.name) || "The Seeker",
            current_life_phase_tag: phaseMap[lordFullName] || "Building Foundations"
        },
        swot_analysis: {
            strengths_tags: swot.strengths,
            weaknesses_tags: swot.weaknesses,
            learning_tags: swot.learning,
            work_tags: swot.work,
            connections_tags: swot.connections
        }
    };
};

// calculateTags(); // For testing purposes, we can call the function directly. In production, this will be called with user data as an argument.

module.exports = { calculateTags };