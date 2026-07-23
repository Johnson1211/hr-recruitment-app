const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  job_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'jobs', key: 'id' }
  },
  applicant_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' }
  },
  cover_letter: {
    type: DataTypes.TEXT
  },
  resume_url: {
    type: DataTypes.STRING(500)
  },
  status: {
    type: DataTypes.ENUM(
      'applied',
      'under_review',
      'shortlisted',
      'interview_scheduled',
      'interview_completed',
      'hired',
      'rejected'
    ),
    defaultValue: 'applied'
  },
  status_history: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  admin_notes: {
    type: DataTypes.TEXT
  },
  rejection_reason: {
    type: DataTypes.TEXT
  },
  applied_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'applications',
  timestamps: false
});

module.exports = Application;
