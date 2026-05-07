const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const authRouter = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');
const alumniRouter = require('./routes/alumni');
const profileRouter = require('./routes/profile');
const bidRouter = require('./routes/bid');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dashboard-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 }
}));

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

app.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.redirect('/login');
});

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

app.use('/', authRouter);
app.use('/dashboard', requireAuth, dashboardRouter);
app.use('/alumni', requireAuth, alumniRouter);
app.use('/profile', requireAuth, profileRouter);
app.use('/bid', requireAuth, bidRouter);

app.use((req, res) => {
  res.status(404).render('error', { status: 404, message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { status: 500, message: 'Something went wrong on our end.' });
});

module.exports = app;
