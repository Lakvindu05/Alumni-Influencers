const {
  FeaturedHistory,
  User,
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory,
  Bid
} = require('../models');

function jsonError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    errors
  });
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

function sanitizeUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name
  };
}

function sanitizeProfile(profile) {
  if (!profile) return null;

  return {
    id: profile.id,
    bio: profile.bio,
    linkedin_url: profile.linkedin_url,
    profile_image_path: profile.profile_image_path,
    current_role: profile.current_role,
    current_company: profile.current_company,
    industry_sector: profile.industry_sector,
    programme: profile.programme,
    graduation_date: profile.graduation_date,
    degrees: profile.degrees || [],
    certifications: profile.certifications || [],
    licences: profile.licences || [],
    courses: profile.courses || [],
    employment_history: profile.employmentHistory || []
  };
}

function sanitizeWinningBid(bid) {
  if (!bid) return null;

  return {
    id: bid.id,
    user_id: bid.user_id,
    auction_date: bid.auction_date,
    bid_amount: bid.bid_amount,
    status: bid.status,
    is_active: bid.is_active,
    created_on: bid.created_on,
    updated_on: bid.updated_on
  };
}

function sanitizeFeaturedRecord(featuredRecord) {
  if (!featuredRecord) return null;

  return {
    id: featuredRecord.id,
    user_id: featuredRecord.user_id,
    bid_id: featuredRecord.bid_id,
    bid_amount: featuredRecord.bid_amount,
    auction_date: featuredRecord.auction_date,
    featured_date: featuredRecord.featured_date,
    created_on: featuredRecord.created_on
  };
}

async function getFeaturedAlumnusToday(req, res) {
  try {
    const today = getTodayDate();

    const featuredRecord = await FeaturedHistory.findOne({
      where: {
        featured_date: today
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'first_name', 'last_name'],
          include: [
            {
              model: Profile,
              as: 'profile',
              include: [
                { model: Degree, as: 'degrees' },
                { model: Certification, as: 'certifications' },
                { model: Licence, as: 'licences' },
                { model: Course, as: 'courses' },
                { model: EmploymentHistory, as: 'employmentHistory' }
              ]
            }
          ]
        },
        {
          model: Bid,
          as: 'bid'
        }
      ],
      order: [['id', 'DESC']]
    });

    if (!featuredRecord) {
      return jsonError(res, 404, 'No featured alumnus found for today.');
    }

    const user = featuredRecord.user || null;
    const profile = user?.profile || null;
    const winningBid = featuredRecord.bid || null;

    return res.status(200).json({
      success: true,
      message: 'Featured alumnus retrieved successfully.',
      data: {
        featured_date: today,
        featured_alumnus: {
          user: sanitizeUser(user),
          profile: sanitizeProfile(profile),
          featured_record: sanitizeFeaturedRecord(featuredRecord),
          winning_bid: sanitizeWinningBid(winningBid)
        }
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve featured alumnus.', {
      server: error.message
    });
  }
}

module.exports = {
  getFeaturedAlumnusToday
};