const db = require('../config/db');

async function findByUserId(userId) {
  const [rows] = await db.query(
    `SELECT * FROM alumni_profiles WHERE user_id = ? LIMIT 1`,
    [userId]
  );

  return rows[0];
}

async function createProfile(profileData) {
  const {
    userId,
    bio,
    linkedinUrl,
    profileImagePath,
    currentRole,
    currentCompany,
    industrySector,
    graduationDate
  } = profileData;

  const [result] = await db.query(
    `INSERT INTO alumni_profiles
      (user_id, bio, linkedin_url, profile_image_path, current_role, current_company, industry_sector, graduation_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      bio,
      linkedinUrl,
      profileImagePath,
      currentRole,
      currentCompany,
      industrySector,
      graduationDate
    ]
  );

  return result.insertId;
}

async function updateProfile(userId, profileData) {
  const {
    bio,
    linkedinUrl,
    profileImagePath,
    currentRole,
    currentCompany,
    industrySector,
    graduationDate
  } = profileData;

  await db.query(
    `UPDATE alumni_profiles
     SET bio = ?,
         linkedin_url = ?,
         profile_image_path = ?,
         current_role = ?,
         current_company = ?,
         industry_sector = ?,
         graduation_date = ?
     WHERE user_id = ?`,
    [
      bio,
      linkedinUrl,
      profileImagePath,
      currentRole,
      currentCompany,
      industrySector,
      graduationDate,
      userId
    ]
  );
}

async function getChildRows(tableName, profileId) {
  const [rows] = await db.query(
    `SELECT * FROM ${tableName} WHERE profile_id = ? ORDER BY id ASC`,
    [profileId]
  );
  return rows;
}

async function findFullProfileByUserId(userId) {
  const profile = await findByUserId(userId);

  if (!profile) {
    return null;
  }

  const degrees = await getChildRows('degrees', profile.id);
  const certifications = await getChildRows('certifications', profile.id);
  const licences = await getChildRows('licences', profile.id);
  const courses = await getChildRows('courses', profile.id);
  const employmentHistory = await getChildRows('employment_history', profile.id);

  return {
    profile,
    degrees,
    certifications,
    licences,
    courses,
    employmentHistory
  };
}

async function replaceDegrees(profileId, degrees) {
  await db.query(`DELETE FROM degrees WHERE profile_id = ?`, [profileId]);

  for (const degree of degrees) {
    await db.query(
      `INSERT INTO degrees (profile_id, title, institution_name, official_degree_url, completion_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        profileId,
        degree.title,
        degree.institution_name,
        degree.official_degree_url,
        degree.completion_date || null
      ]
    );
  }
}

async function replaceCertifications(profileId, certifications) {
  await db.query(`DELETE FROM certifications WHERE profile_id = ?`, [profileId]);

  for (const item of certifications) {
    await db.query(
      `INSERT INTO certifications (profile_id, title, provider, course_url, completion_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        profileId,
        item.title,
        item.provider,
        item.course_url,
        item.completion_date || null
      ]
    );
  }
}

async function replaceLicences(profileId, licences) {
  await db.query(`DELETE FROM licences WHERE profile_id = ?`, [profileId]);

  for (const item of licences) {
    await db.query(
      `INSERT INTO licences (profile_id, title, provider, body_url, completion_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        profileId,
        item.title,
        item.provider,
        item.body_url,
        item.completion_date || null
      ]
    );
  }
}

async function replaceCourses(profileId, courses) {
  await db.query(`DELETE FROM courses WHERE profile_id = ?`, [profileId]);

  for (const item of courses) {
    await db.query(
      `INSERT INTO courses (profile_id, title, provider, course_url, completion_date)
       VALUES (?, ?, ?, ?, ?)`,
      [
        profileId,
        item.title,
        item.provider,
        item.course_url,
        item.completion_date || null
      ]
    );
  }
}

async function replaceEmploymentHistory(profileId, jobs) {
  await db.query(`DELETE FROM employment_history WHERE profile_id = ?`, [profileId]);

  for (const job of jobs) {
    await db.query(
      `INSERT INTO employment_history (profile_id, company_name, job_title, industry_sector, start_date, end_date, is_current)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        profileId,
        job.company_name,
        job.job_title,
        job.industry_sector,
        job.start_date || null,
        job.end_date || null,
        job.is_current ? 1 : 0
      ]
    );
  }
}

module.exports = {
  findByUserId,
  createProfile,
  updateProfile,
  findFullProfileByUserId,
  replaceDegrees,
  replaceCertifications,
  replaceLicences,
  replaceCourses,
  replaceEmploymentHistory
};