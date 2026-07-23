const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  requirements: {
    type: DataTypes.TEXT
  },
  responsibilities: {
    type: DataTypes.TEXT
  },
  department: {
    type: DataTypes.STRING(100)
  },
  location: {
    type: DataTypes.STRING(200)
  },
  salary_min: {
    type: DataTypes.DECIMAL(12, 2)
  },
  salary_max: {
    type: DataTypes.DECIMAL(12, 2)
  },
  salary_currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'USD'
  },
  employment_type: {
    type: DataTypes.ENUM('full_time', 'part_time', 'contract', 'internship', 'freelance'),
    defaultValue: 'full_time'
  },
  experience_level: {
    type: DataTypes.ENUM('entry', 'mid', 'senior', 'lead', 'executive'),
    defaultValue: 'mid'
  },
  skills_required: {
    type: sequelize.getDialect() === 'postgres' ? DataTypes.ARRAY(DataTypes.STRING) : DataTypes.JSON,
    defaultValue: []
  },
  deadline: {
    type: DataTypes.DATE
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'closed', 'archived'),
    defaultValue: 'draft'
  },
  posted_by: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' }
  },
  views_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  applications_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'jobs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Job;
