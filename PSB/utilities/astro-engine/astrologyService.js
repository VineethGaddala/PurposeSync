/**
 * This service acts as a bridge to the 'swisseph-wasm' library,
 * which is an ES Module and needs to be imported dynamically.
 */

/**
 * Calculates Placidus house cusps using the Swiss Ephemeris WASM module.
 * @param {Date} birthDate - The birth date as a JavaScript Date object.
 * @param {number} lat - Latitude.
 * @param {number} lon - Longitude.
 * @param {number} timezone - Timezone offset from UTC in hours (e.g., 5.5 for India).
 * @returns {Promise<number[]>} A promise that resolves to an array of 12 house cusp longitudes.
 */
async function getPlacidusCusps(birthDate, lat, lon, timezone) {
    // Dynamically import the ES Module
    // The default export is the SwissEph class, not an instance.
    const SwissEph = (await import('swisseph-wasm')).default;

    
    // 1. Create an instance of the class, passing the path to the ephemeris data files.
    // This is the crucial step to make the library work.
    const eph = new SwissEph('./node_modules/swisseph-wasm/ephe');
    // 2. Initialize the WASM module.
    await eph.initSwissEph();

    // Swiss Ephemeris works with Julian Day numbers in UTC.
    // We adjust the birth time to UTC before calculating the Julian Day.
    const utcHours = birthDate.getUTCHours() + (birthDate.getUTCMinutes() / 60) + (birthDate.getUTCSeconds() / 3600);

    // Use the correct function name 'julday' from the library's API
    const julianDayUTC = eph.julday(
        birthDate.getUTCFullYear(),
        birthDate.getUTCMonth() + 1, // Month is 1-based
        birthDate.getUTCDate(),
        utcHours
    );
    console.log("Julian Day:", julianDayUTC);


    // The `houses` function requires pre-allocated arrays to be filled.
    // It returns a status code (0 for success), not the cusps themselves.
    const cusps = new Float64Array(13); // Array for 12 house cusps
    const ascmc = new Float64Array(10); // Array for Asc, MC, etc.

    // Call the function, which will fill the 'cusps' and 'ascmc' arrays.
    eph.houses(julianDayUTC, lat, lon, 'P', cusps, ascmc);

    // The actual cusp degrees are now in the 'cusps' array.
    // We slice it to get just the 12 house cusps (indices 1-12).
    return Array.from(cusps.slice(1));
}

module.exports = { getPlacidusCusps };