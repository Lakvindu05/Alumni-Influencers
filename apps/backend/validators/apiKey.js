const { body } = require('express-validator');

const VALID_ROLES = ['read:alumni', 'read:analytics', 'read:alumni_of_day', 'read:donations', 'read:bids'];

const createApiKey = [
  body('name')
    .trim()
    .notEmpty().withMessage('Key name is required.')
    .isLength({ max: 100 }).withMessage('Key name must be 100 characters or fewer.'),

  body('client_type')
    .trim()
    .notEmpty().withMessage('Client type is required.')
    .isLength({ max: 100 }).withMessage('Client type must be 100 characters or fewer.'),

  body('roles')
    .notEmpty().withMessage('Roles are required.')
    .isArray({ min: 1 }).withMessage('Roles must be a non-empty array.')
    .custom(roles => {
      const invalid = roles.filter(r => !VALID_ROLES.includes(r));
      if (invalid.length) {
        throw new Error(`Invalid role(s): ${invalid.join(', ')}. Valid roles: ${VALID_ROLES.join(', ')}.`);
      }
      return true;
    })
];

module.exports = { createApiKey };
