const Message = require('../models/Message');

exports.sendMessage = async (req, res, next) => {
  try {
    const { content, receiver } = req.body;
    
    if (!content || !receiver) {
      return res.status(400).json({ message: 'Content and receiver are required' });
    }
    
    console.log('Creating message:', { content, receiver, sender: req.user.id });
    
    const message = await Message.create({ 
      content,
      receiver,
      sender: req.user.id 
    });
    
    const populatedMsg = await Message.findById(message._id)
      .populate('sender', 'name profilePhoto')
      .populate('receiver', 'name profilePhoto');
    
    console.log('Message created:', populatedMsg);
    res.status(201).json(populatedMsg);
  } catch (error) {
    console.error('Send message error:', error);
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const { userId } = req.query;
    let query = {};
    
    if (userId) {
      query = {
        $or: [
          { sender: req.user.id, receiver: userId },
          { sender: userId, receiver: req.user.id }
        ]
      };
    } else {
      query = {
        $or: [{ receiver: req.user.id }, { sender: req.user.id }]
      };
    }
    
    const messages = await Message.find(query)
      .populate('sender', 'name profilePhoto')
      .populate('receiver', 'name profilePhoto')
      .sort({ createdAt: 1 });
    
    res.json(messages);
  } catch (error) { next(error); }
};

exports.markAsRead = async (req, res, next) => {
  try {
    await Message.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: 'Marked as read' });
  } catch (error) { next(error); }
};