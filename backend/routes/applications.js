const express = require('express');
const { body, query } = require('express-validator');
const { Application, Job, User, ApplicantProfile, Interview, Notification } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { createNotification } = require('../utils/notification');

const router = express.Router();

// Get all applications (Admin only)
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;

    const applications = await Application.findAll({
      where,
      order: [['applied_at', 'DESC']],
      include: [
        {
          model: User,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone'],
          include: [{
            model: ApplicantProfile,
            as: 'applicantProfile'
          }]
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title', 'department', 'location', 'employment_type']
        }
      ]
    });
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

// Apply to a job
router.post('/', authenticate, authorize('applicant'), upload.single('resume'), async (req, res, next) => {
  try {
    const { job_id, cover_letter } = req.body;
    const applicant_id = req.user.id;

    const job = await Job.findByPk(job_id);
    if (!job || job.status !== 'published') {
      return res.status(404).json({ message: 'Job not found or not accepting applications.' });
    }

    const existing = await Application.findOne({ where: { job_id, applicant_id } });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job.' });
    }

    const application = await Application.create({
      job_id,
      applicant_id,
      cover_letter,
      resume_url: req.file ? `/uploads/${req.file.filename}` : req.user.applicantProfile?.resume_url,
      status: 'applied',
      status_history: [{ status: 'applied', timestamp: new Date(), note: 'Application submitted' }]
    });

    await job.increment('applications_count');

    await createNotification({
      user_id: applicant_id,
      title: 'Application Submitted',
      message: `Your application for ${job.title} has been received.`,
      type: 'application_received',
      related_id: application.id,
      related_type: 'application',
      send_email: true
    });

    // Notify all admins about the new application
    const admins = await User.findAll({ where: { role: 'admin' }, attributes: ['id'] });
    for (const admin of admins) {
      await createNotification({
        user_id: admin.id,
        title: 'New Application Received 📄',
        message: `${req.user.name} has applied for "${job.title}".`,
        type: 'application_received',
        related_id: application.id,
        related_type: 'application'
      });
    }

    res.status(201).json({ message: 'Application submitted successfully.', application });
  } catch (error) {
    next(error);
  }
});

// Get my applications (applicant)
router.get('/my-applications', authenticate, authorize('applicant'), async (req, res, next) => {
  try {
    const applications = await Application.findAll({
      where: { applicant_id: req.user.id },
      order: [['applied_at', 'DESC']],
      include: [
        { model: Job, as: 'job', attributes: ['title', 'department', 'location', 'employment_type'] },
        { model: Interview, as: 'interview', attributes: ['scheduled_date', 'scheduled_time', 'mode', 'location_or_link', 'outcome'] }
      ]
    });
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

// Get single application
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const application = await Application.findByPk(req.params.id, {
      include: [
        { model: Job, as: 'job' },
        { model: User, as: 'applicant', include: [{ model: ApplicantProfile, as: 'applicantProfile' }] },
        { model: Interview, as: 'interview', include: [{ model: User, as: 'interviewer', attributes: ['name'] }] }
      ]
    });
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    // Check ownership or admin
    if (req.user.role === 'applicant' && application.applicant_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json(application);
  } catch (error) {
    next(error);
  }
});

// Update application status (admin)
router.put('/:id/status', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { status, notes, rejection_reason } = req.body;
    const application = await Application.findByPk(req.params.id, {
      include: [{ model: Job, as: 'job' }, { model: User, as: 'applicant' }]
    });

    if (!application) return res.status(404).json({ message: 'Application not found.' });

    const oldStatus = application.status;
    application.status = status;
    application.admin_notes = notes || application.admin_notes;
    application.rejection_reason = rejection_reason || application.rejection_reason;

    const history = application.status_history || [];
    history.push({ status, timestamp: new Date(), note: notes || `Status changed from ${oldStatus} to ${status}` });
    application.status_history = history;

    await application.save();

    const notificationType = 'application_status_change';

    await createNotification({
      user_id: application.applicant_id,
      title: `Application ${status.replace('_', ' ').toUpperCase()}`,
      message: `Your application for ${application.job.title} has been ${status.replace('_', ' ')}.`,
      type: notificationType,
      related_id: application.id,
      related_type: 'application',
      send_email: true
    });

    res.json({ message: 'Status updated.', application });
  } catch (error) {
    next(error);
  }
});

// Bulk update status
router.post('/bulk-status', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { ids, status, notes } = req.body;
    const applications = await Application.findAll({
      where: { id: ids },
      include: [{ model: Job, as: 'job' }]
    });

    for (const app of applications) {
      const oldStatus = app.status;
      app.status = status;
      app.admin_notes = notes || app.admin_notes;
      const history = app.status_history || [];
      history.push({ status, timestamp: new Date(), note: notes || `Bulk status changed from ${oldStatus} to ${status}` });
      app.status_history = history;
      await app.save();

      await createNotification({
        user_id: app.applicant_id,
        title: `Application ${status.replace('_', ' ').toUpperCase()}`,
        message: `Your application for ${app.job?.title || 'the position'} has been ${status.replace('_', ' ')}.`,
        type: 'application_status_change',
        related_id: app.id,
        related_type: 'application',
        send_email: true
      });
    }

    res.json({ message: `${applications.length} applications updated successfully.` });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
