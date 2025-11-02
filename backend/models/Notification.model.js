import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['drive', 'result', 'announcement', 'eligibility', 'reminder'],
    default: 'announcement'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  targetAudience: {
    type: String,
    enum: ['all', 'students', 'specific_branch', 'specific_year', 'specific_students'],
    default: 'all'
  },
  targetBranches: [{
    type: String
  }],
  targetYears: [{
    type: Number
  }],
  targetStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  relatedCompany: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
notificationSchema.index({ targetAudience: 1, isActive: 1, createdAt: -1 });
notificationSchema.index({ relatedCompany: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;

