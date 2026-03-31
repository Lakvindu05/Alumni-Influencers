var express = require('express');
var router = express.Router();
const { sequelize } = require('../models');

router.get('/', async function(req, res) {
  try {
    await sequelize.authenticate();

    res.render('index', {
      user: req.session.user || null,
      database: { db_connected: 1 }
    });
  } catch (error) {
    res.status(500).json({
      message: 'Database connection failed',
      error: error.message
    });
  }
});

module.exports = router;