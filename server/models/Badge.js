const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  icon: { type: String, required: true },
  criteria: { type: mongoose.Schema.Types.Mixed }, // e.g., { videosPerDay: 5 }
  pointsRequired: { type: Number },
  actionType: { type: String } // 'video', 'quiz', 'streak', 'assignment'
});

module.exports = mongoose.model('Badge', badgeSchema);