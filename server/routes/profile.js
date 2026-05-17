const express = require('express');
const { getProfile, updateProfile, updateAvailability, getTeacherProfile, getMyStats } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Static routes first
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);
router.put('/me/availability', protect, updateAvailability);
router.get('/me/stats', protect, getMyStats);

// Parameterized routes
router.get('/teacher/:id', protect, getTeacherProfile);

module.exports = router;