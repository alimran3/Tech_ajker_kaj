const Attendance = require('../models/Attendance');
const Section = require('../models/Section');

const getStartOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getEndOfWeek = (date) => {
  const start = getStartOfWeek(date);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
};

exports.markAttendance = async (req, res, next) => {
  try {
    const { section, date, records } = req.body;

    if (!section || !date || !records || !records.length) {
      return res.status(400).json({ message: 'Section, date, and records are required' });
    }

    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.create({
      section,
      date: normalizedDate,
      records,
      markedBy: req.user.id
    });

    const populated = await Attendance.findById(attendance._id)
      .populate('records.student', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Attendance error:', error);
    next(error);
  }
};

exports.getAttendanceBySection = async (req, res, next) => {
  try {
    const attendance = await Attendance.find({ section: req.params.sectionId })
      .populate('records.student', 'name email')
      .sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    next(error);
  }
};

exports.getAttendanceReport = async (req, res, next) => {
  try {
    const report = await Attendance.find({ section: req.params.sectionId })
      .populate('records.student', 'name email')
      .sort({ date: 1 });
    res.json(report);
  } catch (error) {
    next(error);
  }
};

exports.getWeeklyAttendance = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { date } = req.query;

    const startDate = getStartOfWeek(date ? new Date(date) : new Date());
    const endDate = getEndOfWeek(date ? new Date(date) : new Date());

    const section = await Section.findById(sectionId)
      .populate('students', 'name email');

    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    const attendanceRecords = await Attendance.find({
      section: sectionId,
      date: { $gte: startDate, $lte: endDate }
    }).populate('records.student', 'name email').sort({ date: 1 });

    const studentMap = {};
    section.students.forEach(student => {
      studentMap[student._id.toString()] = { name: student.name, email: student.email };
    });

    const dates = [];
    const current = new Date(startDate);
    while (current <= endDate) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    const attendanceByDate = {};
    attendanceRecords.forEach(record => {
      const dateKey = new Date(record.date).toISOString().split('T')[0];
      attendanceByDate[dateKey] = record;
    });

    res.json({
      section: { name: section.name, code: section.code },
      weekStart: startDate,
      weekEnd: endDate,
      dates,
      students: studentMap,
      attendanceByDate
    });
  } catch (error) {
    next(error);
  }
};

exports.downloadWeeklyAttendance = async (req, res, next) => {
  try {
    const sectionId = req.params.sectionId;
    
    if (!sectionId || !sectionId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid section ID' });
    }

    const dateParam = req.query.date;
    let startDate = getStartOfWeek(dateParam ? new Date(dateParam) : new Date());
    let endDate = getEndOfWeek(dateParam ? new Date(dateParam) : new Date());
    
    const section = await Section.findById(sectionId).populate('students', 'name email').catch(err => {
      throw new Error('Database error: ' + err.message);
    });

    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    if (!section.students || section.students.length === 0) {
      return res.status(400).json({ message: 'No students in this section' });
    }

    const attendanceRecords = await Attendance.find({
      section: sectionId,
      date: { $gte: startDate, $lte: endDate }
    }).populate('records.student', 'name email').sort({ date: 1 });

    const attendanceByDate = {};
    for (const record of attendanceRecords) {
      const dateKey = new Date(record.date).toISOString().split('T')[0];
      attendanceByDate[dateKey] = record;
    }

    const dates = [];
    const current = new Date(startDate);
    while (current <= endDate) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    let csv = 'Student Name,Email';
    for (const d of dates) {
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayName = dayNames[d.getDay()];
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      csv += `,${dayName} ${month}/${day}`;
    }
    csv += ',Present,Absent,Late,Total\n';

    for (const student of section.students) {
      const studentId = student._id ? student._id.toString() : student.toString();
      const name = (student.name || student.email || 'Unknown').split('@')[0].replace(/[^a-zA-Z0-9 ]/g, '') || 'Unknown';
      const email = student.email || 'No email';
      csv += `"${name}","${email}"`;

      let present = 0, absent = 0, late = 0;
      for (const d of dates) {
        const dateKey = d.toISOString().split('T')[0];
        const record = attendanceByDate[dateKey];
        if (record && record.records) {
          const studentRecord = record.records.find(r =>
            (r.student && (r.student._id || r.student).toString()) === studentId
          );
          if (studentRecord && studentRecord.status) {
            const status = studentRecord.status;
            csv += `,${status.charAt(0).toUpperCase()}`;
            if (status === 'present') present++;
            else if (status === 'absent') absent++;
            else if (status === 'late') late++;
          } else {
            csv += ',';
          }
        } else {
          csv += ',';
        }
      }

      csv += `,${present},${absent},${late}\n`;
    }

    const sectionCode = (section.code || 'section').replace(/[^a-zA-Z0-9]/g, '');
    const fileName = `attendance_${sectionCode}_${startDate.toISOString().split('T')[0]}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(csv);
  } catch (error) {
    console.error('Download weekly attendance error:', error);
    const message = error.message || 'Unknown error';
    res.status(500).json({ message: 'Failed to generate attendance report', detail: message });
  }
};