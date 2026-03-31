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

module.exports = {
  findByUserId,
  createProfile,
  updateProfile
};