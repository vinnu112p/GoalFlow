const Goal = require('../models/Goal.model');
const GoalSheet = require('../models/GoalSheet.model');
const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const { validateSheetForSubmit } = require('../services/goal.service');
const { createAuditEntry } = require('../middleware/audit.middleware');
const notificationService = require('../services/notification.service');
const { suggestGoals } = require('../services/groq.service');

// ─── Helper: get or create goal sheet ────────────────────────────────────────
const getOrCreateSheet = async (employeeId, cycleId, managerId) => {
  let sheet = await GoalSheet.findOne({ employeeId, cycleId });
  if (!sheet) {
    sheet = await GoalSheet.create({ employeeId, cycleId, managerId });
  }
  return sheet;
};

// ─── GET /api/goals/my ────────────────────────────────────────────────────────
const getMyGoals = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: { goals: [], sheet: null, cycle: null }, message: 'No active cycle' });

    const goals = await Goal.find({ employeeId: req.user._id, cycleId: cycle._id }).sort({ createdAt: 1 });
    const sheet = await GoalSheet.findOne({ employeeId: req.user._id, cycleId: cycle._id });

    res.json({ success: true, data: { goals, sheet, cycle }, message: 'Goals fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/goals ──────────────────────────────────────────────────────────
const createGoal = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle found' });

    // Check goal count
    const existingCount = await Goal.countDocuments({ employeeId: req.user._id, cycleId: cycle._id });
    if (existingCount >= 8) {
      return res.status(400).json({ success: false, message: 'Maximum 8 goals allowed per cycle' });
    }

    const { thrustArea, title, description, uom, target, targetDate, weightage } = req.body;

    const goal = await Goal.create({
      employeeId: req.user._id,
      cycleId: cycle._id,
      thrustArea,
      title,
      description,
      uom,
      target: target ?? null,
      targetDate: targetDate ?? null,
      weightage,
    });

    // Ensure sheet exists
    await getOrCreateSheet(req.user._id, cycle._id, req.user.managerId);

    res.status(201).json({ success: true, data: goal, message: 'Goal created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/goals/:id ───────────────────────────────────────────────────────
const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, employeeId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    if (goal.isLocked) {
      return res.status(403).json({ success: false, message: 'Goal is locked and cannot be edited' });
    }
    if (goal.status === 'submitted' || goal.status === 'approved') {
      return res.status(403).json({ success: false, message: 'Cannot edit a submitted or approved goal' });
    }
    if (goal.isShared) {
      // Only weightage is editable for shared goals
      const { weightage } = req.body;
      goal.weightage = weightage;
      await goal.save();
      return res.json({ success: true, data: goal, message: 'Shared goal weightage updated' });
    }

    const { thrustArea, title, description, uom, target, targetDate, weightage } = req.body;
    Object.assign(goal, { thrustArea, title, description, uom, target, targetDate, weightage });
    await goal.save();

    res.json({ success: true, data: goal, message: 'Goal updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── DELETE /api/goals/:id ────────────────────────────────────────────────────
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, employeeId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    if (goal.isLocked || goal.status === 'submitted' || goal.status === 'approved') {
      return res.status(403).json({ success: false, message: 'Cannot delete this goal' });
    }

    await goal.deleteOne();
    res.json({ success: true, data: null, message: 'Goal deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/goals/submit ───────────────────────────────────────────────────
const submitSheet = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    // Get ALL goals for this employee in this cycle (draft or returned)
    const goals = await Goal.find({
      employeeId: req.user._id,
      cycleId: cycle._id,
      status: { $in: ['draft', 'returned'] },
    });

    // Validate
    validateSheetForSubmit(goals);

    // Update all goals to submitted (draft + returned)
    await Goal.updateMany(
      { employeeId: req.user._id, cycleId: cycle._id, status: { $in: ['draft', 'returned'] } },
      { status: 'submitted' }
    );

    const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);

    // Update sheet
    const sheet = await GoalSheet.findOneAndUpdate(
      { employeeId: req.user._id, cycleId: cycle._id },
      { sheetStatus: 'submitted', submittedAt: new Date(), totalWeightage },
      { new: true, upsert: true }
    );

    // Notify manager
    if (req.user.managerId) {
      const manager = await User.findById(req.user.managerId);
      if (manager) {
        await notificationService.send({
          to: manager.email,
          template: 'goal_submitted',
          data: { employeeName: req.user.name, goalCount: goals.length },
        });
      }
    }

    res.json({ success: true, data: sheet, message: 'Goal sheet submitted for approval' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─── GET /api/goals/team ──────────────────────────────────────────────────────
const getTeamGoals = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: [], message: 'No active cycle' });

    // Admin sees all employees; manager sees only their direct reports
    const memberFilter = req.user.role === 'admin'
      ? { role: 'employee', isActive: true }
      : { managerId: req.user._id, isActive: true };

    const teamMembers = await User.find(memberFilter);
    const teamIds = teamMembers.map((m) => m._id);

    const sheets = await GoalSheet.find({ employeeId: { $in: teamIds }, cycleId: cycle._id })
      .populate('employeeId', 'name email department');

    const result = await Promise.all(
      sheets.map(async (sheet) => {
        const goals = await Goal.find({ employeeId: sheet.employeeId._id, cycleId: cycle._id });
        return { sheet, goals, employee: sheet.employeeId };
      })
    );

    res.json({ success: true, data: result, message: 'Team goals fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/goals/:id/approve ───────────────────────────────────────────────
const approveSheet = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    const sheet = await GoalSheet.findOne({ employeeId: req.params.id, cycleId: cycle._id })
      .populate('employeeId', 'name email');

    if (!sheet) return res.status(404).json({ success: false, message: 'Sheet not found' });
    if (sheet.sheetStatus !== 'submitted') {
      return res.status(400).json({ success: false, message: 'Sheet is not in submitted state' });
    }

    // Lock all goals
    await Goal.updateMany(
      { employeeId: req.params.id, cycleId: cycle._id },
      { status: 'approved', isLocked: true }
    );

    sheet.sheetStatus = 'approved';
    sheet.approvedAt = new Date();
    await sheet.save();

    // Notify employee
    await notificationService.send({
      to: sheet.employeeId.email,
      template: 'goal_approved',
      data: {},
    });

    res.json({ success: true, data: sheet, message: 'Goal sheet approved and goals locked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/goals/:id/return ────────────────────────────────────────────────
const returnSheet = async (req, res) => {
  try {
    const { comment } = req.body;
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    const sheet = await GoalSheet.findOne({ employeeId: req.params.id, cycleId: cycle._id })
      .populate('employeeId', 'name email');

    if (!sheet) return res.status(404).json({ success: false, message: 'Sheet not found' });

    await Goal.updateMany(
      { employeeId: req.params.id, cycleId: cycle._id },
      { status: 'returned', managerComment: comment }
    );

    sheet.sheetStatus = 'returned';
    await sheet.save();

    await notificationService.send({
      to: sheet.employeeId.email,
      template: 'goal_returned',
      data: { comment },
    });

    res.json({ success: true, data: sheet, message: 'Sheet returned for revision' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/goals/:id/inline-edit ──────────────────────────────────────────
const inlineEditGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const { target, weightage } = req.body;
    if (target !== undefined) goal.target = target;
    if (weightage !== undefined) goal.weightage = weightage;
    await goal.save();

    res.json({ success: true, data: goal, message: 'Goal updated by manager' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── PUT /api/goals/:id/unlock ────────────────────────────────────────────────
const unlockGoal = async (req, res) => {
  try {
    const { reason } = req.body;
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    await createAuditEntry({
      goalId: goal._id,
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'GOAL_UNLOCKED',
      fieldChanged: 'isLocked',
      oldValue: true,
      newValue: false,
      reason,
    });

    goal.isLocked = false;
    goal.status = 'returned';
    await goal.save();

    res.json({ success: true, data: goal, message: 'Goal unlocked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/goals/suggest ──────────────────────────────────────────────────
const suggestGoalTitles = async (req, res) => {
  try {
    const { department, thrustArea } = req.body;
    const suggestions = await suggestGoals({ department, thrustArea });
    res.json({ success: true, data: { suggestions }, message: 'Suggestions generated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getMyGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  submitSheet,
  getTeamGoals,
  approveSheet,
  returnSheet,
  inlineEditGoal,
  unlockGoal,
  suggestGoalTitles,
};
