const express = require('express');
const { body } = require('express-validator');
const { Interview, Application, User, Job } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { createNotification } = require('../utils/notification');

const router = express.Router();

// Schedule interview
router.post('/', authenticate, authorize('admin'), [
  body('application_id').notEmpty(),
  body('scheduled_date').isISO8601(),
  body('scheduled_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('mode').isIn(['in_person', 'video_call', 'phone']),
  body('interviewer_id').notEmpty()
], async (req, res, next) => {
  try {
    const { application_id, scheduled_date, scheduled_time, mode, location_or_link, interviewer_id, duration_minutes } = req.body;

    const application = await Application.findByPk(application_id, {
      include: [{ model: Job, as: 'job' }, { model: User, as: 'applicant' }]
    });
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    const interview = await Interview.create({
      application_id,
      scheduled_date,
      scheduled_time,
      mode,
      location_or_link,
      interviewer_id,
      duration_minutes: duration_minutes || 60
    });

    await application.update({ status: 'interview_scheduled' });

    await createNotification({
      user_id: application.applicant_id,
      title: 'Interview Scheduled',
      message: `Your interview for ${application.job.title} is scheduled on ${scheduled_date} at ${scheduled_time}.`,
      type: 'interview_scheduled',
      related_id: interview.id,
      related_type: 'interview',
      send_email: true
    });

    res.status(201).json({ message: 'Interview scheduled.', interview });
  } catch (error) {
    next(error);
  }
});

// Get all interviews (admin)
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const interviews = await Interview.findAll({
      order: [['scheduled_date', 'ASC'], ['scheduled_time', 'ASC']],
      include: [
        { model: Application, as: 'application', include: [{ model: Job, as: 'job', attributes: ['title'] }, { model: User, as: 'applicant', attributes: ['name', 'email'] }] },
        { model: User, as: 'interviewer', attributes: ['name'] }
      ]
    });
    res.json(interviews);
  } catch (error) {
    next(error);
  }
});

// Get my interviews (applicant)
router.get('/my-interviews', authenticate, authorize('applicant'), async (req, res, next) => {
  try {
    const interviews = await Interview.findAll({
      include: [{
        model: Application, as: 'application',
        where: { applicant_id: req.user.id },
        include: [{ model: Job, as: 'job', attributes: ['title'] }]
      }, {
        model: User, as: 'interviewer', attributes: ['name']
      }],
      order: [['scheduled_date', 'ASC']]
    });
    res.json(interviews);
  } catch (error) {
    next(error);
  }
});

// Update interview outcome
router.put('/:id/outcome', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { outcome, feedback, rating } = req.body;
    const interview = await Interview.findByPk(req.params.id, {
      include: [{ model: Application, as: 'application', include: [{ model: Job, as: 'job' }] }]
    });

    if (!interview) return res.status(404).json({ message: 'Interview not found.' });

    interview.outcome = outcome;
    interview.feedback = feedback;
    if (rating) interview.rating = rating;
    await interview.save();

    const application = interview.application;
    if (outcome === 'passed') {
      await application.update({ status: 'interview_completed' });
    } else if (outcome === 'failed') {
      await application.update({ status: 'rejected' });
    }

    await createNotification({
      user_id: application.applicant_id,
      title: `Interview ${outcome === 'passed' ? 'Passed' : 'Update'}`,
      message: outcome === 'passed' 
        ? `Congratulations! You passed the interview for ${application.job.title}.`
        : `Thank you for interviewing. We have decided to move forward with other candidates.`,
      type: outcome === 'passed' ? 'interview_outcome' : 'application_status_change',
      related_id: interview.id,
      related_type: 'interview',
      send_email: true
    });

    res.json({ message: 'Interview outcome updated.', interview });
  } catch (error) {
    next(error);
  }
});

// Reschedule interview
router.put('/:id/reschedule', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { scheduled_date, scheduled_time, location_or_link } = req.body;
    const interview = await Interview.findByPk(req.params.id, {
      include: [{ model: Application, as: 'application', include: [{ model: Job, as: 'job' }] }]
    });
    if (!interview) return res.status(404).json({ message: 'Interview not found.' });

    interview.scheduled_date = scheduled_date || interview.scheduled_date;
    interview.scheduled_time = scheduled_time || interview.scheduled_time;
    interview.location_or_link = location_or_link || interview.location_or_link;
    interview.outcome = 'rescheduled';
    await interview.save();

    await createNotification({
      user_id: interview.application.applicant_id,
      title: 'Interview Rescheduled',
      message: `Your interview for ${interview.application.job.title} has been rescheduled.`,
      type: 'interview_scheduled',
      related_id: interview.id,
      related_type: 'interview',
      send_email: true
    });

    res.json({ message: 'Interview rescheduled.', interview });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
