import express from 'express';
import { body, validationResult } from 'express-validator';
import Notification from '../models/Notification.model.js';
import User from '../models/User.model.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { sendNotificationEmail } from '../utils/sendEmail.js';

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get notifications for current user
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const { read, type, page = 1, limit = 20 } = req.query;
    
    let query = {
      isActive: true
    };

    // Filter notifications based on user role and audience
    if (req.user.role === 'student') {
      query.$or = [
        { targetAudience: 'all' },
        { targetAudience: 'students' },
        { targetAudience: 'specific_students', targetStudents: req.user._id },
        { targetAudience: 'specific_branch', targetBranches: req.user.branch },
        { targetAudience: 'specific_year', targetYears: req.user.year }
      ];
    } else {
      // Admin can see all notifications
      query = { isActive: true };
    }

    if (type) {
      query.type = type;
    }

    // Check if notification is read
    if (read === 'false' || read === '0') {
      query.readBy = { $ne: { $elemMatch: { user: req.user._id } } };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const notifications = await Notification.find(query)
      .populate('relatedCompany', 'name logo')
      .populate('createdBy', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Mark as read for this user if not already read
    const unreadNotifications = notifications.filter(notif => {
      return !notif.readBy.some(read => read.user.toString() === req.user._id.toString());
    });

    if (unreadNotifications.length > 0) {
      await Notification.updateMany(
        { _id: { $in: unreadNotifications.map(n => n._id) } },
        { $push: { readBy: { user: req.user._id, readAt: new Date() } } }
      );
    }

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      ...query,
      readBy: { $ne: { $elemMatch: { user: req.user._id } } }
    });

    res.json({
      notifications,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Failed to get notifications', error: error.message });
  }
});

// @route   GET /api/notifications/:id
// @desc    Get single notification
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('relatedCompany', 'name logo')
      .populate('createdBy', 'name email');

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Mark as read
    const isRead = notification.readBy.some(
      read => read.user.toString() === req.user._id.toString()
    );

    if (!isRead) {
      notification.readBy.push({
        user: req.user._id,
        readAt: new Date()
      });
      await notification.save();
    }

    res.json({ notification });
  } catch (error) {
    console.error('Get notification error:', error);
    res.status(500).json({ message: 'Failed to get notification', error: error.message });
  }
});

// @route   POST /api/notifications
// @desc    Create notification (Admin only)
// @access  Private (Admin)
router.post('/', authenticate, authorize('admin', 'placement_officer'), [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('type').optional().isIn(['drive', 'result', 'announcement', 'eligibility', 'reminder']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('targetAudience').isIn(['all', 'students', 'specific_branch', 'specific_year', 'specific_students']),
  body('targetBranches').optional().isArray(),
  body('targetYears').optional().isArray(),
  body('targetStudents').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const notificationData = {
      ...req.body,
      createdBy: req.user._id
    };

    const notification = new Notification(notificationData);
    await notification.save();

    // Send email notifications to target audience
    if (notification.targetAudience === 'all' || notification.targetAudience === 'students') {
      const query = { role: 'student', isActive: true, isEmailVerified: true };
      
      if (notification.targetBranches && notification.targetBranches.length > 0) {
        query.branch = { $in: notification.targetBranches };
      }
      
      if (notification.targetYears && notification.targetYears.length > 0) {
        query.year = { $in: notification.targetYears };
      }

      const students = await User.find(query);
      
      for (const student of students) {
        await sendNotificationEmail(student, notification);
      }
    } else if (notification.targetAudience === 'specific_students' && notification.targetStudents) {
      const students = await User.find({
        _id: { $in: notification.targetStudents },
        isEmailVerified: true
      });
      
      for (const student of students) {
        await sendNotificationEmail(student, notification);
      }
    }

    res.status(201).json({
      message: 'Notification created successfully',
      notification
    });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ message: 'Failed to create notification', error: error.message });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const isRead = notification.readBy.some(
      read => read.user.toString() === req.user._id.toString()
    );

    if (!isRead) {
      notification.readBy.push({
        user: req.user._id,
        readAt: new Date()
      });
      await notification.save();
    }

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ message: 'Failed to mark notification as read', error: error.message });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticate, authorize('admin', 'placement_officer'), async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isActive = false;
    await notification.save();

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ message: 'Failed to delete notification', error: error.message });
  }
});

export default router;

