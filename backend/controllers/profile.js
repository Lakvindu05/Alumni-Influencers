const profileModel = require('../models/profile');

async function showProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const profile = await profileModel.findByUserId(userId);

    if (!profile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/show', {
      user: req.session.user,
      profile
    });
  } catch (error) {
    res.status(500).send('Failed to load profile.');
  }
}

function showCreateProfile(req, res) {
  res.render('profile/form', {
    error: null,
    profile: {},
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

    await profileModel.createProfile({
      userId,
      bio,
      linkedinUrl: linkedin_url,
      profileImagePath: profile_image_path,
      currentRole: current_role,
      currentCompany: current_company,
      industrySector: industry_sector,
      graduationDate: graduation_date || null
    });

    res.redirect('/profile');
  } catch (error) {
    res.status(500).render('profile/form', {
      error: 'Failed to create profile.',
      profile: req.body,
      formMode: 'create'
    });
  }
}

async function showEditProfile(req, res) {
  try {
    const userId = req.session.user.id;
    const profile = await profileModel.findByUserId(userId);

    if (!profile) {
      return res.redirect('/profile/create');
    }

    res.render('profile/form', {
      error: null,
      profile,
      formMode: 'edit'
    });
  } catch (error) {
    res.status(500).send('Failed to load profile for editing.');
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.session.user.id;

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

    res.redirect('/profile');
  } catch (error) {
    res.status(500).render('profile/form', {
      error: 'Failed to update profile.',
      profile: req.body,
      formMode: 'edit'
    });
  }
}

module.exports = {
  showProfile,
  showCreateProfile,
  createProfile,
  showEditProfile,
  updateProfile
};