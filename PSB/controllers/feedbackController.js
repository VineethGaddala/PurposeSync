const pool = require('../utilities/db'); // Your DB connection

const submitFeedback = async (req, res) => {
  try {
    const { 
      userId, 
      storyRating, 
      storyResonance, 
      deepDiveRating, 
      deepDiveExperience, 
      valuableInsights, 
      improvements, 
      otherInputs 
    } = req.body;

    const query = `
      INSERT INTO feedbacks 
      (userid, story_rating, story_resonance, deep_dive_rating, deep_dive_experience, valuable_insights, improvements, other_inputs)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;

    const values = [
      userId, 
      storyRating, 
      storyResonance, 
      deepDiveRating, 
      deepDiveExperience, 
      valuableInsights, 
      improvements, 
      otherInputs
    ];

    const newFeedback = await pool.query(query, values);

    res.status(201).json({ 
      message: "Feedback received! Thank you.", 
      feedback: newFeedback.rows[0] 
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

module.exports = { submitFeedback };