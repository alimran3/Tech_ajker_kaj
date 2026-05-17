const User = require('../models/User');
const Section = require('../models/Section');
const Content = require('../models/Content');
const Quiz = require('../models/Quiz');
const PlatformSettings = require('../models/PlatformSettings');
const AuditLog = require('../models/AuditLog');

exports.getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const verifiedTeachers = await User.countDocuments({ role: 'teacher', isVerified: true });
    const unverifiedTeachers = await User.countDocuments({ role: 'teacher', isVerified: false });
    
    const totalSections = await Section.countDocuments();
    const totalContent = await Content.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    
    // Activity in last 24 hours
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeToday = await User.countDocuments({ lastLogin: { $gte: dayAgo } });
    
    res.json({
      users: {
        total: totalUsers,
        students: totalStudents,
        teachers: {
          total: totalTeachers,
          verified: verifiedTeachers,
          unverified: unverifiedTeachers
        },
        activeToday
      },
      content: {
        sections: totalSections,
        materials: totalContent,
        quizzes: totalQuizzes
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyTeacher = async (req, res, next) => {
  try {
    const { teacherId } = req.params;
    const { verify, department, designation } = req.body;
    
    const teacher = await User.findById(teacherId);
    
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    teacher.isVerified = verify;
    if (department) teacher.department = department;
    if (designation) teacher.designation = designation;
    
    await teacher.save();

    // Log the action
    await AuditLog.create({
      action: verify ? 'VERIFY_TEACHER' : 'UNVERIFY_TEACHER',
      module: 'USER_MANAGEMENT',
      user: req.user.id,
      details: { teacherId, teacherName: teacher.name },
      ip: req.ip
    });
    
    res.json({ 
      message: verify ? 'Teacher verified' : 'Verification revoked',
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        isVerified: teacher.isVerified,
        department: teacher.department,
        designation: teacher.designation
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getUnverifiedTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ 
      role: 'teacher',
      isVerified: false 
    }).select('-password');
    
    res.json(teachers);
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role, makeAdmin } = req.body;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const oldRole = user.role;
    if (role) user.role = role;
    if (makeAdmin !== undefined) {
      user.isAdmin = makeAdmin;
    }
    
    await user.save();

    await AuditLog.create({
      action: 'UPDATE_USER_ROLE',
      module: 'USER_MANAGEMENT',
      user: req.user.id,
      details: { userId, oldRole, newRole: role, makeAdmin },
      ip: req.ip
    });
    
    res.json({ message: 'User updated', user: { _id: user._id, name: user.name, role: user.role } });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Don't allow deleting other admins
    if (user.isAdmin) {
      return res.status(403).json({ message: 'Cannot delete admin users' });
    }
    
    const userName = user.name;
    await User.findByIdAndDelete(userId);

    await AuditLog.create({
      action: 'DELETE_USER',
      module: 'USER_MANAGEMENT',
      user: req.user.id,
      details: { userId, userName },
      ip: req.ip
    });
    
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getPlatformSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne();
    
    if (!settings) {
      // Create default settings if none exist
      settings = await PlatformSettings.create({
        platformName: 'TeachSphere',
        version: '1.0.0',
        allowRegistration: true,
        requireTeacherVerification: true,
        maxSectionSize: 50,
        enableGamification: true,
        enableMentorMatch: true,
        moodCheckEnabled: true,
        forumEnabled: true
      });
    }
    
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

exports.updatePlatformSettings = async (req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne();
    
    if (!settings) {
      settings = new PlatformSettings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    
    settings.updatedBy = req.user.id;
    await settings.save();

    await AuditLog.create({
      action: 'UPDATE_SETTINGS',
      module: 'SYSTEM_SETTINGS',
      user: req.user.id,
      details: req.body,
      ip: req.ip
    });
    
    res.json({ message: 'Settings updated', settings });
  } catch (error) {
    next(error);
  }
};

exports.getAuditLog = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, module, action } = req.query;
    
    let query = {};
    if (module) query.module = module;
    if (action) query.action = action;

    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await AuditLog.countDocuments(query);

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};