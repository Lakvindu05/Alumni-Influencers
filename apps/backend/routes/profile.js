const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { profileFields } = require('../validators/profile');

router.get('/me',  requireAuth,                                              profileController.getMyProfile);
router.post('/',   requireAuth, upload.single('profile_image'), profileFields, validate, profileController.createProfile);
router.put('/me',  requireAuth, upload.single('profile_image'), profileFields, validate, profileController.updateProfile);
router.delete('/me', requireAuth,                                            profileController.deleteProfile);

module.exports = router;
