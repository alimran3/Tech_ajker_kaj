const mongoose = require('mongoose');

const ForumPostSchema = new mongoose.Schema({
  title: String,
  content: { type: String, required: true },
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost' },
  isAnnouncement: { type: Boolean, default: false },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  replies: [{
    content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ForumPost', ForumPostSchema);