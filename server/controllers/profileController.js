const User = require('../models/User');
const Section = require('../models/Section');
const Quiz = require('../models/Quiz');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('badges');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.getMyStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    const stats = {
      points: user.points || 0,
      loginStreak: user.loginStreak || 0,
      badges: user.badges?.length || 0,
      viewedContent: user.viewedContent?.length || 0,
      quizAttempts: user.quizAttempts?.length || 0
    };
    
    if (user.role === 'student') {
      const sections = await Section.find({ students: req.user.id });
      stats.enrolledSections = sections.length;
    } else if (user.role === 'teacher') {
      const sections = await Section.find({ teacher: req.user.id });
      stats.sections = sections.length;
    }
    
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const updates = req.body;
    
    const commonFields = ['institution', 'department', 'bio', 'profilePhoto', 'availability'];
    const commonUpdates = {};
    commonFields.forEach(field => {
      if (updates[field] !== undefined) {
        commonUpdates[field] = updates[field];
      }
    });
    
    if (req.user.role === 'teacher') {
      const teacherFields = ['designation', 'subjects', 'qualifications', 'introVideo'];
      teacherFields.forEach(field => {
        if (updates[field] !== undefined) {
          commonUpdates[field] = updates[field];
        }
      });
      if (updates.contact) {
        commonUpdates.contact = updates.contact;
      }
      if (updates.mentorProfile) {
        commonUpdates.mentorProfile = updates.mentorProfile;
      }
    }
    
    if (req.user.role === 'student') {
      const studentFields = ['year', 'interests', 'careerGoals', 'learningStyle'];
      studentFields.forEach(field => {
        if (updates[field] !== undefined) {
          commonUpdates[field] = updates[field];
        }
      });
    }
    
    const user = await User.findByIdAndUpdate(
      req.user.id, 
      commonUpdates, 
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    const { availability } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { availability },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.getTeacherProfile = async (req, res, next) => {
  try {
    const teacher = await User.findById(req.params.id).select(
      '-password -email -contact -quizAttempts -quizSubmissions -viewedContent -lastLogin'
    );
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }
    res.json(teacher);
  } catch (error) {
    next(error);
  }
};
