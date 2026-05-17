const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student'
};

const POINTS = {
  VIDEO_COMPLETE: 10,
  QUIZ_PERFECT: 50,
  QUIZ_HIGH: 30,
  ASSIGNMENT_ON_TIME: 20,
  DISCUSSION_CONTRIBUTION: 5,
  DAILY_LOGIN: 5
};

const CLASS_HOURS = {
  START: '8:00 AM',
  END: '5:30 PM'
};

module.exports = { ROLES, POINTS, CLASS_HOURS };