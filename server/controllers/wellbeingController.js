const Feedback = require('../models/Feedback');
const MoodEntry = require('../models/MoodEntry');
const User = require('../models/User');
const Section = require('../models/Section');
const mongoose = require('mongoose');

exports.submitMood = async (req, res, next) => {
  try {
    const { sectionId, mood, note } = req.body;
    
    const moodEntry = await MoodEntry.create({
      student: req.user.id,
      section: sectionId,
      mood,
      note,
      createdAt: new Date()
    });
    
    res.status(201).json(moodEntry);
  } catch (error) {
    next(error);
  }
};

exports.getMoodAnalytics = async (req, res, next) => {
  try {
    const { sectionId, timeframe = 'week' } = req.params;
    
    let startDate = new Date();
    switch (timeframe) {
      case 'day':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }
    
    const moods = await MoodEntry.aggregate([
      {
        $match: {
          section: new mongoose.Types.ObjectId(sectionId),
          createdAt: { $gte: startDate }
        }
      },
      { $group: { _id: '$mood', count: { $sum: 1 } } }
    ]);
    
    // Calculate averages
    const total = moods.reduce((a, b) => a + b.count, 0);
    const percentages = moods.map(m => ({
      mood: m._id,
      count: m.count,
      percentage: total > 0 ? ((m.count / total) * 100).toFixed(1) : 0
    }));
    
    // Trend analysis
    const trend = await MoodEntry.find({
      section: sectionId
    }).sort({ createdAt: -1 }).limit(20);
    
    res.json({
      current: percentages,
      trend: trend.map(t => ({
        mood: t.mood,
        date: t.createdAt
      })),
      summary: {
        totalResponses: total,
        timeframe
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.submitFeedback = async (req, res, next) => {
  try {
    const { sectionId, ratings, comments, isAnonymous = true } = req.body;
    
    const feedback = await Feedback.create({
      section: sectionId,
      student: req.user.id,
      ratings,
      comments,
      isAnonymous,
      submittedAt: new Date()
    });
    
    res.status(201).json({ message: 'Feedback submitted anonymously' });
  } catch (error) {
    next(error);
  }
};

exports.getSectionFeedback = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    
    // Aggregated feedback (no individual responses)
    const feedback = await Feedback.aggregate([
      { $match: { section: new mongoose.Types.ObjectId(sectionId) } },
      {
        $group: {
          _id: null,
          avgTeaching: { $avg: '$ratings.teaching' },
          avgMaterial: { $avg: '$ratings.material' },
          avgPace: { $avg: '$ratings.pace' },
          avgFairness: { $avg: '$ratings.fairness' },
          avgOverall: { $avg: '$ratings.overall' },
          totalResponses: { $sum: 1 },
          recentComments: { $push: '$comments' }
        }
      }
    ]);
    
    res.json(feedback[0] || {
      avgTeaching: 0, avgMaterial: 0, avgPace: 0,
      avgFairness: 0, avgOverall: 0, totalResponses: 0
    });
  } catch (error) {
    next(error);
  }
};

exports.getWellbeingResources = async (req, res, next) => {
  try {
    const resources = [
      {
        category: 'Mental Health',
        title: 'University Counseling Center',
        description: 'Professional counseling services',
        contact: 'counseling@university.edu',
        available: 'Mon-Fri 9AM-5PM'
      },
      {
        category: 'Academic Help',
        title: 'Tutoring Center',
        description: 'Free tutoring for all subjects',
        contact: 'tutoring@university.edu',
        available: 'Mon-Sat 10AM-8PM'
      },
      {
        category: 'Peer Support',
        title: 'Student Support Group',
        description: 'Anonymous peer support',
        contact: 'support@studentunion.edu',
        available: '24/7'
      },
      {
        category: 'Physical Health',
        title: 'Health Center',
        description: 'Medical services and checkups',
        contact: 'health@university.edu',
        available: 'Mon-Fri 8AM-6PM'
      },
      {
        category: 'Career',
        title: 'Career Services',
        description: 'Career guidance and job placement',
        contact: 'careers@university.edu',
        available: 'Mon-Fri 9AM-4PM'
      }
    ];
    
    res.json(resources);
  } catch (error) {
    next(error);
  }
};

exports.analyzeAtRiskStudents = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    
    const section = await Section.findById(sectionId);
    const atRiskStudents = [];
    
    for (const studentId of section.students) {
      const student = await User.findById(studentId);
      
      // Get recent mood entries
      const recentMoods = await MoodEntry.find({
        student: studentId,
        section: sectionId,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });
      
      // Check for concerning patterns
      const hasLowMood = recentMoods.some(m => m.mood === 'stressed' || m.mood === 'tired' || m.mood === 'confused');
      const noActivity = !student.lastLogin || 
        new Date(student.lastLogin) < new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
      
      if (hasLowMood || noActivity) {
        atRiskStudents.push({
          student: { name: student.name, email: student.email },
          indicators: {
            lowMood: hasLowMood,
            noActivity,
            lastLogin: student.lastLogin
          }
        });
      }
    }
    
    res.json(atRiskStudents);
  } catch (error) {
    next(error);
  }
};