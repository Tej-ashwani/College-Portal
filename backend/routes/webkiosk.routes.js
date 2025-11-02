import express from 'express';
import axios from 'axios';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import User from '../models/User.model.js';

const router = express.Router();

// @route   POST /api/webkiosk/sync
// @desc    Sync student data from Webkiosk API
// @access  Private (Admin or Student for their own data)
router.post('/sync', authenticate, async (req, res) => {
  try {
    const { rollNo, password } = req.body;
    const userId = req.body.userId || req.user._id;

    // Check if user is admin or syncing their own data
    if (req.user.role !== 'admin' && req.user.role !== 'placement_officer') {
      if (userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to sync this data' });
      }
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Webkiosk API integration
    // Note: This is a placeholder implementation
    // You'll need to replace this with actual Webkiosk API calls based on their documentation
    try {
      const webkioskData = await fetchWebkioskData(
        user.rollNo || rollNo,
        password || 'not-provided'
      );

      // Update user data
      if (webkioskData.cgpa) user.cgpa = webkioskData.cgpa;
      if (webkioskData.attendance) user.attendance = webkioskData.attendance;
      if (webkioskData.backlogs) user.backlogs = webkioskData.backlogs;
      if (webkioskData.name) user.name = webkioskData.name;
      if (webkioskData.branch) user.branch = webkioskData.branch;
      if (webkioskData.year) user.year = webkioskData.year;

      await user.save();

      res.json({
        message: 'Data synced successfully from Webkiosk',
        data: {
          cgpa: user.cgpa,
          attendance: user.attendance,
          backlogs: user.backlogs
        }
      });
    } catch (webkioskError) {
      console.error('Webkiosk API error:', webkioskError);
      res.status(500).json({
        message: 'Failed to fetch data from Webkiosk API',
        error: webkioskError.message
      });
    }
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ message: 'Failed to sync data', error: error.message });
  }
});

// @route   GET /api/webkiosk/student/:id
// @desc    Get student academic data (Admin only)
// @access  Private (Admin)
router.get('/student/:id', authenticate, authorize('admin', 'placement_officer'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user || user.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      student: {
        id: user._id,
        name: user.name,
        email: user.email,
        rollNo: user.rollNo,
        branch: user.branch,
        year: user.year,
        cgpa: user.cgpa,
        attendance: user.attendance,
        backlogs: user.backlogs
      }
    });
  } catch (error) {
    console.error('Get student data error:', error);
    res.status(500).json({ message: 'Failed to get student data', error: error.message });
  }
});

// Helper function to fetch data from Webkiosk API
// This is a placeholder - implement based on actual Webkiosk API documentation
const fetchWebkioskData = async (rollNo, password) => {
  try {
    const webkioskUrl = process.env.WEBKIOSK_API_URL || 'https://webkiosk.jiit.ac.in';
    
    // Example API call (replace with actual Webkiosk API endpoints)
    // This might require authentication, session management, etc.
    
    // For now, return mock data structure
    // In production, you would make actual HTTP requests to Webkiosk API
    const response = await axios.post(`${webkioskUrl}/api/student-data`, {
      rollNo,
      password
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': process.env.WEBKIOSK_API_KEY
      },
      timeout: 10000
    });

    // Map Webkiosk response to our schema
    return {
      cgpa: response.data.cgpa || 0,
      attendance: response.data.attendance || 0,
      backlogs: response.data.backlogs || 0,
      name: response.data.name || '',
      branch: response.data.branch || '',
      year: response.data.year || 1
    };
  } catch (error) {
    // If Webkiosk API fails, you might want to log the error and return null
    // or throw a more descriptive error
    throw new Error(`Webkiosk API error: ${error.message}`);
  }
};

export default router;

