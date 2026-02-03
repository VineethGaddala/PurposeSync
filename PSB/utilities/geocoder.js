const NodeGeocoder = require('node-geocoder');
const Bottleneck = require('bottleneck');


const options = {
  provider: 'locationiq',
  
  // Use the API Key from your environment variables
  apiKey: process.env.LOCATIONIQ_API_KEY, 
  
  formatter: null
};

const geocoder = NodeGeocoder(options);

// Bottleneck setup: 1 request per 1000ms (1/sec)
// Keep this! It prevents you from getting banned for sending too many requests.
const limiter = new Bottleneck({
  minTime: 2200 // Slightly increased to 2.2s to be safer
});

// Wrap geocode in limiter
const rateLimitedGeocode = limiter.wrap(geocoder.geocode.bind(geocoder));

const geocodeAddress = async (address) => {
  try {
    const geoResult = await rateLimitedGeocode(address);
    return geoResult;
  } catch (err) {
    // Log the actual error to see if it's a 403 (Blocked) or 500 (Network)
    console.error('Geocoding internal error:', err.message);
    throw new Error('Failed to geocode address');
  }
}

module.exports = { geocodeAddress };