const optimizeYogas = (originalYogas) => {
    // Input is an array of objects
    // Output is a simple array of strings
    return originalYogas.map(yoga => yoga.name);
};

module.exports = { optimizeYogas };