const express = require('express');
const { createAnnouncement, getAnnouncements, getLatestAnnouncements, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const router = express.Router();

// Static routes first
router.get('/latest', protect, getLatestAnnouncements);

router.route('/')
  .get(protect, getAnnouncements)
  .post(protect, createAnnouncement);

// Parameterized routes
router.put('/:id', protect, authorize('teacher', 'admin'), updateAnnouncement);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteAnnouncement);

module.exports = router;