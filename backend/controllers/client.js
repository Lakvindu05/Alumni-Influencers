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
    graduation_date: profile.graduation_date,
    degrees: profile.degrees || [],
    certifications: profile.certifications || [],
    licences: profile.licences || [],
    courses: profile.courses || [],
    employment_history: profile.employmentHistory || []
  };
}

async function getFeaturedAlumnusForClient(req, res) {
  try {
    const today = getTodayDate();

    const featuredRecord = await FeaturedHistory.findOne({
      where: { featured_date: today },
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

    return res.status(200).json({
      success: true,
      message: 'Featured alumnus retrieved successfully for client access.',
      data: {
        featured_date: today,
        client_type: req.apiKey.client_type,
        featured_alumnus: {
          user: sanitizeUser(featuredRecord.user),
          profile: sanitizeProfile(featuredRecord.user?.profile || null),
          winning_bid: featuredRecord.bid
        }
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve featured alumnus for client.', {
      server: error.message
    });
  }
}

module.exports = {
  getFeaturedAlumnusForClient
};