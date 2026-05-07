const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const validate = require('../middleware/validate');
const v = require('../validators/auth');

router.post('/register',             v.register,            validate, authController.register);
router.get('/verify-email/:token',                                    authController.verifyEmail);
router.post('/resend-verification',  v.resendVerification,  validate, authController.resendVerification);
router.post('/login',                v.login,               validate, authController.login);
router.post('/logout',                                                authController.logout);
router.get('/me',                                                     authController.getCurrentUser);
router.post('/forgot-password',      v.forgotPassword,      validate, authController.forgotPassword);
router.post('/reset-password/:token', v.resetPassword,      validate, authController.resetPassword);

module.exports = router;
