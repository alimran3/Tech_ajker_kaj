const express = require('express');
const { getDashboardStats, getStudentProgress, getSectionAnalytics, getContentViews, getQuizStats, getAtRiskStudents, getRecentActivity } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const router = express.Router();

router.get('/dashboard', protect, getDashboardStats);
router.get('/student-progress', protect, getStudentProgress);
router.get('/section/:sectionId', protect, authorize('teacher', 'admin'), getSectionAnalytics);
router.get('/content/:id/views', protect, authorize('teacher', 'admin'), getContentViews);
router.get('/quizzes', protect, authorize('teacher', 'admin'), getQuizStats);
router.get('/section/:sectionId/at-risk', protect, authorize('teacher', 'admin'), getAtRiskStudents);
router.get('/activity', protect, getRecentActivity);

module.exports = router;