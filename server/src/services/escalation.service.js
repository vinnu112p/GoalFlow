const GoalSheet = require('../models/GoalSheet.model');
const User = require('../models/User.model');
const Escalation = require('../models/Escalation.model');
const notificationService = require('./notification.service');
const { ESCALATION_DAYS } = require('../config/constants');

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const isPast = (date) => new Date() > new Date(date);

/**
 * Flag employees who haven't submitted goals after the deadline.
 */
const checkUnsubmittedGoals = async (cycle) => {
  const submitDeadline = addDays(cycle.goalSettingOpen, ESCALATION_DAYS.submit);
  if (!isPast(submitDeadline)) return;

  const draftSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'draft' })
    .populate('employeeId', 'name email managerId');

  for (const sheet of draftSheets) {
    const emp = sheet.employeeId;
    if (!emp) continue;

    const existing = await Escalation.findOne({
      employeeId: emp._id,
      cycleId: cycle._id,
      type: 'GOAL_NOT_SUBMITTED',
    });

    if (!existing) {
      await Escalation.create({
        employeeId: emp._id,
        cycleId: cycle._id,
        type: 'GOAL_NOT_SUBMITTED',
        managerId: emp.managerId,
      });
      try {
        await notificationService.sendEscalationEmail(emp._id, 'submit_reminder');
      } catch (err) {
        console.error('Escalation send error (submit_reminder):', err.message);
      }
    }
  }
};

/**
 * Flag managers who haven't approved submitted sheets after the deadline.
 */
const checkPendingApprovals = async (cycle) => {
  const pendingSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'submitted' })
    .populate('employeeId', 'name email managerId');

  for (const sheet of pendingSheets) {
    if (!sheet.submittedAt) continue;

    const approveDeadline = addDays(sheet.submittedAt, ESCALATION_DAYS.approve);
    if (!isPast(approveDeadline) || !sheet.managerId) continue;

    const existing = await Escalation.findOne({
      employeeId: sheet.employeeId._id,
      cycleId: cycle._id,
      type: 'APPROVAL_PENDING',
    });

    if (!existing) {
      await Escalation.create({
        employeeId: sheet.employeeId._id,
        managerId: sheet.managerId,
        cycleId: cycle._id,
        type: 'APPROVAL_PENDING',
      });
      try {
        await notificationService.sendEscalationEmail(sheet.managerId, 'approval_reminder');
      } catch (err) {
        console.error('Escalation send error (approval_reminder):', err.message);
      }
    }
  }
};

/**
 * Run all escalation checks for the active cycle.
 */
const runEscalationChecks = async (cycle) => {
  await checkUnsubmittedGoals(cycle);
  await checkPendingApprovals(cycle);
};

module.exports = { runEscalationChecks, checkUnsubmittedGoals, checkPendingApprovals };
