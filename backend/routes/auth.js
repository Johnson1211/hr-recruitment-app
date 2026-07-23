const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const { Op } = require('sequelize');
const { User, AdminProfile, ApplicantProfile } = require('../models');
const { sendEmail, emailTemplates } = require('../utils/emailService');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Generate tokens
const JWT_SECRET = process.env.JWT_SECRET || 'worknest_jwt_secret_key_2026_default_fallback_xyz';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || JWT_SECRET;

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
  const refreshToken = jwt.sign(
    { id: user.id },
    JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
  return { accessToken, refreshToken };
};

// Helper: build a clean user object safe to send to the client
const buildUserPayload = (user, applicantProfile, adminProfile) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  email_verified: user.email_verified,
  status: user.status,
  created_at: user.created_at,
  applicantProfile: applicantProfile || user.applicantProfile || null,
  adminProfile: adminProfile || user.adminProfile || null,
});

// @route   POST /api/auth/register
// @desc    Register a new applicant
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().trim()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, bio, skills, education, experience } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      phone,
      role: 'applicant',
      email_verification_token: verificationToken
    });

    const applicantProfile = await ApplicantProfile.create({
      user_id: user.id,
      bio: bio || null,
      skills: skills || [],
      education: education || [],
      experience: experience || []
    });

    // Send verification email - wrapped so a missing SMTP config doesn't crash registration
    try {
      const verifyLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
      await sendEmail({
        to: email,
        ...emailTemplates.emailVerification(name, verifyLink)
      });
    } catch (emailErr) {
      console.warn('Verification email could not be sent:', emailErr.message);
    }

    const { accessToken, refreshToken } = generateTokens(user);

    res.status(201).json({
      message: 'Registration successful.',
      user: buildUserPayload(user, applicantProfile, null),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/login
// @desc    Login user
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [
        { model: AdminProfile, as: 'adminProfile' },
        { model: ApplicantProfile, as: 'applicantProfile' }
      ]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ message: 'Account is deactivated.' });
    }

    user.last_login = new Date();
    await user.save();

    const { accessToken, refreshToken } = generateTokens(user);

    res.json({
      message: 'Login successful.',
      user: buildUserPayload(user),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/refresh
// @desc    Refresh access token
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required.' });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user || user.status === 'inactive') {
      return res.status(401).json({ message: 'Invalid refresh token.' });
    }

    const tokens = generateTokens(user);
    res.json(tokens);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Refresh token expired.', code: 'REFRESH_EXPIRED' });
    }
    next(error);
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Request password reset
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail()
], async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.password_reset_token = resetToken;
    user.password_reset_expires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    try {
      const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      await sendEmail({
        to: email,
        ...emailTemplates.passwordReset(user.name, resetLink)
      });
    } catch (emailErr) {
      console.warn('Reset email could not be sent:', emailErr.message);
    }

    res.json({ message: 'Password reset link sent to your email.' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password with token
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 6 })
], async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      where: {
        password_reset_token: token,
        password_reset_expires: { [Op.gt]: new Date() }
      }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    user.password_hash = await bcrypt.hash(password, 12);
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await user.save();

    res.json({ message: 'Password reset successful. Please login with your new password.' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/verify-email
// @desc    Verify email
router.post('/verify-email', async (req, res, next) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({
      where: { email_verification_token: token }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid verification token.' });
    }

    user.email_verified = true;
    user.email_verification_token = null;
    await user.save();

    res.json({ message: 'Email verified successfully.' });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
router.get('/me', authenticate, async (req, res) => {
  res.json({ user: buildUserPayload(req.user) });
});

// @route   PUT /api/auth/me
// @desc    Update current user profile
router.put('/me', authenticate, [
  body('name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().trim()
], async (req, res, next) => {
  try {
    const { name, phone, bio, skills, preferred_location } = req.body;
    const user = req.user;

    if (name !== undefined && name !== '') user.name = name;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    let applicantProfile = user.applicantProfile;

    if (user.role === 'applicant') {
      if (!applicantProfile) {
        applicantProfile = await ApplicantProfile.create({ user_id: user.id });
      }
      if (bio !== undefined) applicantProfile.bio = bio;
      if (skills !== undefined) applicantProfile.skills = skills;
      if (preferred_location !== undefined) applicantProfile.preferred_location = preferred_location;
      await applicantProfile.save();
    }

    res.json({ message: 'Profile updated.', user: buildUserPayload(user, applicantProfile, user.adminProfile) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
