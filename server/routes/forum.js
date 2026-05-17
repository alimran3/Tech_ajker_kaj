const express = require('express');
const {
  getForumPosts, createPost, replyToPost, likePost,
  deletePost, getAnnouncements
} = require('../controllers/forumController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Static routes first
router.get('/announcements', protect, getAnnouncements);

router.get('/', protect, getForumPosts);
router.post('/', protect, createPost);

// Parameterized routes
router.post('/:id/reply', protect, replyToPost);
router.post('/:id/like', protect, likePost);
router.delete('/:id', protect, deletePost);

module.exports = router;