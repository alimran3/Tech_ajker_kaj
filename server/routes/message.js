const express = require('express');
const { sendMessage, getMessages, markAsRead } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.route('/')
  .get(protect, getMessages)
  .post(protect, sendMessage);

router.put('/:id/read', protect, markAsRead);

module.exports = router;