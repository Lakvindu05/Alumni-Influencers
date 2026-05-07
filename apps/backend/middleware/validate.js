const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const mapped = errors.array().reduce((acc, e) => {
      if (!acc[e.path]) acc[e.path] = e.msg;
      return acc;
    }, {});
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: mapped
    });
  }
  next();
}

module.exports = validate;
