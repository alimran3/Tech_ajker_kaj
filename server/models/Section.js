const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  description: { type: String },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  waitlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  enrollmentRequests: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now }
  }],
  subject: { type: String },
  schedule: { day: String, time: String, room: String },
  semester: { type: String },
  academicYear: { type: String },
  maxCapacity: { type: Number, default: 30 },
  content: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Content' }],
  isActive: { type: Boolean, default: true },
  joinCode: { type: String, unique: true, sparse: true }
}, { timestamps: true });

module.exports = mongoose.model('Section', sectionSchema);