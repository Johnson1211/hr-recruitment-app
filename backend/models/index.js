const User = require('./User');
const AdminProfile = require('./AdminProfile');
const ApplicantProfile = require('./ApplicantProfile');
const Job = require('./Job');
const Application = require('./Application');
const Interview = require('./Interview');
const Notification = require('./Notification');

// User associations
User.hasOne(AdminProfile, { foreignKey: 'user_id', as: 'adminProfile' });
User.hasOne(ApplicantProfile, { foreignKey: 'user_id', as: 'applicantProfile' });
User.hasMany(Job, { foreignKey: 'posted_by', as: 'postedJobs' });
User.hasMany(Application, { foreignKey: 'applicant_id', as: 'applications' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
User.hasMany(Interview, { foreignKey: 'interviewer_id', as: 'interviews' });

AdminProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
ApplicantProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Job associations
Job.belongsTo(User, { foreignKey: 'posted_by', as: 'postedBy' });
Job.hasMany(Application, { foreignKey: 'job_id', as: 'applications' });

// Application associations
Application.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });
Application.belongsTo(User, { foreignKey: 'applicant_id', as: 'applicant' });
Application.hasOne(Interview, { foreignKey: 'application_id', as: 'interview' });

// Interview associations
Interview.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });
Interview.belongsTo(User, { foreignKey: 'interviewer_id', as: 'interviewer' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  AdminProfile,
  ApplicantProfile,
  Job,
  Application,
  Interview,
  Notification
};
