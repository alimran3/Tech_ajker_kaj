const mongoose = require('mongoose');

const MentorMatchSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: String,
  responseMessage: String,
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected', 'ended'],
    default: 'pending' 
  },
  requestedAt: { type: Date, default: Date.now },
  respondedAt: Date,
  endedAt: Date
});

module.exports = mongoose.model('MentorMatch', MentorMatchSchema);