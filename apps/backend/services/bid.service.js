const { Op } = require('sequelize');
const { Bid, FeaturedHistory, AlumniEvent } = require('../models');

function formatDateOnly(date) {
  return date.toISOString().split('T')[0];
}

function getTodayDate() {
  return formatDateOnly(new Date());
}

function getTomorrowDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatDateOnly(d);
}

function getMonthBounds(dateString) {
  const d = new Date(`${dateString}T00:00:00`);
  const start = new Date(d.getFullYear(), d.getMonth(), 1);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  return { monthStart: formatDateOnly(start), monthEndExclusive: formatDateOnly(end) };
}

async function updateBidStatusesForDate(auctionDate) {
  const bids = await Bid.findAll({
    where: { auction_date: auctionDate, is_active: true },
    order: [['bid_amount', 'DESC'], ['created_on', 'ASC']]
  });
  if (!bids.length) return null;

  const winner = bids[0];
  for (const bid of bids) {
    await bid.update({ status: bid.id === winner.id ? 'winning' : 'losing' });
  }
  return winner;
}

async function getMonthlyFeatureAllowance(userId, featuredDate) {
  const { monthStart, monthEndExclusive } = getMonthBounds(featuredDate);

  const [monthlyWins, bonusSlots] = await Promise.all([
    FeaturedHistory.count({
      where: { user_id: userId, featured_date: { [Op.gte]: monthStart, [Op.lt]: monthEndExclusive } }
    }),
    AlumniEvent.count({
      where: { user_id: userId, grants_extra_feature_slot: true, event_date: { [Op.gte]: monthStart, [Op.lt]: monthEndExclusive } }
    })
  ]);

  const allowedWins = 3 + bonusSlots;
  return { monthlyWins, bonusSlots, allowedWins, remainingSlots: Math.max(allowedWins - monthlyWins, 0) };
}

async function placeBid(userId, bidAmount) {
  const amount = parseFloat(bidAmount);
  if (!amount || Number.isNaN(amount) || amount <= 0) {
    throw Object.assign(new Error('Please provide a valid bid amount greater than zero.'), { status: 400 });
  }

  const auctionDate = getTodayDate();
  const featuredDate = getTomorrowDate();
  const monthlyAllowance = await getMonthlyFeatureAllowance(userId, featuredDate);

  if (monthlyAllowance.remainingSlots <= 0) {
    throw Object.assign(new Error('Monthly featured limit reached for the target featured month.'), { status: 403, extra: monthlyAllowance });
  }

  let currentBid = await Bid.findOne({ where: { user_id: userId, auction_date: auctionDate, is_active: true } });

  if (!currentBid) {
    currentBid = await Bid.create({ user_id: userId, auction_date: auctionDate, bid_amount: amount, status: 'losing', is_active: true });
  } else {
    if (amount <= parseFloat(currentBid.bid_amount)) {
      throw Object.assign(new Error('You can only increase your existing bid.'), { status: 400 });
    }
    await currentBid.update({ bid_amount: amount });
  }

  await updateBidStatusesForDate(auctionDate);

  const updatedBid = await Bid.findOne({ where: { user_id: userId, auction_date: auctionDate, is_active: true } });
  return { auction_date: auctionDate, featured_date: featuredDate, bid: updatedBid, monthly_allowance: monthlyAllowance };
}

async function getMyCurrentBid(userId) {
  const auctionDate = getTodayDate();
  const featuredDate = getTomorrowDate();

  const [currentBid, monthlyAllowance] = await Promise.all([
    Bid.findOne({ where: { user_id: userId, auction_date: auctionDate, is_active: true } }),
    getMonthlyFeatureAllowance(userId, featuredDate)
  ]);

  return { auction_date: auctionDate, featured_date: featuredDate, current_bid: currentBid, monthly_allowance: monthlyAllowance };
}

async function getMyBidHistory(userId) {
  const today = getTodayDate();
  const bids = await Bid.findAll({
    where: { user_id: userId },
    order: [['auction_date', 'DESC'], ['created_on', 'DESC']]
  });

  return bids.map(bid => {
    const d = new Date(`${bid.auction_date}T00:00:00`);
    d.setDate(d.getDate() + 1);
    return { ...bid.toJSON(), featured_date: formatDateOnly(d), is_today_auction: bid.auction_date === today };
  });
}

async function updateBid(userId, bidId, bidAmount) {
  const id = parseInt(bidId, 10);
  const amount = parseFloat(bidAmount);
  const auctionDate = getTodayDate();
  const featuredDate = getTomorrowDate();

  if (!id || Number.isNaN(id)) throw Object.assign(new Error('A valid bid id is required.'), { status: 400 });
  if (!amount || Number.isNaN(amount) || amount <= 0) throw Object.assign(new Error('Please provide a valid bid amount greater than zero.'), { status: 400 });

  const bid = await Bid.findOne({ where: { id, user_id: userId, is_active: true } });
  if (!bid) throw Object.assign(new Error('Bid not found.'), { status: 404 });
  if (bid.auction_date !== auctionDate) throw Object.assign(new Error("Only today's active auction bid can be updated."), { status: 400 });
  if (amount <= parseFloat(bid.bid_amount)) throw Object.assign(new Error('You can only increase your existing bid.'), { status: 400 });

  await bid.update({ bid_amount: amount });
  await updateBidStatusesForDate(auctionDate);

  return { auction_date: auctionDate, featured_date: featuredDate, bid: await Bid.findByPk(bid.id) };
}

async function finalizeAuction(auctionDate) {
  const date = auctionDate || getTodayDate();
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + 1);
  const featuredDate = formatDateOnly(d);

  const winningBid = await updateBidStatusesForDate(date);
  if (!winningBid) throw Object.assign(new Error('No active bids found for the specified auction date.'), { status: 404 });

  const alreadyFeatured = await FeaturedHistory.findOne({ where: { bid_id: winningBid.id, featured_date: featuredDate } });
  if (alreadyFeatured) {
    return { auction_date: date, featured_date: featuredDate, featured_record: alreadyFeatured, already_finalized: true };
  }

  const allowance = await getMonthlyFeatureAllowance(winningBid.user_id, featuredDate);
  if (allowance.remainingSlots <= 0) {
    throw Object.assign(new Error('Winning user has already reached the monthly feature limit.'), { status: 403, extra: allowance });
  }

  const featuredRecord = await FeaturedHistory.create({
    user_id: winningBid.user_id,
    bid_id: winningBid.id,
    bid_amount: winningBid.bid_amount,
    auction_date: date,
    featured_date: featuredDate
  });

  return { auction_date: date, featured_date: featuredDate, winning_bid: winningBid, featured_record: featuredRecord };
}

module.exports = {
  placeBid,
  getMyCurrentBid,
  getMyBidHistory,
  updateBid,
  finalizeAuction
};
