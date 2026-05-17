const Quiz = require('../models/Quiz');
const User = require('../models/User');
const Section = require('../models/Section');

exports.getAvailableQuizzes = async (req, res, next) => {
  try {
    const { sectionId } = req.query;
    let query = {};
    
    // If specific section requested
    if (sectionId) {
      query.section = sectionId;
    } 
    // For students, get quizzes from enrolled sections
    else if (req.user.role === 'student') {
      const sections = await Section.find({ 
        students: req.user.id,
        isActive: true 
      }).select('_id');
      
      if (sections.length > 0) {
        query.section = { $in: sections.map(s => s._id) };
      } else {
        return res.json([]);
      }
    }
    // For teachers, get quizzes from their sections
    else if (req.user.role === 'teacher') {
      const sections = await Section.find({ 
        teacher: req.user.id 
      }).select('_id');
      
      if (sections.length > 0) {
        query.section = { $in: sections.map(s => s._id) };
      } else {
        return res.json([]);
      }
    } else {
      return res.json([]);
    }
    
    // Only published quizzes
    query.status = 'published';
    
    // Exclude already submitted quizzes for students
    if (req.user.role === 'student') {
      const user = await User.findById(req.user.id);
      const submitted = user.quizSubmissions || [];
      const submittedIds = submitted
        .filter(s => s.quiz)
        .map(s => s.quiz.toString());
      
      if (submittedIds.length > 0) {
        query._id = { $nin: submittedIds };
      }
    }
    
    const quizzes = await Quiz.find(query)
      .populate('section', 'name code')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(quizzes);
  } catch (error) {
    console.error('getAvailableQuizzes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getMyQuizzes = async (req, res, next) => {
  try {
    let query = {};
    
    if (req.user.role === 'teacher') {
      const teacherSections = await Section.find({ teacher: req.user.id }).select('_id');
      const sectionIds = teacherSections.map(s => s._id);
      query.section = { $in: sectionIds };
    }
    
    const quizzes = await Quiz.find(query)
      .populate('section', 'name code')
      .sort({ createdAt: -1 });
    
    res.json(quizzes);
  } catch (error) {
    next(error);
  }
};

exports.getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('section', 'name')
      .populate('createdBy', 'name');
    
    // For students, remove correct answers
    if (req.user.role === 'student') {
      quiz.questions = quiz.questions.map(q => ({
        _id: q._id,
        questionText: q.questionText,
        type: q.type,
        options: q.options,
        points: q.points
      }));
    } else {
      quiz.questions = quiz.questions.map(q => ({
        _id: q._id,
        questionText: q.questionText,
        type: q.type,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        points: q.points
      }));
    }
    
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.createQuiz = async (req, res, next) => {
  try {
    const quizData = {
      ...req.body,
      createdBy: req.user.id,
      status: 'published'
    };
    
    const quiz = await Quiz.create(quizData);
    res.status(201).json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

exports.deleteQuiz = async (req, res, next) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ message: 'Quiz deleted' });
  } catch (error) {
    next(error);
  }
};

exports.submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    const { answers } = req.body;
    
    let score = 0;
    let maxScore = 0;
    const results = [];
    
    quiz.questions.forEach((q, i) => {
      maxScore += q.points;
      const userAnswer = answers[i];
      let isCorrect = false;
      let earnedPoints = 0;
      
      if (q.type === 'mcq' || q.type === 'truefalse') {
        if (userAnswer !== undefined && userAnswer === q.correctAnswerIndex) {
          isCorrect = true;
          earnedPoints = q.points;
          score += q.points;
        }
      }
      
      results.push({
        question: q._id,
        questionText: q.questionText,
        options: q.options,
        type: q.type,
        userAnswer: userAnswer !== undefined ? (q.options?.[userAnswer] || userAnswer) : null,
        correctAnswer: q.correctAnswerIndex !== undefined ? q.options?.[q.correctAnswerIndex] : q.correctAnswer,
        correctAnswerIndex: q.correctAnswerIndex,
        isCorrect,
        pointsEarned: earnedPoints
      });
    });
    
    const percentage = (score / maxScore) * 100;
    
    // Save submission
    quiz.submissions.push({
      student: req.user.id,
      answers,
      score,
      maxScore,
      percentage,
      results,
      submittedAt: new Date()
    });
    
    await quiz.save();
    
    // Award points based on performance
    let pointsEarned = 0;
    if (percentage === 100) {
      pointsEarned = 50;
    } else if (percentage >= 80) {
      pointsEarned = 30;
    } else if (percentage >= 50) {
      pointsEarned = 10;
    }
    
    if (pointsEarned > 0) {
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { points: pointsEarned }
      });
    }
    
    // Track attempt
    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { quizAttempts: quiz._id }
    });
    
    res.json({
      score,
      maxScore,
      percentage: percentage.toFixed(1),
      pointsEarned,
      passed: percentage >= 50
    });
  } catch (error) {
    next(error);
  }
};

exports.getQuizResults = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('submissions.student', 'name email');
    
    const results = quiz.submissions.map(s => ({
      student: s.student,
      score: s.score,
      maxScore: s.maxScore,
      percentage: s.percentage,
      submittedAt: s.submittedAt
    }));
    
    res.json(results);
  } catch (error) {
    next(error);
  }
};

exports.gradeQuiz = async (req, res, next) => {
  try {
    const { quizId, submissionId } = req.params;
    const { score, feedback } = req.body;
    
    const quiz = await Quiz.findById(quizId);
    const submission = quiz.submissions.id(submissionId);
    
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    
    submission.score = score;
    submission.percentage = (score / submission.maxScore) * 100;
    submission.feedback = feedback;
    submission.gradedAt = new Date();
    
    await quiz.save();
    
res.json({ message: 'Quiz graded', submission });
  } catch (error) {
    next(error);
  }
};