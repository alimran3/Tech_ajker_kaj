const express = require('express');
const { getLeaderboard, awardPoints, getAllBadges, getMyBadges } = require('../controllers/gamificationController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/leaderboard', protect, getLeaderboard);
router.post('/award', protect, awardPoints);
router.get('/badges', protect, getAllBadges);
router.get('/my-badges', protect, getMyBadges);

module.exports = router;