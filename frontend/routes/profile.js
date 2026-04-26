const express = require('express');
const router = express.Router();
const axios = require('axios');
const multer = require('multer');
const FormData = require('form-data');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const apiBase = API;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

const backendAuth = (req) => ({ cookie: req.session.backendCookie || '' });

function buildForm(req) {
  const form = new FormData();
  Object.entries(req.body).forEach(([k, v]) => form.append(k, v ?? ''));
  if (req.file) {
    form.append('profile_image', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });
  }
  return form;
}

router.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${API}/api/profile/me`, { headers: backendAuth(req) });
    res.render('profile', { user: req.session.user, profile: response.data.data.profile, error: null, apiBase });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.render('profile', { user: req.session.user, profile: null, error: null, apiBase });
    }
    res.render('profile', { user: req.session.user, profile: null, error: 'Could not load profile.', apiBase });
  }
});

router.post('/', upload.single('profile_image'), async (req, res) => {
  try {
    const form = buildForm(req);
    await axios.post(`${API}/api/profile`, form, {
      headers: { ...form.getHeaders(), ...backendAuth(req) }
    });
    res.redirect('/profile');
  } catch (err) {
    const message = err.response?.data?.message || 'Could not create profile.';
    res.render('profile', { user: req.session.user, profile: null, error: message });
  }
});

router.get('/edit', async (req, res) => {
  try {
    const response = await axios.get(`${API}/api/profile/me`, { headers: backendAuth(req) });
    res.render('profile-edit', { user: req.session.user, profile: response.data.data.profile, error: null, apiBase });
  } catch (err) {
    res.redirect('/profile');
  }
});

router.post('/edit', upload.single('profile_image'), async (req, res) => {
  try {
    const form = buildForm(req);
    await axios.put(`${API}/api/profile/me`, form, {
      headers: { ...form.getHeaders(), ...backendAuth(req) }
    });
    res.redirect('/profile');
  } catch (err) {
    const message = err.response?.data?.message || 'Could not update profile.';
    const profileRes = await axios.get(`${API}/api/profile/me`, { headers: backendAuth(req) }).catch(() => null);
    res.render('profile-edit', {
      user: req.session.user,
      profile: profileRes?.data?.data?.profile || req.body,
      error: message,
      apiBase
    });
  }
});

module.exports = router;
