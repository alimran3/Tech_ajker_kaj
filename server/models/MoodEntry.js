const mongoose = require('mongoose');

const MoodEntrySchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  mood: { 
    type: String, 
    enum: ['happy', 'neutral', 'stressed', 'tired', 'confused'], 
    required: true 
  },
  note: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MoodEntry', MoodEntrySchema);