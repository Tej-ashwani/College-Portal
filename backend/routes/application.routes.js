import express from 'express';
import Application from '../models/Application.model.js';
import Company from '../models/Company.model.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// @route   GET /api/applications
// @desc    Get applications (filtered by role)
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const { companyId, status, page = 1, limit = 20 } = req.query;
    
    let query = {};
    
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (req.user.role === 'admin' || req.user.role === 'placement_officer') {
      if (companyId) {
        query.company = companyId;
      }
      if (status) {
        query.status = status;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const applications = await Application.find(query)
      .populate('student', 'name email rollNo branch year cgpa')
      .populate('company', 'name logo industry driveType')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ appliedAt: -1 });

    const total = await Application.countDocuments(query);

    res.json({
      applications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'Failed to get applications', error: error.message });
  }
});

export default router;

