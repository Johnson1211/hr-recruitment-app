const sequelize = require('../config/database');
const { User, AdminProfile, ApplicantProfile, Job, Application, Interview, Notification } = require('../models');

const migrate = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    await sequelize.sync({ force: true });
    console.log('All tables created successfully.');

    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();
