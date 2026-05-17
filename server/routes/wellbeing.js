const express = require('express');
const { submitMood, getMoodAnalytics, submitFeedback, getSectionFeedback, getWellbeingResources, analyzeAtRiskStudents } = require('../controllers/wellbeingController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.post('/mood', protect, submitMood);
router.get('/mood/:sectionId', protect, getMoodAnalytics);
router.post('/feedback', protect, submitFeedback);
router.get('/feedback/:sectionId', protect, getSectionFeedback);
router.get('/resources', protect, getWellbeingResources);
router.get('/at-risk/:sectionId', protect, analyzeAtRiskStudents);

module.exports = router;