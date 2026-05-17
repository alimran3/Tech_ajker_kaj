const User = require('../models/User');
const Section = require('../models/Section');

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id, 
      req.body, 
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (error) { next(error); }
};

exports.getTeachers = async (req, res, next) => {
  try {
    const { department, search } = req.query;
    let query = { role: 'teacher', isVerified: true };
    
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { subjects: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const teachers = await User.find(query)
      .select('name email department designation subjects profilePhoto rating bio')
      .sort({ rating: -1 });
    res.json(teachers);
  } catch (error) { next(error); }
};

exports.getStudents = async (req, res, next) => {
  try {
    if (req.user.role === 'teacher') {
      const sections = await Section.find({ teacher: req.user.id });
      const studentIds = [...new Set(sections.flatMap(s => s.students || []))];
      const students = await User.find({ _id: { $in: studentIds } })
        .select('name email department year profilePhoto')
        .sort({ name: 1 });
      res.json(students);
    } else {
      res.status(403).json({ message: 'Only teachers can view student lists' });
    }
  } catch (error) { next(error); }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email role department designation subjects profilePhoto bio points badges');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) { next(error); }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    let query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('name email role department createdAt')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) { next(error); }
};