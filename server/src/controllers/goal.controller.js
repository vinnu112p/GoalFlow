const Goal = require('../models/Goal.model');
const GoalSnapshot = require('../models/GoalSnapshot.model');
const GoalComment = require('../models/GoalComment.model');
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

// ─── GET /api/goals/:id/history ─────────────────────────────────────────────
const getGoalHistory = async (req, res) => {
  try {
    const snapshots = await GoalSnapshot.find({ goalId: req.params.id }).sort({ version: 1 });

    // Authorization: employees can only view their own goal history
    const goal = await Goal.findById(req.params.id).select('employeeId');
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    if (req.user.role === 'employee' && goal.employeeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.json({ success: true, data: snapshots, message: 'Goal snapshots fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const canAccessGoalComments = async (goal, user) => {
  if (!goal || !user) return false;

  if (user.role === 'admin') return true;
  if (goal.employeeId.toString() === user._id.toString()) return true;

  if (user.role === 'manager') {
    const employee = await User.findById(goal.employeeId).select('managerId');
    return !!employee && employee.managerId && employee.managerId.toString() === user._id.toString();
  }

  return false;
};

// ─── GET /api/goals/:id/comments ─────────────────────────────────────────────
const getGoalComments = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id).select('employeeId');
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const allowed = await canAccessGoalComments(goal, req.user);
    if (!allowed) return res.status(403).json({ success: false, message: 'Forbidden' });

    const comments = await GoalComment.find({ goalId: goal._id }).sort({ createdAt: 1 });
    res.json({ success: true, data: comments, message: 'Comments fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/goals/:id/comments ────────────────────────────────────────────
const addGoalComment = async (req, res) => {
  try {
    const message = (req.body.message || '').trim();
    if (!message) {
      return res.status(400).json({ success: false, message: 'Comment required' });
    }

    const goal = await Goal.findById(req.params.id).select('employeeId');
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const allowed = await canAccessGoalComments(goal, req.user);
    if (!allowed) return res.status(403).json({ success: false, message: 'Forbidden' });

    const author = await User.findById(req.user._id).select('name role');
    if (!author) return res.status(401).json({ success: false, message: 'User not found' });

    const comment = await GoalComment.create({
      goalId: goal._id,
      authorId: req.user._id,
      authorName: author.name,
      authorRole: author.role,
      message,
    });

    res.status(201).json({ success: true, data: comment, message: 'Comment added' });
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
    if ((goal.status === 'submitted' || goal.status === 'approved') && goal.isLocked) {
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

    // Get every goal on the sheet so shared/submitted goals still count toward the total
    const allGoals = await Goal.find({
      employeeId: req.user._id,
      cycleId: cycle._id,
    });

    // Only editable goals should be snapshotted and moved to submitted
    const editableGoals = allGoals.filter((goal) => ['draft', 'returned'].includes(goal.status));

    // Take snapshots for each goal before submission
    for (const goal of editableGoals) {
      const existingCount = await GoalSnapshot.countDocuments({ goalId: goal._id });
      await GoalSnapshot.create({
        goalId: goal._id,
        version: existingCount + 1,
        triggeredBy: existingCount === 0 ? 'initial_submit' : 'resubmit_after_return',
        data: {
          thrustArea: goal.thrustArea,
          title: goal.title,
          description: goal.description,
          uom: goal.uom,
          target: goal.target,
          targetDate: goal.targetDate,
          weightage: goal.weightage,
        },
      });
    }

    // Validate
    validateSheetForSubmit(allGoals);

    // Update all goals to submitted (draft + returned)
    await Goal.updateMany(
      { employeeId: req.user._id, cycleId: cycle._id, status: { $in: ['draft', 'returned'] } },
      { status: 'submitted' }
    );

    const totalWeightage = allGoals.reduce((sum, g) => sum + g.weightage, 0);

    // Update sheet
    const sheet = await GoalSheet.findOneAndUpdate(
      { employeeId: req.user._id, cycleId: cycle._id },
      { sheetStatus: 'submitted', submittedAt: new Date(), totalWeightage },
      { new: true, upsert: true }
    );

    // Notify manager
    try {
      await notificationService.sendGoalSubmittedEmail(req.user._id, cycle._id);
    } catch (err) {
      console.error('notify manager failed:', err.message);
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
      { status: 'approved', isLocked: true, reapprovalRequired: false }
    );

    sheet.sheetStatus = 'approved';
    sheet.approvedAt = new Date();
    await sheet.save();

    // Notify employee
    try {
      await notificationService.sendGoalApprovedEmail(sheet.employeeId._id);
    } catch (err) {
      console.error('notify employee failed:', err.message);
    }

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

    try {
      await notificationService.sendGoalReturnedEmail(sheet.employeeId._id, comment);
    } catch (err) {
      console.error('notify returned failed:', err.message);
    }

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

    const sheet = await GoalSheet.findOne({ employeeId: goal.employeeId, cycleId: goal.cycleId });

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
    goal.reapprovalRequired = true;
    goal.managerComment = reason || goal.managerComment;
    await goal.save();

    if (sheet) {
      sheet.sheetStatus = 'returned';
      await sheet.save();
    }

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

// ─── POST /api/goals/clone-from-last-cycle ──────────────────────────────────
const cloneFromLastCycle = async (req, res) => {
  try {
    const employeeId = req.user._id;

    const currentCycle = await Cycle.findOne({ isActive: true });
    if (!currentCycle) {
      return res.status(400).json({ success: false, message: 'No active cycle' });
    }

    const previousCycle = await Cycle.findOne({
      isActive: false,
      year: { $lt: currentCycle.year },
    }).sort({ year: -1 });

    if (!previousCycle) {
      return res.status(404).json({ success: false, message: 'No previous cycle found' });
    }

    const existingGoals = await Goal.countDocuments({ employeeId, cycleId: currentCycle._id });
    if (existingGoals > 0) {
      return res.status(400).json({ success: false, message: 'Goals already exist for current cycle' });
    }

    const prevGoals = await Goal.find({
      employeeId,
      cycleId: previousCycle._id,
      status: 'approved',
    });

    if (!prevGoals.length) {
      return res.status(404).json({ success: false, message: 'No approved goals found in last cycle' });
    }

    const clonedGoals = await Goal.insertMany(
      prevGoals.map((goal) => ({
        employeeId,
        cycleId: currentCycle._id,
        thrustArea: goal.thrustArea,
        title: goal.title,
        description: goal.description,
        uom: goal.uom,
        target: null,
        targetDate: null,
        weightage: goal.weightage,
        status: 'draft',
        isLocked: false,
        isShared: false,
        sharedFrom: null,
        achievements: [],
        managerComment: null,
        reapprovalRequired: false,
      }))
    );

    await GoalSheet.findOneAndUpdate(
      { employeeId, cycleId: currentCycle._id },
      {
        $setOnInsert: {
          employeeId,
          cycleId: currentCycle._id,
          managerId: req.user.managerId,
          sheetStatus: 'draft',
        },
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      data: clonedGoals,
      message: `${clonedGoals.length} goals cloned from last cycle. Update targets before submitting.`,
    });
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
  getGoalHistory,
  getGoalComments,
  addGoalComment,
  getTeamGoals,
  approveSheet,
  returnSheet,
  inlineEditGoal,
  unlockGoal,
  suggestGoalTitles,
  cloneFromLastCycle,
};
