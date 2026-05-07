const express = require('express');
const router = express.Router();
const axios = require('axios');

const API = process.env.API_BASE_URL || 'http://localhost:3000';
const backendAuth = (req) => ({ cookie: req.session.backendCookie || '' });

router.get('/', async (req, res) => {
  try {
    const [currentRes, historyRes] = await Promise.all([
      axios.get(`${API}/api/bids/me`, { headers: backendAuth(req) }),
      axios.get(`${API}/api/bids/me/history`, { headers: backendAuth(req) })
    ]);

    const { current_bid, monthly_allowance, auction_date, featured_date } = currentRes.data.data;

    res.render('bid', {
      user: req.session.user,
      current_bid,
      monthly_allowance,
      auction_date,
      featured_date,
      history: historyRes.data.data.bids,
      error: null,
      success: req.query.success ? 'Bid placed successfully!' : null
    });
  } catch (err) {
    res.render('bid', {
      user: req.session.user,
      current_bid: null,
      monthly_allowance: null,
      auction_date: null,
      featured_date: null,
      history: [],
      error: 'Could not load bidding data.',
      success: null
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { bid_amount } = req.body;
    await axios.post(`${API}/api/bids`, { bid_amount }, { headers: backendAuth(req) });
    res.redirect('/bid?success=1');
  } catch (err) {
    const message = err.response?.data?.message || 'Could not place bid.';

    const [currentRes, historyRes] = await Promise.all([
      axios.get(`${API}/api/bids/me`, { headers: backendAuth(req) }).catch(() => ({ data: { data: {} } })),
      axios.get(`${API}/api/bids/me/history`, { headers: backendAuth(req) }).catch(() => ({ data: { data: { bids: [] } } }))
    ]);

    const { current_bid, monthly_allowance, auction_date, featured_date } = currentRes.data.data;

    res.render('bid', {
      user: req.session.user,
      current_bid: current_bid || null,
      monthly_allowance: monthly_allowance || null,
      auction_date: auction_date || null,
      featured_date: featured_date || null,
      history: historyRes.data.data.bids || [],
      error: message,
      success: null
    });
  }
});

module.exports = router;
