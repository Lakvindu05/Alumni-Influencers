const { body } = require('express-validator');

const profileFields = [
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Bio must be 1000 characters or fewer.'),

  body('linkedin_url')
    .optional({ checkFalsy: true })
    .trim()
    .isURL().withMessage('LinkedIn URL must be a valid URL.'),

  body('current_role')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Current role must be 150 characters or fewer.'),

  body('current_company')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Current company must be 150 characters or fewer.'),

  body('industry_sector')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Industry sector must be 150 characters or fewer.'),

  body('programme')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Programme must be 150 characters or fewer.'),

  body('graduation_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Graduation date must be a valid date (YYYY-MM-DD).'),

  // Degrees
  body('degrees').optional().isArray().withMessage('Degrees must be an array.'),
  body('degrees.*.title')
    .notEmpty().withMessage('Degree title is required.'),
  body('degrees.*.institution_name')
    .notEmpty().withMessage('Degree institution name is required.'),
  body('degrees.*.completion_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Degree completion date must be a valid date (YYYY-MM-DD).'),

  // Certifications
  body('certifications').optional().isArray().withMessage('Certifications must be an array.'),
  body('certifications.*.title')
    .notEmpty().withMessage('Certification title is required.'),
  body('certifications.*.provider')
    .notEmpty().withMessage('Certification provider is required.'),
  body('certifications.*.completion_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Certification completion date must be a valid date (YYYY-MM-DD).'),

  // Licences
  body('licences').optional().isArray().withMessage('Licences must be an array.'),
  body('licences.*.title')
    .notEmpty().withMessage('Licence title is required.'),
  body('licences.*.provider')
    .notEmpty().withMessage('Licence provider is required.'),
  body('licences.*.completion_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Licence completion date must be a valid date (YYYY-MM-DD).'),

  // Courses
  body('courses').optional().isArray().withMessage('Courses must be an array.'),
  body('courses.*.title')
    .notEmpty().withMessage('Course title is required.'),
  body('courses.*.provider')
    .notEmpty().withMessage('Course provider is required.'),
  body('courses.*.completion_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Course completion date must be a valid date (YYYY-MM-DD).'),

  // Employment history
  body('employment_history').optional().isArray().withMessage('Employment history must be an array.'),
  body('employment_history.*.company_name')
    .notEmpty().withMessage('Company name is required.'),
  body('employment_history.*.job_title')
    .notEmpty().withMessage('Job title is required.'),
  body('employment_history.*.start_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Start date must be a valid date (YYYY-MM-DD).'),
  body('employment_history.*.end_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('End date must be a valid date (YYYY-MM-DD).')
];

module.exports = { profileFields };
