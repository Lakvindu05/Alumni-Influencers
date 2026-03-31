const {
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
} = require('../models');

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

async function getFullProfile(userId) {
  return await Profile.findOne({
    where: { user_id: userId },
    include: [
      { model: Degree, as: 'degrees' },
      { model: Certification, as: 'certifications' },
      { model: Licence, as: 'licences' },
      { model: Course, as: 'courses' },
      { model: EmploymentHistory, as: 'employmentHistory' }
    ]
  });
}

async function showProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const fullProfile = await getFullProfile(userId);

    if (!fullProfile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/show', {
      user: req.session.user,
      profile: fullProfile,
      degrees: fullProfile.degrees || [],
      certifications: fullProfile.certifications || [],
      licences: fullProfile.licences || [],
      courses: fullProfile.courses || [],
      employmentHistory: fullProfile.employmentHistory || []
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
    const existingProfile = await Profile.findOne({ where: { user_id: userId } });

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

    const profile = await Profile.create({
      user_id: userId,
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      graduation_date: graduation_date || null
    });

    const degrees = normalizeRows(
      ['degree_title', 'degree_institution_name', 'degree_official_degree_url', 'degree_completion_date'],
      req.body
    );

    const certifications = normalizeRows(
      ['cert_title', 'cert_provider', 'cert_course_url', 'cert_completion_date'],
      req.body
    );

    const licences = normalizeRows(
      ['licence_title', 'licence_provider', 'licence_body_url', 'licence_completion_date'],
      req.body
    );

    const courses = normalizeRows(
      ['course_title', 'course_provider', 'course_url', 'course_completion_date'],
      req.body
    );

    const employmentHistory = normalizeRows(
      ['job_company_name', 'job_title', 'job_industry_sector', 'job_start_date', 'job_end_date', 'job_is_current'],
      req.body
    );

    for (const item of degrees) {
      await Degree.create({
        profile_id: profile.id,
        title: item.degree_title,
        institution_name: item.degree_institution_name,
        official_degree_url: item.degree_official_degree_url,
        completion_date: item.degree_completion_date || null
      });
    }

    for (const item of certifications) {
      await Certification.create({
        profile_id: profile.id,
        title: item.cert_title,
        provider: item.cert_provider,
        course_url: item.cert_course_url,
        completion_date: item.cert_completion_date || null
      });
    }

    for (const item of licences) {
      await Licence.create({
        profile_id: profile.id,
        title: item.licence_title,
        provider: item.licence_provider,
        body_url: item.licence_body_url,
        completion_date: item.licence_completion_date || null
      });
    }

    for (const item of courses) {
      await Course.create({
        profile_id: profile.id,
        title: item.course_title,
        provider: item.course_provider,
        course_url: item.course_url,
        completion_date: item.course_completion_date || null
      });
    }

    for (const item of employmentHistory) {
      await EmploymentHistory.create({
        profile_id: profile.id,
        company_name: item.job_company_name,
        job_title: item.job_title,
        industry_sector: item.job_industry_sector,
        start_date: item.job_start_date || null,
        end_date: item.job_end_date || null,
        is_current: item.job_is_current === 'on'
      });
    }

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
    const fullProfile = await getFullProfile(userId);

    if (!fullProfile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/form', {
      error: null,
      profile: fullProfile,
      degrees: fullProfile.degrees || [],
      certifications: fullProfile.certifications || [],
      licences: fullProfile.licences || [],
      courses: fullProfile.courses || [],
      employmentHistory: fullProfile.employmentHistory || [],
      formMode: 'edit'
    });
  } catch (error) {
    res.status(500).send('Failed to load profile for editing.');
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const existingProfile = await Profile.findOne({ where: { user_id: userId } });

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

    await existingProfile.update({
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      graduation_date: graduation_date || null
    });

    await Degree.destroy({ where: { profile_id: existingProfile.id } });
    await Certification.destroy({ where: { profile_id: existingProfile.id } });
    await Licence.destroy({ where: { profile_id: existingProfile.id } });
    await Course.destroy({ where: { profile_id: existingProfile.id } });
    await EmploymentHistory.destroy({ where: { profile_id: existingProfile.id } });

    const degrees = normalizeRows(
      ['degree_title', 'degree_institution_name', 'degree_official_degree_url', 'degree_completion_date'],
      req.body
    );

    const certifications = normalizeRows(
      ['cert_title', 'cert_provider', 'cert_course_url', 'cert_completion_date'],
      req.body
    );

    const licences = normalizeRows(
      ['licence_title', 'licence_provider', 'licence_body_url', 'licence_completion_date'],
      req.body
    );

    const courses = normalizeRows(
      ['course_title', 'course_provider', 'course_url', 'course_completion_date'],
      req.body
    );

    const employmentHistory = normalizeRows(
      ['job_company_name', 'job_title', 'job_industry_sector', 'job_start_date', 'job_end_date', 'job_is_current'],
      req.body
    );

    for (const item of degrees) {
      await Degree.create({
        profile_id: existingProfile.id,
        title: item.degree_title,
        institution_name: item.degree_institution_name,
        official_degree_url: item.degree_official_degree_url,
        completion_date: item.degree_completion_date || null
      });
    }

    for (const item of certifications) {
      await Certification.create({
        profile_id: existingProfile.id,
        title: item.cert_title,
        provider: item.cert_provider,
        course_url: item.cert_course_url,
        completion_date: item.cert_completion_date || null
      });
    }

    for (const item of licences) {
      await Licence.create({
        profile_id: existingProfile.id,
        title: item.licence_title,
        provider: item.licence_provider,
        body_url: item.licence_body_url,
        completion_date: item.licence_completion_date || null
      });
    }

    for (const item of courses) {
      await Course.create({
        profile_id: existingProfile.id,
        title: item.course_title,
        provider: item.course_provider,
        course_url: item.course_url,
        completion_date: item.course_completion_date || null
      });
    }

    for (const item of employmentHistory) {
      await EmploymentHistory.create({
        profile_id: existingProfile.id,
        company_name: item.job_company_name,
        job_title: item.job_title,
        industry_sector: item.job_industry_sector,
        start_date: item.job_start_date || null,
        end_date: item.job_end_date || null,
        is_current: item.job_is_current === 'on'
      });
    }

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