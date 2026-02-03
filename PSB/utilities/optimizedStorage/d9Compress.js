const optimizeD9Data = (originalD9) => {
    const output = {};

    // Iterate through planets (La, Su, Mo, etc.)
    Object.entries(originalD9).forEach(([key, data]) => {
        
        output[key] = {
            sign: data.sign,      // Sign
            house: data.house,     // House
            dignity: data.dignity, // Dignity (Friend/Enemy/Own)
            retro: data.isRetro  // Retrograde Status
        };
    });

    return output;
};

module.exports = { optimizeD9Data };