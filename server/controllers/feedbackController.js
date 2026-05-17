const Feedback = require('../models/Feedback');
const mongoose = require('mongoose');

exports.submitFeedback = async (req, res, next) => {
  try {
    const { section, teacher, mood, ratings, comments, isAnonymous } = req.body;
    
    // 'teacher' should come from the request body (the teacher being rated),
    // NOT req.user.id (the student submitting the feedback)
    if (!section || !teacher) {
      return res.status(400).json({ message: 'Section and teacher are required' });
    }
    
    const feedback = await Feedback.create({
      section,
      teacher,
      mood,
      ratings,
      comments,
      isAnonymous: isAnonymous !== false
    });
    res.status(201).json({ message: 'Feedback submitted', feedback });
  } catch (error) {
    console.error('Feedback error:', error);
    next(error);
  }
};

exports.getMoodAnalytics = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const moods = await Feedback.aggregate([
      { $match: { section: new mongoose.Types.ObjectId(sectionId) } },
      { $group: { _id: '$mood', count: { $sum: 1 } } }
    ]);
    res.json(moods);
  } catch (error) {
    console.error('Mood analytics error:', error);
    next(error);
  }
};

exports.getFeedbackBySection = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ section: req.params.sectionId })
      .populate('teacher', 'name');
    res.json(feedback);
  } catch (error) {
    next(error);
  }
};