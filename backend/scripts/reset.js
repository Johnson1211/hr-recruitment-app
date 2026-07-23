const fs = require('fs');
const path = require('path');
const { User, AdminProfile, ApplicantProfile, Job, Application, Interview, Notification } = require('../models');
const sequelize = require('../config/database');

const reset = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    // 1. Delete dependent tables
    console.log('Clearing Interviews...');
    await Interview.destroy({ where: {}, cascade: true });

    console.log('Clearing Notifications...');
    await Notification.destroy({ where: {}, cascade: true });

    console.log('Clearing Applications...');
    await Application.destroy({ where: {}, cascade: true });

    console.log('Clearing Jobs...');
    await Job.destroy({ where: {}, cascade: true });

    console.log('Clearing Applicant Profiles...');
    await ApplicantProfile.destroy({ where: {}, cascade: true });

    // 2. Delete all applicant user accounts
    console.log('Clearing Applicant User Accounts...');
    await User.destroy({ where: { role: 'applicant' }, cascade: true });

    // 3. Clear file uploads directory
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (fs.existsSync(uploadsDir)) {
      console.log('Clearing uploads directory...');
      const files = fs.readdirSync(uploadsDir);
      for (const file of files) {
        const filePath = path.join(uploadsDir, file);
        if (fs.statSync(filePath).isFile()) {
          fs.unlinkSync(filePath);
          console.log(`Deleted upload file: ${file}`);
        }
      }
    }

    console.log('🎉 Database successfully reset to clean state! Admins remain.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
};

reset();
