const User = require('../models/astr_inputModel');
const { geocodeAddress } = require('../utilities/geocoder');
 
const detail1 = async (req, res) => {
    try { 
        /*
        {
            now we only offer astrology theme, so no need to check if theme is already set. If we add more themes in future, we can add this check back in.
        }
        // const userId = req.user.id;
        // const userDetails = await User.findById(userId);

        // Check if theme (astrology) is already set
        // if (userDetails && userDetails.astrology) {
        //     return res.status(200).json({ message: 'Theme already selected. No action taken.' });
        // } 
        */

        const { theme } = req.body;
        if ( !theme ) {
            return res.status(400).json({ message: 'Theme selection is required.' });
        }
        
        // await User.updateTheme({ theme, userId }); //not needed for now

        res.status(200).json({ message: 'Theme selection successful !'});
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Something went wrong in theme selection' });
    }
    

}

const detail2 = async (req, res) => {
    try {
        const userId = req.user.id;
        const userDetails = await User.findById(userId);

        // Check if birth details (dob) are already set
        if (userDetails && userDetails.dob) {
            return res.status(200).json({ message: 'Birth details already submitted. No action taken.' });
        }

        const { city, state, country, tob, dob, gender } = req.body;

        // Validate that all required fields are present to prevent the parameter mismatch error.
        if (!city || !state || !country || !tob || !dob || !gender) {
            return res.status(400).json({ message: 'Missing required fields. Please provide city, state, country, tob, dob, and gender.' });
        }

        let location;
        try {
            location = await geocodeAddress(`${city}, ${state}, ${country}`);
            // 1. Check if the geocoder returned any results.
            if (!location || location.length === 0) {
                return res.status(404).json({ message: 'Error geocoding address' });
            }
        } catch (geocodeError) {
            console.error('Geocoding service error:', geocodeError);
            return res.status(500).json({ message: 'Failed to get location data from geocoding service.' });
        }

        //2. store the details in database
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }

        try {
            const user = await User.InsertDetails({ city, state, country, longitude: location[0].longitude, latitude: location[0].latitude,tob, dob, gender,userId: userId})
            res.status(200).json({ message: 'Geocoding successful', user: user });
        } catch (dbError) {
            console.error('Database insertion error:', dbError);
            return res.status(500).json({ message: 'Failed to save birth details to the database.' });
        }

    } catch (err) { 
        console.error('Geocoding error:', err);
        // Handle DNS/Network errors specifically
        if (err.code === 'ENOTFOUND' || err.code === 'EAI_AGAIN') {
            return res.status(503).json({ message: 'Network error: Unable to reach geocoding service.' });
        }
        res.status(500).json({ message: `Something went wrong in geocoding, error:${err.message}` });
    }
}

module.exports = {
    detail1,
    detail2
};