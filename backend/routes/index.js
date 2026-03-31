var express = require('express');
var router = express.Router();
const db = require('../config/db');

router.get('/', async function(req, res) {
  try {
    const [rows] = await db.query('SELECT 1 AS db_connected');

    res.render('index', {
      user: req.session.user || null,
      database: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: 'Database connection failed',
      error: error.message
    });
  }
});

module.exports = router;