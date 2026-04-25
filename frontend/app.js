const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const authRouter = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');
const alumniRouter = require('./routes/alumni');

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

app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found' });
});

module.exports = app;
