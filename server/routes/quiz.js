const express = require('express');
const { createQuiz, submitQuiz, gradeQuiz, getAvailableQuizzes, getQuiz, getQuizResults, getMyQuizzes } = require('../controllers/quizController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const router = express.Router();

// Static routes MUST come before parameterized routes
router.get('/available', protect, getAvailableQuizzes);
router.get('/my', protect, getMyQuizzes);
router.post('/', protect, authorize('teacher', 'admin'), createQuiz);

// Parameterized routes come after
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, authorize('student'), submitQuiz);
router.get('/:id/results', protect, authorize('teacher', 'admin'), getQuizResults);
router.put('/:quizId/grade/:submissionId', protect, authorize('teacher'), gradeQuiz);

module.exports = router;