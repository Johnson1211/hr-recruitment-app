const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ApplicantProfile = sequelize.define('ApplicantProfile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' }
  },
  resume_url: {
    type: DataTypes.STRING(500)
  },
  skills: {
    type: sequelize.getDialect() === 'postgres' ? DataTypes.ARRAY(DataTypes.STRING) : DataTypes.JSON,
    defaultValue: []
  },
  education: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  experience: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  bio: {
    type: DataTypes.TEXT
  },
  portfolio_url: {
    type: DataTypes.STRING(500)
  },
  linkedin_url: {
    type: DataTypes.STRING(500)
  },
  github_url: {
    type: DataTypes.STRING(500)
  },
  preferred_location: {
    type: DataTypes.STRING(100)
  },
  expected_salary_min: {
    type: DataTypes.DECIMAL(12, 2)
  },
  expected_salary_max: {
    type: DataTypes.DECIMAL(12, 2)
  },
  notice_period_days: {
    type: DataTypes.INTEGER
  },
  willing_to_relocate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'applicant_profiles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = ApplicantProfile;
