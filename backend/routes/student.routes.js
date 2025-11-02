import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.model.js';
import Application from '../models/Application.model.js';
import Company from '../models/Company.model.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { uploadResume } from '../middleware/upload.middleware.js';
import { parseResume } from '../utils/resumeParser.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// All routes require authentication
router.use(authenticate);
router.use(authorize('student'));

// @route   GET /api/students/profile
// @desc    Get student profile
// @access  Private (Student)
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -emailVerificationToken')
      .populate('resume');
    
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to get profile', error: error.message });
  }
});

// @route   PUT /api/students/profile
// @desc    Update student profile
// @access  Private (Student)
router.put('/profile', [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().matches(/^[6-9]\d{9}$/),
  body('branch').optional(),
  body('year').optional().isInt({ min: 1, max: 5 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const allowedFields = ['name', 'phone', 'branch', 'year', 'profilePicture'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
});

// @route   POST /api/students/resume
// @desc    Upload resume
// @access  Private (Student)
router.post('/resume', uploadResume, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    
    // Parse resume
    const resumeData = await parseResume(req.file.path);
    
    // Update user resume
    user.resume = {
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      uploadedAt: new Date()
    };
    
    user.resumeData = resumeData;
    await user.save();

    res.json({
      message: 'Resume uploaded successfully',
      resume: user.resume,
      resumeData
    });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Failed to upload resume', error: error.message });
  }
});

// @route   DELETE /api/students/resume
// @desc    Delete resume
// @access  Private (Student)
router.delete('/resume', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.resume && user.resume.filename) {
      const fs = await import('fs/promises');
      try {
        await fs.unlink(path.join(__dirname, '../uploads/resumes', user.resume.filename));
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }

    user.resume = undefined;
    user.resumeData = undefined;
    await user.save();

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ message: 'Failed to delete resume', error: error.message });
  }
});

// @route   GET /api/students/applications
// @desc    Get all applications
// @access  Private (Student)
router.get('/applications', async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('company', 'name logo industry driveType location ctcRange')
      .sort({ appliedAt: -1 });

    res.json({ applications });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'Failed to get applications', error: error.message });
  }
});

// @route   GET /api/students/applications/:id
// @desc    Get single application
// @access  Private (Student)
router.get('/applications/:id', async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      student: req.user._id
    }).populate('company');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ application });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ message: 'Failed to get application', error: error.message });
  }
});

// @route   POST /api/students/applications
// @desc    Apply to a company
// @access  Private (Student)
router.post('/applications', [
  body('companyId').notEmpty().withMessage('Company ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { companyId } = req.body;
    const user = await User.findById(req.user._id);

    // Check if resume is uploaded
    if (!user.resume || !user.resume.url) {
      return res.status(400).json({ message: 'Please upload your resume first' });
    }

    // Check if company exists
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if drive is active
    if (company.status !== 'active') {
      return res.status(400).json({ message: 'This drive is not currently accepting applications' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      student: req.user._id,
      company: companyId
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied to this company' });
    }

    // Check eligibility
    const eligibilityCheck = checkEligibility(user, company.eligibilityCriteria);
    
    // Create application
    const application = new Application({
      student: req.user._id,
      company: companyId,
      eligibilityCheck: {
        passed: eligibilityCheck.passed,
        reasons: eligibilityCheck.reasons,
        checkedAt: new Date()
      },
      resumeVersion: {
        url: user.resume.url,
        filename: user.resume.filename,
        uploadedAt: user.resume.uploadedAt
      }
    });

    await application.save();

    // Add to company's applied students
    company.appliedStudents.push({
      student: req.user._id,
      appliedAt: new Date(),
      status: 'pending'
    });
    await company.save();

    res.status(201).json({
      message: 'Application submitted successfully',
      application,
      eligibilityCheck
    });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({ message: 'Failed to submit application', error: error.message });
  }
});

// @route   DELETE /api/students/applications/:id
// @desc    Withdraw application
// @access  Private (Student)
router.delete('/applications/:id', async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      student: req.user._id
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.status === 'selected' || application.status === 'withdrawn') {
      return res.status(400).json({ message: 'Cannot withdraw this application' });
    }

    application.status = 'withdrawn';
    await application.save();

    // Remove from company's applied students
    await Company.updateOne(
      { _id: application.company },
      { $pull: { appliedStudents: { student: req.user._id } } }
    );

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({ message: 'Failed to withdraw application', error: error.message });
  }
});

// Helper function to check eligibility
const checkEligibility = (user, criteria) => {
  const reasons = [];
  let passed = true;

  if (criteria.minCGPA && user.cgpa < criteria.minCGPA) {
    reasons.push(`CGPA requirement not met (required: ${criteria.minCGPA}, yours: ${user.cgpa})`);
    passed = false;
  }

  if (criteria.maxBacklogs && user.backlogs > criteria.maxBacklogs) {
    reasons.push(`Too many backlogs (max allowed: ${criteria.maxBacklogs}, yours: ${user.backlogs})`);
    passed = false;
  }

  if (criteria.minAttendance && user.attendance < criteria.minAttendance) {
    reasons.push(`Attendance requirement not met (required: ${criteria.minAttendance}%, yours: ${user.attendance}%)`);
    passed = false;
  }

  if (criteria.allowedBranches && criteria.allowedBranches.length > 0 && 
      !criteria.allowedBranches.includes('ALL') && 
      !criteria.allowedBranches.includes(user.branch)) {
    reasons.push(`Branch not eligible (allowed: ${criteria.allowedBranches.join(', ')})`);
    passed = false;
  }

  if (criteria.allowedYears && criteria.allowedYears.length > 0 && 
      !criteria.allowedYears.includes(user.year)) {
    reasons.push(`Year not eligible (allowed: ${criteria.allowedYears.join(', ')})`);
    passed = false;
  }

  if (passed && reasons.length === 0) {
    reasons.push('You meet all eligibility criteria');
  }

  return { passed, reasons };
};

export default router;

