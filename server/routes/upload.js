const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const Content = require('../models/Content');
const Section = require('../models/Section');

router.post('/content', protect, authorize('teacher', 'admin'), upload.single('file'), async (req, res, next) => {
  try {
    const { title, type, week, sectionId } = req.body;
    const section = await Section.findById(sectionId);
    if (!section) return res.status(404).json({ message: 'Section not found' });

    const content = await Content.create({
      section: sectionId,
      title,
      type,
      week,
      fileUrl: `/api/uploads/${req.file.filename}`,
      uploadedBy: req.user.id,
      isPublished: true
    });

    res.status(201).json(content);
  } catch (error) {
    next(error);
  }
});

module.exports = router;