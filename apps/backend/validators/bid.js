const { body } = require('express-validator');

const placeBid = [
  body('bid_amount')
    .notEmpty().withMessage('Bid amount is required.')
    .isFloat({ min: 0.01 }).withMessage('Bid amount must be a positive number greater than 0.')
    .toFloat()
];

const updateBid = [
  body('bid_amount')
    .notEmpty().withMessage('Bid amount is required.')
    .isFloat({ min: 0.01 }).withMessage('Bid amount must be a positive number greater than 0.')
    .toFloat()
];

const finalizeAuction = [
  body('auction_date')
    .optional({ checkFalsy: true })
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Auction date must be a valid date (YYYY-MM-DD).')
];

module.exports = { placeBid, updateBid, finalizeAuction };
