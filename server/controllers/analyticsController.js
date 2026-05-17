const Section = require('../models/Section');
const Content = require('../models/Content');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const Feedback = require('../models/Feedback');
const Attendance = require('../models/Attendance');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const stats = {};
    
    if (req.user.role === 'teacher') {
      // Sections taught
      const sections = await Section.find({ teacher: req.user.id });
      stats.sections = sections.length;
      stats.totalStudents = sections.reduce((a, s) => a + (s.students?.length || 0), 0);
      
      // Content uploaded
      const content = await Content.find({ uploadedBy: req.user.id });
      stats.totalContent = content.length;
      
      // Quizzes created
      const quizzes = await Quiz.find({ createdBy: req.user.id });
      stats.totalQuizzes = quizzes.length;
      
      // Student submissions
      let totalSubmissions = 0;
      for (const quiz of quizzes) {
        totalSubmissions += quiz.submissions?.length || 0;
      }
      stats.totalSubmissions = totalSubmissions;
      
      // Recent activity
      stats.recentContent = await Content.find({ uploadedBy: req.user.id })
        .sort({ uploadedAt: -1 }).limit(5);
    } else {
      // Student stats
      const enrolledSections = await Section.find({ 
        students: req.user.id 
      });
      stats.enrolledSections = enrolledSections.length;
      
      // Completed content
      const user = await User.findById(req.user.id);
      stats.viewedContent = user.viewedContent?.length || 0;
      stats.quizAttempts = user.quizAttempts?.length || 0;
      stats.totalPoints = user.points || 0;
      stats.badges = user.badges?.length || 0;
      
      // Upcoming quizzes
      const availableQuizzes = await Quiz.find({
        _id: { $nin: user.quizAttempts || [] }
      }).limit(3);
      stats.upcomingQuizzes = availableQuizzes;
    }
    
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

exports.getStudentProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get enrolled sections
    const sections = await Section.find({ students: req.user.id })
      .populate('teacher', 'name');
    
    const progress = await Promise.all(sections.map(async (section) => {
      // Content viewed
      const content = await Content.find({ section: section._id });
      const viewedCount = content.filter(c => 
        c.views?.some(v => v.student?.toString() === req.user.id)
      ).length;
      
      // Quizzes completed
      const completedQuizzes = user.quizResponses?.filter(q => 
        q.section?.toString() === section._id.toString()
      ).length || 0;
      
      // Attendance
      const attendance = await Attendance.find({
        section: section._id,
        'records.student': req.user.id
      });
      
      return {
        section: section.name,
        teacher: section.teacher?.name,
        progress: {
          content: `${viewedCount}/${content.length}`,
          quizzes: completedQuizzes,
          attendance: attendance.length
        }
      };
    }));
    
    res.json(progress);
  } catch (error) {
    next(error);
  }
};

exports.getSectionAnalytics = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    
    const section = await Section.findById(sectionId);
    
    // Content engagement
    const content = await Content.find({ section: sectionId });
    const contentAnalytics = content.map(c => ({
      title: c.title,
      type: c.type,
      views: c.views?.length || 0,
      completionRate: c.views?.length || 0
    }));
    
    // Quiz performance
    const quizzes = await Quiz.find({ section: sectionId });
    let avgScore = 0;
    let totalSubmissions = 0;
    
    for (const quiz of quizzes) {
      avgScore += quiz.submissions?.reduce((a, s) => a + s.percentage, 0) || 0;
      totalSubmissions += quiz.submissions?.length || 0;
    }
    
    avgScore = totalSubmissions > 0 ? avgScore / totalSubmissions : 0;
    
    // Student engagement
    const students = await User.find({ 
      _id: { $in: section.students }
    });
    
    const engagement = {
      active: students.filter(s => {
        const lastActive = s.lastLogin;
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return lastActive && new Date(lastActive) > dayAgo;
      }).length,
      total: students.length
    };
    
    res.json({
      section: section.name,
      students: section.students?.length || 0,
      content: contentAnalytics,
      quizPerformance: { avgScore: avgScore.toFixed(1), submissions: totalSubmissions },
      engagement
    });
  } catch (error) {
    next(error);
  }
};

exports.getContentViews = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id)
      .populate('views.student', 'name email');
    
    const viewerData = (content.views || []).map(v => ({
      student: v.student,
      viewedAt: v.timestamp,
      duration: v.duration
    }));
    
    res.json(viewerData);
  } catch (error) {
    next(error);
  }
};

exports.getQuizStats = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ createdBy: req.user.id })
      .populate('section', 'name');
    
    const stats = quizzes.map(quiz => ({
      _id: quiz._id,
      title: quiz.title,
      section: quiz.section?.name,
      questions: quiz.questions.length,
      submissions: quiz.submissions?.length || 0,
      avgScore: quiz.submissions?.length > 0 
        ? quiz.submissions.reduce((a, s) => a + s.percentage, 0) / quiz.submissions.length
        : 0
    }));
    
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

exports.getAtRiskStudents = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const section = await Section.findById(sectionId);
    
    const atRisk = [];
    
    for (const studentId of section.students) {
      const student = await User.findById(studentId);
      
      // Check engagement
      const content = await Content.find({ 
        section: sectionId,
        uploadedAt: { $gt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });
      
      const viewedContent = content.filter(c => 
        c.views?.some(v => v.student?.toString() === studentId.toString())
      ).length;
      
      // Check quiz performance
      const lowQuizzes = await Quiz.find({ section: sectionId });
      let avgScore = 0;
      for (const quiz of lowQuizzes) {
        const submission = quiz.submissions?.find(s => 
          s.student?.toString() === studentId.toString()
        );
        if (submission) avgScore += submission.percentage;
      }
      
      // Risk indicators
      const reasons = [];
      if (viewedContent < 3) reasons.push('Low content engagement');
      if (avgScore < 50 && avgScore > 0) reasons.push('Poor quiz performance');
      
      if (reasons.length > 0) {
        atRisk.push({
          student: { _id: student._id, name: student.name, email: student.email },
          reasons,
          lastLogin: student.lastLogin
        });
      }
    }
    
    res.json(atRisk);
  } catch (error) {
    next(error);
  }
};

exports.getRecentActivity = async (req, res, next) => {
  try {
    const activities = [];
    const userId = req.user.id;
    
    const sections = await Section.find({ students: userId }).populate('teacher', 'name');
    
    for (const section of sections) {
      const recentContent = await Content.find({ section: section._id })
        .sort({ uploadedAt: -1 })
        .limit(2);
      
      for (const content of recentContent) {
        if (content.uploadedAt) {
          activities.push({
            type: 'content',
            title: content.title,
            section: section.name,
            date: content.uploadedAt
          });
        }
      }
    }
    
    const quizzes = await Quiz.find({ 
      $or: [
        { students: userId },
        { createdBy: userId }
      ]
    }).populate('section', 'name').limit(5);
    
    for (const quiz of quizzes) {
      activities.push({
        type: 'quiz',
        title: quiz.title,
        section: quiz.section?.name || 'General',
        date: quiz.createdAt
      });
    }
    
    const sorted = activities
      .filter(a => a.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
    
    res.json(sorted);
  } catch (error) {
    next(error);
  }
};