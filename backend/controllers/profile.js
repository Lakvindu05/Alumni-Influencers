const profileModel = require('../models/profile');

function normalizeRows(fields, body) {
  const firstField = fields[0];
  const source = body[firstField];

  if (!source) {
    return [];
  }

  const values = Array.isArray(source) ? source : [source];
  const rowCount = values.length;
  const rows = [];

  for (let i = 0; i < rowCount; i++) {
    const row = {};
    let hasValue = false;

    for (const field of fields) {
      const fieldValue = Array.isArray(body[field]) ? body[field][i] : body[field];
      row[field] = fieldValue;

      if (fieldValue !== undefined && fieldValue !== null && String(fieldValue).trim() !== '') {
        hasValue = true;
      }
    }

    if (hasValue) {
      rows.push(row);
    }
  }

  return rows;
}

async function showProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const fullProfile = await profileModel.findFullProfileByUserId(userId);

    if (!fullProfile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/show', {
      user: req.session.user,
      profile: fullProfile.profile,
      degrees: fullProfile.degrees,
      certifications: fullProfile.certifications,
      licences: fullProfile.licences,
      courses: fullProfile.courses,
      employmentHistory: fullProfile.employmentHistory
    });
  } catch (error) {
    res.status(500).send('Failed to load profile.');
  }
}

function showCreateProfile(req, res) {
  res.render('profile/form', {
    error: null,
    profile: {},
    degrees: [],
    certifications: [],
    licences: [],
    courses: [],
    employmentHistory: [],
    formMode: 'create'
  });
}

async function createProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const existingProfile = await profileModel.findByUserId(userId);

    if (existingProfile) {
      return res.redirect('/profile');
    }

    const {
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      graduation_date
    } = req.body;

    const profileId = await profileModel.createProfile({
      userId,
      bio,
      linkedinUrl: linkedin_url,
      profileImagePath: profile_image_path,
      currentRole: current_role,
      currentCompany: current_company,
      industrySector: industry_sector,
      graduationDate: graduation_date || null
    });

    const createdProfile = await profileModel.findByUserId(userId);

    const degrees = normalizeRows(
      ['degree_title', 'degree_institution_name', 'degree_official_degree_url', 'degree_completion_date'],
      req.body
    ).map(row => ({
      title: row.degree_title,
      institution_name: row.degree_institution_name,
      official_degree_url: row.degree_official_degree_url,
      completion_date: row.degree_completion_date
    }));

    const certifications = normalizeRows(
      ['cert_title', 'cert_provider', 'cert_course_url', 'cert_completion_date'],
      req.body
    ).map(row => ({
      title: row.cert_title,
      provider: row.cert_provider,
      course_url: row.cert_course_url,
      completion_date: row.cert_completion_date
    }));

    const licences = normalizeRows(
      ['licence_title', 'licence_provider', 'licence_body_url', 'licence_completion_date'],
      req.body
    ).map(row => ({
      title: row.licence_title,
      provider: row.licence_provider,
      body_url: row.licence_body_url,
      completion_date: row.licence_completion_date
    }));

    const courses = normalizeRows(
      ['course_title', 'course_provider', 'course_url', 'course_completion_date'],
      req.body
    ).map(row => ({
      title: row.course_title,
      provider: row.course_provider,
      course_url: row.course_url,
      completion_date: row.course_completion_date
    }));

    const employmentHistory = normalizeRows(
      ['job_company_name', 'job_title', 'job_industry_sector', 'job_start_date', 'job_end_date', 'job_is_current'],
      req.body
    ).map(row => ({
      company_name: row.job_company_name,
      job_title: row.job_title,
      industry_sector: row.job_industry_sector,
      start_date: row.job_start_date,
      end_date: row.job_end_date,
      is_current: row.job_is_current === 'on'
    }));

    await profileModel.replaceDegrees(createdProfile.id, degrees);
    await profileModel.replaceCertifications(createdProfile.id, certifications);
    await profileModel.replaceLicences(createdProfile.id, licences);
    await profileModel.replaceCourses(createdProfile.id, courses);
    await profileModel.replaceEmploymentHistory(createdProfile.id, employmentHistory);

    res.redirect('/profile');
  } catch (error) {
    res.status(500).render('profile/form', {
      error: 'Failed to create profile.',
      profile: req.body,
      degrees: [],
      certifications: [],
      licences: [],
      courses: [],
      employmentHistory: [],
      formMode: 'create'
    });
  }
}

async function showEditProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const fullProfile = await profileModel.findFullProfileByUserId(userId);

    if (!fullProfile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/form', {
      error: null,
      profile: fullProfile.profile,
      degrees: fullProfile.degrees,
      certifications: fullProfile.certifications,
      licences: fullProfile.licences,
      courses: fullProfile.courses,
      employmentHistory: fullProfile.employmentHistory,
      formMode: 'edit'
    });
  } catch (error) {
    res.status(500).send('Failed to load profile for editing.');
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const existingProfile = await profileModel.findByUserId(userId);

    if (!existingProfile) {
      return res.redirect('/profile/create');
    }

    const {
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      graduation_date
    } = req.body;

    await profileModel.updateProfile(userId, {
      bio,
      linkedinUrl: linkedin_url,
      profileImagePath: profile_image_path,
      currentRole: current_role,
      currentCompany: current_company,
      industrySector: industry_sector,
      graduationDate: graduation_date || null
    });

    const degrees = normalizeRows(
      ['degree_title', 'degree_institution_name', 'degree_official_degree_url', 'degree_completion_date'],
      req.body
    ).map(row => ({
      title: row.degree_title,
      institution_name: row.degree_institution_name,
      official_degree_url: row.degree_official_degree_url,
      completion_date: row.degree_completion_date
    }));

    const certifications = normalizeRows(
      ['cert_title', 'cert_provider', 'cert_course_url', 'cert_completion_date'],
      req.body
    ).map(row => ({
      title: row.cert_title,
      provider: row.cert_provider,
      course_url: row.cert_course_url,
      completion_date: row.cert_completion_date
    }));

    const licences = normalizeRows(
      ['licence_title', 'licence_provider', 'licence_body_url', 'licence_completion_date'],
      req.body
    ).map(row => ({
      title: row.licence_title,
      provider: row.licence_provider,
      body_url: row.licence_body_url,
      completion_date: row.licence_completion_date
    }));

    const courses = normalizeRows(
      ['course_title', 'course_provider', 'course_url', 'course_completion_date'],
      req.body
    ).map(row => ({
      title: row.course_title,
      provider: row.course_provider,
      course_url: row.course_url,
      completion_date: row.course_completion_date
    }));

    const employmentHistory = normalizeRows(
      ['job_company_name', 'job_title', 'job_industry_sector', 'job_start_date', 'job_end_date', 'job_is_current'],
      req.body
    ).map(row => ({
      company_name: row.job_company_name,
      job_title: row.job_title,
      industry_sector: row.job_industry_sector,
      start_date: row.job_start_date,
      end_date: row.job_end_date,
      is_current: row.job_is_current === 'on'
    }));

    await profileModel.replaceDegrees(existingProfile.id, degrees);
    await profileModel.replaceCertifications(existingProfile.id, certifications);
    await profileModel.replaceLicences(existingProfile.id, licences);
    await profileModel.replaceCourses(existingProfile.id, courses);
    await profileModel.replaceEmploymentHistory(existingProfile.id, employmentHistory);

    res.redirect('/profile');
  } catch (error) {
    res.status(500).send('Failed to update profile.');
  }
}

module.exports = {
  showProfile,
  showCreateProfile,
  createProfile,
  showEditProfile,
  updateProfile
};