const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client');
const { requireApiKey, requireRole } = require('../middleware/apiKeyAuth');

router.get(
  '/featured-alumnus/today',
  requireApiKey,
  requireRole('read:alumni_of_day'),
  clientController.getFeaturedAlumnusForClient
);

module.exports = router;