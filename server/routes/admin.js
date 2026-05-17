const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { 
  getStats, 
  verifyTeacher, 
  getAllUsers, 
  deleteUser, 
  getPlatformSettings, 
  updatePlatformSettings, 
  getAuditLog,
  getUnverifiedTeachers,
  updateUserRole
} = require('../controllers/adminController');
const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getStats);
router.get('/teachers/unverified', getUnverifiedTeachers);
router.put('/verify-teacher/:teacherId', verifyTeacher);
router.get('/users', getAllUsers);
router.put('/users/:userId/role', updateUserRole);
router.delete('/users/:userId', deleteUser);

router.get('/settings', getPlatformSettings);
router.put('/settings', updatePlatformSettings);
router.get('/audit-logs', getAuditLog);

module.exports = router;