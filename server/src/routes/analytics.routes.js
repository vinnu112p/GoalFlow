const express = require('express');
const { getCycleHistory, getCheckinActivity, getAtRiskEmployees } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.get('/cycle-history/:employeeId', protect, getCycleHistory);
router.get('/checkin-activity/:employeeId', protect, getCheckinActivity);
router.get('/at-risk/:cycleId', protect, requireRole('manager', 'admin'), getAtRiskEmployees);

module.exports = router;
