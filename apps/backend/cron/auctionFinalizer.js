const cron = require('node-cron');
const { Op } = require('sequelize');
const { Bid, FeaturedHistory, AlumniEvent } = require('../models');

function formatDateOnly(date) {
  return date.toISOString().split('T')[0];
}

function getYesterdayDate() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateOnly(d);
}

function getTodayDate() {
  return formatDateOnly(new Date());
}

function getMonthBounds(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end   = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return {
    monthStart:          formatDateOnly(start),
    monthEndExclusive:   formatDateOnly(end)
  };
}

async function getMonthlyFeatureAllowance(userId, featuredDate) {
  const { monthStart, monthEndExclusive } = getMonthBounds(featuredDate);

  const [monthlyWins, bonusSlots] = await Promise.all([
    FeaturedHistory.count({
      where: {
        user_id: userId,
        featured_date: { [Op.gte]: monthStart, [Op.lt]: monthEndExclusive }
      }
    }),
    AlumniEvent.count({
      where: {
        user_id: userId,
        grants_extra_feature_slot: true,
        event_date: { [Op.gte]: monthStart, [Op.lt]: monthEndExclusive }
      }
    })
  ]);

  const allowedWins = 3 + bonusSlots;
  return { monthlyWins, bonusSlots, allowedWins, remainingSlots: Math.max(allowedWins - monthlyWins, 0) };
}

async function finalizeAuction(auctionDate) {
  const auctionDateObj = new Date(`${auctionDate}T00:00:00`);
  auctionDateObj.setDate(auctionDateObj.getDate() + 1);
  const featuredDate = formatDateOnly(auctionDateObj);

  const bids = await Bid.findAll({
    where: { auction_date: auctionDate, is_active: true },
    order: [['bid_amount', 'DESC'], ['created_on', 'ASC']]
  });

  if (!bids.length) {
    console.log(`[Cron] No active bids for ${auctionDate} — nothing to finalize.`);
    return;
  }

  const winningBid = bids[0];

  for (const bid of bids) {
    await bid.update({ status: bid.id === winningBid.id ? 'won' : 'lost' });
  }

  const alreadyFeatured = await FeaturedHistory.findOne({
    where: { bid_id: winningBid.id, featured_date: featuredDate }
  });

  if (alreadyFeatured) {
    console.log(`[Cron] Auction ${auctionDate} already finalized.`);
    return;
  }

  const allowance = await getMonthlyFeatureAllowance(winningBid.user_id, featuredDate);

  if (allowance.remainingSlots <= 0) {
    console.log(`[Cron] Winning user hit monthly limit — skipping feature for ${featuredDate}.`);
    return;
  }

  await FeaturedHistory.create({
    user_id:      winningBid.user_id,
    bid_id:       winningBid.id,
    bid_amount:   winningBid.bid_amount,
    auction_date: auctionDate,
    featured_date: featuredDate
  });

  console.log(`[Cron] Auction ${auctionDate} finalized. Winner: user ${winningBid.user_id}, bid £${winningBid.bid_amount}, featured on ${featuredDate}.`);
}

// Runs every day at midnight (00:00)
function startAuctionCron() {
  cron.schedule('0 0 * * *', async () => {
    const yesterday = getYesterdayDate();
    console.log(`[Cron] Running midnight auction finalizer for ${yesterday}...`);
    try {
      await finalizeAuction(yesterday);
    } catch (err) {
      console.error('[Cron] Auction finalizer failed:', err.message);
    }
  }, { timezone: 'Asia/Colombo' });

  console.log('[Cron] Auction finalizer scheduled — runs daily at midnight (Asia/Colombo).');
}

module.exports = { startAuctionCron, finalizeAuction };
