const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const apiHeaders = () => ({ Authorization: `Bearer ${process.env.API_KEY}` });

router.get('/export', async (req, res) => {
  const { programme, graduation_year, industry_sector } = req.query;
  const params = {};
  if (programme) params.programme = programme;
  if (graduation_year) params.graduation_year = graduation_year;
  if (industry_sector) params.industry_sector = industry_sector;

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

  const params = {};
  if (programme) params.programme = programme;
  if (graduation_year) params.graduation_year = graduation_year;
  if (industry_sector) params.industry_sector = industry_sector;

  try {
    const [alumniRes, programmesRes] = await Promise.all([
      axios.get(`${API}/api/analytics/alumni`, { headers: apiHeaders(), params }),
      axios.get(`${API}/api/analytics/programmes`, { headers: apiHeaders() })
    ]);

    res.render('alumni', {
      user: req.session.user,
      alumni: alumniRes.data.data.alumni,
      total: alumniRes.data.data.total,
      programmes: programmesRes.data.data.programmes,
      filters: { programme: programme || '', graduation_year: graduation_year || '', industry_sector: industry_sector || '' },
      error: null
    });
  } catch (err) {
    res.render('alumni', {
      user: req.session.user,
      alumni: [],
      total: 0,
      programmes: [],
      filters: { programme: programme || '', graduation_year: graduation_year || '', industry_sector: industry_sector || '' },
      error: 'Could not load alumni data. Make sure the backend server is running.'
    });
  }
});

module.exports = router;
