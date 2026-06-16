const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db       = require('../config/database');
const { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/email');

// ── Generate JWT ─────────────────────────────────────────────
const generateToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// ── POST /api/auth/register ──────────────────────────────────
const register = async (req, res) => {
  try {
    const { full_name, email, password, company_name, phone, country, language } = req.body;

    // Check existing
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const userId = uuidv4();

    await db.query(
      `INSERT INTO users (id, full_name, email, password_hash, role, company_name, phone, country, language)
       VALUES (?, ?, ?, ?, 'client', ?, ?, ?, ?)`,
      [userId, full_name, email, password_hash, company_name || null, phone || null, country || null, language || 'en']
    );

    // Send verification email
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO email_verifications (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [uuidv4(), userId, token, expiresAt]
    );
    await sendVerificationEmail(email, full_name, token);

    res.status(201).json({
      success: true,
      message: 'Account created! Please check your email to verify your account.',
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

// ── GET /api/auth/verify-email?token=xxx ─────────────────────
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    const [rows] = await db.query(
      `SELECT ev.*, u.full_name, u.email 
       FROM email_verifications ev
       JOIN users u ON u.id = ev.user_id
       WHERE ev.token = ? AND ev.used_at IS NULL AND ev.expires_at > NOW()`,
      [token]
    );

    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification link.' });
    }

    const { user_id, full_name, email } = rows[0];

    await db.query('UPDATE users SET is_verified = TRUE WHERE id = ?', [user_id]);
    await db.query('UPDATE email_verifications SET used_at = NOW() WHERE token = ?', [token]);
    await sendWelcomeEmail(email, full_name);

    res.json({ success: true, message: 'Email verified! You can now log in.' });
  } catch (err) {
    console.error('Verify email error:', err);
    res.status(500).json({ success: false, message: 'Verification failed.' });
  }
};

// ── POST /api/auth/login ─────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await db.query(
      'SELECT id, full_name, email, password_hash, role, is_verified, company_name, avatar_url FROM users WHERE email = ?',
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.is_verified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in.',
        code: 'EMAIL_NOT_VERIFIED',
      });
    }

    const token = generateToken(user);
    const { password_hash, ...userSafe } = user;

    res.json({ success: true, token, user: userSafe });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed.' });
  }
};

// ── POST /api/auth/forgot-password ──────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const [rows] = await db.query('SELECT id, full_name FROM users WHERE email = ?', [email]);

    // Always return success to prevent email enumeration
    if (!rows.length) {
      return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    }

    const { id, full_name } = rows[0];
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.query(
      'INSERT INTO password_resets (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [uuidv4(), id, token, expiresAt]
    );
    await sendPasswordResetEmail(email, full_name, token);

    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ success: false, message: 'Failed to send reset email.' });
  }
};

// ── POST /api/auth/reset-password ───────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const [rows] = await db.query(
      'SELECT * FROM password_resets WHERE token = ? AND used_at IS NULL AND expires_at > NOW()',
      [token]
    );

    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link.' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, rows[0].user_id]);
    await db.query('UPDATE password_resets SET used_at = NOW() WHERE token = ?', [token]);

    res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ success: false, message: 'Password reset failed.' });
  }
};

// ── GET /api/auth/me ─────────────────────────────────────────
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// ── POST /api/auth/resend-verification ──────────────────────
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    const [rows] = await db.query(
      'SELECT id, full_name, is_verified FROM users WHERE email = ?',
      [email]
    );

    if (!rows.length || rows[0].is_verified) {
      return res.json({ success: true, message: 'If eligible, a new verification email has been sent.' });
    }

    const { id, full_name } = rows[0];
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await db.query(
      'INSERT INTO email_verifications (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [uuidv4(), id, token, expiresAt]
    );
    await sendVerificationEmail(email, full_name, token);

    res.json({ success: true, message: 'Verification email sent.' });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ success: false, message: 'Failed to resend verification email.' });
  }
};

module.exports = { register, verifyEmail, login, forgotPassword, resetPassword, getMe, resendVerification };
