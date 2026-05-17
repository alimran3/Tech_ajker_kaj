const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  questions: [{
    questionText: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'truefalse', 'short', 'essay'], required: true },
    options: [String],
    correctAnswerIndex: { type: Number },
    points: { type: Number, default: 10 }
  }],
  timeLimit: { type: Number }, // minutes
  availableFrom: { type: Date },
  availableUntil: { type: Date },
  maxAttempts: { type: Number, default: 1 },
  shuffleQuestions: { type: Boolean, default: false },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  submissions: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    answers: [String],
    score: { type: Number },
    maxScore: { type: Number },
    percentage: { type: Number },
    graded: { type: Boolean, default: false },
    submittedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);