const Announcement = require('../models/Announcement');

exports.createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.create({ ...req.body, author: req.user.id });
    const io = req.app.get('io');
    if (announcement.section) {
      io.to(announcement.section.toString()).emit('new_announcement', announcement);
    } else {
      io.emit('new_announcement', announcement);
    }
    res.status(201).json(announcement);
  } catch (error) { next(error); }
};

exports.getAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find({
      $or: [{ section: req.query.sectionId }, { isGlobal: true }]
    }).populate('author', 'name').sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) { next(error); }
};

exports.getLatestAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(announcements);
  } catch (error) { next(error); }
};

exports.updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    res.json(announcement);
  } catch (error) { next(error); }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    res.json({ message: 'Announcement deleted' });
  } catch (error) { next(error); }
};