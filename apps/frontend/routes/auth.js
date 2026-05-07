const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('login', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const response = await axios.post(`${API}/api/auth/login`, { email, password });
    req.session.user = response.data.data.user;
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      req.session.backendCookie = setCookie.map(c => c.split(';')[0]).join('; ');
    }
    res.redirect('/dashboard');
  } catch (err) {
    const message = err.response?.data?.message || 'Login failed. Please try again.';
    res.render('login', { error: message });
  }
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('register', { error: null, success: null });
});

router.post('/register', async (req, res) => {
  try {
    const { first_name, last_name, email, password, confirm_password } = req.body;

    if (password !== confirm_password) {
      return res.render('register', { error: 'Passwords do not match.', success: null });
    }

    await axios.post(`${API}/api/auth/register`, { first_name, last_name, email, password });

    res.render('register', {
      error: null,
      success: 'Account created! Check your email to verify before logging in.'
    });
  } catch (err) {
    const message = err.response?.data?.message || 'Registration failed. Please try again.';
    res.render('register', { error: message, success: null });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

// ── Forgot password ───────────────────────────────────────────────────────────
router.get('/forgot-password', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('forgot-password', { error: null, success: null });
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    await axios.post(`${API}/api/auth/forgot-password`, { email });
    res.render('forgot-password', {
      error: null,
      success: 'If that email is registered you will receive a reset link shortly.'
    });
  } catch (err) {
    const message = err.response?.data?.message || 'Something went wrong. Please try again.';
    res.render('forgot-password', { error: message, success: null });
  }
});

// ── Reset password ────────────────────────────────────────────────────────────
router.get('/reset-password/:token', (req, res) => {
  res.render('reset-password', { token: req.params.token, error: null, success: null });
});

router.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { password, confirm_password } = req.body;

  if (password !== confirm_password) {
    return res.render('reset-password', { token, error: 'Passwords do not match.', success: null });
  }

  try {
    await axios.post(`${API}/api/auth/reset-password/${token}`, { password });
    res.render('reset-password', {
      token,
      error: null,
      success: 'Password reset successfully. You can now sign in.'
    });
  } catch (err) {
    const message = err.response?.data?.message || 'Reset failed. The link may have expired.';
    res.render('reset-password', { token, error: message, success: null });
  }
});

// ── Email verification ────────────────────────────────────────────────────────
router.get('/verify-email/:token', async (req, res) => {
  try {
    await axios.get(`${API}/api/auth/verify-email/${req.params.token}`);
    res.render('verify-email', { success: true, error: null });
  } catch (err) {
    const message = err.response?.data?.message || 'Verification failed. The link may have expired.';
    res.render('verify-email', { success: false, error: message });
  }
});

module.exports = router;
