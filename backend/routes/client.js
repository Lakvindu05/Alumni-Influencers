const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client');
const { requireApiKey } = require('../middleware/apiKeyAuth');

router.get('/featured-alumnus/today', requireApiKey, clientController.getFeaturedAlumnusForClient);

module.exports = router;