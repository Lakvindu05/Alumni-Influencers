const express = require('express');
const router = express.Router();
const bidController = require('../controllers/bid');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth, bidController.placeBid);
router.get('/me', requireAuth, bidController.getMyCurrentBid);
router.get('/me/history', requireAuth, bidController.getMyBidHistory);
router.put('/:id', requireAuth, bidController.updateBid);
router.post('/finalize', requireAuth, bidController.finalizeAuctionForDate);

module.exports = router;