const { query } = require('express-validator');

const currentYear = new Date().getFullYear();

const alumniFilters = [
  query('graduation_year')
    .optional({ checkFalsy: true })
    .isInt({ min: 1900, max: currentYear + 10 })
    .withMessage(`Graduation year must be a number between 1900 and ${currentYear + 10}.`)
    .toInt(),

  query('limit')
    .optional({ checkFalsy: true })
    .isInt({ min: 1, max: 1000 }).withMessage('Limit must be an integer between 1 and 1000.')
    .toInt(),

  query('page')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('Page must be a positive integer.')
    .toInt()
];

const topListParams = [
  query('limit')
    .optional({ checkFalsy: true })
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be an integer between 1 and 100.')
    .toInt(),

  query('graduation_year')
    .optional({ checkFalsy: true })
    .isInt({ min: 1900, max: currentYear + 10 })
    .withMessage(`Graduation year must be a number between 1900 and ${currentYear + 10}.`)
    .toInt()
];

module.exports = { alumniFilters, topListParams };
