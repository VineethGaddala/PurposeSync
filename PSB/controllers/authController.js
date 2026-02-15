const User = require('../models/authModel');
const Status = require('../models/profileStatusModel');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utilities/sendEmail');
 
exports.signup = async (req, res) => {
  
  const { fullName, email, password } = req.body;

  try {
    // Check daily signup limit before proceeding
    const signupCount = await User.countSignupsToday();
    const DAILY_SIGNUP_LIMIT = 5;

    if (signupCount >= DAILY_SIGNUP_LIMIT) {
      // 429 Too Many Requests is an appropriate status code for rate limiting.
      return res.status(429).json({ message: "Today's registration limits are completed. Please try again tomorrow." });
    }

    //create a new user if no duplicates are present
    const newUser = await User.create({ fullName, email, password });

    // 2. Create JWT Payload
    const payload = {
      user: {
        id: newUser.userid,
        fullname: newUser.fullname,
        email: newUser.email,
        profile_status: newUser.profile_status || 'basic',
      },
    };

    // 5. Sign and return the token
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '90d' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        return res.status(500).json({ message: 'Error signing token' });
      }
      // Send the token to the client for immediate login
      res.status(201).json({ token });
    });
  } catch (err) {
    if (err.message === 'User already exists') {
      // A 409 Conflict is the standard and most appropriate status for a resource that already exists.
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    console.error(err.message);
    res.status(500).send({ message: 'Server error' });
  }
};



exports.login = async (req, res) => {

  try {

    const { email, password } = req.body;
    // 1. Check if user exists
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "Account doesn't exist" });
    }

    // 2. Compare password
    const isMatch = await user.correctPassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // 3. Create and sign JWT
    const payload = {
      user: {
        id: user.userid,
        fullname: user.fullname,
        email: user.email,
        profile_status: user.profile_status || 'basic',
      },
    };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '90d' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        return res.status(500).json({ message: 'Error signing token' });
      }
      res.status(200).json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    // 1. Get user based on POSTed email
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // To prevent email enumeration, we send a success response even if the user doesn't exist.
      return res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
    }

    // 2. Generate the random reset token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // 3. Hash token and set to user in DB. This is a security best practice.
    const passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Set token expiry to 10 minutes from now
    const passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);

    await User.setPasswordResetToken({
      userId: user.userid,
      token: passwordResetToken,
      expires: passwordResetExpires,
    });

    // 4. Send token to user's email
    // This URL should point to your frontend's password reset page
    const resetURL = `http://localhost:3000/reset-password/${resetToken}`; // Adjust host for your frontend

    const message = `Forgot your password? Click the link to reset your password: ${resetURL}\n\nThis link is valid for 10 minutes.\n\nIf you didn't forget your password, please ignore this email!`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Your password reset token (valid for 10 min)',
        message,
      });

      res.status(200).json({ message: 'Token sent to email!' });
    } catch (err) {
      // If email fails, clear the token from the DB to allow another attempt
      await User.setPasswordResetToken({
        userId: user.userid,
        token: null,
        expires: null,
      });
      console.error('EMAIL ERROR:', err);
      return res.status(500).json({ message: 'There was an error sending the email. Try again later.' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send({ message: 'Server error during forgot password process.' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    // 1. Get user based on the token from the URL
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    // Find user by token and check if it's not expired
    const user = await User.findByPasswordResetToken(hashedToken);

    if (!user) {
      return res.status(400).json({ message: 'Token is invalid or has expired' });
    }

    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required.' });
    }

    // 2. Hash new password and update user
    const newPasswordHash = await bcrypt.hash(password, 10);

    await User.updatePassword({
      userId: user.userid,
      newPasswordHash,
    });

    res.status(200).json({ message: 'Password has been reset successfully. Please log in.' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send({ message: 'Server error during password reset.' });
  }
};



exports.completeProfile = async (req, res) => { //updating the basic profile status
  try {
    const id = req.user.id;

    // Update user details and set profileStatus to 'completed'
    const user = await Status.UpdateProfileStatus(
      { id: id, profile_status: 'completed' }
    );

    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    

    // Create and sign JWT with updated status
    const payload = {
      user: {
        id: user.userid,
        fullname: user.fullname,
        profile_status: user.profile_status,
      },
    };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '90d' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        return res.status(500).json({ message: 'Error signing token' });
      }
      res.status(200).json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.hideProfile = async (req, res) => {
  try {
    const id = req.user.id;

    // Update user details and set profileStatus to 'hide'
    const user = await Status.UpdateProfileStatus(
      { id: id, profile_status: 'hide' }
    );

    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    // Create and sign JWT with updated status
    const payload = {
      user: {
        id: user.userid,
        fullname: user.fullname,
        email: user.email,
        profile_status: user.profile_status,
      },
    };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '90d' }, (err, token) => {
      if (err) {
        console.error('JWT signing error:', err);
        return res.status(500).json({ message: 'Error signing token' });
      }
      res.status(200).json({ token });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
