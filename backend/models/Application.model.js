import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'shortlisted', 'rejected', 'selected', 'withdrawn'],
    default: 'pending'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  shortlistedAt: Date,
  rejectedAt: Date,
  selectedAt: Date,
  remarks: String,
  adminRemarks: String,
  interviewDate: Date,
  interviewLocation: String,
  resumeVersion: {
    url: String,
    filename: String,
    uploadedAt: Date
  },
  eligibilityCheck: {
    passed: Boolean,
    reasons: [String],
    checkedAt: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure one application per student per company
applicationSchema.index({ student: 1, company: 1 }, { unique: true });
applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ company: 1, status: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;

