const express = require('express');
const router = express.Router();
const path = require('path');
const profileController = require('../controllers/profile');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/me', requireAuth, profileController.getMyProfile);
router.post('/', requireAuth, upload.single('profile_image'), profileController.createProfile);
router.put('/me', requireAuth, upload.single('profile_image'), profileController.updateProfile);
router.delete('/me', requireAuth, profileController.deleteProfile);

module.exports = router;