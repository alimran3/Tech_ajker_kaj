const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'teacher', 'student'], default: 'student' },
  institution: { type: String },
  department: { type: String },
  designation: { type: String },
  subjects: [String],
  qualifications: [String],
  profilePhoto: { type: String, default: 'default-avatar.png' },
  introVideo: { type: String },
  contact: { phone: String, officeHours: String },
  points: { type: Number, default: 0 },
  badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
  loginStreak: { type: Number, default: 0 },
  lastLogin: { type: Date },
  isVerified: { type: Boolean, default: false },
  interests: [String],
  bio: { type: String },
  rating: { type: Number, default: 0 },
  viewedContent: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Content' }],
  quizAttempts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }],
  quizSubmissions: [{
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
    score: Number,
    maxScore: Number,
    percentage: Number,
    submittedAt: Date
  }],
  availability: [{
    day: String,
    startTime: String,
    endTime: String
  }],
  year: String,
  careerGoals: String,
  learningStyle: { type: String, enum: ['visual', 'auditory', 'reading', 'kinesthetic'] },
  mentorProfile: {
    isAvailable: { type: Boolean, default: false },
    maxMentees: { type: Number, default: 5 },
    expertise: [String],
    preferredTopics: [String]
  }
}, { timestamps: true });

userSchema.methods.matchPassword = function(enteredPassword) {
  return bcrypt.compareSync(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);