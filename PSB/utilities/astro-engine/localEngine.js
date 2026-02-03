// utilities/astro-engine/localEngine.js
const jyotish = require('jyotish-calculations');
// Note: Ensure you have 'swisseph-v2' installed, or change this to 'swisseph' if you installed the standard version.
const swisseph = require('swisseph-v2'); 

// Import your modules (Adjust paths if necessary)
const { getBhavasForPlanets } = require('./bhavas');
const { calculateSAV } = require('./ashtakavarga');
const { calculateYogas } = require('./yogas');
const { calculateD1, calculateD9 } = require('./charts');
const { enrichChartData } = require('./interpretation');

// --- HELPERS (Copied from index.js) ---
const getJulianDay = (d) => {
    return new Promise((resolve, reject) => {
        swisseph.swe_julday(d.year, d.month, d.day, d.hour, 1, (res) => {
            if (typeof res === 'object' && res.julianDay) resolve(res.julianDay);
            else if (typeof res === 'number' && !isNaN(res)) resolve(res);
            else reject(new Error('Invalid result from swe_julday: ' + JSON.stringify(res)));
        });
    });
};

const getAyanamsa = (jd) => {
    return new Promise((resolve, reject) => {
        swisseph.swe_set_sid_mode(1, 0, 0, (err) => {
            swisseph.swe_get_ayanamsa_ut(jd, (result) => {
                if (!result || typeof result.ayanamsa === 'undefined') {
                    if (typeof result === 'number' && !isNaN(result)) resolve(result);
                    else reject(new Error('Invalid result from swe_get_ayanamsa_ut: ' + JSON.stringify(result)));
                } else {
                    resolve(result.ayanamsa);
                }
            });
        });
    });
};

const getTropicalHouses = (jd, lat, lon, method) => {
    return new Promise((resolve, reject) => {
        swisseph.swe_houses(jd, lat, lon, method, (result) => {
            if (!result || !result.house) reject(new Error('Invalid result from swe_houses: ' + JSON.stringify(result)));
            else resolve(result);
        });
    });
};

const formatTimezoneOffset = (tzFloat) => {
    const sign = tzFloat >= 0 ? '+' : '-';
    const absTz = Math.abs(tzFloat);
    const hours = Math.floor(absTz);
    const minutes = Math.round((absTz - hours) * 60);
    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    return `${sign}${hh}:${mm}`;
};

// --- MAIN CALCULATION FUNCTION ---
const calculateAstroLogic = async (inputData) => {
    try {
        let { dateString, timeString, lat, lng, timezone } = inputData;

        // 1. STRICT TYPE CONVERSION
        lat = parseFloat(lat);
        lng = parseFloat(lng);
        timezone = parseFloat(timezone);

        if (isNaN(lat) || isNaN(lng) || isNaN(timezone)) {
            throw new Error("Invalid Number Format for Lat/Lng/Timezone");
        }

        // 2. PREPARE DATE OBJECTS
        const [year, month, day] = dateString.split('-').map(Number);
        const [hour, minute, second] = timeString.split(':').map(Number);

        const decimalHour = hour + (minute / 60) + ((second || 0) / 3600);
        let utcDecimalHour = decimalHour - timezone;

        let calcDay = day;
        let calcMonth = month;
        let calcYear = year;

        if (utcDecimalHour < 0) {
            utcDecimalHour += 24;
            const d = new Date(year, month - 1, day);
            d.setDate(d.getDate() - 1);
            calcDay = d.getDate();
            calcMonth = d.getMonth() + 1;
            calcYear = d.getFullYear();
        } else if (utcDecimalHour >= 24) {
            utcDecimalHour -= 24;
            const d = new Date(year, month - 1, day);
            d.setDate(d.getDate() + 1);
            calcDay = d.getDate();
            calcMonth = d.getMonth() + 1;
            calcYear = d.getFullYear();
        }

        const dateUTC = {
            year: calcYear,
            month: calcMonth,
            day: calcDay,
            hour: utcDecimalHour
        };

        // 3. CALCULATE JULIAN DAY
        const jd = await getJulianDay(dateUTC);
        if (!jd || isNaN(jd)) throw new Error(`Julian Day Calculation Failed: ${jd}`);

        // 4. CALCULATE AYANAMSA
        const ayanamsa = await getAyanamsa(jd);

        // 5. GET PLANETS
        const tzOffset = formatTimezoneOffset(timezone);
        const birthISO = `${dateString}T${timeString}${tzOffset}`;
        let birthDateObj = new Date(birthISO);

        if (isNaN(birthDateObj.getTime())) {
            birthDateObj = new Date(Date.UTC(year, month - 1, day, hour - timezone, minute, second || 0));
        }

        const jyotishInput = {
            dateString, timeString, lat, lng, timezone,
            date: birthDateObj
        };
        const planetPositions = jyotish.grahas.getGrahasPosition(jyotishInput);

        // 6. GET HOUSES
        const tropicalData = await getTropicalHouses(jd, lat, lng, 'P');
        const tropicalCusps = tropicalData.house.slice(0);

        const siderealCusps = tropicalCusps.map(cusp => {
            let c = parseFloat(cusp);
            if (isNaN(c)) c = 0;
            let sid = c - ayanamsa;
            if (sid < 0) sid += 360;
            return parseFloat(sid.toFixed(2));
        });

        // 7. GET BHAVA CHALIT
        const bhavaChalit = getBhavasForPlanets(planetPositions, siderealCusps);

        // 8. GENERATE REMAINING CHARTS
        const d1Data = calculateD1(planetPositions);
        const richD1 = enrichChartData(d1Data, planetPositions);
        const d9Data = calculateD9(planetPositions);
        const richD9 = enrichChartData(d9Data, planetPositions);
        const savScores = calculateSAV(planetPositions);
        const yogas = calculateYogas(planetPositions);

        // Map SAV
        const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
        const ascSignIndex = Math.floor((planetPositions.La && planetPositions.La.longitude ? planetPositions.La.longitude : 0) / 30);
        const savDetails = savScores.map((score, i) => {
            const houseNum = (i - ascSignIndex + 12) % 12 + 1;
            return { sign: signs[i], score, house: houseNum };
        });

        // 9. RETURN DATA DIRECTLY (No Response Object needed)
        return {
            meta: {
                ayanamsa: ayanamsa,
                ascendant_degree: planetPositions.La ? planetPositions.La.longitude : null,
                julian_day: jd
            },
            charts: { d1: richD1, d9: richD9 },
            bhava_chalit: {
                cusps: siderealCusps,
                planets: bhavaChalit
            },
            strengths: { ashtakavarga: savDetails },
            yogas: yogas
        };

    } catch (error) {
        throw error; // Let the Controller handle errors
    }
};

module.exports = { calculateAstroLogic };