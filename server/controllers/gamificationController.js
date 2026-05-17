const User = require('../models/User');
const Badge = require('../models/Badge');

const BADGE_DEFINITIONS = [
  { name: 'Quick Learner', description: 'Complete 5 videos in one day', icon: '⚡', criteria: { videosPerDay: 5 } },
  { name: 'Quiz Master', description: 'Score 100% on 10 quizzes', icon: '🏆', criteria: { perfectQuizzes: 10 } },
  { name: 'Consistent Performer', description: '30-day login streak', icon: '🔥', criteria: { loginStreak: 30 } },
  { name: 'Helper', description: 'Answer 20 peer questions in forums', icon: '🤝', criteria: { forumAnswers: 20 } },
  { name: 'Early Bird', description: 'Submit 10 assignments before deadline', icon: '🐦', criteria: { earlySubmissions: 10 } },
  { name: 'Engaged Learner', description: 'View 50 content pieces', icon: '📚', criteria: { contentViews: 50 } },
  { name: 'Discussion Star', description: 'Create 25 discussion posts', icon: '💬', criteria: { discussionPosts: 25 } },
  { name: 'Perfect Score', description: 'Get first perfect quiz score', icon: '⭐', criteria: { perfectFirst: true } }
];

const getUserRank = async (userId) => {
  const users = await User.find({ role: 'student' }).sort({ points: -1 });
  return users.findIndex(u => u._id.toString() === userId.toString()) + 1;
};

const checkBadges = async (userId) => {
  const user = await User.findById(userId);
  if (!user) return [];
  
  const newBadges = [];
  const currentBadges = user.badges?.map(b => b.toString()) || [];

  const checkBadge = (badgeName, condition) => {
    if (condition && !currentBadges.includes(badgeName)) {
      newBadges.push(badgeName);
    }
  };
  
  // Consistent Performer: 30-day login streak
  checkBadge('Consistent Performer', user.loginStreak >= 30);
  
  // Engaged Learner: 1000 points
  checkBadge('Engaged Learner', user.points >= 1000);

  // Quiz Master: 10 quiz attempts (simple version for now)
  checkBadge('Quiz Master', user.quizAttempts?.length >= 10);

  // Discussion Star: 10 forum activities (placeholder if not tracked yet)
  // For now, let's use points as a proxy for engagement
  checkBadge('Discussion Star', user.points >= 500);

  // Perfect Score: 100% on any quiz
  const hasPerfectScore = user.quizSubmissions?.some(s => s.percentage === 100);
  checkBadge('Perfect Score', hasPerfectScore);

  // Early Bird: 5 quiz attempts
  checkBadge('Early Bird', user.quizAttempts?.length >= 5);
  
  if (newBadges.length > 0) {
    const badges = await Badge.find({ name: { $in: newBadges } });
    await User.findByIdAndUpdate(userId, {
      $addToSet: { badges: { $each: badges.map(b => b._id) } }
    });
  }
  
  return newBadges;
};

exports.initializeBadges = async (req, res, next) => {
  try {
    for (const badge of BADGE_DEFINITIONS) {
      await Badge.findOneAndUpdate(
        { name: badge.name },
        badge,
        { upsert: true }
      );
    }
    res.json({ message: 'Badges initialized' });
  } catch (error) {
    next(error);
  }
};

exports.getLeaderboard = async (req, res, next) => {
  try {
    const leaders = await User.find({ role: 'student' })
      .select('name points badges loginStreak lastLogin profilePhoto')
      .sort({ points: -1 })
      .limit(20);
    
    let userRank = null;
    let userPoints = 0;

    if (req.user.role === 'student') {
      userRank = await getUserRank(req.user.id);
      const user = await User.findById(req.user.id).select('points');
      userPoints = user.points || 0;
    }
    
    res.json({
      leaders: leaders.map((l, i) => ({
        rank: i + 1,
        _id: l._id,
        name: l.name,
        points: l.points || 0,
        badges: l.badges?.length || 0,
        loginStreak: l.loginStreak || 0,
        isOnline: l.lastLogin && new Date(l.lastLogin) > new Date(Date.now() - 5 * 60 * 1000)
      })),
      userRank: userRank && userRank > 0 ? userRank : null,
      userPoints
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('badges');
    const rank = req.user.role === 'student' ? await getUserRank(req.user.id) : null;
    
    const stats = {
      totalPoints: user.points || 0,
      badges: user.badges || [],
      loginStreak: user.loginStreak || 0,
      lastLogin: user.lastLogin,
      rank: rank && rank > 0 ? rank : null
    };
    
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

exports.awardPoints = async (req, res, next) => {
  try {
    const { userId, points } = req.body;
    
    const user = await User.findByIdAndUpdate(userId, {
      $inc: { points }
    }, { new: true });
    
    const newBadges = await checkBadges(userId);
    
    res.json({
      user: { _id: user._id, points: user.points },
      newBadges,
      message: `Awarded ${points} points${newBadges.length > 0 ? `. Earned ${newBadges.length} new badge(s)!` : ''}`
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllBadges = async (req, res, next) => {
  try {
    const badges = await Badge.find();
    res.json(badges);
  } catch (error) {
    next(error);
  }
};

exports.getMyBadges = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('badges').select('badges');
    const userBadgeNames = user.badges?.map(b => b.name) || [];
    const allBadges = await Badge.find();
    const badges = allBadges.map(badge => ({
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      unlocked: userBadgeNames.includes(badge.name)
    }));
    res.json(badges);
  } catch (error) {
    next(error);
  }
};

exports.getBadgeProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('badges');
    const userBadgeNames = user.badges?.map(b => b.name) || [];
    
    const allBadges = await Badge.find();
    const progress = allBadges.map(badge => ({
      ...badge.toObject(),
      earned: userBadgeNames.includes(badge.name)
    }));
    
    res.json(progress);
  } catch (error) {
    next(error);
  }
};