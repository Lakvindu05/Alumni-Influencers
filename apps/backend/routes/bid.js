const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bid');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../validators/bid');

router.post('/',          requireAuth, v.placeBid,        validate, bidController.placeBid);
router.get('/me',         requireAuth,                              bidController.getMyCurrentBid);
router.get('/me/history', requireAuth,                              bidController.getMyBidHistory);
router.put('/:id',        requireAuth, v.updateBid,       validate, bidController.updateBid);
router.post('/finalize',  requireAuth, v.finalizeAuction, validate, bidController.finalizeAuctionForDate);

module.exports = router;
