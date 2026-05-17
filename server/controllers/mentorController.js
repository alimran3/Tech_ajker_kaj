const User = require('../models/User');
const MentorMatch = require('../models/MentorMatch');

exports.getSuggestions = async (req, res, next) => {
  try {
    const student = await User.findById(req.user.id);
    
    // Find teachers with matching expertise/interests
    const teachers = await User.find({
      role: 'teacher',
      isVerified: true,
      _id: { $ne: req.user.id }
    }).select('-password');
    
    // Score each teacher for matching
    const scored = teachers.map(teacher => {
      let score = 0;
      
      // Subject matching
      if (student.interests) {
        const matchingInterests = teacher.subjects?.filter(s => 
          student.interests.includes(s)
        ) || [];
        score += matchingInterests.length * 20;
      }
      
      // Rating bonus
      if (teacher.rating) {
        score += teacher.rating * 10;
      }
      
      return {
        teacher: {
          _id: teacher._id,
          name: teacher.name,
          subjects: teacher.subjects,
          designation: teacher.designation,
          rating: teacher.rating,
          bio: teacher.bio
        },
        matchScore: score,
        matchReasons: generateMatchReasons(student, teacher)
      };
    });
    
    // Sort by score and return top 10
    const suggestions = scored
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
    
    res.json(suggestions);
  } catch (error) {
    next(error);
  }
};

function generateMatchReasons(student, teacher) {
  const reasons = [];
  
  if (student.interests && teacher.subjects) {
    const matching = teacher.subjects.filter(s => student.interests.includes(s));
    if (matching.length > 0) {
      reasons.push(`Expert in ${matching.slice(0, 2).join(', ')}`);
    }
  }
  
  if (teacher.rating && teacher.rating >= 4.5) {
    reasons.push('Highly rated teacher');
  }
  
  return reasons;
}

exports.requestMentor = async (req, res, next) => {
  try {
    const { teacherId, message } = req.body;
    
    // Check if request already exists
    const existing = await MentorMatch.findOne({
      student: req.user.id,
      teacher: teacherId,
      status: { $in: ['pending', 'accepted'] }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Request already exists' });
    }
    
    const match = await MentorMatch.create({
      student: req.user.id,
      teacher: teacherId,
      message,
      status: 'pending',
      requestedAt: new Date()
    });
    
    res.status(201).json(match);
  } catch (error) {
    next(error);
  }
};

exports.getMyMentorRequests = async (req, res, next) => {
  try {
    const requests = await MentorMatch.find({
      $or: [
        { student: req.user.id },
        { teacher: req.user.id }
      ]
    })
      .populate('student', 'name email')
      .populate('teacher', 'name email subjects')
      .sort({ requestedAt: -1 });
    
    const incoming = requests.filter(r => r.teacher.toString() === req.user.id);
    const outgoing = requests.filter(r => r.student.toString() === req.user.id);
    const active = requests.filter(r => r.status === 'accepted');
    
    res.json({ incoming, outgoing, active });
  } catch (error) {
    next(error);
  }
};

exports.respondToRequest = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const { accept, message } = req.body;
    
    const match = await MentorMatch.findById(matchId);
    
    if (!match) {
      return res.status(404).json({ message: 'Request not found' });
    }
    
    if (match.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    match.status = accept ? 'accepted' : 'rejected';
    match.responseMessage = message;
    match.respondedAt = new Date();
    
    await match.save();
    
    res.json(match);
  } catch (error) {
    next(error);
  }
};

exports.endMentorship = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    
    const match = await MentorMatch.findById(matchId);
    
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }
    
    if (match.student.toString() !== req.user.id && 
        match.teacher.toString() !== req.user.id &&
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    match.status = 'ended';
    match.endedAt = new Date();
    
    await match.save();
    
    res.json({ message: 'Mentorship ended' });
  } catch (error) {
    next(error);
  }
};

exports.getMentorSchedule = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    
    const match = await MentorMatch.findById(matchId)
      .populate('student', 'name email')
      .populate('teacher', 'name email availability');
    
    res.json(match.teacher.availability || []);
  } catch (error) {
    next(error);
  }
};