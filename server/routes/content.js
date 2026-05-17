const express = require('express');
const { getContent, uploadContent, addAnnotation, trackView, updateContent, deleteContent, getContentAnalytics } = require('../controllers/contentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const router = express.Router();

router.route('/section/:sectionId')
  .get(protect, getContent)
  .post(protect, authorize('teacher', 'admin'), uploadContent);

router.put('/:id', protect, authorize('teacher', 'admin'), updateContent);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteContent);
router.get('/:sectionId/analytics', protect, authorize('teacher', 'admin'), getContentAnalytics);
router.post('/:id/annotate', protect, authorize('student'), addAnnotation);
router.post('/:id/view', protect, trackView);

module.exports = router;