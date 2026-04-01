const { Op } = require('sequelize');
const { Bid, FeaturedHistory, AlumniEvent } = require('../models');

function jsonError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    errors
  });
}

function formatDateOnly(date) {
  return date.toISOString().split('T')[0];
}

function getTodayDate() {
  return formatDateOnly(new Date());
}

function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return formatDateOnly(date);
}

function getMonthBounds(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);

  return {
    monthStart: formatDateOnly(start),
    monthEndExclusive: formatDateOnly(end)
  };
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
    return null;
  }

  const winningBid = bids[0];

  for (const bid of bids) {
    await bid.update({
      status: bid.id === winningBid.id ? 'winning' : 'losing'
    });
  }

  return winningBid;
}

async function getMonthlyFeatureAllowance(userId, featuredDate) {
  const { monthStart, monthEndExclusive } = getMonthBounds(featuredDate);

  const monthlyWins = await FeaturedHistory.count({
    where: {
      user_id: userId,
      featured_date: {
        [Op.gte]: monthStart,
        [Op.lt]: monthEndExclusive
      }
    }
  });

  const bonusSlots = await AlumniEvent.count({
    where: {
      user_id: userId,
      grants_extra_feature_slot: true,
      event_date: {
        [Op.gte]: monthStart,
        [Op.lt]: monthEndExclusive
      }
    }
  });

  const allowedWins = 3 + bonusSlots;

  return {
    monthlyWins,
    bonusSlots,
    allowedWins,
    remainingSlots: Math.max(allowedWins - monthlyWins, 0)
  };
}

async function placeBid(req, res) {
  try {
    const userId = req.session.user.id;
    const auctionDate = getTodayDate();
    const featuredDate = getTomorrowDate();
    const amount = parseFloat(req.body.bid_amount);

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return jsonError(res, 400, 'Please provide a valid bid amount greater than zero.');
    }

    const monthlyAllowance = await getMonthlyFeatureAllowance(userId, featuredDate);

    if (monthlyAllowance.remainingSlots <= 0) {
      return jsonError(
        res,
        403,
        'Monthly featured limit reached for the target featured month.',
        monthlyAllowance
      );
    }

    let currentBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: auctionDate,
        is_active: true
      }
    });

    if (!currentBid) {
      currentBid = await Bid.create({
        user_id: userId,
        auction_date: auctionDate,
        bid_amount: amount,
        status: 'losing',
        is_active: true
      });
    } else {
      if (amount <= parseFloat(currentBid.bid_amount)) {
        return jsonError(res, 400, 'You can only increase your existing bid.', {
          current_bid_amount: currentBid.bid_amount,
          auction_date: auctionDate,
          featured_date: featuredDate
        });
      }

      await currentBid.update({
        bid_amount: amount
      });
    }

    await updateBidStatusesForDate(auctionDate);

    const updatedBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: auctionDate,
        is_active: true
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Bid submitted successfully for tomorrow’s featured slot.',
      data: {
        auction_date: auctionDate,
        featured_date: featuredDate,
        bid: updatedBid,
        monthly_allowance: monthlyAllowance
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to submit bid.', {
      server: error.message
    });
  }
}

async function getMyCurrentBid(req, res) {
  try {
    const userId = req.session.user.id;
    const auctionDate = getTodayDate();
    const featuredDate = getTomorrowDate();

    const currentBid = await Bid.findOne({
      where: {
        user_id: userId,
        auction_date: auctionDate,
        is_active: true
      }
    });

    const monthlyAllowance = await getMonthlyFeatureAllowance(userId, featuredDate);

    return res.status(200).json({
      success: true,
      message: 'Current bid for tomorrow’s featured slot retrieved successfully.',
      data: {
        auction_date: auctionDate,
        featured_date: featuredDate,
        current_bid: currentBid,
        monthly_allowance: monthlyAllowance
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve current bid.', {
      server: error.message
    });
  }
}

async function getMyBidHistory(req, res) {
  try {
    const userId = req.session.user.id;
    const today = getTodayDate();

    const bids = await Bid.findAll({
      where: { user_id: userId },
      order: [
        ['auction_date', 'DESC'],
        ['created_on', 'DESC']
      ]
    });

    const bidsWithFeaturedDates = bids.map((bid) => {
      const auctionDateObj = new Date(`${bid.auction_date}T00:00:00`);
      auctionDateObj.setDate(auctionDateObj.getDate() + 1);

      return {
        ...bid.toJSON(),
        featured_date: formatDateOnly(auctionDateObj),
        is_today_auction: bid.auction_date === today
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Bid history retrieved successfully.',
      data: {
        bids: bidsWithFeaturedDates
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve bid history.', {
      server: error.message
    });
  }
}

async function updateBid(req, res) {
  try {
    const userId = req.session.user.id;
    const bidId = parseInt(req.params.id, 10);
    const amount = parseFloat(req.body.bid_amount);
    const auctionDate = getTodayDate();
    const featuredDate = getTomorrowDate();

    if (!bidId || Number.isNaN(bidId)) {
      return jsonError(res, 400, 'A valid bid id is required.');
    }

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return jsonError(res, 400, 'Please provide a valid bid amount greater than zero.');
    }

    const bid = await Bid.findOne({
      where: {
        id: bidId,
        user_id: userId,
        is_active: true
      }
    });

    if (!bid) {
      return jsonError(res, 404, 'Bid not found.');
    }

    if (bid.auction_date !== auctionDate) {
      return jsonError(
        res,
        400,
        'Only today’s active auction bid can be updated.',
        {
          auction_date: auctionDate,
          featured_date: featuredDate
        }
      );
    }

    if (amount <= parseFloat(bid.bid_amount)) {
      return jsonError(res, 400, 'You can only increase your existing bid.', {
        current_bid_amount: bid.bid_amount,
        auction_date: auctionDate,
        featured_date: featuredDate
      });
    }

    await bid.update({
      bid_amount: amount
    });

    await updateBidStatusesForDate(auctionDate);

    const updatedBid = await Bid.findByPk(bid.id);

    return res.status(200).json({
      success: true,
      message: 'Bid updated successfully for tomorrow’s featured slot.',
      data: {
        auction_date: auctionDate,
        featured_date: featuredDate,
        bid: updatedBid
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to update bid.', {
      server: error.message
    });
  }
}

/**
 * Temporary protected endpoint to simulate end-of-day auction finalization.
 * It finalizes today's auction and creates a featured record for tomorrow.
 */
async function finalizeAuctionForDate(req, res) {
  try {
    const auctionDate = req.body.auction_date || getTodayDate();

    const auctionDateObj = new Date(`${auctionDate}T00:00:00`);
    auctionDateObj.setDate(auctionDateObj.getDate() + 1);
    const featuredDate = formatDateOnly(auctionDateObj);

    const winningBid = await updateBidStatusesForDate(auctionDate);

    if (!winningBid) {
      return jsonError(res, 404, 'No active bids found for the specified auction date.');
    }

    const alreadyFeatured = await FeaturedHistory.findOne({
      where: {
        bid_id: winningBid.id,
        featured_date: featuredDate
      }
    });

    if (alreadyFeatured) {
      return res.status(200).json({
        success: true,
        message: 'Auction already finalized for this featured date.',
        data: {
          auction_date: auctionDate,
          featured_date: featuredDate,
          featured_record: alreadyFeatured
        }
      });
    }

    const monthlyAllowance = await getMonthlyFeatureAllowance(
      winningBid.user_id,
      featuredDate
    );

    if (monthlyAllowance.remainingSlots <= 0) {
      return jsonError(
        res,
        403,
        'Winning user has already reached the monthly feature limit.',
        monthlyAllowance
      );
    }

    const featuredRecord = await FeaturedHistory.create({
      user_id: winningBid.user_id,
      bid_id: winningBid.id,
      bid_amount: winningBid.bid_amount,
      auction_date: auctionDate,
      featured_date: featuredDate
    });

    return res.status(201).json({
      success: true,
      message: 'Auction finalized successfully.',
      data: {
        auction_date: auctionDate,
        featured_date: featuredDate,
        winning_bid: winningBid,
        featured_record: featuredRecord
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to finalize auction.', {
      server: error.message
    });
  }
}

module.exports = {
  placeBid,
  getMyCurrentBid,
  getMyBidHistory,
  updateBid,
  finalizeAuctionForDate
};