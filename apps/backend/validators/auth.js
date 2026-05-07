const { body } = require('express-validator');

const VALID_DOMAINS = ['eastminster.ac.uk', 'gmail.com'];

const register = [
  body('first_name')
    .trim()
    .notEmpty().withMessage('First name is required.')
    .isLength({ max: 100 }).withMessage('First name must be 100 characters or fewer.'),

  body('last_name')
    .trim()
    .notEmpty().withMessage('Last name is required.')
    .isLength({ max: 100 }).withMessage('Last name must be 100 characters or fewer.'),

  body('email')
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Must be a valid email address.')
    .custom(value => {
      const domain = value.split('@')[1];
      if (!VALID_DOMAINS.includes(domain)) {
        throw new Error(`Email must be from one of: ${VALID_DOMAINS.join(', ')}.`);
      }
      return true;
    }),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/\d/).withMessage('Password must contain at least one number.')
];

const login = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Must be a valid email address.'),

  body('password')
    .notEmpty().withMessage('Password is required.')
];

const forgotPassword = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Must be a valid email address.')
];

const resetPassword = [
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/\d/).withMessage('Password must contain at least one number.')
];

const resendVerification = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Must be a valid email address.')
];

module.exports = { register, login, forgotPassword, resetPassword, resendVerification };
