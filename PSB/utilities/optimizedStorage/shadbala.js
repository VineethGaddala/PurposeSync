const getOptimizeShadbala = (originalData) => {
    const output = {};
    const planets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

    planets.forEach(planet => {
        if (originalData.output[planet]) {
            const p = originalData.output[planet];
            output[planet] = {
                percentage: parseFloat(p.percentage_strength.toFixed(1)), // Round to 1 decimal
                good: parseFloat(p.ishta_phala.toFixed(1)),
                bad: parseFloat(p.kashta_phala.toFixed(1))
            };
        }
    });
    return output;
};

module.exports = { getOptimizeShadbala };