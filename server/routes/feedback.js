const express = require('express');
const { submitFeedback, getMoodAnalytics, getFeedbackBySection } = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Static routes first
router.get('/mood/:sectionId', protect, getMoodAnalytics);
router.get('/section/:sectionId', protect, getFeedbackBySection);
router.post('/', protect, submitFeedback);

module.exports = router;