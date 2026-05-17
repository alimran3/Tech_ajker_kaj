const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  date: { type: Date, required: true },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  records: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['present', 'absent', 'late'], default: 'present' }
  }],
  isHiddenFromStudents: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);