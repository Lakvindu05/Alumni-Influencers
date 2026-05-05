const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { Op } = require('sequelize');
const User = require('../models/user');
const { EmailVerificationToken, PasswordResetToken } = require('../models/authToken');
const { sendVerificationEmail, sendResetPasswordEmail } = require('./email');

const VERIFICATION_TOKEN_HOURS = 24;
const RESET_TOKEN_HOURS = 1;
const BCRYPT_ROUNDS = 10;

function generateRawToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function getExpiryDate(hours) {
  const d = new Date();
  d.setHours(d.getHours() + hours);
  return d;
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

function isAllowedEmail(email) {
  const allowed = ['eastminster.ac.uk', 'gmail.com'];
  const domain = email.split('@')[1]?.toLowerCase();
  return allowed.includes(domain);
}

function isStrongPassword(password) {
  return password.length >= 8 && /\d/.test(password);
}

async function registerUser({ first_name, last_name, email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanFirst = String(first_name || '').trim();
  const cleanLast = String(last_name || '').trim();

  if (!cleanFirst || !cleanLast || !normalizedEmail || !password) {
    throw Object.assign(new Error('All fields are required.'), { status: 400 });
  }
  if (!isAllowedEmail(normalizedEmail)) {
    throw Object.assign(new Error('You must register with a university email address.'), { status: 400 });
  }
  if (!isStrongPassword(password)) {
    throw Object.assign(new Error('Password must be at least 8 characters long and contain at least 1 number.'), { status: 400 });
  }

  const existing = await User.findOne({ where: { email: normalizedEmail } });
  if (existing) {
    throw Object.assign(new Error('Email is already registered.'), { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    email: normalizedEmail,
    password_hash: passwordHash,
    first_name: cleanFirst,
    last_name: cleanLast,
    is_verified: false
  });

  const rawToken = generateRawToken();
  await EmailVerificationToken.create({
    user_id: user.id,
    token_hash: hashToken(rawToken),
    expires_at: getExpiryDate(VERIFICATION_TOKEN_HOURS)
  });

  await sendVerificationEmail(user.email, rawToken, user.first_name);

  return { user: sanitizeUser(user), verification_token: rawToken };
}

async function loginUser({ email, password }, session) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw Object.assign(new Error('Email and password are required.'), { status: 400 });
  }

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw Object.assign(new Error('Invalid credentials.'), { status: 401 });
  }
  if (!user.is_verified) {
    throw Object.assign(new Error('Please verify your email before logging in.'), { status: 403 });
  }

  session.user = {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    is_verified: user.is_verified
  };

  return { user: sanitizeUser(user) };
}

async function verifyEmailToken(token) {
  if (!token) throw Object.assign(new Error('Verification token is required.'), { status: 400 });

  const record = await EmailVerificationToken.findOne({
    where: { token_hash: hashToken(token), used_on: null, expires_at: { [Op.gt]: new Date() } }
  });
  if (!record) throw Object.assign(new Error('Verification token is invalid or has expired.'), { status: 400 });

  const user = await User.findByPk(record.user_id);
  if (!user) throw Object.assign(new Error('User not found.'), { status: 404 });

  await user.update({ is_verified: true });
  await record.update({ used_on: new Date() });

  return { user: sanitizeUser(user) };
}

async function resendVerificationEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) throw Object.assign(new Error('Email is required.'), { status: 400 });

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user) throw Object.assign(new Error('User not found.'), { status: 404 });
  if (user.is_verified) throw Object.assign(new Error('Email is already verified.'), { status: 400 });

  const rawToken = generateRawToken();
  await EmailVerificationToken.create({
    user_id: user.id,
    token_hash: hashToken(rawToken),
    expires_at: getExpiryDate(VERIFICATION_TOKEN_HOURS)
  });

  await sendVerificationEmail(user.email, rawToken, user.first_name);
  return { verification_token: rawToken };
}

async function requestPasswordReset(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) throw Object.assign(new Error('Email is required.'), { status: 400 });

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user) return null;

  const rawToken = generateRawToken();
  await PasswordResetToken.create({
    user_id: user.id,
    token_hash: hashToken(rawToken),
    expires_at: getExpiryDate(RESET_TOKEN_HOURS)
  });

  await sendResetPasswordEmail(user.email, rawToken, user.first_name);
  return { reset_token: rawToken };
}

async function resetUserPassword(token, password) {
  if (!token) throw Object.assign(new Error('Reset token is required.'), { status: 400 });
  if (!password) throw Object.assign(new Error('New password is required.'), { status: 400 });
  if (!isStrongPassword(password)) {
    throw Object.assign(new Error('Password must be at least 8 characters long and contain at least 1 number.'), { status: 400 });
  }

  const record = await PasswordResetToken.findOne({
    where: { token_hash: hashToken(token), used_on: null, expires_at: { [Op.gt]: new Date() } }
  });
  if (!record) throw Object.assign(new Error('Reset token is invalid or has expired.'), { status: 400 });

  const user = await User.findByPk(record.user_id);
  if (!user) throw Object.assign(new Error('User not found.'), { status: 404 });

  await user.update({ password_hash: await bcrypt.hash(password, BCRYPT_ROUNDS) });
  await PasswordResetToken.update(
    { used_on: new Date() },
    { where: { user_id: user.id, used_on: null } }
  );
}

module.exports = {
  registerUser,
  loginUser,
  verifyEmailToken,
  resendVerificationEmail,
  requestPasswordReset,
  resetUserPassword
};
