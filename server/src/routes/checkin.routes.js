const express = require('express');
const { logAchievement, getTeamCheckIns, addComment, getCheckInHistory } = require('../controllers/checkin.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

// Static routes FIRST
router.get('/team/:quarter', protect, requireRole('manager', 'admin'), getTeamCheckIns);
router.get('/history/:goalId', protect, getCheckInHistory);

// Parameterized routes AFTER
router.post('/:goalId', protect, requireRole('employee'), logAchievement);
router.post('/:goalId/comment', protect, requireRole('manager', 'admin'), addComment);

module.exports = router;
