const express = require('express');
const { getAuditLogs, getGoalAuditTimeline } = require('../controllers/audit.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.get('/', protect, requireRole('admin'), getAuditLogs);
router.get('/goal/:goalId', protect, getGoalAuditTimeline);

module.exports = router;
