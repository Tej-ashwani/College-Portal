import express from 'express';
import { body, validationResult } from 'express-validator';
import Company from '../models/Company.model.js';
import Application from '../models/Application.model.js';
import Notification from '../models/Notification.model.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { sendNotificationEmail } from '../utils/sendEmail.js';
import User from '../models/User.model.js';

const router = express.Router();

// @route   GET /api/companies
// @desc    Get all companies/drives (public or filtered)
// @access  Public (or Private with filters)
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, driveType, branch, search, page = 1, limit = 10 } = req.query;
    
    const query = {};
    
    // Students can only see active drives
    if (req.user && req.user.role === 'student') {
      query.status = 'active';
    } else if (status) {
      query.status = status;
    }
    
    if (driveType) query.driveType = driveType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } }
      ];
    }

    // Branch filtering for eligibility
    if (branch && req.user && req.user.role === 'student') {
      query.$or = [
        { 'eligibilityCriteria.allowedBranches': { $in: [branch, 'ALL'] } },
        { 'eligibilityCriteria.allowedBranches': { $size: 0 } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const companies = await Company.find(query)
      .populate('createdBy', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ driveDate: -1, createdAt: -1 });

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ message: 'Failed to get companies', error: error.message });
  }
});

// @route   GET /api/companies/:id
// @desc    Get single company/drive
// @access  Public/Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('appliedStudents.student', 'name email rollNo branch year cgpa');

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user has applied
    let userApplication = null;
    if (req.user && req.user.role === 'student') {
      userApplication = await Application.findOne({
        student: req.user._id,
        company: company._id
      });
    }

    res.json({ company, userApplication });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Failed to get company', error: error.message });
  }
});

// @route   POST /api/companies
// @desc    Create new company/drive (Admin only)
// @access  Private (Admin)
router.post('/', authenticate, authorize('admin', 'placement_officer'), [
  body('name').trim().notEmpty().withMessage('Company name is required'),
  body('description').optional().trim(),
  body('website').optional().isURL(),
  body('industry').optional(),
  body('driveType').isIn(['internship', 'fulltime', 'both']).withMessage('Invalid drive type'),
  body('jobDescription').trim().notEmpty().withMessage('Job description is required'),
  body('location').optional().trim(),
  body('applicationDeadline').isISO8601().withMessage('Invalid deadline date'),
  body('driveDate').isISO8601().withMessage('Invalid drive date'),
  body('eligibilityCriteria').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const companyData = {
      ...req.body,
      createdBy: req.user._id,
      status: req.body.status || 'draft'
    };

    const company = new Company(companyData);
    await company.save();

    // Send notification to students if drive is active
    if (company.status === 'active') {
      await createDriveNotification(company);
    }

    res.status(201).json({
      message: 'Company drive created successfully',
      company
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ message: 'Failed to create company drive', error: error.message });
  }
});

// @route   PUT /api/companies/:id
// @desc    Update company/drive (Admin only)
// @access  Private (Admin)
router.put('/:id', authenticate, authorize('admin', 'placement_officer'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user created this company or is admin
    if (company.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this company' });
    }

    const allowedFields = [
      'name', 'description', 'website', 'logo', 'industry', 'driveType',
      'jobDescription', 'location', 'ctcRange', 'eligibilityCriteria',
      'applicationDeadline', 'driveDate', 'status'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    // Send notification if status changed to active
    if (req.body.status === 'active' && company.status === 'active') {
      await createDriveNotification(company);
    }

    res.json({
      message: 'Company drive updated successfully',
      company
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ message: 'Failed to update company drive', error: error.message });
  }
});

// @route   DELETE /api/companies/:id
// @desc    Delete company/drive (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticate, authorize('admin', 'placement_officer'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user created this company or is admin
    if (company.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this company' });
    }

    await Company.findByIdAndDelete(req.params.id);

    res.json({ message: 'Company drive deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ message: 'Failed to delete company drive', error: error.message });
  }
});

// @route   PUT /api/companies/:id/applications/:applicationId/status
// @desc    Update application status (Admin only)
// @access  Private (Admin)
router.put('/:id/applications/:applicationId/status', authenticate, authorize('admin', 'placement_officer'), [
  body('status').isIn(['pending', 'shortlisted', 'rejected', 'selected']).withMessage('Invalid status'),
  body('remarks').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, remarks } = req.body;
    const application = await Application.findById(req.params.applicationId)
      .populate('student')
      .populate('company');

    if (!application || application.company._id.toString() !== req.params.id) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    application.adminRemarks = remarks;

    if (status === 'shortlisted') {
      application.shortlistedAt = new Date();
    } else if (status === 'rejected') {
      application.rejectedAt = new Date();
    } else if (status === 'selected') {
      application.selectedAt = new Date();
    }

    await application.save();

    // Update company's applied students status
    await Company.updateOne(
      { _id: req.params.id, 'appliedStudents.student': application.student._id },
      { 
        $set: { 
          'appliedStudents.$.status': status,
          'appliedStudents.$.remarks': remarks
        }
      }
    );

    // Update counts
    const company = await Company.findById(req.params.id);
    if (status === 'shortlisted') {
      company.shortlistedCount += 1;
    } else if (status === 'selected') {
      company.selectedCount += 1;
    }
    await company.save();

    // Create notification for student
    await createApplicationStatusNotification(application, status);

    res.json({
      message: 'Application status updated successfully',
      application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Failed to update application status', error: error.message });
  }
});

// Helper function to create drive notification
const createDriveNotification = async (company) => {
  try {
    const notification = new Notification({
      title: `New Placement Drive: ${company.name}`,
      message: `${company.name} has posted a new ${company.driveType} opportunity. Check the placement portal for details.`,
      type: 'drive',
      priority: 'high',
      targetAudience: 'all',
      relatedCompany: company._id,
      createdBy: company.createdBy
    });

    await notification.save();

    // Send email notifications to eligible students
    const students = await User.find({ role: 'student', isActive: true, isEmailVerified: true });
    
    for (const student of students) {
      if (isStudentEligible(student, company.eligibilityCriteria)) {
        await sendNotificationEmail(student, notification);
      }
    }
  } catch (error) {
    console.error('Error creating drive notification:', error);
  }
};

// Helper function to check student eligibility
const isStudentEligible = (student, criteria) => {
  if (!criteria) return true;
  
  if (criteria.minCGPA && student.cgpa < criteria.minCGPA) return false;
  if (criteria.maxBacklogs && student.backlogs > criteria.maxBacklogs) return false;
  if (criteria.minAttendance && student.attendance < criteria.minAttendance) return false;
  if (criteria.allowedBranches && criteria.allowedBranches.length > 0 && 
      !criteria.allowedBranches.includes('ALL') && 
      !criteria.allowedBranches.includes(student.branch)) return false;
  if (criteria.allowedYears && criteria.allowedYears.length > 0 && 
      !criteria.allowedYears.includes(student.year)) return false;
  
  return true;
};

// Helper function to create application status notification
const createApplicationStatusNotification = async (application, status) => {
  try {
    const statusMessages = {
      'shortlisted': `Congratulations! You have been shortlisted for ${application.company.name}`,
      'selected': `Congratulations! You have been selected by ${application.company.name}`,
      'rejected': `Your application for ${application.company.name} was not selected`
    };

    const notification = new Notification({
      title: `Application Update: ${application.company.name}`,
      message: statusMessages[status] || `Your application status for ${application.company.name} has been updated`,
      type: 'result',
      priority: status === 'selected' ? 'urgent' : 'high',
      targetAudience: 'specific_students',
      targetStudents: [application.student._id],
      relatedCompany: application.company._id,
      createdBy: application.company.createdBy || application.company._id
    });

    await notification.save();

    // Send email notification
    await sendNotificationEmail(application.student, notification);
  } catch (error) {
    console.error('Error creating application status notification:', error);
  }
};

export default router;

