const optimizeBhavaData = (originalBhava) => {
    const output = {};

    // We only care about the planets, ignore the 'cusps' array
    Object.entries(originalBhava.planets).forEach(([key, data]) => {
        
        const optimizedPlanet = {
            house: data.house,
            status: data.status,
        };

        // Only add 'type' if it is Sandhi (Edge/Weak)
        // If it's stable, we leave it empty to save tokens
        if (data.is_sandhi) {
            optimizedPlanet.type = "Sandhi";
        }

        output[key] = optimizedPlanet;
    });

    return output;
};

module.exports = { optimizeBhavaData };