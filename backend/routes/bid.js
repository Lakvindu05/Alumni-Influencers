var express = require('express');
var router = express.Router();
const bidController = require('../controllers/bid');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, bidController.showBidPage);
router.post('/', requireAuth, bidController.submitBid);

module.exports = router;