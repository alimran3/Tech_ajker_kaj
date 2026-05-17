const { POINTS } = require('../config/constants');

const calculateStreakBonus = (streak) => {
  return Math.min(streak * 2, 50); // Max 50 bonus points for streaks
};

const getPointsForAction = (actionType, score = null) => {
  switch (actionType) {
    case 'video_complete': return POINTS.VIDEO_COMPLETE;
    case 'quiz_perfect': return POINTS.QUIZ_PERFECT;
    case 'quiz_high': return POINTS.QUIZ_HIGH;
    case 'assignment_on_time': return POINTS.ASSIGNMENT_ON_TIME;
    case 'discussion': return POINTS.DISCUSSION_CONTRIBUTION;
    case 'daily_login': return POINTS.DAILY_LOGIN;
    default: return 0;
  }
};

module.exports = { calculateStreakBonus, getPointsForAction };