/**
 * charts.js
 * Calculates D1, D9, and Nakshatra details.
 */

const signNames = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", 
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

const nakshatraNames = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", 
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", 
    "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", 
    "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", 
    "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", 
    "Uttara Bhadrapada", "Revati"
];

function getSignName(signNumber) {
    return signNames[signNumber - 1] || "Unknown";
}

/**
 * Calculates Nakshatra and Pada for a given longitude.
 * @param {number} longitude - 0 to 360
 */
function getNakshatra(longitude) {
    // 1 Nakshatra = 13.3333... degrees (40/3 degrees)
    const nakshatraLength = 360 / 27;
    
    // Calculate Index (0-26)
    const nakshatraIndex = Math.floor(longitude / nakshatraLength);
    const nakshatraNum = nakshatraIndex + 1;
    
    // Calculate Pada (1-4)
    // Find degrees *into* the current nakshatra
    const degreesInNakshatra = longitude % nakshatraLength;
    const padaLength = nakshatraLength / 4; // 3.333...
    const pada = Math.floor(degreesInNakshatra / padaLength) + 1;

    return {
        number: nakshatraNum,
        name: nakshatraNames[nakshatraIndex],
        pada: pada,
        percent: ((degreesInNakshatra / nakshatraLength) * 100).toFixed(1) // How deep into the star?
    };
}

/**
 * Calculates D1 (Rashi Chart) with Nakshatras
 */
function calculateD1(planetPositions) {
    const d1Chart = {};
    
    for (const key in planetPositions) {
        const planet = planetPositions[key];
        const longitude = planet.longitude;
        
        // Sign Calculation
        const signIndex = Math.floor(longitude / 30);
        const signNum = signIndex + 1;
        
        // Nakshatra Calculation
        const nakshatra = getNakshatra(longitude);
        
        d1Chart[key] = {
            sign: signNum,
            signName: getSignName(signNum),
            degree: (longitude % 30).toFixed(2),
            nakshatra: nakshatra.name,
            nakshatraNum: nakshatra.number,
            pada: nakshatra.pada
        };
    }
    return d1Chart;
}

/**
 * Calculates D9 (Navamsa Chart)
 * Note: D9 planets don't typically have their "own" Nakshatras. 
 * The D9 chart IS the calculation of the Pada. 
 * So we just return Sign and House mapping here.
 */
function calculateD9(planetPositions) {
    const d9Chart = {};
    // 1 Navamsa = 3 deg 20 min (3.3333 degrees)
    const PADA_LENGTH = 3 + (20 / 60); 

    for (const key in planetPositions) {
        const planet = planetPositions[key];
        const longitude = planet.longitude;

        const totalPadas = Math.floor(longitude / PADA_LENGTH);
        const navamsaSignIndex = totalPadas % 12;
        const navamsaSignNum = navamsaSignIndex + 1;

        d9Chart[key] = {
            sign: navamsaSignNum,
            signName: getSignName(navamsaSignNum)
        };
    }
    return d9Chart;
}

module.exports = { calculateD1, calculateD9 };