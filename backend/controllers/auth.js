const bcrypt = require('bcryptjs');
const userModel = require('../models/user');

function isUniversityEmail(email) {
  const allowedDomains = [
    'eastminster.ac.uk',
    'gmail.com',
  ];

  const domain = email.split('@')[1]?.toLowerCase();
  return allowedDomains.includes(domain);
}

function isStrongPassword(password) {
  const minLength = 8;
  const hasNumber = /\d/.test(password);
  return password.length >= minLength && hasNumber;
}

function showRegister(req, res) {
  res.render('auth/register', {
    error: null,
    old: {}
  });
}

async function register(req, res) {
  try {
    const { first_name, last_name, email, password } = req.body;

    if (!first_name || !last_name || !email || !password) {
      return res.status(400).render('auth/register', {
        error: 'All fields are required.',
        old: req.body
      });
    }

    if (!isUniversityEmail(email)) {
      return res.status(400).render('auth/register', {
        error: 'You must register with a university email address.',
        old: req.body
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).render('auth/register', {
        error: 'Password must be at least 8 characters long and contain at least 1 number.',
        old: req.body
      });
    }

    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(400).render('auth/register', {
        error: 'Email is already registered.',
        old: req.body
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userId = await userModel.createUser({
      email,
      passwordHash,
      firstName: first_name,
      lastName: last_name
    });

    req.session.user = {
      id: userId,
      email
    };

    res.redirect('/auth/login');
  } catch (error) {
    res.status(500).render('auth/register', {
      error: 'Something went wrong during registration.',
      old: req.body
    });
  }
}

function showLogin(req, res) {
  res.render('auth/login', {
    error: null,
    old: {}
  });
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).render('auth/login', {
        error: 'Email and password are required.',
        old: req.body
      });
    }

    const user = await userModel.findByEmail(email);

    if (!user) {
      return res.status(401).render('auth/login', {
        error: 'Invalid credentials.',
        old: req.body
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).render('auth/login', {
        error: 'Invalid credentials.',
        old: req.body
      });
    }

    req.session.user = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name
    };

    res.redirect('/');
  } catch (error) {
    res.status(500).render('auth/login', {
      error: 'Something went wrong during login.',
      old: req.body
    });
  }
}

function logout(req, res, next) {
  req.session.destroy(function (err) {
    if (err) {
      return next(err);
    }
    res.redirect('/auth/login');
  });
}

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }

  next();
}

module.exports = {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  requireAuth
};