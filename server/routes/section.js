const express = require('express');
const { createSection, enrollStudent, getSections, getAllSections, getSectionById, updateSection, deleteSection, approveEnrollment, rejectEnrollment, getEnrollmentRequests, dropSection, joinByCode, getRoutine } = require('../controllers/sectionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const router = express.Router();

// Static routes MUST come before parameterized routes
router.get('/all', protect, getAllSections);
router.get('/requests', protect, authorize('teacher'), getEnrollmentRequests);
router.get('/routine', protect, getRoutine);
router.post('/join', protect, authorize('student'), joinByCode);

router.route('/')
  .get(protect, getSections)
  .post(protect, authorize('teacher', 'admin'), createSection);

// Parameterized routes come after static routes
router.get('/:id', protect, getSectionById);
router.put('/:id', protect, authorize('teacher', 'admin'), updateSection);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteSection);
router.post('/:id/enroll', protect, authorize('student'), enrollStudent);
router.post('/:id/drop', protect, authorize('student'), dropSection);
router.put('/:id/approve/:studentId', protect, authorize('teacher'), approveEnrollment);
router.put('/:id/reject/:studentId', protect, authorize('teacher'), rejectEnrollment);

module.exports = router;