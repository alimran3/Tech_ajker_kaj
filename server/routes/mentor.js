const express = require('express');
const { getSuggestions, requestMentor, respondToRequest, getMyMentorRequests, endMentorship } = require('../controllers/mentorController');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Static routes first
router.get('/suggestions', protect, getSuggestions);
router.get('/requests', protect, getMyMentorRequests);
router.post('/request', protect, requestMentor);

// Parameterized routes
router.put('/respond/:matchId', protect, respondToRequest);
router.put('/end/:matchId', protect, endMentorship);

module.exports = router;