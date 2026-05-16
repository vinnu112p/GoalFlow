const express = require('express');
const { getAchievementReport, getCompletionReport, exportReport, getAuditLogs } = require('../controllers/report.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.get('/achievement', protect, requireRole('manager', 'admin'), getAchievementReport);
router.get('/completion', protect, requireRole('manager', 'admin'), getCompletionReport);
router.get('/export', protect, requireRole('manager', 'admin'), exportReport);
router.get('/audit', protect, requireRole('admin'), getAuditLogs);

module.exports = router;
