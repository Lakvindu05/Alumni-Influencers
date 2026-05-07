const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { Op } = require('sequelize');

const User = require('../models/user');
const {
  EmailVerificationToken,
  PasswordResetToken
} = require('../models/authToken');

const {
  sendVerificationEmail,
  sendResetPasswordEmail
} = require('../services/email');

const VERIFICATION_TOKEN_HOURS = 24;
const RESET_TOKEN_HOURS = 1;
const BCRYPT_ROUNDS = 10;

function jsonError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    errors
  });
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    is_verified: user.is_verified,
    created_on: user.created_on
  };
}

function isUniversityEmail(email) {
  const allowedDomains = ['eastminster.ac.uk','gmail.com','techincglobal.com'];
  const domain = email.split('@')[1]?.toLowerCase();
  return allowedDomains.includes(domain);
}

function isStrongPassword(password) {
  const minLength = 8;
  const hasNumber = /\d/.test(password);
  return password.length >= minLength && hasNumber;
}

function generateRawToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function getExpiryDate(hours) {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date;
}

async function register(req, res) {
  try {
    const { first_name, last_name, email, password } = req.body;

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const cleanedFirstName = String(first_name || '').trim();
    const cleanedLastName = String(last_name || '').trim();

    if (!cleanedFirstName || !cleanedLastName || !normalizedEmail || !password) {
      return jsonError(res, 400, 'All fields are required.');
    }

    if (!isUniversityEmail(normalizedEmail)) {
      return jsonError(res, 400, 'You must register with a university email address.');
    }

    if (!isStrongPassword(password)) {
      return jsonError(
        res,
        400,
        'Password must be at least 8 characters long and contain at least 1 number.'
      );
    }

    const existingUser = await User.findOne({
      where: { email: normalizedEmail }
    });

    if (existingUser) {
      return jsonError(res, 409, 'Email is already registered.');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const user = await User.create({
      email: normalizedEmail,
      password_hash: passwordHash,
      first_name: cleanedFirstName,
      last_name: cleanedLastName,
      is_verified: false
    });

    const rawToken = generateRawToken();
    const tokenHash = hashToken(rawToken);

    await EmailVerificationToken.create({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: getExpiryDate(VERIFICATION_TOKEN_HOURS)
    });

    await sendVerificationEmail(user.email, rawToken, user.first_name);

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email before logging in.',
      data: {
        user: sanitizeUser(user),
        verification_token: rawToken
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong during registration.', {
      server: error.message
    });
  }
}

async function verifyEmail(req, res) {
  try {
    const { token } = req.params;

    if (!token) {
      return jsonError(res, 400, 'Verification token is required.');
    }

    const tokenHash = hashToken(token);

    const verificationRecord = await EmailVerificationToken.findOne({
      where: {
        token_hash: tokenHash,
        used_on: null,
        expires_at: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!verificationRecord) {
      return jsonError(res, 400, 'Verification token is invalid or has expired.');
    }

    const user = await User.findByPk(verificationRecord.user_id);

    if (!user) {
      return jsonError(res, 404, 'User not found.');
    }

    await user.update({
      is_verified: true
    });

    await verificationRecord.update({
      used_on: new Date()
    });

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong during email verification.', {
      server: error.message
    });
  }
}

async function resendVerification(req, res) {
  try {
    const { email } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      return jsonError(res, 400, 'Email is required.');
    }

    const user = await User.findOne({
      where: { email: normalizedEmail }
    });

    if (!user) {
      return jsonError(res, 404, 'User not found.');
    }

    if (user.is_verified) {
      return jsonError(res, 400, 'Email is already verified.');
    }

    const rawToken = generateRawToken();
    const tokenHash = hashToken(rawToken);

    await EmailVerificationToken.create({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: getExpiryDate(VERIFICATION_TOKEN_HOURS)
    });

    await sendVerificationEmail(user.email, rawToken, user.first_name);

    return res.status(200).json({
      success: true,
      message: 'A new verification token has been generated.',
      data: {
        verification_token: rawToken
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong while resending verification.', {
      server: error.message
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return jsonError(res, 400, 'Email and password are required.');
    }

    const user = await User.findOne({
      where: { email: normalizedEmail }
    });

    if (!user) {
      return jsonError(res, 401, 'Invalid credentials.');
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return jsonError(res, 401, 'Invalid credentials.');
    }

    if (!user.is_verified) {
      return jsonError(res, 403, 'Please verify your email before logging in.');
    }

    req.session.user = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      is_verified: user.is_verified
    };

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong during login.', {
      server: error.message
    });
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return jsonError(res, 500, 'Failed to log out.');
    }

    res.clearCookie('connect.sid');

    return res.status(200).json({
      success: true,
      message: 'Logout successful.'
    });
  });
}

function getCurrentUser(req, res) {
  if (!req.session.user) {
    return jsonError(res, 401, 'Authentication required.');
  }

  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved successfully.',
    data: {
      user: req.session.user
    }
  });
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      return jsonError(res, 400, 'Email is required.');
    }

    const user = await User.findOne({
      where: { email: normalizedEmail }
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists for that email, a reset token has been generated.'
      });
    }

    const rawToken = generateRawToken();
    const tokenHash = hashToken(rawToken);

    await PasswordResetToken.create({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: getExpiryDate(RESET_TOKEN_HOURS)
    });

    await sendResetPasswordEmail(user.email, rawToken, user.first_name);

    return res.status(200).json({
      success: true,
      message: 'If an account exists for that email, a reset token has been generated.',
      data: {
        reset_token: rawToken
      }
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong while generating reset token.', {
      server: error.message
    });
  }
}

async function resetPassword(req, res) {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token) {
      return jsonError(res, 400, 'Reset token is required.');
    }

    if (!password) {
      return jsonError(res, 400, 'New password is required.');
    }

    if (!isStrongPassword(password)) {
      return jsonError(
        res,
        400,
        'Password must be at least 8 characters long and contain at least 1 number.'
      );
    }

    const tokenHash = hashToken(token);

    const resetRecord = await PasswordResetToken.findOne({
      where: {
        token_hash: tokenHash,
        used_on: null,
        expires_at: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!resetRecord) {
      return jsonError(res, 400, 'Reset token is invalid or has expired.');
    }

    const user = await User.findByPk(resetRecord.user_id);

    if (!user) {
      return jsonError(res, 404, 'User not found.');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    await user.update({
      password_hash: passwordHash
    });

    await resetRecord.update({
      used_on: new Date()
    });

    await PasswordResetToken.update(
      { used_on: new Date() },
      {
        where: {
          user_id: user.id,
          used_on: null
        }
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully.'
    });
  } catch (error) {
    return jsonError(res, 500, 'Something went wrong while resetting password.', {
      server: error.message
    });
  }
}

module.exports = {
  register,
  verifyEmail,
  resendVerification,
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword
};
