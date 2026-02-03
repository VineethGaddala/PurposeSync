/**
 * yogas.js
 * Calculates special planetary combinations.
 */

// Helper: Calculate distance between two signs (1-12)
// Example: Aries (1) to Cancer (4) = 4 (1,2,3,4)
function getDistance(fromSign, toSign) {
    let diff = toSign - fromSign;
    if (diff < 0) diff += 12;
    return diff + 1; // Inclusive counting
}

// Helper: Check if a sign is a Kendra (1, 4, 7, 10) from another
function isKendra(fromSign, toSign) {
    const dist = getDistance(fromSign, toSign);
    return [1, 4, 7, 10].includes(dist);
}

// Helper: Check if a sign is a Trikona (1, 5, 9) from another
function isTrikona(fromSign, toSign) {
    const dist = getDistance(fromSign, toSign);
    return [1, 5, 9].includes(dist);
}

/**
 * Calculates Yogas based on Planet Positions (D1 Signs)
 * @param {object} planets - Output from jyotish.grahas.getGrahasPosition
 * @returns {Array} List of active yogas
 */
function calculateYogas(planets) {
    const activeYogas = [];

    // Extract Signs (Rashi numbers 1-12)
    // Note: Library returns string like 'Cp' or number. We need numbers 1-12.
    // Assuming your planet object has longitude, we calculate sign.
    const getSign = (long) => Math.floor(long / 30) + 1;

    const signs = {
        Su: getSign(planets.Su.longitude),
        Mo: getSign(planets.Mo.longitude),
        Ma: getSign(planets.Ma.longitude),
        Me: getSign(planets.Me.longitude),
        Ju: getSign(planets.Ju.longitude),
        Ve: getSign(planets.Ve.longitude),
        Sa: getSign(planets.Sa.longitude),
        La: getSign(planets.La.longitude) // Ascendant
    };

    // --- 1. GAJA-KESARI YOGA (The "Visionary Legend") ---
    // Rule: Jupiter in Kendra from Moon.
    // Result: Fame, Intelligence, Virtuous.
    if (isKendra(signs.Mo, signs.Ju)) {
        activeYogas.push({
            name: "Gaja-Kesari Yoga",
            description: "Jupiter is in a Kendra from the Moon. Gives lasting fame, intelligence, and politeness.",
            category: "Wealth & Fame"
        });
    }

    // --- 2. BUDHA-ADITYA YOGA (The "Intellect") ---
    // Rule: Sun and Mercury in the same sign.
    // Result: Expert intelligence, good communication.
    if (signs.Su === signs.Me) {
        activeYogas.push({
            name: "Budha-Aditya Yoga",
            description: "Sun and Mercury are conjunct. Gives high intelligence, skill in calculation, and communication.",
            category: "Intellect"
        });
    }

    // --- 3. CHANDRA-MANGALA YOGA (The "Hustler") ---
    // Rule: Moon and Mars conjunct or opposite.
    // Result: Earnings through enterprise, aggressive mind.
    const moonMarsDist = getDistance(signs.Mo, signs.Ma);
    if (moonMarsDist === 1 || moonMarsDist === 7) {
        activeYogas.push({
            name: "Chandra-Mangala Yoga",
            description: "Moon and Mars interaction. Gives earnings through enterprise and determination, but potential restlessness.",
            category: "Wealth"
        });
    }

    // --- 4. AMALA YOGA (The "Stainless Reputation") ---
    // Rule: Benefic (Ju, Ve, Me) in 10th from Moon or Lagna.
    // Result: Professional success and good reputation.
    const tenthFromMoon = (signs.Mo + 9) % 12 || 12;
    const tenthFromLagna = (signs.La + 9) % 12 || 12;
    
    // Check if Jupiter, Venus, or Mercury are there
    if ([signs.Ju, signs.Ve, signs.Me].includes(tenthFromMoon) || 
        [signs.Ju, signs.Ve, signs.Me].includes(tenthFromLagna)) {
        activeYogas.push({
            name: "Amala Yoga",
            description: "Benefic planet in the 10th house. Gives professional success, high status, and a spotless reputation.",
            category: "Career"
        });
    }

    // --- 5. PARIVARTANA YOGA (Exchange of Signs) ---
    // This requires a Lookup Table of Sign Lords.
    // Aries(Ma), Tau(Ve), Gem(Me), Can(Mo), Leo(Su), Vir(Me), Lib(Ve), Sco(Ma), Sag(Ju), Cap(Sa), Aqu(Sa), Pis(Ju)
    const lords = {
        1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
        7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
    };

    // Example Check: Is Sun in Saturn's sign AND Saturn in Sun's sign?
    // This is complex loop logic. For MVP, we can check specific ones manually or skip.
    // Let's check specifically for 1st/2nd Lords (Wealth) or 9th/10th (Dharma-Karma).
    
    // --- 6. VIPARITA RAJA YOGA (Success through Adversity) ---
    // Rule: Lords of 6, 8, 12 are ONLY in 6, 8, or 12.
    // We need to map House Numbers first.
    
    // Map planets to Rasi Houses (Whole Sign from Lagna for Yoga calculations is standard)
    const getHouse = (planetSign, ascSign) => getDistance(ascSign, planetSign);
    
    const planetHouses = {
        Su: getHouse(signs.Su, signs.La),
        Mo: getHouse(signs.Mo, signs.La),
        Ma: getHouse(signs.Ma, signs.La),
        Me: getHouse(signs.Me, signs.La),
        Ju: getHouse(signs.Ju, signs.La),
        Ve: getHouse(signs.Ve, signs.La),
        Sa: getHouse(signs.Sa, signs.La)
    };

    // Calculate Lords for this specific Lagna
    // (We iterate 1-12 signs starting from Lagna)
    const houseLords = {}; // { 1: 'Sa', 2: 'Sa', 3: 'Ju'... }
    for(let h=1; h<=12; h++) {
        const signAtHouse = (signs.La + h - 2) % 12 + 1;
        houseLords[h] = lords[signAtHouse];
    }

    // VRY Check:
    // Is 6th Lord in 6, 8, or 12?
    const lord6 = houseLords[6];
    const lord8 = houseLords[8];
    const lord12 = houseLords[12];
    
    const dusthana = [6, 8, 12];

    if (dusthana.includes(planetHouses[lord6]) && 
        dusthana.includes(planetHouses[lord8]) && 
        dusthana.includes(planetHouses[lord12])) {
         // This is a strict VRY. Usually, checking individual lords is enough.
    }
    
    // Simplified VRY check (Harsha, Sarala, Vimala)
    if (dusthana.includes(planetHouses[lord6])) {
         activeYogas.push({ name: "Harsha Yoga (VRY)", description: "6th Lord in 6/8/12. Overcoming enemies and health issues.", category: "Success" });
    }
    if (dusthana.includes(planetHouses[lord8])) {
         activeYogas.push({ name: "Sarala Yoga (VRY)", description: "8th Lord in 6/8/12. Fearless, long-lived, and prosperous.", category: "Success" });
    }
    if (dusthana.includes(planetHouses[lord12])) {
         activeYogas.push({ name: "Vimala Yoga (VRY)", description: "12th Lord in 6/8/12. Frugal, independent, and happy.", category: "Success" });
    }

    // --- 7. PANCHA MAHAPURUSHA YOGAS (The 5 Great Men) ---
    // Rule: Mars, Mercury, Jupiter, Venus, Saturn in Own/Exalted sign AND in Kendra from Lagna.
    
    // 1. Define Own/Exalted Signs for these 5 planets
    const dignity = {
        Ma: { own: [1, 8], exalt: [10] }, // Aries, Scorpio, Capricorn
        Me: { own: [3, 6], exalt: [6] },  // Gemini, Virgo
        Ju: { own: [9, 12], exalt: [4] }, // Sag, Pisces, Cancer
        Ve: { own: [2, 7], exalt: [12] }, // Taurus, Libra, Pisces
        Sa: { own: [10, 11], exalt: [7] } // Cap, Aqu, Libra
    };

    const checkMahapurusha = (planetKey, yogaName) => {
        const sign = signs[planetKey];
        const isStrong = dignity[planetKey].own.includes(sign) || dignity[planetKey].exalt.includes(sign);
        
        // Check Kendra from Lagna (1, 4, 7, 10)
        const houseFromLagna = getDistance(signs.La, sign);
        const isKendra = [1, 4, 7, 10].includes(houseFromLagna);

        if (isStrong && isKendra) {
            activeYogas.push({
                name: `${yogaName} Yoga`,
                description: `A Great Man Yoga formed by ${planetKey}. Indicates mastery, leadership, and a defining personality trait.`,
                category: "Archetype"
            });
        }
    };

    checkMahapurusha('Ma', 'Ruchaka');
    checkMahapurusha('Me', 'Bhadra');
    checkMahapurusha('Ju', 'Hamsa');
    checkMahapurusha('Ve', 'Malavya');
    checkMahapurusha('Sa', 'Sasa');


    // --- 8. KEMADRUMA YOGA (The Isolation Yoga) ---
    // Rule: No planets in 2nd or 12th from Moon.
    // Exception (Bhanga): Planets in Kendra from Lagna or Moon break it.
    
    // 1. Check neighbors (12th and 2nd from Moon)
    const sign2nd = (signs.Mo % 12) + 1; // Next sign
    const sign12th = (signs.Mo - 2 + 12) % 12 + 1; // Prev sign
    
    // List of physical planets (exclude Ra/Ke/La)
    const physicalPlanets = ['Su', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    
    let hasNeighbor = false;
    physicalPlanets.forEach(p => {
        if (signs[p] === sign2nd || signs[p] === sign12th) hasNeighbor = true;
    });

    if (!hasNeighbor) {
        // 2. Check for Cancellation (Conjunction or Kendra support)
        let isCancelled = false;
        
        // A. Is anyone WITH the Moon? (Conjunction)
        physicalPlanets.forEach(p => {
            if (signs[p] === signs.Mo) isCancelled = true;
        });

        // B. Are planets in Kendra from Moon? (Standard cancellation)
        if (!isCancelled) {
             physicalPlanets.forEach(p => {
                if (isKendra(signs.Mo, signs[p])) isCancelled = true;
            });
        }

        if (isCancelled) {
            activeYogas.push({
                name: "Kemadruma Bhanga Yoga",
                description: "You have a tendency toward loneliness, but you have the strength/support to overcome it and succeed.",
                category: "Mental Strength"
            });
        } else {
            activeYogas.push({
                name: "Kemadruma Yoga",
                description: "A deep sense of isolation or lack of support. Needs spiritual strengthening.",
                category: "Challenge"
            });
        }
    }

    // --- 9. SHADOW YOGAS (The Dark Side) ---
    // These define deep psychological complexes and shadow patterns.

    // A. GRAHAN YOGA (Eclipse Yoga)
    // Rule: Sun or Moon conjunct Rahu or Ketu.
    // Result: Deep anxiety, confusion, or "eclipsing" of the self/mind.
    
    // Check Sun (Soul/Ego)
    if (signs.Su === signs.Ra || signs.Su === signs.Ke) {
        activeYogas.push({
            name: "Surya Grahan Yoga",
            description: "Sun is eclipsed by the Nodes. You may struggle with confidence, authority figures, or a hidden identity crisis.",
            category: "Shadow"
        });
    }

    // Check Moon (Mind/Emotion)
    if (signs.Mo === signs.Ra || signs.Mo === signs.Ke) {
        activeYogas.push({
            name: "Chandra Grahan Yoga",
            description: "Moon is eclipsed by the Nodes. Indicates intense emotional sensitivity, anxiety, or a feeling of being misunderstood.",
            category: "Shadow"
        });
    }

    // B. GURU-CHANDAL YOGA (The Rebel Wisdom)
    // Rule: Jupiter (Guru) conjunct Rahu (The Outcast).
    // Result: Unconventional wisdom, skepticism, questioning tradition.
    if (signs.Ju === signs.Ra) {
        activeYogas.push({
            name: "Guru-Chandal Yoga",
            description: "Jupiter and Rahu combined. You challenge traditional wisdom. You are a rebel thinker, but be careful of misguided beliefs.",
            category: "Shadow"
        });
    }
    
    // Note: Jupiter + Ketu is usually considered spiritual (Ganesha Yoga), not Chandal.

    // --- 9. MANGAL DOSHA (Kuja Dosha) ---
    // Rule: Mars in 1, 2, 4, 7, 8, 12 from Lagna OR Moon.
    // (Strict calculation often checks from Venus too, but Lagna/Moon is standard).
    
    const marsHouseFromLagna = getDistance(signs.La, signs.Ma);
    const marsHouseFromMoon = getDistance(signs.Mo, signs.Ma);
    
    const doshaHouses = [1, 2, 4, 7, 8, 12];
    
    if (doshaHouses.includes(marsHouseFromLagna) || doshaHouses.includes(marsHouseFromMoon)) {
        let description = "Mars is in a sensitive position causing intensity in relationships.";
        
        // Specific flavor for your 12th house placement
        if (marsHouseFromLagna === 12) {
            description += " (Mars in 12th: Indicates repressed energy, potential for isolation, or bed pleasures issues).";
        }

        activeYogas.push({
            name: "Mangal Dosha",
            description: description,
            category: "Dosha"
        });
    }

    return activeYogas;
}

module.exports = { calculateYogas };