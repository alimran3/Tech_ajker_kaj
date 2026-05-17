const express = require('express');
const {
  markAttendance,
  getAttendanceReport,
  getAttendanceBySection,
  getWeeklyAttendance,
  downloadWeeklyAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

const router = express.Router();

router.post('/', protect, authorize('teacher', 'admin'), markAttendance);
router.get('/section/:sectionId', protect, getAttendanceBySection);
router.get('/download/:sectionId', protect, authorize('teacher', 'admin'), downloadWeeklyAttendance);
router.get('/weekly/:sectionId', protect, authorize('teacher', 'admin'), getWeeklyAttendance);
router.get('/:sectionId', protect, authorize('teacher', 'admin'), getAttendanceReport);

module.exports = router;