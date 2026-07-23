const express = require('express');
const { Sequelize, Op } = require('sequelize');
const { User, Job, Application, Interview, AdminProfile, ApplicantProfile, Notification } = require('../models');
const { authenticate, requireAdmin, requireSuperAdmin } = require('../middleware/auth');

const router = express.Router();

// Dashboard analytics
router.get('/dashboard', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const totalJobs = await Job.count();
    const activeJobs = await Job.count({ where: { status: 'published' } });
    const totalApplications = await Application.count();
    const totalApplicants = await User.count({ where: { role: 'applicant' } });
    const totalUsers = await User.count();
    const shortlisted = await Application.count({ where: { status: 'shortlisted' } });
    const hired = await Application.count({ where: { status: 'hired' } });
    const rejected = await Application.count({ where: { status: 'rejected' } });
    const interviewsScheduled = await Interview.count();
    const pendingInterviews = await Interview.count({ where: { outcome: 'pending' } });

    // Applications by status
    const statusCounts = await Application.findAll({
      attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('status')), 'count']],
      group: ['status'],
      raw: true
    });

    // Dialect-agnostic monthly trend
    const allApplicationsForTrend = await Application.findAll({
      attributes: ['applied_at'],
      raw: true
    });
    const monthlyMap = {};
    allApplicationsForTrend.forEach(app => {
      if (app.applied_at) {
        const month = new Date(app.applied_at).toISOString().slice(0, 7);
        monthlyMap[month] = (monthlyMap[month] || 0) + 1;
      }
    });
    const monthlyApps = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, count]) => ({ month, count }));

    // Dialect-agnostic department stats
    const allJobsForDept = await Job.findAll({
      attributes: ['department', 'applications_count'],
      raw: true
    });
    const deptMap = {};
    allJobsForDept.forEach(j => {
      const dept = j.department || 'General';
      deptMap[dept] = (deptMap[dept] || 0) + (parseInt(j.applications_count) || 0);
    });
    const deptStats = Object.entries(deptMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([department, total_apps]) => ({ department, total_apps }));

    // Recent applications
    const recentApplications = await Application.findAll({
      order: [['applied_at', 'DESC']],
      limit: 5,
      include: [
        { model: Job, as: 'job', attributes: ['title'] },
        { model: User, as: 'applicant', attributes: ['name', 'email'] }
      ]
    });

    // Upcoming interviews
    const upcomingInterviews = await Interview.findAll({
      where: {
        scheduled_date: { [Op.gte]: new Date().toISOString().split('T')[0] },
        outcome: 'pending'
      },
      order: [['scheduled_date', 'ASC']],
      limit: 5,
      include: [
        { model: Application, as: 'application', include: [{ model: Job, as: 'job', attributes: ['title'] }, { model: User, as: 'applicant', attributes: ['name'] }] },
        { model: User, as: 'interviewer', attributes: ['name'] }
      ]
    });

    res.json({
      overview: { totalJobs, activeJobs, totalApplications, totalApplicants, totalUsers, shortlisted, hired, rejected, interviewsScheduled, pendingInterviews },
      statusBreakdown: statusCounts,
      monthlyTrend: monthlyApps,
      departmentStats: deptStats,
      recentApplications,
      upcomingInterviews
    });
  } catch (error) {
    next(error);
  }
});

// User management
router.get('/users', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const users = await User.findAll({
      include: [
        { model: ApplicantProfile, as: 'applicantProfile' },
        { model: AdminProfile, as: 'adminProfile' }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id/status', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { status } = req.body;
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    user.status = status;
    await user.save();
    res.json({ message: 'User status updated.', user });
  } catch (error) {
    next(error);
  }
});

router.delete('/users/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    await user.destroy();
    res.json({ message: 'User deleted.' });
  } catch (error) {
    next(error);
  }
});

// Create a new user (admin/applicant) from admin panel
router.post('/users', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { name, email, password, role, permission_level, department } = req.body;
    
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already registered.' });

    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      role: role || 'applicant',
      email_verified: true
    });

    if (user.role === 'admin') {
      await AdminProfile.create({
        user_id: user.id,
        permission_level: permission_level || 'hr_staff',
        department: department || 'General'
      });
    } else {
      await ApplicantProfile.create({
        user_id: user.id,
        skills: [],
        education: [],
        experience: []
      });
    }

    res.status(201).json({ message: 'User created successfully.', user });
  } catch (error) {
    next(error);
  }
});

// Admin/HR staff management
router.post('/admins', authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const { name, email, password, permission_level, department } = req.body;
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name, email, password_hash: hashedPassword, role: 'admin'
    });

    await AdminProfile.create({
      user_id: user.id, permission_level, department
    });

    res.status(201).json({ message: 'Admin created.', user });
  } catch (error) {
    next(error);
  }
});

router.get('/admins', authenticate, requireSuperAdmin, async (req, res, next) => {
  try {
    const admins = await User.findAll({
      where: { role: 'admin' },
      include: [{ model: AdminProfile, as: 'adminProfile' }],
      attributes: { exclude: ['password_hash'] }
    });
    res.json(admins);
  } catch (error) {
    next(error);
  }
});

// Bulk notifications
router.post('/notifications/bulk', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { user_ids, title, message, type = 'general' } = req.body;
    const notifications = [];
    for (const user_id of user_ids) {
      const notif = await Notification.create({ user_id, title, message, type });
      notifications.push(notif);
    }
    res.json({ message: `${notifications.length} notifications sent.`, notifications });
  } catch (error) {
    next(error);
  }
});

// Manage user roles
router.put('/users/:id/role', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { role, permission_level } = req.body;
    if (!['admin', 'applicant'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    const user = await User.findByPk(req.params.id, {
      include: [
        { model: AdminProfile, as: 'adminProfile' },
        { model: ApplicantProfile, as: 'applicantProfile' }
      ]
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.role = role;
    await user.save();

    if (role === 'admin') {
      if (!user.adminProfile) {
        await AdminProfile.create({
          user_id: user.id,
          permission_level: permission_level || 'hr_staff',
          department: 'Recruitment'
        });
      } else if (permission_level) {
        user.adminProfile.permission_level = permission_level;
        await user.adminProfile.save();
      }
    } else {
      if (!user.applicantProfile) {
        await ApplicantProfile.create({
          user_id: user.id,
          skills: [],
          education: [],
          experience: []
        });
      }
    }

    res.json({ message: 'User role updated successfully.', user });
  } catch (error) {
    next(error);
  }
});

// Change user password
router.put('/users/:id/password', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const bcrypt = require('bcryptjs');
    user.password_hash = await bcrypt.hash(password, 12);
    await user.save();

    res.json({ message: 'User password updated successfully.' });
  } catch (error) {
    next(error);
  }
});

// Auto-apply and schedule interview for an applicant
router.post('/users/:id/auto-apply-schedule', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [{ model: ApplicantProfile, as: 'applicantProfile' }]
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role !== 'applicant') {
      return res.status(400).json({ message: 'Only applicant users can be auto-applied.' });
    }

    // Find all published jobs
    const jobs = await Job.findAll({ where: { status: 'published' } });
    if (jobs.length === 0) {
      return res.status(400).json({ message: 'No published jobs found. Please create a job first.' });
    }

    // Find jobs the user has not applied to yet
    const existingApplications = await Application.findAll({
      where: { applicant_id: user.id },
      attributes: ['job_id']
    });
    const appliedJobIds = existingApplications.map(app => app.job_id);
    const availableJobs = jobs.filter(job => !appliedJobIds.includes(job.id));

    if (availableJobs.length === 0) {
      return res.status(400).json({ message: 'This user has already applied to all available published jobs.' });
    }

    // Pick the first available job
    const job = availableJobs[0];

    // Create application
    const application = await Application.create({
      job_id: job.id,
      applicant_id: user.id,
      cover_letter: `Automated application for ${job.title} generated by administrative action.`,
      status: 'interview_scheduled',
      status_history: [
        { status: 'applied', timestamp: new Date(), note: 'Application automatically created' },
        { status: 'interview_scheduled', timestamp: new Date(), note: 'Interview automatically scheduled' }
      ],
      applied_at: new Date()
    });

    await job.increment('applications_count');

    // Create interview
    // Scheduled date: 3 days in the future
    const interviewDate = new Date();
    interviewDate.setDate(interviewDate.getDate() + 3);
    const scheduled_date = interviewDate.toISOString().split('T')[0];
    const scheduled_time = '10:00';

    const interview = await Interview.create({
      application_id: application.id,
      scheduled_date,
      scheduled_time,
      mode: 'video_call',
      location_or_link: 'https://zoom.us/j/1234567890',
      interviewer_id: req.user.id, // Current logged-in admin
      outcome: 'pending',
      notes: 'Automated interview scheduled via administrative action.'
    });

    // Create notifications
    const { createNotification } = require('../utils/notification');
    await createNotification({
      user_id: user.id,
      title: 'Application & Interview Scheduled',
      message: `Your application for ${job.title} was submitted, and an interview is scheduled on ${scheduled_date} at ${scheduled_time}.`,
      type: 'interview_scheduled',
      related_id: interview.id,
      related_type: 'interview',
      send_email: true
    });

    res.status(201).json({
      message: 'Application submitted and interview scheduled successfully.',
      jobTitle: job.title,
      application,
      interview
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
