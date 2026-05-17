const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ratings: {
    teaching: { type: Number, min: 1, max: 5 },
    material: { type: Number, min: 1, max: 5 },
    pace: { type: Number, min: 1, max: 5 },
    fairness: { type: Number, min: 1, max: 5 },
    overall: { type: Number, min: 1, max: 5 }
  },
  comments: { type: String },
  mood: { type: String, enum: ['happy', 'neutral', 'stressed', 'tired', 'confused'] },
  isAnonymous: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);