const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // null if group message
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' }, // for group messages
  content: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  thread: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' } // for threaded discussions
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);