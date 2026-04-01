const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile');
const { requireAuth } = require('../middleware/auth');

router.get('/me', requireAuth, profileController.getMyProfile);
router.post('/', requireAuth, profileController.createProfile);
router.put('/me', requireAuth, profileController.updateProfile);
router.delete('/me', requireAuth, profileController.deleteProfile);

module.exports = router;