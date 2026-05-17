const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true },
  floor: String,
  capacity: { type: Number, required: true },
  type: { type: String, enum: ['classroom', 'lab'], default: 'classroom' },
  equipment: String
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: String,
  type: { type: String, enum: ['theory', 'lab', 'tutorial'], default: 'theory' }
});

const sectionCardSchema = new mongoose.Schema({
  name: { type: String, required: true },
  studentCount: { type: Number, required: true },
  semester: String,
  courses: [courseSchema]
});

const scheduleEntrySchema = new mongoose.Schema({
  day: { type: String, enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  slotType: { type: String, enum: ['regular', 'lab'], default: 'regular' },
  sectionName: String,
  courseName: String,
  courseCode: String,
  courseType: { type: String, enum: ['theory', 'lab', 'tutorial'] },
  room: String,
  assignedTeacher: String
});

const routineSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  department: String,
  academicYear: String,
  semester: String,
  sessionType: { type: String, enum: ['morning', 'extended'], default: 'morning' },
  rooms: [roomSchema],
  sectionCards: [sectionCardSchema],
  schedule: [scheduleEntrySchema],
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Routine', routineSchema);
