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

module.exports = {
  sequelize,
  User,
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
};