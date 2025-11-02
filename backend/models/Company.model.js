import mongoose from 'mongoose';

const eligibilityCriteriaSchema = new mongoose.Schema({
  minCGPA: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  maxBacklogs: {
    type: Number,
    default: 10,
    min: 0
  },
  minAttendance: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  allowedBranches: [{
    type: String,
    enum: [
      'CSE', 'IT', 'ECE', 'ME', 'CE', 'EN', 'EE', 
      'CHE', 'BT', 'MTECH', 'MBA', 'MCA', 'PHARMACY', 'ALL'
    ]
  }],
  allowedYears: [{
    type: Number,
    enum: [1, 2, 3, 4, 5]
  }],
  additionalRequirements: String
});

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  website: {
    type: String,
    match: [/^https?:\/\/.+/, 'Please provide a valid website URL']
  },
  logo: String,
  industry: {
    type: String,
    enum: [
      'IT/Software', 'Finance', 'Consulting', 'Manufacturing', 
      'Healthcare', 'E-commerce', 'Telecommunications', 'Automotive',
      'Energy', 'Education', 'Other'
    ]
  },
  driveType: {
    type: String,
    enum: ['internship', 'fulltime', 'both'],
    default: 'fulltime'
  },
  jobDescription: {
    type: String,
    required: [true, 'Job description is required']
  },
  location: {
    type: String,
    trim: true
  },
  ctcRange: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'LPA'
    }
  },
  eligibilityCriteria: eligibilityCriteriaSchema,
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required']
  },
  driveDate: {
    type: Date,
    required: [true, 'Drive date is required']
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'closed', 'cancelled'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appliedStudents: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'shortlisted', 'rejected', 'selected'],
      default: 'pending'
    },
    remarks: String
  }],
  shortlistedCount: {
    type: Number,
    default: 0
  },
  selectedCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for search optimization
companySchema.index({ name: 'text', description: 'text', industry: 'text' });
companySchema.index({ status: 1, driveDate: 1 });
companySchema.index({ 'eligibilityCriteria.allowedBranches': 1 });

const Company = mongoose.model('Company', companySchema);

export default Company;

