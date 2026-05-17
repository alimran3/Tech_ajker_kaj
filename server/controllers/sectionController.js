const Section = require('../models/Section');
const User = require('../models/User');

exports.createSection = async (req, res, next) => {
  try {
    const teacherName = req.user.name?.replace(/[^a-zA-Z]/g, '').toUpperCase() || 'TEACHER';
    const teacherShort = teacherName.slice(0, 4);
    
    const sectionCount = await Section.countDocuments({ teacher: req.user.id });
    const sectionNumber = String(sectionCount + 1).padStart(2, '0');
    
    const joinCode = `${teacherShort}${sectionNumber}`;

    const section = await Section.create({ 
      ...req.body, 
      teacher: req.user.id,
      joinCode 
    });
    res.status(201).json(section);
  } catch (error) {
    next(error);
  }
};

exports.getSections = async (req, res, next) => {
  try {
    let filter = {};
    
    if (req.user.role === 'teacher') {
      filter = { teacher: req.user.id };
    } else {
      // For students, get sections where they are in students OR waitlist array
      filter = { 
        $or: [
          { students: req.user.id },
          { waitlist: req.user.id }
        ]
      };
    }
    
    const sections = await Section.find(filter)
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .lean();
    
    // Debug: log what's being returned
    console.log('User:', req.user.id, 'Role:', req.user.role);
    console.log('Sections found:', sections.length);
    
    res.json(sections);
  } catch (error) {
    console.error('getSections error:', error);
    next(error);
  }
};

exports.getAllSections = async (req, res, next) => {
  try {
    const sections = await Section.find({ isActive: true })
      .populate('teacher', 'name email department designation profilePhoto')
      .select('name code description semester department maxCapacity students enrollmentRequests teacher');
    res.json(sections);
  } catch (error) {
    next(error);
  }
};

exports.getSectionById = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id)
      .populate('teacher', 'name email contact department designation subjects profilePhoto')
      .populate('students', 'name email profilePhoto');
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    res.json(section);
  } catch (error) {
    next(error);
  }
};

exports.updateSection = async (req, res, next) => {
  try {
    const section = await Section.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    res.json(section);
  } catch (error) {
    next(error);
  }
};

exports.deleteSection = async (req, res, next) => {
  try {
    const section = await Section.findByIdAndDelete(req.params.id);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    res.json({ message: 'Section deleted' });
  } catch (error) {
    next(error);
  }
};

exports.enrollStudent = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    if (section.students.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already enrolled in this section' });
    }

    const existingRequest = section.enrollmentRequests?.find(
      r => r.student.toString() === req.user.id && r.status === 'pending'
    );
    if (existingRequest) {
      return res.status(400).json({ message: 'Enrollment request already pending' });
    }

    if (!section.enrollmentRequests) {
      section.enrollmentRequests = [];
    }
    section.enrollmentRequests.push({
      student: req.user.id,
      status: 'pending',
      requestedAt: new Date()
    });
    await section.save();
    
    res.json({ message: 'Enrollment request sent. Waiting for teacher approval.', status: 'pending' });
  } catch (error) {
    next(error);
  }
};

exports.getEnrollmentRequests = async (req, res, next) => {
  try {
    const sections = await Section.find({ teacher: req.user.id })
      .select('name code enrollmentRequests')
      .populate('enrollmentRequests.student', 'name email profilePhoto');
    
    const requests = [];
    sections.forEach(section => {
      section.enrollmentRequests?.forEach(req => {
        if (req.status === 'pending') {
          requests.push({
            _id: req._id,
            student: req.student,
            sectionId: section._id,
            sectionName: section.name,
            sectionCode: section.code,
            requestedAt: req.requestedAt
          });
        }
      });
    });
    
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

exports.approveEnrollment = async (req, res, next) => {
  try {
    const sectionId = req.params.id;
    const { studentId } = req.params;
    const section = await Section.findById(sectionId);
    
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    
    if (section.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const request = section.enrollmentRequests?.find(
      r => r.student.toString() === studentId && r.status === 'pending'
    );
    
    if (!request) {
      return res.status(404).json({ message: 'Enrollment request not found' });
    }
    
    request.status = 'approved';
    
    if (section.students.length < section.maxCapacity) {
      section.students.push(studentId);
    } else {
      if (!section.waitlist) section.waitlist = [];
      section.waitlist.push(studentId);
    }
    
    await section.save();
    res.json({ message: 'Enrollment approved', student: studentId });
  } catch (error) {
    next(error);
  }
};

exports.rejectEnrollment = async (req, res, next) => {
  try {
    const sectionId = req.params.id;
    const { studentId } = req.params;
    const section = await Section.findById(sectionId);
    
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    
    if (section.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const request = section.enrollmentRequests?.find(
      r => r.student.toString() === studentId && r.status === 'pending'
    );
    
    if (!request) {
      return res.status(404).json({ message: 'Enrollment request not found' });
    }
    
    request.status = 'rejected';
    await section.save();
    
    res.json({ message: 'Enrollment rejected', student: studentId });
  } catch (error) {
    next(error);
  }
};

exports.dropSection = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    if (!section.students.includes(req.user.id)) {
      return res.status(400).json({ message: 'Not enrolled in this section' });
    }

    section.students = section.students.filter(s => s.toString() !== req.user.id);
    await section.save();
    res.json({ message: 'Successfully dropped section' });
  } catch (error) {
    next(error);
  }
};

// Duplicate approveEnrollment removed - the correct one is defined above (line 171)

exports.getRoutine = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'teacher') {
      filter = { teacher: req.user.id };
    } else {
      filter = { students: req.user.id };
    }
    
    const sections = await Section.find(filter)
      .select('name code schedule teacher')
      .populate('teacher', 'name');
    
    const routine = sections
      .filter(s => s.schedule && s.schedule.day)
      .map(s => ({
        sectionId: s._id,
        sectionName: s.name,
        sectionCode: s.code,
        teacher: s.teacher?.name,
        day: s.schedule.day,
        time: s.schedule.time,
        room: s.schedule.room
      }));
    
    res.json(routine);
  } catch (error) {
    next(error);
  }
};

exports.joinByCode = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Join code is required' });
    }

    const section = await Section.findOne({ 
      joinCode: code.toUpperCase(),
      isActive: true 
    }).populate('teacher', 'name email');

    if (!section) {
      return res.status(404).json({ message: 'No section found with this code' });
    }

    if (section.students.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already enrolled in this section' });
    }

    if (section.waitlist.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already on the waitlist for this section' });
    }

    if (section.students.length >= section.maxCapacity) {
      section.waitlist.push(req.user.id);
      await section.save();
      return res.json({ message: 'Section full. Added to waitlist.', status: 'waitlisted', section });
    }

    section.students.push(req.user.id);
    await section.save();
    res.json({ message: 'Successfully enrolled!', status: 'enrolled', section });
  } catch (error) {
    next(error);
  }
};
