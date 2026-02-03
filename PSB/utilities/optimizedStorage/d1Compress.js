

const optimizeD1Data = (originalD1) => {
    const output = {};

    // Iterate through each planet (La, Su, Mo, etc.)
    Object.entries(originalD1).forEach(([key, data]) => {
        
        // Basic object structure
        const optimizedPlanet = {
            sign: data.sign,                // Sign (Integer 1-12)
            house: data.house,               // House (Integer 1-12)
            degree: parseFloat(Number(data.degree).toFixed(1)), // Round to 1 decimal (e.g., 24.5)
            nakshatra: data.nakshatra,          // Nakshatra Name
            dignity: data.dignity,           // Friend/Enemy/Own/Exalted
            retro: data.isRetro            // Boolean
        };

        // Add 'Combust' flag ONLY if it exists and is true (Saves space)
        // (Ascendant/Rahu/Ketu usually don't have combustion)
        if (data.isCombust === true) {
            optimizedPlanet.com = true;
        }

        output[key] = optimizedPlanet;
    });

    return output;
};

module.exports = { optimizeChartData: optimizeD1Data };
