const {
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
} = require('../models');

function toArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return []; }
  }
  return [];
}

function cleanString(value) {
  if (value == null) return null;
  const t = String(value).trim();
  return t === '' ? null : t;
}

function normalizeDate(value) {
  return cleanString(value) || null;
}

function normalizeDegrees(items) {
  return toArray(items)
    .map(i => ({
      title: cleanString(i.title),
      institution_name: cleanString(i.institution_name),
      official_degree_url: cleanString(i.official_degree_url),
      completion_date: normalizeDate(i.completion_date)
    }))
    .filter(i => i.title || i.institution_name);
}

function normalizeCertifications(items) {
  return toArray(items)
    .map(i => ({
      title: cleanString(i.title),
      provider: cleanString(i.provider),
      course_url: cleanString(i.course_url),
      completion_date: normalizeDate(i.completion_date)
    }))
    .filter(i => i.title || i.provider);
}

function normalizeLicences(items) {
  return toArray(items)
    .map(i => ({
      title: cleanString(i.title),
      provider: cleanString(i.provider),
      body_url: cleanString(i.body_url),
      completion_date: normalizeDate(i.completion_date)
    }))
    .filter(i => i.title || i.provider);
}

function normalizeCourses(items) {
  return toArray(items)
    .map(i => ({
      title: cleanString(i.title),
      provider: cleanString(i.provider),
      course_url: cleanString(i.course_url),
      completion_date: normalizeDate(i.completion_date)
    }))
    .filter(i => i.title || i.provider);
}

function normalizeEmploymentHistory(items) {
  return toArray(items)
    .map(i => ({
      company_name: cleanString(i.company_name),
      job_title: cleanString(i.job_title),
      start_date: normalizeDate(i.start_date),
      end_date: normalizeDate(i.end_date)
    }))
    .filter(i => i.company_name || i.job_title);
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
  await Degree.destroy({ where: { profile_id: profileId } });
  await Certification.destroy({ where: { profile_id: profileId } });
  await Licence.destroy({ where: { profile_id: profileId } });
  await Course.destroy({ where: { profile_id: profileId } });
  await EmploymentHistory.destroy({ where: { profile_id: profileId } });

  const degrees = normalizeDegrees(body.degrees);
  const certifications = normalizeCertifications(body.certifications);
  const licences = normalizeLicences(body.licences);
  const courses = normalizeCourses(body.courses);
  const employment = normalizeEmploymentHistory(body.employment_history);

  if (degrees.length) await Degree.bulkCreate(degrees.map(r => ({ ...r, profile_id: profileId })));
  if (certifications.length) await Certification.bulkCreate(certifications.map(r => ({ ...r, profile_id: profileId })));
  if (licences.length) await Licence.bulkCreate(licences.map(r => ({ ...r, profile_id: profileId })));
  if (courses.length) await Course.bulkCreate(courses.map(r => ({ ...r, profile_id: profileId })));
  if (employment.length) await EmploymentHistory.bulkCreate(employment.map(r => ({ ...r, profile_id: profileId })));
}

async function getProfile(userId) {
  const profile = await getFullProfile(userId);
  if (!profile) throw Object.assign(new Error('Profile not found.'), { status: 404 });
  return profile;
}

async function createProfile(userId, body, file) {
  const existing = await Profile.findOne({ where: { user_id: userId } });
  if (existing) throw Object.assign(new Error('Profile already exists for this user.'), { status: 409 });

  const imagePath = file ? `/uploads/${file.filename}` : cleanString(body.profile_image_path);

  const profile = await Profile.create({
    user_id: userId,
    bio: cleanString(body.bio),
    linkedin_url: cleanString(body.linkedin_url),
    profile_image_path: imagePath,
    current_role: cleanString(body.current_role),
    current_company: cleanString(body.current_company),
    industry_sector: cleanString(body.industry_sector),
    programme: cleanString(body.programme),
    graduation_date: normalizeDate(body.graduation_date)
  });

  await syncChildRows(profile.id, body);
  return getFullProfile(userId);
}

async function updateProfile(userId, body, file) {
  const profile = await Profile.findOne({ where: { user_id: userId } });
  if (!profile) throw Object.assign(new Error('Profile not found.'), { status: 404 });

  const imagePath = file
    ? `/uploads/${file.filename}`
    : (cleanString(body.profile_image_path) || profile.profile_image_path);

  await profile.update({
    bio: cleanString(body.bio),
    linkedin_url: cleanString(body.linkedin_url),
    profile_image_path: imagePath,
    current_role: cleanString(body.current_role),
    current_company: cleanString(body.current_company),
    industry_sector: cleanString(body.industry_sector),
    programme: cleanString(body.programme),
    graduation_date: normalizeDate(body.graduation_date)
  });

  await syncChildRows(profile.id, body);
  return getFullProfile(userId);
}

async function deleteProfile(userId) {
  const profile = await Profile.findOne({ where: { user_id: userId } });
  if (!profile) throw Object.assign(new Error('Profile not found.'), { status: 404 });
  await profile.destroy();
}

module.exports = {
  getProfile,
  createProfile,
  updateProfile,
  deleteProfile
};
