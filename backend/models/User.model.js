import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-zA-Z0-9._%+-]+@(juit|jiit)\.ac\.in$/, 'Email must be a valid Jaypee college email']
  },
  password: {
    type: String,
    required: function() {
      return !this.isGoogleAuth;
    },
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'placement_officer'],
    default: 'student'
  },
  rollNo: {
    type: String,
    unique: true,
    sparse: true
  },
  phone: {
    type: String,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid phone number']
  },
  branch: {
    type: String,
    enum: [
      'CSE', 'IT', 'ECE', 'ME', 'CE', 'EN', 'EE', 
      'CHE', 'BT', 'MTECH', 'MBA', 'MCA', 'PHARMACY', 'OTHER'
    ]
  },
  year: {
    type: Number,
    enum: [1, 2, 3, 4, 5],
    default: 1
  },
  cgpa: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  attendance: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  backlogs: {
    type: Number,
    default: 0,
    min: 0
  },
  resume: {
    url: String,
    filename: String,
    uploadedAt: Date
  },
  resumeData: {
    skills: [String],
    projects: [{
      title: String,
      description: String,
      technologies: [String]
    }],
    experience: [{
      title: String,
      company: String,
      duration: String,
      description: String
    }],
    education: [{
      institution: String,
      degree: String,
      year: String
    }]
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  isGoogleAuth: {
    type: Boolean,
    default: false
  },
  googleId: String,
  profilePicture: String,
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.emailVerificationToken;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;

