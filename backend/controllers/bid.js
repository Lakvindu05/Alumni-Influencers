const { Bid } = require('../models');

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

async function updateBidStatusesForDate(auctionDate) {
  const bids = await Bid.findAll({
    where: {
      auction_date: auctionDate,
      is_active: true
    },
    order: [
      ['bid_amount', 'DESC'],
      ['created_on', 'ASC']
    ]
  });

  if (!bids.length) {
    return;
  }

  const winningBidId = bids[0].id;

  for (const bid of bids) {
    await bid.update({
      status: bid.id === winningBidId ? 'winning' : 'losing'
    });
  }
}

async function showBidPage(req, res) {
  try {
    const userId = req.session.user.id;
    const today = getTodayDate();

    const currentBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: today,
        is_active: true
      }
    });

    res.render('bid/index', {
      error: null,
      success: null,
      today,
      currentBid
    });
  } catch (error) {
    res.status(500).send('Failed to load bidding page.');
  }
}

async function submitBid(req, res) {
  try {
    const userId = req.session.user.id;
    const today = getTodayDate();
    const amount = parseFloat(req.body.bid_amount);

    if (!amount || isNaN(amount) || amount <= 0) {
      const currentBid = await Bid.findOne({
        where: {
          user_id: userId,
          auction_date: today,
          is_active: true
        }
      });

      return res.status(400).render('bid/index', {
        error: 'Please enter a valid bid amount.',
        success: null,
        today,
        currentBid
      });
    }

    let currentBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: today,
        is_active: true
      }
    });

    if (!currentBid) {
      currentBid = await Bid.create({
        user_id: userId,
        auction_date: today,
        bid_amount: amount,
        status: 'losing',
        is_active: true
      });
    } else {
      if (amount <= parseFloat(currentBid.bid_amount)) {
        return res.status(400).render('bid/index', {
          error: 'You can only increase your existing bid.',
          success: null,
          today,
          currentBid
        });
      }

      await currentBid.update({
        bid_amount: amount
      });
    }

    await updateBidStatusesForDate(today);

    const updatedBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: today,
        is_active: true
      }
    });

    res.render('bid/index', {
      error: null,
      success: 'Your bid has been submitted successfully.',
      today,
      currentBid: updatedBid
    });
  } catch (error) {
    res.status(500).send('Failed to submit bid.');
  }
}

module.exports = {
  showBidPage,
  submitBid
};