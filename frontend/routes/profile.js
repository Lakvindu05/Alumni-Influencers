const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';

const backendAuth = (req) => ({
  headers: { cookie: req.session.backendCookie || '' }
});

router.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${API}/api/profile/me`, backendAuth(req));
    res.render('profile', { user: req.session.user, profile: response.data.data.profile, error: null });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.render('profile', { user: req.session.user, profile: null, error: null });
    }
    res.render('profile', { user: req.session.user, profile: null, error: 'Could not load profile.' });
  }
});

router.post('/', async (req, res) => {
  try {
    await axios.post(`${API}/api/profile`, req.body, backendAuth(req));
    res.redirect('/profile');
  } catch (err) {
    const message = err.response?.data?.message || 'Could not create profile.';
    res.render('profile', { user: req.session.user, profile: null, error: message });
  }
});

router.get('/edit', async (req, res) => {
  try {
    const response = await axios.get(`${API}/api/profile/me`, backendAuth(req));
    res.render('profile-edit', { user: req.session.user, profile: response.data.data.profile, error: null });
  } catch (err) {
    res.redirect('/profile');
  }
});

router.post('/edit', async (req, res) => {
  try {
    await axios.put(`${API}/api/profile/me`, req.body, backendAuth(req));
    res.redirect('/profile');
  } catch (err) {
    const message = err.response?.data?.message || 'Could not update profile.';
    const profile = req.body;
    res.render('profile-edit', { user: req.session.user, profile, error: message });
  }
});

module.exports = router;
