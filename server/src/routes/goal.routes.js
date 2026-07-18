const express = require('express');
const {
  getMyGoals, createGoal, updateGoal, deleteGoal, submitSheet,
  getTeamGoals, approveSheet, returnSheet, inlineEditGoal, getGoalHistory,
  getGoalComments, addGoalComment,
  unlockGoal, suggestGoalTitles, cloneFromLastCycle, bulkAction,
  getDependencyHealth, getGoalImpactAnalysis,
} = require('../controllers/goal.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

// ── Static routes FIRST (before any /:id parameterized routes) ──────────────

// Employee static routes
/**
 * @openapi
 * /goals/my:
 *   get:
 *     summary: Retrieve employee's own goals
 *     description: Returns the active goal cycle, goals list, and current cycle sheet status for the logged-in employee.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Goals fetched successfully.
 *       401:
 *         description: Unauthorized.
 */
router.get('/my', protect, requireRole('employee'), getMyGoals);

/**
 * @openapi
 * /goals:
 *   post:
 *     summary: Create a draft goal
 *     description: Creates a new goal in draft state under the employee's active goal sheet.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - thrustArea
 *               - title
 *               - uom
 *               - weightage
 *             properties:
 *               thrustArea:
 *                 type: string
 *                 example: Engineering
 *               title:
 *                 type: string
 *                 example: Implement API Test Suite
 *               description:
 *                 type: string
 *                 example: Integration tests for auth and goals endpoints.
 *               uom:
 *                 type: string
 *                 enum: [numeric_min, numeric_max, timeline, zero]
 *                 example: numeric_max
 *               target:
 *                 type: number
 *                 example: 100
 *               weightage:
 *                 type: number
 *                 example: 25
 *     responses:
 *       201:
 *         description: Goal created successfully.
 *       400:
 *         description: Bad request (e.g. limit reached).
 *       401:
 *         description: Unauthorized.
 */
router.post('/', protect, requireRole('employee'), createGoal);

/**
 * @openapi
 * /goals/submit:
 *   post:
 *     summary: Submit active sheet
 *     description: Submit all draft goals for approval. Requires exactly 100% total weightage.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Sheet submitted.
 *       400:
 *         description: Total weightage validation error.
 *       401:
 *         description: Unauthorized.
 */
router.post('/submit', protect, requireRole('employee'), submitSheet);
router.post('/suggest', protect, requireRole('employee'), suggestGoalTitles);
router.post('/clone-from-last-cycle', protect, requireRole('employee'), cloneFromLastCycle);

// Manager/Admin static routes
router.get('/team', protect, requireRole('manager', 'admin'), getTeamGoals);
router.post('/bulk-action', protect, requireRole('manager', 'admin'), bulkAction);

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
router.get('/:id/dependency-health', protect, getDependencyHealth);
router.get('/:id/impact-analysis', protect, getGoalImpactAnalysis);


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
