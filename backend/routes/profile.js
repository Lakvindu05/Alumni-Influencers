var express = require('express');
var router = express.Router();
const profileController = require('../controllers/profile');
const { requireAuth } = require('../controllers/auth');

router.get('/', requireAuth, profileController.showProfile);

router.get('/create', requireAuth, profileController.showCreateProfile);
router.post('/create', requireAuth, profileController.createProfile);

router.get('/edit', requireAuth, profileController.showEditProfile);
router.post('/edit', requireAuth, profileController.updateProfile);

module.exports = router;