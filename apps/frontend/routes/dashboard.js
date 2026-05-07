const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const apiHeaders = () => ({ Authorization: `Bearer ${process.env.API_KEY}` });

router.get('/', async (req, res) => {
  try {
    const [overviewRes, sectorsRes, employersRes, jobTitlesRes, skillsRes, trendsRes, progDistRes, bidStatsRes, featuredRes] = await Promise.all([
      axios.get(`${API}/api/analytics/overview`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/employment-by-sector`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/top-employers?limit=8`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/job-titles?limit=8`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/skills-gap`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/graduation-trends`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/programme-distribution`, { headers: apiHeaders() }),
      axios.get(`${API}/api/analytics/bids`, { headers: apiHeaders() }),
      axios.get(`${API}/api/public/featured-alumnus/today`).catch(() => ({ data: { data: null } }))
    ]);

    res.render('dashboard', {
      user: req.session.user,
      overview: overviewRes.data.data,
      sectors: sectorsRes.data.data.sectors,
      employers: employersRes.data.data.employers,
      jobTitles: jobTitlesRes.data.data.job_titles,
      certifications: skillsRes.data.data.certifications.slice(0, 8),
      courses: skillsRes.data.data.courses.slice(0, 8),
      graduationTrends: trendsRes.data.data.trends,
      programmeDist: progDistRes.data.data.programmes,
      bidStats: bidStatsRes.data.data,
      featured: featuredRes.data.data,
      error: null
    });
  } catch (err) {
    const status = err.response?.status;
    let error;
    if (status === 401) {
      error = 'API key is missing or invalid. Check API_KEY';
    } else if (status === 403) {
      error = 'API key does not have the required roles (read:alumni, read:analytics). Regenerate the key with the correct roles.';
    } else if (err.code === 'ECONNREFUSED') {
      error = 'Cannot reach the backend server. Make sure it is running on port 3000.';
    } else {
      error = `Backend error${status ? ` (${status})` : ''}: ${err.response?.data?.message || err.message}`;
    }
    res.render('dashboard', {
      user: req.session.user,
      overview: null,
      sectors: [],
      employers: [],
      jobTitles: [],
      certifications: [],
      courses: [],
      graduationTrends: [],
      programmeDist: [],
      bidStats: null,
      featured: null,
      error
    });
  }
});

module.exports = router;
