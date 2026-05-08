const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const apiHeaders = () => ({ Authorization: `Bearer ${process.env.API_KEY}` });

router.get('/', async (req, res) => {
  try {
    const programme      = req.query.programme      || '';
    const graduationYear = req.query.graduation_year || '';

    const filters = {};
    if (programme)      filters.programme       = programme;
    if (graduationYear) filters.graduation_year = graduationYear;

    const h    = { headers: apiHeaders() };
    const hf   = { headers: apiHeaders(), params: filters };
    const hProg = programme ? { headers: apiHeaders(), params: { programme } } : h;

    const [
      overviewRes, sectorsRes, employersRes, jobTitlesRes, skillsRes,
      trendsRes, progDistRes, bidStatsRes, featuredRes,
      sectorsByProgRes, regTrendsRes, programmesRes
    ] = await Promise.all([
      axios.get(`${API}/api/analytics/overview`,               h),
      axios.get(`${API}/api/analytics/employment-by-sector`,   hf),
      axios.get(`${API}/api/analytics/top-employers`,          { ...hf, params: { limit: 8, ...filters } }),
      axios.get(`${API}/api/analytics/job-titles`,             { ...hf, params: { limit: 8, ...filters } }),
      axios.get(`${API}/api/analytics/skills-gap`,             hf),
      axios.get(`${API}/api/analytics/graduation-trends`,      hProg),
      axios.get(`${API}/api/analytics/programme-distribution`, h),
      axios.get(`${API}/api/analytics/bids`,                   h),
      axios.get(`${API}/api/public/featured-alumnus/today`).catch(() => ({ data: { data: null } })),
      axios.get(`${API}/api/analytics/sectors-by-programme`,   h).catch(() => ({ data: { data: null } })),
      axios.get(`${API}/api/analytics/registration-trends`,    h).catch(() => ({ data: { data: { trends: [] } } })),
      axios.get(`${API}/api/analytics/programmes`,             h).catch(() => ({ data: { data: { programmes: [] } } }))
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
      sectorsByProg: sectorsByProgRes.data.data,
      registrationTrends: regTrendsRes.data.data.trends,
      programmes: programmesRes.data.data.programmes,
      selectedProgramme: programme,
      selectedYear: graduationYear,
      error: null
    });
  } catch (err) {
    const status = err.response?.status;
    let error;
    if (status === 401) {
      error = 'API key is missing or invalid. Check API_KEY in the frontend .env';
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
      sectorsByProg: null,
      registrationTrends: [],
      programmes: [],
      selectedProgramme: '',
      selectedYear: '',
      error
    });
  }
});

module.exports = router;
