const express = require('express');
const router = express.Router();
const publicController = require('../controllers/public');

router.get('/featured-alumnus/today', publicController.getFeaturedAlumnusToday);

module.exports = router;