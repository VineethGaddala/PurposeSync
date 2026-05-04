const authController = require('./authController');
const User = require('../models/authModel');
const Status = require('../models/profileStatusModel');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utilities/sendEmail');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Mocking the modules
jest.mock('../models/authModel');
jest.mock('../models/profileStatusModel');
jest.mock('jsonwebtoken');
jest.mock('../utilities/sendEmail');
jest.mock('bcryptjs');

describe('Authentication Controller', () => {
  let req, res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      body: {},
      params: {},
      user: { id: 1, fullname: 'Test User' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    };
  });

  // --- Signup ---
  describe('signup', () => {
    it('should create a new user and return a token', async () => {
      req.body = { fullName: 'Test User', email: 'test@example.com', password: 'password123' };
      const newUser = { userid: 1, fullname: 'Test User', profile_status: 'basic' };

      User.countSignupsToday.mockResolvedValue(0);
      User.create.mockResolvedValue(newUser);
      jwt.sign.mockImplementation((payload, secret, options, callback) => callback(null, 'mock_token'));

      await authController.signup(req, res);

      expect(User.countSignupsToday).toHaveBeenCalled();
      expect(User.create).toHaveBeenCalledWith({ fullName: 'Test User', email: 'test@example.com', password: 'password123' });
      expect(jwt.sign).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ token: 'mock_token' });
    });

    it('should return 429 if signup limit is reached', async () => {
      User.countSignupsToday.mockResolvedValue(5);

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith({ message: "Today's registration limits are completed. Please try again tomorrow." });
    });

    it('should return 409 if user already exists', async () => {
      User.countSignupsToday.mockResolvedValue(0);
      User.create.mockRejectedValue(new Error('User already exists'));

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ message: 'An account with this email already exists.' });
    });

    it('should return 500 on server error', async () => {
      User.countSignupsToday.mockRejectedValue(new Error('DB error'));

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.send).toHaveBeenCalledWith({ message: 'Server error' });
    });
  });

  // --- Login ---
  describe('login', () => {
    it('should login a user and return a token', async () => {
      req.body = { email: 'test@example.com', password: 'password123' };
      const mockUser = {
        userid: 1,
        fullname: 'Test User',
        profile_status: 'basic',
        password_hash: 'hashed_password',
        correctPassword: jest.fn().mockResolvedValue(true),
      };

      User.findOne.mockResolvedValue(mockUser);
      jwt.sign.mockImplementation((payload, secret, options, callback) => callback(null, 'mock_token'));

      await authController.login(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: 'test@example.com' });
      expect(mockUser.correctPassword).toHaveBeenCalledWith('password123', 'hashed_password');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ token: 'mock_token' });
    });

    it('should return 404 if user does not exist', async () => {
      req.body = { email: 'test@example.com', password: 'password123' };
      User.findOne.mockResolvedValue(null);

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Account doesn't exist" });
    });

    it('should return 400 for invalid credentials', async () => {
      req.body = { email: 'test@example.com', password: 'wrongpassword' };
      const mockUser = {
        correctPassword: jest.fn().mockResolvedValue(false),
      };
      User.findOne.mockResolvedValue(mockUser);

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid Credentials' });
    });
  });

  // --- Forgot Password ---
  describe('forgotPassword', () => {
    beforeEach(() => {
      // Mock crypto for deterministic tokens
      const mockUpdate = jest.fn().mockReturnThis();
      const mockDigest = jest.fn().mockReturnValue('mock_hashed_token');
      jest.spyOn(crypto, 'createHash').mockReturnValue({ update: mockUpdate, digest: mockDigest });
      jest.spyOn(crypto, 'randomBytes').mockReturnValue({ toString: () => 'mock_reset_token' });
    });

    it('should send a reset token email if user exists', async () => {
      req.body = { email: 'test@example.com' };
      const mockUser = { userid: 1, email: 'test@example.com' };

      User.findOne.mockResolvedValue(mockUser);
      User.setPasswordResetToken.mockResolvedValue({});
      sendEmail.mockResolvedValue({});

      await authController.forgotPassword(req, res);

      expect(User.setPasswordResetToken).toHaveBeenCalledWith(expect.objectContaining({
        userId: 1,
        token: 'mock_hashed_token',
      }));
      expect(sendEmail).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token sent to email!' });
    });

    it('should return success even if user does not exist', async () => {
      req.body = { email: 'nouser@example.com' };
      User.findOne.mockResolvedValue(null);

      await authController.forgotPassword(req, res);

      expect(User.setPasswordResetToken).not.toHaveBeenCalled();
      expect(sendEmail).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'If a user with that email exists, a password reset link has been sent.' });
    });

    it('should handle email sending failure', async () => {
      req.body = { email: 'test@example.com' };
      const mockUser = { userid: 1, email: 'test@example.com' };

      User.findOne.mockResolvedValue(mockUser);
      sendEmail.mockRejectedValue(new Error('Email failed'));

      await authController.forgotPassword(req, res);

      // Check if token is cleared on failure
      expect(User.setPasswordResetToken).toHaveBeenCalledWith({ userId: 1, token: null, expires: null });
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'There was an error sending the email. Try again later.' });
    });
  });

  // --- Reset Password ---
  describe('resetPassword', () => {
    beforeEach(() => {
      const mockUpdate = jest.fn().mockReturnThis();
      const mockDigest = jest.fn().mockReturnValue('mock_hashed_token');
      jest.spyOn(crypto, 'createHash').mockReturnValue({ update: mockUpdate, digest: mockDigest });
    });

    it('should reset password with a valid token', async () => {
      req.params.token = 'mock_reset_token';
      req.body.password = 'newpassword123';
      const mockUser = { userid: 1 };

      User.findByPasswordResetToken.mockResolvedValue(mockUser);
      bcrypt.hash.mockResolvedValue('new_hashed_password');
      User.updatePassword.mockResolvedValue({});

      await authController.resetPassword(req, res);

      expect(User.findByPasswordResetToken).toHaveBeenCalledWith('mock_hashed_token');
      expect(bcrypt.hash).toHaveBeenCalledWith('newpassword123', 10);
      expect(User.updatePassword).toHaveBeenCalledWith({
        userId: 1,
        newPasswordHash: 'new_hashed_password',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Password has been reset successfully. Please log in.' });
    });

    it('should return 400 for an invalid or expired token', async () => {
      req.params.token = 'invalid_token';
      User.findByPasswordResetToken.mockResolvedValue(null);

      await authController.resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Token is invalid or has expired' });
    });

    it('should return 400 if password is not provided', async () => {
      req.params.token = 'mock_reset_token';
      req.body.password = '';
      const mockUser = { userid: 1 };
      User.findByPasswordResetToken.mockResolvedValue(mockUser);

      await authController.resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Password is required.' });
    });
  });

  // --- Complete Profile ---
  describe('completeProfile', () => {
    it("should update profile status to 'completed' and return a new token", async () => {
      const updatedUser = {
        userid: 1,
        fullname: 'Test User',
        profile_status: 'completed',
      };
      Status.UpdateProfileStatus.mockResolvedValue(updatedUser);
      jwt.sign.mockImplementation((payload, secret, options, callback) => callback(null, 'new_mock_token'));

      await authController.completeProfile(req, res);

      expect(Status.UpdateProfileStatus).toHaveBeenCalledWith({ id: 1, profile_status: 'completed' });
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          user: {
            id: 1,
            fullname: 'Test User',
            profile_status: 'completed',
          },
        }),
        expect.any(String),
        expect.any(Object),
        expect.any(Function)
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ token: 'new_mock_token' });
    });

    it('should return 400 if user not found', async () => {
      Status.UpdateProfileStatus.mockResolvedValue(null);

      await authController.completeProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 500 on JWT signing error', async () => {
      const updatedUser = {
        userid: 1,
        fullname: 'Test User',
        profile_status: 'completed',
      };
      Status.UpdateProfileStatus.mockResolvedValue(updatedUser);
      jwt.sign.mockImplementation((payload, secret, options, callback) => callback(new Error('JWT error')));

      await authController.completeProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'Error signing token' });
    });

    it('should return 500 on server error', async () => {
        Status.UpdateProfileStatus.mockRejectedValue(new Error('DB Error'));
  
        await authController.completeProfile(req, res);
  
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Server error');
      });
  });

  // --- Hide Profile ---
  describe('hideProfile', () => {
    it("should update profile status to 'hide' and return a new token", async () => {
      const updatedUser = {
        userid: 1,
        fullname: 'Test User',
        profile_status: 'hide',
      };
      Status.UpdateProfileStatus.mockResolvedValue(updatedUser);
      jwt.sign.mockImplementation((payload, secret, options, callback) => callback(null, 'hidden_mock_token'));

      await authController.hideProfile(req, res);

      expect(Status.UpdateProfileStatus).toHaveBeenCalledWith({ id: 1, profile_status: 'hide' });
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          user: {
            id: 1,
            fullname: 'Test User',
            profile_status: 'hide',
          },
        }),
        expect.any(String),
        expect.any(Object),
        expect.any(Function)
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ token: 'hidden_mock_token' });
    });

    it('should return 400 if user not found', async () => {
      Status.UpdateProfileStatus.mockResolvedValue(null);

      await authController.hideProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 500 on JWT signing error', async () => {
        const updatedUser = {
          userid: 1,
          fullname: 'Test User',
          profile_status: 'hide',
        };
        Status.UpdateProfileStatus.mockResolvedValue(updatedUser);
        jwt.sign.mockImplementation((payload, secret, options, callback) => callback(new Error('JWT error')));
  
        await authController.hideProfile(req, res);
  
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Error signing token' });
      });

      it('should return 500 on server error', async () => {
        Status.UpdateProfileStatus.mockRejectedValue(new Error('DB Error'));
  
        await authController.hideProfile(req, res);
  
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Server error');
      });
  });
});
