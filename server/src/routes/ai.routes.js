const express = require('express');
const { scoreGoal, getTeamSummary, getBlockerResolution } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { aiLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

// SMART Goal Scorer (available to employees/managers/admins)
router.post('/score', protect, aiLimiter, scoreGoal);

// Team progress summary for managers/admins
router.get('/team-summary/:cycleId', protect, requireRole('manager', 'admin'), aiLimiter, getTeamSummary);

// Blocker resolution suggestions (available to employees/managers/admins)
router.post('/blocker-resolution', protect, aiLimiter, getBlockerResolution);

module.exports = router;
