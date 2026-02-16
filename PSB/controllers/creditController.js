const pool = require('../utilities/db');

exports.requestMoreCredits = async (req, res) => {
  // 1. Get User ID from the Auth Middleware
  const userId = req.user.id;

  if (!userId) {
    return res.status(401).json({
      status: 'fail',
      message: 'You must be logged in to request credits.'
    });
  }

  try {
    // ---------------------------------------------------------
    // STEP 1: Check for duplicates (Anti-Spam)
    // ---------------------------------------------------------
    const { rows: existingRequests } = await pool.query(
      "SELECT id FROM credit_requests WHERE userid = $1 AND status = 'pending'",
      [userId]
    );

    // If we found a request that is still pending...
    if (existingRequests.length > 0) {
      return res.status(400).json({
        status: 'fail',
        message: 'You already have a pending request! Please wait for approval.'
      });
    }

    // ---------------------------------------------------------
    // STEP 2: Create the new request
    // ---------------------------------------------------------
    const { rows: newRequestRows } = await pool.query(
      "INSERT INTO credit_requests (userid, status) VALUES ($1, 'pending') RETURNING id, status",
      [userId]
    );

    const newRequest = newRequestRows[0];

    // ---------------------------------------------------------
    // STEP 3: Success Response
    // ---------------------------------------------------------
    res.status(201).json({
      status: 'success',
      message: 'Request sent successfully! The admin will review it shortly.',
      data: {
        requestId: newRequest.id,
        status: newRequest.status
      }
    });

  } catch (err) {
    console.error("❌ Credit Request Error:", err.message);

    // Generic server error
    res.status(500).json({
      status: 'error',
      message: 'Failed to process request. Please try again later.'
    });
  }
};