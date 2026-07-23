const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Interview = sequelize.define('Interview', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  application_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'applications', key: 'id' }
  },
  scheduled_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  scheduled_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  duration_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 60
  },
  mode: {
    type: DataTypes.ENUM('in_person', 'video_call', 'phone'),
    defaultValue: 'video_call'
  },
  location_or_link: {
    type: DataTypes.STRING(500)
  },
  interviewer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' }
  },
  outcome: {
    type: DataTypes.ENUM('pending', 'passed', 'failed', 'no_show', 'rescheduled'),
    defaultValue: 'pending'
  },
  notes: {
    type: DataTypes.TEXT
  },
  feedback: {
    type: DataTypes.TEXT
  },
  rating: {
    type: DataTypes.DECIMAL(2, 1),
    validate: { min: 0, max: 5 }
  },
  reminder_sent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'interviews',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Interview;
