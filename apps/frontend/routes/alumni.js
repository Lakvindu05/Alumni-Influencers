const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const apiHeaders = () => ({ Authorization: `Bearer ${process.env.API_KEY}` });

router.get('/export', async (req, res) => {
  const { programme, graduation_year, industry_sector, limit, page } = req.query;
  const params = {};
  if (programme) params.programme = programme;
  if (graduation_year) params.graduation_year = graduation_year;
  if (industry_sector) params.industry_sector = industry_sector;
  if (limit) params.limit = limit;
  if (page) params.page = page;

  try {
    const response = await axios.get(`${API}/api/analytics/alumni/export`, {
      headers: apiHeaders(),
      params,
      responseType: 'arraybuffer'
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      response.headers['content-disposition'] || 'attachment; filename="alumni-export.csv"'
    );
    res.send(response.data);
  } catch (err) {
    res.redirect('/alumni');
  }
});

router.get('/', async (req, res) => {
  const { programme, graduation_year, industry_sector } = req.query;
  const limit = parseInt(req.query.limit) || 20;
  const page  = parseInt(req.query.page)  || 1;

  const params = { limit, page };
  if (programme)       params.programme       = programme;
  if (graduation_year) params.graduation_year = graduation_year;
  if (industry_sector) params.industry_sector = industry_sector;

  try {
    const [alumniRes, programmesRes] = await Promise.all([
      axios.get(`${API}/api/analytics/alumni`, { headers: apiHeaders(), params }),
      axios.get(`${API}/api/analytics/programmes`, { headers: apiHeaders() })
    ]);

    const { alumni, total, total_pages } = alumniRes.data.data;

    res.render('alumni', {
      user: req.session.user,
      alumni,
      total,
      page,
      limit,
      total_pages,
      programmes: programmesRes.data.data.programmes,
      filters: { programme: programme || '', graduation_year: graduation_year || '', industry_sector: industry_sector || '' },
      error: null
    });
  } catch (err) {
    const status = err.response?.status;
    let error;
    if (status === 401) {
      error = 'API key is missing or invalid. Check API_KEY in apps/frontend/.env.';
    } else if (status === 403) {
      error = 'API key does not have the read:alumni role. Regenerate the key with the correct roles.';
    } else if (err.code === 'ECONNREFUSED') {
      error = 'Cannot reach the backend server. Make sure it is running on port 3000.';
    } else {
      error = `Backend error${status ? ` (${status})` : ''}: ${err.response?.data?.message || err.message}`;
    }
    res.render('alumni', {
      user: req.session.user,
      alumni: [],
      total: 0,
      page: 1,
      limit: 20,
      total_pages: 0,
      programmes: [],
      filters: { programme: programme || '', graduation_year: graduation_year || '', industry_sector: industry_sector || '' },
      error
    });
  }
});

module.exports = router;
