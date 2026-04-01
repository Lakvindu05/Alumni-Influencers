var express = require('express');
var router = express.Router();
const sequelize = require('../config/db');

router.get('/', async function(req, res) {
  try {
    await sequelize.authenticate();

    res.status(200).json({
      success: true,
      message: 'API is running',
      data: {
        database_connected: true,
        authenticated_user: req.session.user || null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
});

module.exports = router;