/**
 * interpretation.js
 * Logic to enrich raw astrological data with Houses, Dignity, and Aspects.
 */

// --- CONSTANTS: The Rules of the Game ---

// 1. Planet Ownership & Dignity Table
const PLANET_INFO = {
    Su: { 
        name: 'Sun',
        own: [5],           // Leo
        exalt: 1,           // Aries
        debil: 7,           // Libra
        friends: [2, 4, 9, 12, 1, 8], // Moon, Mars, Jupiter signs
        enemies: [10, 11, 2, 7]       // Saturn, Venus signs (approx natural relationship)
    },
    Mo: { 
        name: 'Moon',
        own: [4],           // Cancer
        exalt: 2,           // Taurus
        debil: 8,           // Scorpio
        friends: [5, 3, 6],           // Sun, Mercury
        enemies: []                   // No natural enemies
    },
    Ma: { 
        name: 'Mars',
        own: [1, 8],        // Aries, Scorpio
        exalt: 10,          // Capricorn
        debil: 4,           // Cancer
        friends: [5, 4, 9, 12],       // Sun, Moon, Jupiter
        enemies: [3, 6]               // Mercury
    },
    Me: { 
        name: 'Mercury',
        own: [3, 6],        // Gemini, Virgo
        exalt: 6,           // Virgo (Own + Exalt)
        debil: 12,          // Pisces
        friends: [5, 2, 7],           // Sun, Venus
        enemies: [4]                  // Moon
    },
    Ju: { 
        name: 'Jupiter',
        own: [9, 12],       // Sagittarius, Pisces
        exalt: 4,           // Cancer
        debil: 10,          // Capricorn
        friends: [5, 4, 1, 8],        // Sun, Moon, Mars
        enemies: [3, 6, 2, 7]         // Mercury, Venus
    },
    Ve: { 
        name: 'Venus',
        own: [2, 7],        // Taurus, Libra
        exalt: 12,          // Pisces
        debil: 6,           // Virgo
        friends: [3, 6, 10, 11],      // Mercury, Saturn
        enemies: [5, 4]               // Sun, Moon
    },
    Sa: { 
        name: 'Saturn',
        own: [10, 11],      // Capricorn, Aquarius
        exalt: 7,           // Libra
        debil: 1,           // Aries
        friends: [3, 6, 2, 7],        // Mercury, Venus
        enemies: [5, 4, 1, 8]         // Sun, Moon, Mars
    },
    Ra: { name: 'Rahu', own: [], exalt: 2, debil: 8, friends: [3,6,2,7,10,11], enemies: [5,4] }, // Standard approx
    Ke: { name: 'Ketu', own: [], exalt: 8, debil: 2, friends: [1,8,9,12], enemies: [5,4] },
    La: { name: 'Ascendant', own: [], exalt: 0, debil: 0, friends: [], enemies: [] }
};

// 2. Special Aspects (Planets look at these houses from themselves)
// Everyone looks at 7. Mars, Jupiter, Saturn have extras.
const ASPECT_RULES = {
    Ma: [4, 7, 8],
    Ju: [5, 7, 9],
    Sa: [3, 7, 10],
    Ra: [5, 7, 9], // Common Vedic view
    Ke: [5, 7, 9], // Common Vedic view
    // Others (Su, Mo, Me, Ve) only aspect 7
    default: [7] 
};

const COMBUSTION_ORBS = {
    Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15
};

function checkCombustion(planetKey, planetLong, sunLong) {
    if (planetKey === 'Su' || planetKey === 'Ra' || planetKey === 'Ke' || planetKey === 'La') return false;
    
    // Calculate shortest distance on circle
    let diff = Math.abs(planetLong - sunLong);
    if (diff > 180) diff = 360 - diff;
    
    const orb = COMBUSTION_ORBS[planetKey] || 0;
    return diff <= orb;
}


// --- PHASE 1: THE MAPPER (Calculate House) ---

/**
 * Calculates the House Number (1-12) based on Lagna and Planet Sign.
 * Works for D1 and D9.
 * @param {number} lagnaSign - The Sign Number of the Ascendant (1-12)
 * @param {number} planetSign - The Sign Number of the Planet (1-12)
 * @returns {number} The House Number (1-12)
 */
function getHouse(lagnaSign, planetSign) {
    // Math: (Planet - Lagna + 12) % 12 + 1
    // Example: Lagna 10 (Cap), Sun 11 (Aqu). (11 - 10 + 12) % 12 + 1 = 2nd House.
    let dist = (planetSign - lagnaSign + 12) % 12;
    return dist + 1;
}


// --- PHASE 2: THE JUDGE (Calculate Dignity) ---

/**
 * Determines the dignity of a planet in a specific sign.
 * @param {string} planetKey - 'Su', 'Mo', etc.
 * @param {number} sign - The sign number (1-12)
 * @returns {string} 'Exalted' | 'Debilitated' | 'Own Sign' | 'Friend' | 'Enemy' | 'Neutral'
 */
function getDignity(planetKey, sign) {
    const p = PLANET_INFO[planetKey];
    if (!p) return 'Neutral';

    // 1. Exaltation
    if (p.exalt === sign) return 'Exalted';
    
    // 2. Debilitation
    if (p.debil === sign) return 'Debilitated';
    
    // 3. Own Sign
    if (p.own.includes(sign)) return 'Own Sign';
    
    // 4. Friend
    // (Note: This uses Natural Friendship. For full accuracy, compound with Temporal is used, 
    // but Natural is the standard baseline for static analysis).
    if (p.friends && p.friends.includes(sign)) return 'Friend';
    
    // 5. Enemy
    if (p.enemies && p.enemies.includes(sign)) return 'Enemy';

    return 'Neutral';
}


// --- PHASE 3: THE CONNECTOR (Calculate Aspects) ---

/**
 * Calculates which HOUSES a planet is inspecting.
 * @param {string} planetKey - 'Su', 'Ma', etc.
 * @param {number} currentHouse - The house the planet is sitting in (1-12)
 * @returns {Array} List of House Numbers being aspected (e.g., [4, 7, 8])
 */
function getAspects(planetKey, currentHouse) {
    const rules = ASPECT_RULES[planetKey] || ASPECT_RULES.default;
    
    // Calculate target houses based on current position
    // Formula: (CurrentHouse + AspectDistance - 1) % 12
    // If result is 0, it means 12.
    const aspectedHouses = rules.map(dist => {
        let target = (currentHouse + dist - 1) % 12;
        return target === 0 ? 12 : target;
    });

    return aspectedHouses;
}


// --- MAIN FUNCTION: ENRICH THE CHART ---

/**
 * Takes raw D1/D9 data and adds Houses, Dignity, and Aspects.
 * @param {object} rawChartData - Object with planet keys { Su: { sign: 1 }, ... }
 * @returns {object} Enriched JSON
 */// Modified enrichChartData function
function enrichChartData(rawChartData, planetPositions) { // Pass original positions too
    
    // Calculate Karakas first (needs all planets)
    const karakas = calculateKarakas(planetPositions);
    const sunLong = planetPositions.Su.longitude;

    const enriched = {};
    const lagnaSign = rawChartData.La.sign;

    for (const key in rawChartData) {
        const planet = rawChartData[key];
        const rawPlanet = planetPositions[key]; // Access raw data for isRetro/Longitude

        // Basic calcs
        const houseNum = getHouse(lagnaSign, planet.sign);
        const dignity = (key !== 'La') ? getDignity(key, planet.sign) : 'Ascendant';
        const aspects = (key !== 'La') ? getAspects(key, houseNum) : [];
        
        // 1. Combustion
        const isCombust = checkCombustion(key, rawPlanet.longitude, sunLong);
        
        // 2. Retrograde (Pass from raw data)
        const isRetro = rawPlanet.isRetrograde || false;

        // 3. Karaka (Lookup)
        const karaka = karakas[key] || '-';

        enriched[key] = {
            ...planet,          // Includes Sign, Nakshatra, Pada (from charts.js)
            house: houseNum,
            dignity: dignity,
            aspects: aspects,
            isCombust: isCombust, // NEW
            isRetro: isRetro,     // NEW
            karaka: karaka        // NEW
        };
    }
    return enriched;
}

// Add to interpretation.js

function calculateKarakas(planetPositions) {
    const karakaNames = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];
    // 1. Filter only 7 physical planets
    const bodies = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    
    // 2. Get degrees within sign (0-30)
    const planetDegrees = bodies.map(key => {
        return { 
            key: key, 
            degree: planetPositions[key].longitude % 30 
        };
    });

    // 3. Sort Descending (Highest degree first)
    planetDegrees.sort((a, b) => b.degree - a.degree);

    // 4. Map to Karakas
    const karakaMap = {};
    planetDegrees.forEach((p, index) => {
        if (karakaNames[index]) {
            karakaMap[p.key] = karakaNames[index];
        }
    });
    
    return karakaMap;
}



module.exports = { enrichChartData };