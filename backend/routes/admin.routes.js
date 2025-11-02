import express from 'express';
import { body, query, validationResult } from 'express-validator';
import User from '../models/User.model.js';
import Company from '../models/Company.model.js';
import Application from '../models/Application.model.js';
import Notification from '../models/Notification.model.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('admin', 'placement_officer'));

// @route   GET /api/admin/students
// @desc    Get all students with filters
// @access  Private (Admin)
router.get('/students', async (req, res) => {
  try {
    const { branch, minCGPA, maxCGPA, year, search, page = 1, limit = 20 } = req.query;
    
    const query = { role: 'student', isActive: true };
    
    if (branch) query.branch = branch;
    if (year) query.year = parseInt(year);
    if (minCGPA || maxCGPA) {
      query.cgpa = {};
      if (minCGPA) query.cgpa.$gte = parseFloat(minCGPA);
      if (maxCGPA) query.cgpa.$lte = parseFloat(maxCGPA);
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const students = await User.find(query)
      .select('-password -emailVerificationToken')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Failed to get students', error: error.message });
  }
});

// @route   GET /api/admin/students/:id
// @desc    Get single student details
// @access  Private (Admin)
router.get('/students/:id', async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: 'student'
    }).select('-password -emailVerificationToken');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const applications = await Application.find({ student: student._id })
      .populate('company', 'name logo industry driveType status')
      .sort({ appliedAt: -1 });

    res.json({ student, applications });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Failed to get student', error: error.message });
  }
});

// @route   PUT /api/admin/students/:id
// @desc    Update student details (admin)
// @access  Private (Admin)
router.put('/students/:id', async (req, res) => {
  try {
    const allowedFields = ['cgpa', 'attendance', 'backlogs', 'branch', 'year', 'isActive'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student updated successfully', student });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Failed to update student', error: error.message });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get placement analytics
// @access  Private (Admin)
router.get('/analytics', async (req, res) => {
  try {
    // Overall statistics
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    const totalCompanies = await Company.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalShortlisted = await Application.countDocuments({ status: 'shortlisted' });
    const totalSelected = await Application.countDocuments({ status: 'selected' });

    // Statistics by branch
    const statsByBranch = await User.aggregate([
      { $match: { role: 'student', isActive: true } },
      { $group: {
        _id: '$branch',
        count: { $sum: 1 },
        avgCGPA: { $avg: '$cgpa' },
        avgAttendance: { $avg: '$attendance' }
      }},
      { $sort: { count: -1 } }
    ]);

    // Statistics by year
    const statsByYear = await User.aggregate([
      { $match: { role: 'student', isActive: true } },
      { $group: {
        _id: '$year',
        count: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Application status distribution
    const applicationStatus = await Application.aggregate([
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);

    // Company drive statistics
    const companyStats = await Company.aggregate([
      { $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgApplications: { $avg: { $size: '$appliedStudents' } }
      }}
    ]);

    // Recent activity
    const recentApplications = await Application.find()
      .populate('student', 'name email rollNo')
      .populate('company', 'name logo')
      .sort({ appliedAt: -1 })
      .limit(10);

    res.json({
      overview: {
        totalStudents,
        totalCompanies,
        totalApplications,
        totalShortlisted,
        totalSelected,
        selectionRate: totalApplications > 0 ? ((totalSelected / totalApplications) * 100).toFixed(2) : 0
      },
      statsByBranch,
      statsByYear,
      applicationStatus,
      companyStats,
      recentApplications
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Failed to get analytics', error: error.message });
  }
});

// @route   GET /api/admin/reports/export
// @desc    Export student data as CSV
// @access  Private (Admin)
router.get('/reports/export', async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    
    const students = await User.find({ role: 'student', isActive: true })
      .select('name email rollNo phone branch year cgpa attendance backlogs createdAt')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      const csvHeader = 'Name,Email,Roll No,Phone,Branch,Year,CGPA,Attendance,Backlogs,Created At\n';
      const csvRows = students.map(student => {
        return `${student.name || ''},${student.email || ''},${student.rollNo || ''},${student.phone || ''},${student.branch || ''},${student.year || ''},${student.cgpa || 0},${student.attendance || 0},${student.backlogs || 0},${student.createdAt || ''}`;
      }).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=students-report.csv');
      res.send(csvHeader + csvRows);
    } else {
      res.status(400).json({ message: 'Unsupported format. Use CSV.' });
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Failed to export data', error: error.message });
  }
});

export default router;

