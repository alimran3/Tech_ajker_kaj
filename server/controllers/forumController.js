const ForumPost = require('../models/ForumPost');
const User = require('../models/User');

exports.getForumPosts = async (req, res, next) => {
  try {
    const { sectionId, parentId } = req.query;
    let query = {};
    
    if (sectionId) query.section = sectionId;
    if (parentId) query.parent = parentId;
    else query.parent = null;
    
    const posts = await ForumPost.find(query)
      .populate('author', 'name email role profilePhoto')
      .populate('replies.author', 'name email role profilePhoto')
      .sort({ createdAt: -1 });
    
    res.json(posts);
  } catch (error) {
    next(error);
  }
};

exports.createPost = async (req, res, next) => {
  try {
    const { title, content, sectionId, parentId, isAnnouncement } = req.body;
    
    const post = await ForumPost.create({
      title,
      content,
      section: sectionId,
      parent: parentId || null,
      author: req.user.id,
      isAnnouncement: isAnnouncement || false
    });
    
    // Award points for discussion participation (Students only)
    if (!parentId && req.user.role === 'student') {
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { points: 5 }
      });
    }
    
    const populatedPost = await ForumPost.findById(post._id)
      .populate('author', 'name email role profilePhoto');
    
    res.status(201).json(populatedPost);
  } catch (error) {
    next(error);
  }
};

exports.replyToPost = async (req, res, next) => {
  try {
    const { content } = req.body;
    const parentId = req.params.id;
    
    const parentPost = await ForumPost.findById(parentId);
    
    parentPost.replies.push({
      content,
      author: req.user.id,
      createdAt: new Date()
    });
    
    await parentPost.save();
    
    // Award points (Students only)
    if (req.user.role === 'student') {
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { points: 2 }
      });
    }
    
    const updatedPost = await ForumPost.findById(parentId)
      .populate('author', 'name email role profilePhoto')
      .populate('replies.author', 'name email role profilePhoto');
    
    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
};

exports.likePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    if (!post.likes.includes(req.user.id)) {
      post.likes.push(req.user.id);
      await post.save();
    }
    
    res.json(post);
  } catch (error) {
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    // Only author or admin can delete
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await ForumPost.findByIdAndDelete(req.params.id);
    // Delete replies too
    await ForumPost.deleteMany({ parent: req.params.id });
    
    res.json({ message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAnnouncements = async (req, res, next) => {
  try {
    const { sectionId } = req.query;
    
    const announcements = await ForumPost.find({
      section: sectionId,
      isAnnouncement: true
    })
      .populate('author', 'name')
      .sort({ createdAt: -1 });
    
    res.json(announcements);
  } catch (error) {
    next(error);
  }
};