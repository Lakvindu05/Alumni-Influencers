const { Op, fn, col, literal } = require('sequelize');
const { sequelize, User, Profile, Certification, Course, Degree, Licence, EmploymentHistory, Bid, FeaturedHistory } = require('../models');


function jsonError(res, status, message) {
  return res.status(status).json({ success: false, message });
}

// GET /api/analytics/overview
async function getOverview(req, res) {
  try {
    const [totalUsers, verifiedUsers, totalProfiles, totalBids] = await Promise.all([
      User.count(),
      User.count({ where: { is_verified: true } }),
      Profile.count(),
      Bid.count()
    ]);

    return res.status(200).json({
      success: true,
      message: 'Overview stats retrieved successfully.',
      data: {
        total_users: totalUsers,
        verified_users: verifiedUsers,
        total_profiles: totalProfiles,
        total_bids: totalBids
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/alumni?programme=&graduation_year=&industry_sector=&page=1&limit=20
async function getAlumni(req, res) {
  try {
    const { programme, graduation_year, industry_sector } = req.query;
    const limit  = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 500);
    const page   = Math.max(parseInt(req.query.page) || 1, 1);
    const offset = (page - 1) * limit;

    const where = {};
    if (programme) where.programme = programme;
    if (industry_sector) where.industry_sector = industry_sector;
    if (graduation_year) {
      where.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const { count, rows: profiles } = await Profile.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ],
      attributes: ['id', 'user_id', 'current_role', 'current_company', 'industry_sector', 'programme', 'graduation_date', 'linkedin_url'],
      order: [['graduation_date', 'DESC']],
      limit,
      offset,
      distinct: true
    });

    return res.status(200).json({
      success: true,
      message: 'Alumni list retrieved successfully.',
      data: {
        total: count,
        page,
        limit,
        total_pages: Math.ceil(count / limit),
        alumni: profiles
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/skills-gap?programme=&graduation_year=
async function getSkillsGap(req, res) {
  try {
    const { programme, graduation_year } = req.query;

    const profileWhere = {};
    if (programme) profileWhere.programme = programme;
    if (graduation_year) {
      profileWhere.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const [certifications, courses, licences] = await Promise.all([
      Certification.findAll({
        attributes: ['title', 'provider', [fn('COUNT', col('Certification.id')), 'count']],
        include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
        group: ['title', 'provider'],
        order: [[literal('count'), 'DESC']],
        limit: 15,
        subQuery: false
      }),
      Course.findAll({
        attributes: ['title', 'provider', [fn('COUNT', col('Course.id')), 'count']],
        include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
        group: ['title', 'provider'],
        order: [[literal('count'), 'DESC']],
        limit: 15,
        subQuery: false
      }),
      Licence.findAll({
        attributes: ['title', 'provider', [fn('COUNT', col('Licence.id')), 'count']],
        include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
        group: ['title', 'provider'],
        order: [[literal('count'), 'DESC']],
        limit: 10,
        subQuery: false
      })
    ]);

    return res.status(200).json({
      success: true,
      message: 'Skills gap data retrieved successfully.',
      data: {
        certifications: certifications.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) })),
        courses: courses.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) })),
        licences: licences.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/employment-by-sector?programme=&graduation_year=
async function getEmploymentBySector(req, res) {
  try {
    const { programme, graduation_year } = req.query;

    const profileWhere = {};
    if (programme) profileWhere.programme = programme;
    if (graduation_year) {
      profileWhere.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const bySector = await Profile.findAll({
      where: { ...profileWhere, industry_sector: { [Op.ne]: null } },
      attributes: ['industry_sector', [fn('COUNT', col('Profile.id')), 'count']],
      group: ['industry_sector'],
      order: [[literal('count'), 'DESC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Employment by sector retrieved successfully.',
      data: {
        sectors: bySector.map(r => ({
          sector: r.industry_sector,
          count: parseInt(r.dataValues.count)
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/job-titles?programme=&graduation_year=&limit=10
async function getJobTitles(req, res) {
  try {
    const { programme, graduation_year, limit = 10 } = req.query;

    const profileWhere = {};
    if (programme) profileWhere.programme = programme;
    if (graduation_year) {
      profileWhere.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const titles = await EmploymentHistory.findAll({
      attributes: ['job_title', [fn('COUNT', col('EmploymentHistory.id')), 'count']],
      include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
      group: ['job_title'],
      order: [[literal('count'), 'DESC']],
      limit: parseInt(limit),
      subQuery: false
    });

    return res.status(200).json({
      success: true,
      message: 'Top job titles retrieved successfully.',
      data: {
        job_titles: titles.map(r => ({
          title: r.job_title,
          count: parseInt(r.dataValues.count)
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/top-employers?programme=&graduation_year=&limit=10
async function getTopEmployers(req, res) {
  try {
    const { programme, graduation_year, limit = 10 } = req.query;

    const profileWhere = {};
    if (programme) profileWhere.programme = programme;
    if (graduation_year) {
      profileWhere.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const employers = await EmploymentHistory.findAll({
      attributes: ['company_name', [fn('COUNT', col('EmploymentHistory.id')), 'count']],
      include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
      group: ['company_name'],
      order: [[literal('count'), 'DESC']],
      limit: parseInt(limit),
      subQuery: false
    });

    return res.status(200).json({
      success: true,
      message: 'Top employers retrieved successfully.',
      data: {
        employers: employers.map(r => ({
          company: r.company_name,
          count: parseInt(r.dataValues.count)
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/programmes
async function getProgrammes(req, res) {
  try {
    const programmes = await Profile.findAll({
      where: { programme: { [Op.ne]: null } },
      attributes: [[fn('DISTINCT', col('programme')), 'programme']],
      order: [['programme', 'ASC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Programmes retrieved successfully.',
      data: {
        programmes: programmes.map(r => r.programme).filter(Boolean)
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/alumni/export
async function exportAlumniCSV(req, res) {
  try {
    const { programme, graduation_year, industry_sector } = req.query;

    const where = {};
    if (programme) where.programme = programme;
    if (industry_sector) where.industry_sector = industry_sector;
    if (graduation_year) {
      where.graduation_date = {
        [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`]
      };
    }

    const queryOpts = {
      where,
      include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
      attributes: ['current_role', 'current_company', 'industry_sector', 'programme', 'graduation_date', 'linkedin_url'],
      order: [['graduation_date', 'DESC']]
    };

    if (req.query.limit) {
      const exportLimit  = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 500);
      const exportPage   = Math.max(parseInt(req.query.page) || 1, 1);
      queryOpts.limit  = exportLimit;
      queryOpts.offset = (exportPage - 1) * exportLimit;
    }

    const profiles = await Profile.findAll(queryOpts);

    const header = ['First Name', 'Last Name', 'Email', 'Programme', 'Graduation Year', 'Current Role', 'Current Company', 'Industry Sector', 'LinkedIn URL'];

    const escape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const rows = profiles.map(p => [
      p.user.first_name,
      p.user.last_name,
      p.user.email,
      p.programme,
      p.graduation_date ? p.graduation_date.substring(0, 4) : '',
      p.current_role,
      p.current_company,
      p.industry_sector,
      p.linkedin_url
    ].map(escape).join(','));

    const csv = [header.join(','), ...rows].join('\r\n');
    const filename = `alumni-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/graduation-trends
async function getGraduationTrends(req, res) {
  try {
    const trends = await Profile.findAll({
      where: { graduation_date: { [Op.ne]: null } },
      attributes: [
        [fn('YEAR', col('graduation_date')), 'year'],
        [fn('COUNT', col('id')), 'count']
      ],
      group: [fn('YEAR', col('graduation_date'))],
      order: [[fn('YEAR', col('graduation_date')), 'ASC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Graduation trends retrieved successfully.',
      data: {
        trends: trends.map(r => ({
          year: parseInt(r.dataValues.year),
          count: parseInt(r.dataValues.count)
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/programme-distribution
async function getProgrammeDistribution(req, res) {
  try {
    const distribution = await Profile.findAll({
      where: { programme: { [Op.ne]: null } },
      attributes: ['programme', [fn('COUNT', col('id')), 'count']],
      group: ['programme'],
      order: [[literal('count'), 'DESC']]
    });

    return res.status(200).json({
      success: true,
      message: 'Programme distribution retrieved successfully.',
      data: {
        programmes: distribution.map(r => ({
          programme: r.programme,
          count: parseInt(r.dataValues.count)
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

// GET /api/analytics/bids
async function getBidStats(req, res) {
  try {
    const [total, active, won] = await Promise.all([
      Bid.count(),
      Bid.count({ where: { is_active: true } }),
      Bid.count({ where: { status: 'won' } })
    ]);

    const recentWinners = await FeaturedHistory.findAll({
      include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name'] }],
      order: [['featured_date', 'DESC']],
      limit: 5
    });

    return res.status(200).json({
      success: true,
      message: 'Bid stats retrieved successfully.',
      data: {
        total_bids: total,
        active_bids: active,
        won_bids: won,
        recent_winners: recentWinners.map(f => ({
          featured_date: f.featured_date,
          bid_amount: f.bid_amount,
          name: f.user ? `${f.user.first_name} ${f.user.last_name}` : 'Unknown'
        }))
      }
    });
  } catch (error) {
    return jsonError(res, 500, error.message);
  }
}

module.exports = {
  getOverview,
  getAlumni,
  getSkillsGap,
  getEmploymentBySector,
  getJobTitles,
  getTopEmployers,
  getProgrammes,
  getGraduationTrends,
  getProgrammeDistribution,
  exportAlumniCSV,
  getBidStats
};
