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

module.exports = router;
