const Goal = require('../models/Goal.model');
const CheckIn = require('../models/CheckIn.model');
const SharedGoal = require('../models/SharedGoal.model');
const Cycle = require('../models/Cycle.model');
const User = require('../models/User.model');
const { computeProgressScore, getProgressStatus } = require('../services/goal.service');
const notificationService = require('../services/notification.service');
const { logAction } = require('../services/audit.service');
const { canManageEmployee } = require('../utils/authScope');

// ─── Helper: get active quarter ───────────────────────────────────────────────
const getActiveQuarter = (cycle) => {
  if (!cycle) return null;
  const now = new Date();
  for (const q of cycle.quarters) {
    if (now >= new Date(q.opens) && now <= new Date(q.closes)) return q.name;
  }
  return null;
};

// ─── POST /api/checkins/:goalId ───────────────────────────────────────────────
const logAchievement = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.status(400).json({ success: false, message: 'No active cycle' });

    const activeQuarter = getActiveQuarter(cycle);
    if (!activeQuarter) {
      return res.status(400).json({ success: false, message: 'No check-in window is currently open' });
    }

    const goal = await Goal.findOne({ _id: req.params.goalId, employeeId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    if (!goal.isLocked) return res.status(400).json({ success: false, message: 'Goal must be approved before logging achievements' });

    const { actual, actualDate, isBlocked, blockerReason } = req.body;

    const progressScore = computeProgressScore({
      uom: goal.uom,
      target: goal.target,
      actual,
      targetDate: goal.targetDate,
      actualDate,
    });
    const progressStatus = getProgressStatus(progressScore);

    // Upsert check-in record
    const checkIn = await CheckIn.findOneAndUpdate(
      { goalId: goal._id, quarter: activeQuarter },
      {
        goalId: goal._id,
        employeeId: req.user._id,
        quarter: activeQuarter,
        actual,
        actualDate: actualDate ?? null,
        progressScore,
        progressStatus,
      },
      { new: true, upsert: true }
    );

    // Update achievement in goal document
    const existingIdx = goal.achievements.findIndex((a) => a.quarter === activeQuarter);
    const achievementData = {
      quarter: activeQuarter,
      actual,
      actualDate: actualDate ?? null,
      progressScore,
      progressStatus,
      loggedAt: new Date(),
      isBlocked: !!isBlocked,
      blockerReason: blockerReason || '',
      blockerFlaggedAt: isBlocked ? new Date() : null,
    };

    const wasBlocked = goal.isBlocked;
    const oldReason = goal.blockReason;

    goal.isBlocked = !!isBlocked;
    goal.blockReason = isBlocked ? (blockerReason || 'Blocked') : null;

    if (existingIdx >= 0) {
      goal.achievements[existingIdx] = achievementData;
    } else {
      goal.achievements.push(achievementData);
    }
    await goal.save();

    // If shared goal and this is the primary owner, sync to SharedGoal
    if (goal.isShared && goal.sharedFrom) {
      const sharedGoal = await SharedGoal.findById(goal.sharedFrom);
      if (sharedGoal && sharedGoal.primaryOwnerId.toString() === req.user._id.toString()) {
        const sIdx = sharedGoal.achievements.findIndex((a) => a.quarter === activeQuarter);
        const sData = { quarter: activeQuarter, actual, actualDate: actualDate ?? null, progressScore };
        if (sIdx >= 0) sharedGoal.achievements[sIdx] = sData;
        else sharedGoal.achievements.push(sData);
        await sharedGoal.save();

        // Sync to all recipient goals
        const recipientGoals = await Goal.find({ sharedFrom: sharedGoal._id, employeeId: { $ne: req.user._id } });
        for (const rg of recipientGoals) {
          const rIdx = rg.achievements.findIndex((a) => a.quarter === activeQuarter);
          if (rIdx >= 0) rg.achievements[rIdx] = achievementData;
          else rg.achievements.push(achievementData);
          await rg.save();
        }
      }
    }

    // If blocker flagged, notify manager by email (if configured)
    if (achievementData.isBlocked) {
      try {
        await notificationService.sendBlockerFlaggedEmail(req.user._id, goal.title, achievementData.blockerReason);
      } catch (err) {
        console.error('Failed to send blocker notification:', err.message);
      }
    }
    // Log check-in action
    await logAction({
      actor: req.user,
      action: 'CHECKIN_LOGGED',
      target: { type: 'checkin', id: checkIn._id, label: `Check-in for ${activeQuarter} on ${goal.title}` },
      cycleId: goal.cycleId,
      metadata: { progressScore, progressStatus, actual }
    });

    // Log blocker flagged action if applicable
    if (isBlocked) {
      await logAction({
        actor: req.user,
        action: 'BLOCKER_FLAGGED',
        target: { type: 'goal', id: goal._id, label: goal.title },
        cycleId: goal.cycleId,
        metadata: { blockerReason, quarter: activeQuarter }
      });
    }

    // Dynamic blocker audit events
    if (goal.isBlocked && !wasBlocked) {
      await logAction({
        actor: req.user,
        action: 'GOAL_BLOCKED',
        target: { type: 'goal', id: goal._id, label: goal.title },
        cycleId: goal.cycleId,
        metadata: { blockerReason, quarter: activeQuarter }
      });
    } else if (!goal.isBlocked && wasBlocked) {
      await logAction({
        actor: req.user,
        action: 'GOAL_UNBLOCKED',
        target: { type: 'goal', id: goal._id, label: goal.title },
        cycleId: goal.cycleId,
        metadata: { quarter: activeQuarter }
      });
    } else if (goal.isBlocked && wasBlocked && oldReason !== goal.blockReason) {
      await logAction({
        actor: req.user,
        action: 'BLOCK_REASON_UPDATED',
        target: { type: 'goal', id: goal._id, label: goal.title },
        cycleId: goal.cycleId,
        metadata: { oldReason, newReason: goal.blockReason, quarter: activeQuarter }
      });
    }

    res.json({ success: true, data: checkIn, message: `${activeQuarter} achievement logged` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/checkins/team/:quarter ─────────────────────────────────────────
const getTeamCheckIns = async (req, res) => {
  try {
    const { quarter } = req.params;
    const cycle = await Cycle.findOne({ isActive: true });
    if (!cycle) return res.json({ success: true, data: [], message: 'No active cycle' });

    // Admin sees all employees; manager sees only their direct reports
    const memberFilter = req.user.role === 'admin'
      ? { role: 'employee', isActive: true }
      : { managerId: req.user._id, isActive: true };

    const teamMembers = await User.find(memberFilter);

    const result = await Promise.all(
      teamMembers.map(async (member) => {
        const goals = await Goal.find({ employeeId: member._id, cycleId: cycle._id, isLocked: true });
        const checkIns = await CheckIn.find({ employeeId: member._id, quarter });
        return { employee: member, goals, checkIns };
      })
    );

    res.json({ success: true, data: result, message: 'Team check-ins fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── POST /api/checkins/:goalId/comment ──────────────────────────────────────
const addComment = async (req, res) => {
  try {
    const goalForAuth = await Goal.findById(req.params.goalId).select('employeeId');
    if (!goalForAuth) return res.status(404).json({ success: false, message: 'Goal not found' });
    if (!(await canManageEmployee(req.user, goalForAuth.employeeId))) {
      return res.status(403).json({ success: false, message: 'Forbidden: not this employee\'s manager' });
    }

    const { comment, quarter } = req.body;
    const cycle = await Cycle.findOne({ isActive: true });
    const activeQuarter = getActiveQuarter(cycle);
    const targetQuarter = quarter || activeQuarter;

    if (!targetQuarter) {
      return res.status(400).json({ success: false, message: 'No active quarter and no quarter specified' });
    }

    const checkIn = await CheckIn.findOneAndUpdate(
      { goalId: req.params.goalId, quarter: targetQuarter },
      { managerComment: comment, commentedAt: new Date(), commentedBy: req.user._id },
      { new: true }
    );

    if (!checkIn) return res.status(404).json({ success: false, message: 'Check-in not found' });

    // Sync comment to Goal model so Employee can see it
    const goal = await Goal.findById(req.params.goalId);
    if (goal) {
      const idx = goal.achievements.findIndex((a) => a.quarter === targetQuarter);
      if (idx >= 0) {
        goal.achievements[idx].managerComment = comment;
        goal.markModified('achievements');
        await goal.save();
      }
    }

    // Log comment added audit action
    await logAction({
      actor: req.user,
      action: 'COMMENT_ADDED',
      target: { type: 'checkin', id: checkIn._id, label: `Manager comment on ${targetQuarter} check-in for: ${goal ? goal.title : 'Goal'}` },
      metadata: { comment, quarter: targetQuarter },
      cycleId: goal ? goal.cycleId : null,
    });

    res.json({ success: true, data: checkIn, message: 'Comment added' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── GET /api/checkins/history/:goalId ───────────────────────────────────────
const getCheckInHistory = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.goalId).select('employeeId');
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    const isOwner = goal.employeeId.toString() === req.user._id.toString();
    if (!isOwner && !(await canManageEmployee(req.user, goal.employeeId))) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const checkIns = await CheckIn.find({ goalId: req.params.goalId }).sort({ quarter: 1 });
    res.json({ success: true, data: checkIns, message: 'Check-in history fetched' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { logAchievement, getTeamCheckIns, addComment, getCheckInHistory };
