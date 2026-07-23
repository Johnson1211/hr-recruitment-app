const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Job, Application, User, ApplicantProfile } = require('../models');
const { authenticate, authorize, requireAdmin } = require('../middleware/auth');
const { createNotification } = require('../utils/notification');

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all published jobs (public) with search & filter
router.get('/', [
  query('search').optional().trim(),
  query('department').optional().trim(),
  query('location').optional().trim(),
  query('employment_type').optional().isIn(['full_time', 'part_time', 'contract', 'internship', 'freelance']),
  query('experience_level').optional().isIn(['entry', 'mid', 'senior', 'lead', 'executive']),
  query('salary_min').optional().isInt().toInt(),
  query('salary_max').optional().isInt().toInt(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const {
      search, department, location, employment_type, experience_level,
      salary_min, salary_max, page = 1, limit = 10
    } = req.query;

    const where = { status: 'published' };

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { requirements: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (department) where.department = { [Op.iLike]: `%${department}%` };
    if (location) where.location = { [Op.iLike]: `%${location}%` };
    if (employment_type) where.employment_type = employment_type;
    if (experience_level) where.experience_level = experience_level;
    if (salary_min) {
      where.salary_min = { [Op.gte]: salary_min };
    }
    if (salary_max) {
      where.salary_max = { [Op.lte]: salary_max };
    }

    const offset = (page - 1) * limit;

    const { count, rows: jobs } = await Job.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
      attributes: {
        exclude: ['posted_by']
      },
      include: [{
        model: User,
        as: 'postedBy',
        attributes: ['name']
      }]
    });

    res.json({
      jobs,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/admin
// @desc    Get all jobs including drafts & closed (Admin only)
router.get('/admin', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const jobs = await Job.findAll({
      order: [['created_at', 'DESC']],
      include: [{
        model: User,
        as: 'postedBy',
        attributes: ['name']
      }]
    });
    res.json({ jobs });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/:id
// @desc    Get single job details
router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'postedBy',
        attributes: ['name']
      }]
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    // Increment views
    job.views_count += 1;
    await job.save();

    res.json(job);
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/jobs
// @desc    Create a new job (Admin only)
router.post('/', authenticate, requireAdmin, [
  body('title').trim().isLength({ min: 3, max: 200 }),
  body('description').trim().isLength({ min: 10 }),
  body('department').optional().trim(),
  body('location').optional().trim(),
  body('salary_min').optional().isDecimal(),
  body('salary_max').optional().isDecimal(),
  body('employment_type').optional().isIn(['full_time', 'part_time', 'contract', 'internship', 'freelance']),
  body('experience_level').optional().isIn(['entry', 'mid', 'senior', 'lead', 'executive']),
  body('deadline').optional().isISO8601()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const jobData = {
      ...req.body,
      posted_by: req.user.id,
      status: req.body.status || 'draft'
    };

    const job = await Job.create(jobData);

    if (job.status === 'published') {
      const applicants = await User.findAll({ where: { role: 'applicant' }, attributes: ['id'] });
      for (const applicant of applicants) {
        await createNotification({
          user_id: applicant.id,
          title: 'New Job Posted 🚀',
          message: `A new job "${job.title}" has been posted in ${job.department || 'Engineering'}. View details and apply now!`,
          type: 'job_posted',
          related_id: job.id,
          related_type: 'job'
        });
      }
    }

    res.status(201).json({ message: 'Job created successfully.', job });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update a job (Admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const allowedFields = [
      'title', 'description', 'requirements', 'responsibilities',
      'department', 'location', 'salary_min', 'salary_max', 'salary_currency',
      'employment_type', 'experience_level', 'skills_required', 'deadline', 'status'
    ];

    const wasPublished = job.status === 'published';

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    if (!wasPublished && job.status === 'published') {
      const applicants = await User.findAll({ where: { role: 'applicant' }, attributes: ['id'] });
      for (const applicant of applicants) {
        await createNotification({
          user_id: applicant.id,
          title: 'New Job Posted 🚀',
          message: `A new job "${job.title}" has been posted in ${job.department || 'Engineering'}. View details and apply now!`,
          type: 'job_posted',
          related_id: job.id,
          related_type: 'job'
        });
      }
    }

    res.json({ message: 'Job updated successfully.', job });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job (Admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    await job.destroy();
    res.json({ message: 'Job deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/:id/applications
// @desc    Get all applications for a job (Admin only)
router.get('/:id/applications', authenticate, requireAdmin, [
  query('status').optional().isIn([
    'applied', 'under_review', 'shortlisted', 'interview_scheduled',
    'interview_completed', 'hired', 'rejected'
  ]),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt()
], async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = { job_id: req.params.id };
    if (status) where.status = status;

    const { count, rows: applications } = await Application.findAndCountAll({
      where,
      order: [['applied_at', 'DESC']],
      limit,
      offset,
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
          attributes: ['title']
        }
      ]
    });

    res.json({
      applications,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
