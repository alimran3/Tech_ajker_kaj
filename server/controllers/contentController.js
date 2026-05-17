const Content = require('../models/Content');
const Section = require('../models/Section');
const User = require('../models/User');

exports.getContent = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const content = await Content.find({ 
      section: sectionId,
      $or: [
        { isPublished: true },
        { uploadedBy: req.user.id }
      ]
    }).populate('uploadedBy', 'name').sort({ week: 1 });
    res.json(content);
  } catch (error) {
    next(error);
  }
};

exports.uploadContent = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const contentData = {
      ...req.body,
      section: sectionId,
      uploadedBy: req.user.id,
      isPublished: true
    };
    
    const content = await Content.create(contentData);
    res.status(201).json(content);
  } catch (error) {
    next(error);
  }
};

exports.updateContent = async (req, res, next) => {
  try {
    const content = await Content.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    res.json(content);
  } catch (error) {
    next(error);
  }
};

exports.deleteContent = async (req, res, next) => {
  try {
    const content = await Content.findByIdAndDelete(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    res.json({ message: 'Content deleted' });
  } catch (error) {
    next(error);
  }
};

exports.trackView = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    
    // Use the correct field name from the model: 'views' not 'viewers'
    if (!content.views) content.views = [];
    content.views.push({
      student: req.user.id,
      timestamp: new Date(),
      duration: req.body.duration || 0
    });
    
    await content.save();
    
    // Also track in user's activity
    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: {
        viewedContent: content._id
      }
    });
    
    res.json({ message: 'View tracked' });
  } catch (error) {
    next(error);
  }
};

exports.addAnnotation = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    
    // Match the model schema: { notes, highlights: [{page, text, color}] }
    if (!content.annotations) content.annotations = [];
    content.annotations.push({
      student: req.user.id,
      notes: req.body.note || req.body.notes || '',
      highlights: req.body.highlights || (req.body.page ? [{ page: req.body.page, text: req.body.highlight || '', color: req.body.color || 'yellow' }] : []),
      createdAt: new Date()
    });
    
    await content.save();
    res.json(content);
  } catch (error) {
    next(error);
  }
};

exports.scheduleContent = async (req, res, next) => {
  try {
    const { releaseDate, deadline } = req.body;
    
    const content = await Content.findByIdAndUpdate(req.params.id, {
      availableFrom: releaseDate
    }, { new: true });
    
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }
    
    res.json({ message: 'Content scheduled' });
  } catch (error) {
    next(error);
  }
};

exports.getContentAnalytics = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    
    const content = await Content.find({ section: sectionId });
    
    // Use the correct field name: 'views' not 'viewers'
    const analytics = content.map(c => ({
      _id: c._id,
      title: c.title,
      type: c.type,
      views: c.views?.length || 0,
      lastViewed: c.views?.length > 0 ? c.views[c.views.length - 1]?.timestamp : null
    }));
    
    res.json(analytics);
  } catch (error) {
    next(error);
  }
};