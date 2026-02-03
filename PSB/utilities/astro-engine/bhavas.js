/**
 * bhavas.js - With Deep Dive Logic
 */

// --- 1. CORE CALCULATION (UNCHANGED) ---
// We keep this exactly as you provided since it works perfectly.
function getBhavaFromCusps(planetLong, cusps) {
    // Normalize longitude 0-360
    planetLong = (planetLong + 360) % 360;

    for (let i = 0; i < 12; i++) {
        let currentCusp = cusps[i];
        let nextCusp = cusps[(i + 1) % 12];
        let houseNumber = i + 1;

        // Normal case (e.g. 10 to 40)
        if (nextCusp > currentCusp) {
            if (planetLong >= currentCusp && planetLong < nextCusp) return houseNumber;
        } 
        // Wrapping case (e.g. 350 to 20)
        else {
            if (planetLong >= currentCusp || planetLong < nextCusp) return houseNumber;
        }
    }
    return 0;
}

// --- 2. MAPPING FUNCTION (UPDATED) ---
// We update this to return an Object { house, dist, status } instead of just a Number.
function getBhavasForPlanets(planetPositions, houseCusps) {
    const planetBhavas = {};
    
    if (!houseCusps || houseCusps.length !== 12) return {};

    for (const planetKey in planetPositions) {
        if (planetKey === 'La') {
            planetBhavas[planetKey] = {
                house: 1,
                dist_from_cusp: 0.00,
                status: "Ascendant (Self)"
            };
            continue;
        }

        const planet = planetPositions[planetKey];
        if (planet && planet.longitude !== undefined) {
             const pLong = planet.longitude;
             
             // 1. Find the House Number
             const houseNum = getBhavaFromCusps(pLong, houseCusps);
             const currentCusp = houseCusps[houseNum - 1]; // Start
             const nextCusp = houseCusps[houseNum % 12];   // End (Start of next)

             // 2. Calculate Distances (Handle 360 wrap)
             let distFromStart = (pLong - currentCusp + 360) % 360;
             let distToEnd = (nextCusp - pLong + 360) % 360;

             // 3. Determine "Deep Dive" Status
             let status = "Stable";
             let isSandhi = false;

             // THRESHOLD: 1.5 degrees (Standard Bhava Sandhi orb)
             const THRESHOLD = 1.5;

             if (distFromStart < THRESHOLD) {
                 status = `Just Entered House ${houseNum} (Initial/Sandhi)`;
                 isSandhi = true;
             } else if (distToEnd < THRESHOLD) {
                 // Note: If it's near the end, it technically acts like the NEXT house too
                 const nextHouse = (houseNum % 12) + 1;
                 status = `Exiting House ${houseNum} -> Entering ${nextHouse} (Sandhi)`;
                 isSandhi = true;
             } else if (distToEnd < 5.0) {
                 status = "End of House (Weakening)";
             } else if (distFromStart < 5.0) {
                 status = "Start of House (Strengthening)";
             } else {
                 status = "Peak/Stable (Full Results)";
             }

             // 4. Return Data
             planetBhavas[planetKey] = {
                 house: houseNum,
                 dist_from_start: Number(distFromStart.toFixed(2)),
                 dist_to_end: Number(distToEnd.toFixed(2)),
                 is_sandhi: isSandhi, // Crucial Flag for Frontend/AI
                 status: status
             };
        }
    }
    return planetBhavas;
}

module.exports = { getBhavasForPlanets };