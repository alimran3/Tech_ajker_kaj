const express = require('express');
const { updateProfile, getTeachers, getStudents, getAllUsers, getUserById } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, getAllUsers);
router.get('/teachers', protect, getTeachers);
router.get('/students', protect, getStudents);
router.get('/:id', protect, getUserById);
router.put('/profile', protect, updateProfile);

module.exports = router;