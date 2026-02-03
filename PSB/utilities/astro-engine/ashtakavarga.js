/**
 * ashtakavarga.js
 * Calculates the Sarvashtakavarga (SAV) score for all 12 signs.
 */

// 1. THE RULES MATRIX (Parashara Logic)
// This defines where each planet gives a "Bindu" (Point) relative to other bodies.
// Example: "Sun gives a point in the 1st, 2nd... house from Itself."
const BINDU_RULES = {
    Su: {
        Su: [1, 2, 4, 7, 8, 9, 10, 11],
        Mo: [3, 6, 10, 11],
        Ma: [1, 2, 4, 7, 8, 9, 10, 11],
        Me: [3, 5, 6, 9, 10, 11, 12],
        Ju: [5, 6, 9, 11],
        Ve: [6, 7, 12],
        Sa: [1, 2, 4, 7, 8, 9, 10, 11],
        La: [3, 4, 6, 10, 11, 12]
    },
    Mo: {
        Su: [3, 6, 7, 8, 10, 11],
        Mo: [1, 3, 6, 7, 10, 11],
        Ma: [2, 3, 5, 6, 9, 10, 11],
        Me: [1, 3, 4, 5, 7, 8, 10, 11],
        Ju: [1, 4, 7, 8, 10, 11, 12],
        Ve: [3, 4, 5, 7, 9, 10, 11],
        Sa: [3, 5, 6, 11],
        La: [3, 6, 10, 11]
    },
    Ma: {
        Su: [3, 5, 6, 10, 11],
        Mo: [3, 6, 11],
        Ma: [1, 2, 4, 7, 8, 10, 11],
        Me: [3, 5, 6, 11],
        Ju: [6, 10, 11, 12],
        Ve: [6, 8, 11, 12],
        Sa: [1, 4, 7, 8, 9, 10, 11],
        La: [1, 3, 6, 10, 11]
    },
    Me: {
        Su: [5, 6, 9, 11, 12],
        Mo: [2, 4, 6, 8, 10, 11],
        Ma: [1, 2, 4, 7, 8, 9, 10, 11],
        Me: [1, 3, 5, 6, 9, 10, 11, 12],
        Ju: [6, 8, 11, 12],
        Ve: [1, 2, 3, 4, 5, 8, 9, 11],
        Sa: [1, 2, 4, 7, 8, 9, 10, 11],
        La: [1, 2, 4, 6, 8, 10, 11]
    },
    Ju: {
        Su: [1, 2, 3, 4, 7, 8, 9, 10, 11],
        Mo: [2, 5, 7, 9, 11],
        Ma: [1, 2, 4, 7, 8, 10, 11],
        Me: [1, 2, 4, 5, 6, 9, 10, 11],
        Ju: [1, 2, 3, 4, 7, 8, 10, 11],
        Ve: [2, 5, 6, 9, 10, 11],
        Sa: [3, 5, 6, 12],
        La: [1, 2, 4, 5, 6, 7, 9, 10, 11]
    },
    Ve: {
        Su: [8, 11, 12],
        Mo: [1, 2, 3, 4, 5, 8, 9, 11, 12],
        Ma: [3, 4, 6, 9, 11, 12],
        Me: [3, 5, 6, 9, 11],
        Ju: [5, 8, 9, 10, 11],
        Ve: [1, 2, 3, 4, 5, 8, 9, 10, 11],
        Sa: [3, 4, 5, 8, 9, 10, 11],
        La: [1, 2, 3, 4, 5, 8, 9, 11]
    },
    Sa: {
        Su: [1, 2, 4, 7, 8, 10, 11],
        Mo: [3, 6, 11],
        Ma: [3, 5, 6, 10, 11, 12],
        Me: [6, 8, 9, 10, 11, 12],
        Ju: [5, 6, 11, 12],
        Ve: [6, 11, 12],
        Sa: [3, 5, 6, 11],
        La: [1, 3, 4, 6, 10, 11]
    }
};

// Helper: Convert longitude (0-360) to Sign Number (1=Aries, 12=Pisces)
function getSign(longitude) {
    return Math.floor(longitude / 30) + 1;
}

/**
 * Calculates the Total Points (SAV) for each of the 12 signs.
 * @param {object} planets - The output from getGrahasPosition (must include Su, Mo, Ma, Me, Ju, Ve, Sa, La)
 * @returns {Array} An array of 12 integers [Aries_Score, Taurus_Score ... Pisces_Score]
 */
function calculateSAV(planets) {
    // 1. Initialize Scores (Index 0 = Aries, Index 11 = Pisces)
    let savPoints = new Array(12).fill(0);

    // 2. Loop through each Donor Planet (The rows of the matrix)
    for (const donorKey in BINDU_RULES) {
        const rules = BINDU_RULES[donorKey];

        // 3. Loop through each Reference Body (The columns: from Sun, from Moon...)
        for (const refKey in rules) {
            const planetObj = planets[refKey];
            
            // Safety check
            if (!planetObj) continue; 

            // Get the Sign of the Reference Planet (1-12)
            const refSign = getSign(planetObj.longitude);
            const goodHouses = rules[refKey];

            // 4. Add points to the specific signs
            goodHouses.forEach(houseNum => {
                // Calculate Target Sign
                // Formula: (RefSign + HouseNum - 1)
                // We normalize to 0-11 index for the array
                let targetSignIndex = (refSign + houseNum - 2) % 12;
                
                // Handle negative modulo or wrap
                if (targetSignIndex < 0) targetSignIndex += 12;

                savPoints[targetSignIndex] += 1;
            });
        }
    }

    return savPoints;
}

module.exports = { calculateSAV };