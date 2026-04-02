const sequelize = require('../config/db');
const User = require('./user');
const {
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
} = require('./profile');
const {
  Bid,
  FeaturedHistory,
  AlumniEvent
} = require('./bid');
const {
  EmailVerificationToken,
  PasswordResetToken
} = require('./authToken');
const { 
  ApiKey, 
  ApiLog 
} = require('./apiKey');

User.hasOne(Profile, {
  foreignKey: 'user_id',
  as: 'profile',
  onDelete: 'CASCADE'
});

Profile.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

Profile.hasMany(Degree, {
  foreignKey: 'profile_id',
  as: 'degrees',
  onDelete: 'CASCADE'
});

Degree.belongsTo(Profile, {
  foreignKey: 'profile_id',
  as: 'profile'
});

Profile.hasMany(Certification, {
  foreignKey: 'profile_id',
  as: 'certifications',
  onDelete: 'CASCADE'
});

Certification.belongsTo(Profile, {
  foreignKey: 'profile_id',
  as: 'profile'
});

Profile.hasMany(Licence, {
  foreignKey: 'profile_id',
  as: 'licences',
  onDelete: 'CASCADE'
});

Licence.belongsTo(Profile, {
  foreignKey: 'profile_id',
  as: 'profile'
});

Profile.hasMany(Course, {
  foreignKey: 'profile_id',
  as: 'courses',
  onDelete: 'CASCADE'
});

Course.belongsTo(Profile, {
  foreignKey: 'profile_id',
  as: 'profile'
});

Profile.hasMany(EmploymentHistory, {
  foreignKey: 'profile_id',
  as: 'employmentHistory',
  onDelete: 'CASCADE'
});

EmploymentHistory.belongsTo(Profile, {
  foreignKey: 'profile_id',
  as: 'profile'
});

User.hasMany(Bid, {
  foreignKey: 'user_id',
  as: 'bids',
  onDelete: 'CASCADE'
});

Bid.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(FeaturedHistory, {
  foreignKey: 'user_id',
  as: 'featuredHistory',
  onDelete: 'CASCADE'
});

FeaturedHistory.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(AlumniEvent, {
  foreignKey: 'user_id',
  as: 'alumniEvents',
  onDelete: 'CASCADE'
});

AlumniEvent.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

Bid.hasOne(FeaturedHistory, {
  foreignKey: 'bid_id',
  as: 'featuredRecord',
  onDelete: 'CASCADE'
});

FeaturedHistory.belongsTo(Bid, {
  foreignKey: 'bid_id',
  as: 'bid'
});

User.hasMany(EmailVerificationToken, {
  foreignKey: 'user_id',
  as: 'emailVerificationTokens',
  onDelete: 'CASCADE'
});

EmailVerificationToken.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(PasswordResetToken, {
  foreignKey: 'user_id',
  as: 'passwordResetTokens',
  onDelete: 'CASCADE'
});

PasswordResetToken.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(ApiKey, {
  foreignKey: 'user_id',
  as: 'apiKeys',
  onDelete: 'CASCADE'
});

ApiKey.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

ApiKey.hasMany(ApiLog, {
  foreignKey: 'api_key_id',
  as: 'logs',
  onDelete: 'CASCADE'
});

ApiLog.belongsTo(ApiKey, {
  foreignKey: 'api_key_id',
  as: 'apiKey'
});

module.exports = {
  sequelize,
  User,
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory,
  Bid,
  FeaturedHistory,
  AlumniEvent,
  EmailVerificationToken,
  PasswordResetToken,
  ApiKey,
  ApiLog
};