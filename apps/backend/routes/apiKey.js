const express = require('express');
const router = express.Router();
const apiKeyController = require('../controllers/apiKey');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createApiKey } = require('../validators/apiKey');

router.post('/',     requireAuth, createApiKey, validate, apiKeyController.createApiKey);
router.get('/',      requireAuth,                         apiKeyController.listMyApiKeys);
router.get('/usage', requireAuth,                         apiKeyController.getMyApiUsage);
router.delete('/:id', requireAuth,                        apiKeyController.revokeApiKey);

module.exports = router;
