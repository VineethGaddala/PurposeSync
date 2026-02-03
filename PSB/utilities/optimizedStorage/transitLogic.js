// utilities/transitLogic.js

const TRANSIT_DATA = [
    {
        "start_date": "2024-01-01", 
        "end_date": "2025-03-29", // The Lease Expiry
        "positions": { "Saturn": 11, "Jupiter": 2, "Rahu": 12, "Ketu": 6 }
    },
    {
        "start_date": "2025-03-29", 
        "end_date": "2025-05-14",
        "positions": { "Saturn": 12, "Jupiter": 2, "Rahu": 12, "Ketu": 6 }
    },
    {
        "start_date": "2025-05-14", 
        "end_date": "2025-05-18",
        "positions": { "Saturn": 12, "Jupiter": 3, "Rahu": 12, "Ketu": 6 }
    },
    {
        "start_date": "2025-05-18", 
        "end_date": "2026-06-02",
        "positions": { "Saturn": 12, "Jupiter": 3, "Rahu": 11, "Ketu": 5 }
    },
    // ... Add the rest of your JSON here
    {
        "start_date": "2027-06-03", 
        "end_date": "2029-08-08",
        "positions": { "Saturn": 1, "Jupiter": 5, "Rahu": 10, "Ketu": 4 }
    }
];

const getCurrentTransits = () => {
    const today = new Date();
    
    // Find the period matching Today
    const currentPeriod = TRANSIT_DATA.find(period => {
        return today >= new Date(period.start_date) && 
               today < new Date(period.end_date);
    });

    // Fallback if date out of range
    const data = currentPeriod || TRANSIT_DATA[TRANSIT_DATA.length - 1];

    return {
        positions: data.positions,
        expires_at: data.end_date // <--- THIS IS THE KEY FIELD
    };
};

const calculateSadeSati = (natalMoonSign, currentSaturnSign) => {
    let distance = (currentSaturnSign - natalMoonSign + 12) % 12;

    if (distance === 11) return { status: true, phase: "Rising", description: "Sade Sati (1st Phase) - Psychological Pressure begins." };
    if (distance === 0)  return { status: true, phase: "Peak",   description: "Sade Sati (2nd Phase) - Peak Intensity/Transformation." };
    if (distance === 1)  return { status: true, phase: "Setting",description: "Sade Sati (3rd Phase) - Resolution and Lessons." };

    // Optional: Dhaiyya (4th and 8th from Moon)
    if (distance === 3)  return { status: false, phase: "Dhaiyya", description: "Small Panoti (Saturn in 4th) - Career/Home focus." };
    if (distance === 7)  return { status: false, phase: "Dhaiyya", description: "Small Panoti (Saturn in 8th) - Health/Change focus." };
    
    return { status: false, phase: "None", description: "No major Saturn influence." };
};

module.exports = { getCurrentTransits, calculateSadeSati };