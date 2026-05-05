const {
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
} = require('../models');

function jsonError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    errors
  });
}

function toArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return []; }
  }
  return [];
}

function cleanString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
}

function normalizeDate(value) {
  const cleaned = cleanString(value);
  return cleaned || null;
}

function normalizeDegrees(items) {
  return toArray(items)
    .map((item) => ({
      title: cleanString(item.title),
      institution_name: cleanString(item.institution_name),
      official_degree_url: cleanString(item.official_degree_url),
      completion_date: normalizeDate(item.completion_date)
    }))
    .filter((item) => item.title || item.institution_name || item.official_degree_url || item.completion_date);
}

function normalizeCertifications(items) {
  return toArray(items)
    .map((item) => ({
      title: cleanString(item.title),
      provider: cleanString(item.provider),
      course_url: cleanString(item.course_url),
      completion_date: normalizeDate(item.completion_date)
    }))
    .filter((item) => item.title || item.provider || item.course_url || item.completion_date);
}

function normalizeLicences(items) {
  return toArray(items)
    .map((item) => ({
      title: cleanString(item.title),
      provider: cleanString(item.provider),
      body_url: cleanString(item.body_url),
      completion_date: normalizeDate(item.completion_date)
    }))
    .filter((item) => item.title || item.provider || item.body_url || item.completion_date);
}

function normalizeCourses(items) {
  return toArray(items)
    .map((item) => ({
      title: cleanString(item.title),
      provider: cleanString(item.provider),
      course_url: cleanString(item.course_url),
      completion_date: normalizeDate(item.completion_date)
    }))
    .filter((item) => item.title || item.provider || item.course_url || item.completion_date);
}

function normalizeEmploymentHistory(items) {
  return toArray(items)
    .map((item) => ({
      company_name: cleanString(item.company_name),
      job_title: cleanString(item.job_title),
      start_date: normalizeDate(item.start_date),
      end_date: normalizeDate(item.end_date)
    }))
    .filter((item) => item.company_name || item.job_title || item.start_date || item.end_date);
}

async function getFullProfile(userId) {
  return Profile.findOne({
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

async function syncChildRows(profileId, body) {
  const degrees = normalizeDegrees(body.degrees);
  const certifications = normalizeCertifications(body.certifications);
  const licences = normalizeLicences(body.licences);
  const courses = normalizeCourses(body.courses);
  const employmentHistory = normalizeEmploymentHistory(body.employment_history);

  await Degree.destroy({ where: { profile_id: profileId } });
  await Certification.destroy({ where: { profile_id: profileId } });
  await Licence.destroy({ where: { profile_id: profileId } });
  await Course.destroy({ where: { profile_id: profileId } });
  await EmploymentHistory.destroy({ where: { profile_id: profileId } });

  if (degrees.length) {
    await Degree.bulkCreate(degrees.map((row) => ({ ...row, profile_id: profileId })));
  }

  if (certifications.length) {
    await Certification.bulkCreate(certifications.map((row) => ({ ...row, profile_id: profileId })));
  }

  if (licences.length) {
    await Licence.bulkCreate(licences.map((row) => ({ ...row, profile_id: profileId })));
  }

  if (courses.length) {
    await Course.bulkCreate(courses.map((row) => ({ ...row, profile_id: profileId })));
  }

  if (employmentHistory.length) {
    await EmploymentHistory.bulkCreate(
      employmentHistory.map((row) => ({ ...row, profile_id: profileId }))
    );
  }
}

async function getMyProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const profile = await getFullProfile(userId);

    if (!profile) {
      return jsonError(res, 404, 'Profile not found.');
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: { profile }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to retrieve profile.', {
      server: error.message
    });
  }
}

async function createProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const existingProfile = await Profile.findOne({ where: { user_id: userId } });

    if (existingProfile) {
      return jsonError(res, 409, 'Profile already exists for this user.');
    }

    const {
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      programme,
      graduation_date
    } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : cleanString(profile_image_path);

    const profile = await Profile.create({
      user_id: userId,
      bio: cleanString(bio),
      linkedin_url: cleanString(linkedin_url),
      profile_image_path: imagePath,
      current_role: cleanString(current_role),
      current_company: cleanString(current_company),
      industry_sector: cleanString(industry_sector),
      programme: cleanString(programme),
      graduation_date: normalizeDate(graduation_date)
    });

    await syncChildRows(profile.id, req.body);

    const fullProfile = await getFullProfile(userId);

    return res.status(201).json({
      success: true,
      message: 'Profile created successfully.',
      data: { profile: fullProfile }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to create profile.', {
      server: error.message
    });
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const profile = await Profile.findOne({ where: { user_id: userId } });

    if (!profile) {
      return jsonError(res, 404, 'Profile not found.');
    }

    const {
      bio,
      linkedin_url,
      profile_image_path,
      current_role,
      current_company,
      industry_sector,
      programme,
      graduation_date
    } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : (cleanString(profile_image_path) || profile.profile_image_path);

    await profile.update({
      bio: cleanString(bio),
      linkedin_url: cleanString(linkedin_url),
      profile_image_path: imagePath,
      current_role: cleanString(current_role),
      current_company: cleanString(current_company),
      industry_sector: cleanString(industry_sector),
      programme: cleanString(programme),
      graduation_date: normalizeDate(graduation_date)
    });

    await syncChildRows(profile.id, req.body);

    const fullProfile = await getFullProfile(userId);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { profile: fullProfile }
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to update profile.', {
      server: error.message
    });
  }
}

async function deleteProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const profile = await Profile.findOne({ where: { user_id: userId } });

    if (!profile) {
      return jsonError(res, 404, 'Profile not found.');
    }

    await profile.destroy();

    return res.status(200).json({
      success: true,
      message: 'Profile deleted successfully.'
    });
  } catch (error) {
    return jsonError(res, 500, 'Failed to delete profile.', {
      server: error.message
    });
  }
}

module.exports = {
  getMyProfile,
  createProfile,
  updateProfile,
  deleteProfile
};