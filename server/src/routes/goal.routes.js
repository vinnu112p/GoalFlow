const express = require('express');
const {
  getMyGoals, createGoal, updateGoal, deleteGoal, submitSheet,
  getTeamGoals, approveSheet, returnSheet, inlineEditGoal, getGoalHistory,
  getGoalComments, addGoalComment,
  unlockGoal, suggestGoalTitles, cloneFromLastCycle,
} = require('../controllers/goal.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

// ── Static routes FIRST (before any /:id parameterized routes) ──────────────

// Employee static routes
router.get('/my', protect, requireRole('employee'), getMyGoals);
router.post('/', protect, requireRole('employee'), createGoal);
router.post('/submit', protect, requireRole('employee'), submitSheet);
router.post('/suggest', protect, requireRole('employee'), suggestGoalTitles);
router.post('/clone-from-last-cycle', protect, requireRole('employee'), cloneFromLastCycle);

// Manager/Admin static routes
router.get('/team', protect, requireRole('manager', 'admin'), getTeamGoals);

// Admin static routes
router.get('/employee/:employeeId', protect, requireRole('admin'), async (req, res) => {
  try {
    const Cycle = require('../models/Cycle.model');
    const Goal = require('../models/Goal.model');
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: [], message: 'No active cycle' });
    const goals = await Goal.find({ employeeId: req.params.employeeId, cycleId: cycle._id }).sort({ createdAt: 1 });
    res.json({ success: true, data: goals, message: 'Goals fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Parameterized routes AFTER static routes ─────────────────────────────────

// History
router.get('/:id/history', protect, getGoalHistory);
router.get('/:id/comments', protect, getGoalComments);
router.post('/:id/comments', protect, addGoalComment);


// Employee parameterized
router.put('/:id', protect, requireRole('employee'), updateGoal);
router.delete('/:id', protect, requireRole('employee'), deleteGoal);

// Manager/Admin parameterized
router.put('/:id/approve', protect, requireRole('manager', 'admin'), approveSheet);
router.put('/:id/return', protect, requireRole('manager', 'admin'), returnSheet);
router.put('/:id/inline-edit', protect, requireRole('manager', 'admin'), inlineEditGoal);

// Admin parameterized
router.put('/:id/unlock', protect, requireRole('admin'), unlockGoal);

module.exports = router;
