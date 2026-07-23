const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AdminProfile = sequelize.define('AdminProfile', {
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
  permission_level: {
    type: DataTypes.ENUM('super_admin', 'hr_staff', 'recruiter'),
    defaultValue: 'hr_staff'
  },
  department: {
    type: DataTypes.STRING(100)
  },
  can_manage_jobs: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  can_manage_applications: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  can_manage_users: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  can_manage_interviews: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'admin_profiles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = AdminProfile;
