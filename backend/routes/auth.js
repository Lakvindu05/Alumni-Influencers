var express = require('express');
var router = express.Router();
const authController = require('../controllers/auth');

router.get('/register', authController.showRegister);
router.post('/register', authController.register);

router.get('/login', authController.showLogin);
router.post('/login', authController.login);

router.post('/logout', authController.logout);

module.exports = router;