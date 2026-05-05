const { Op, fn, col, literal } = require('sequelize');
const { User, Profile, Certification, Course, Degree, Licence, EmploymentHistory } = require('../models');

async function getOverviewStats() {
  const [totalUsers, verifiedUsers, totalProfiles, totalBids] = await Promise.all([
    require('../models').User.count(),
    require('../models').User.count({ where: { is_verified: true } }),
    Profile.count(),
    require('../models').Bid.count()
  ]);
  return { total_users: totalUsers, verified_users: verifiedUsers, total_profiles: totalProfiles, total_bids: totalBids };
}

function buildProfileWhere({ programme, graduation_year, industry_sector }) {
  const where = {};
  if (programme) where.programme = programme;
  if (industry_sector) where.industry_sector = industry_sector;
  if (graduation_year) {
    where.graduation_date = { [Op.between]: [`${graduation_year}-01-01`, `${graduation_year}-12-31`] };
  }
  return where;
}

async function getAlumniList(filters) {
  const profiles = await Profile.findAll({
    where: buildProfileWhere(filters),
    include: [{ model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] }],
    attributes: ['id', 'user_id', 'current_role', 'current_company', 'industry_sector', 'programme', 'graduation_date', 'linkedin_url'],
    order: [['graduation_date', 'DESC']]
  });
  return { total: profiles.length, alumni: profiles };
}

async function getSkillsGap(filters) {
  const profileWhere = buildProfileWhere(filters);

  const [certifications, courses, licences] = await Promise.all([
    Certification.findAll({
      attributes: ['title', 'provider', [fn('COUNT', col('Certification.id')), 'count']],
      include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
      group: ['title', 'provider'], order: [[literal('count'), 'DESC']], limit: 15, subQuery: false
    }),
    Course.findAll({
      attributes: ['title', 'provider', [fn('COUNT', col('Course.id')), 'count']],
      include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
      group: ['title', 'provider'], order: [[literal('count'), 'DESC']], limit: 15, subQuery: false
    }),
    Licence.findAll({
      attributes: ['title', 'provider', [fn('COUNT', col('Licence.id')), 'count']],
      include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
      group: ['title', 'provider'], order: [[literal('count'), 'DESC']], limit: 10, subQuery: false
    })
  ]);

  return {
    certifications: certifications.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) })),
    courses: courses.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) })),
    licences: licences.map(r => ({ title: r.title, provider: r.provider, count: parseInt(r.dataValues.count) }))
  };
}

async function getEmploymentBySector(filters) {
  const profileWhere = buildProfileWhere(filters);
  const rows = await Profile.findAll({
    where: { ...profileWhere, industry_sector: { [Op.ne]: null } },
    attributes: ['industry_sector', [fn('COUNT', col('Profile.id')), 'count']],
    group: ['industry_sector'],
    order: [[literal('count'), 'DESC']]
  });
  return { sectors: rows.map(r => ({ sector: r.industry_sector, count: parseInt(r.dataValues.count) })) };
}

async function getTopJobTitles(filters, limit = 10) {
  const profileWhere = buildProfileWhere(filters);
  const rows = await EmploymentHistory.findAll({
    attributes: ['job_title', [fn('COUNT', col('EmploymentHistory.id')), 'count']],
    include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
    group: ['job_title'], order: [[literal('count'), 'DESC']], limit: parseInt(limit), subQuery: false
  });
  return { job_titles: rows.map(r => ({ title: r.job_title, count: parseInt(r.dataValues.count) })) };
}

async function getTopEmployers(filters, limit = 10) {
  const profileWhere = buildProfileWhere(filters);
  const rows = await EmploymentHistory.findAll({
    attributes: ['company_name', [fn('COUNT', col('EmploymentHistory.id')), 'count']],
    include: [{ model: Profile, as: 'profile', where: profileWhere, attributes: [] }],
    group: ['company_name'], order: [[literal('count'), 'DESC']], limit: parseInt(limit), subQuery: false
  });
  return { employers: rows.map(r => ({ company: r.company_name, count: parseInt(r.dataValues.count) })) };
}

async function getProgrammesList() {
  const rows = await Profile.findAll({
    where: { programme: { [Op.ne]: null } },
    attributes: [[fn('DISTINCT', col('programme')), 'programme']],
    order: [['programme', 'ASC']]
  });
  return { programmes: rows.map(r => r.programme).filter(Boolean) };
}

async function getGraduationTrends() {
  const rows = await Profile.findAll({
    where: { graduation_date: { [Op.ne]: null } },
    attributes: [[fn('YEAR', col('graduation_date')), 'year'], [fn('COUNT', col('id')), 'count']],
    group: [fn('YEAR', col('graduation_date'))],
    order: [[fn('YEAR', col('graduation_date')), 'ASC']]
  });
  return { trends: rows.map(r => ({ year: parseInt(r.dataValues.year), count: parseInt(r.dataValues.count) })) };
}

async function getProgrammeDistribution() {
  const rows = await Profile.findAll({
    where: { programme: { [Op.ne]: null } },
    attributes: ['programme', [fn('COUNT', col('id')), 'count']],
    group: ['programme'],
    order: [[literal('count'), 'DESC']]
  });
  return { programmes: rows.map(r => ({ programme: r.programme, count: parseInt(r.dataValues.count) })) };
}

async function buildAlumniCSV(filters) {
  const profiles = await Profile.findAll({
    where: buildProfileWhere(filters),
    include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
    attributes: ['current_role', 'current_company', 'industry_sector', 'programme', 'graduation_date', 'linkedin_url'],
    order: [['graduation_date', 'DESC']]
  });

  const header = ['First Name', 'Last Name', 'Email', 'Programme', 'Graduation Year', 'Current Role', 'Current Company', 'Industry Sector', 'LinkedIn URL'];
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const rows = profiles.map(p => [
    p.user.first_name, p.user.last_name, p.user.email,
    p.programme,
    p.graduation_date ? p.graduation_date.substring(0, 4) : '',
    p.current_role, p.current_company, p.industry_sector, p.linkedin_url
  ].map(esc).join(','));

  return [header.join(','), ...rows].join('\r\n');
}

module.exports = {
  getOverviewStats,
  getAlumniList,
  getSkillsGap,
  getEmploymentBySector,
  getTopJobTitles,
  getTopEmployers,
  getProgrammesList,
  getGraduationTrends,
  getProgrammeDistribution,
  buildAlumniCSV
};
