const express = require('express');
const { Notification } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get my notifications
router.get('/', authenticate, async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50
    });
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

// Get unread count
router.get('/unread-count', authenticate, async (req, res, next) => {
  try {
    const count = await Notification.count({
      where: { user_id: req.user.id, read_status: false }
    });
    res.json({ count });
  } catch (error) {
    next(error);
  }
});

// Mark as read
router.put('/:id/read', authenticate, async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!notification) return res.status(404).json({ message: 'Notification not found.' });

    notification.read_status = true;
    notification.read_at = new Date();
    await notification.save();
    res.json({ message: 'Marked as read.', notification });
  } catch (error) {
    next(error);
  }
});

// Mark all as read
router.put('/read-all', authenticate, async (req, res, next) => {
  try {
    await Notification.update(
      { read_status: true, read_at: new Date() },
      { where: { user_id: req.user.id, read_status: false } }
    );
    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
