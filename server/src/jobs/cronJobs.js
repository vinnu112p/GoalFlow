const cron = require('node-cron');
const Cycle = require('../models/Cycle.model');
const GoalSheet = require('../models/GoalSheet.model');
const Escalation = require('../models/Escalation.model');
const User = require('../models/User.model');
const notificationService = require('../services/notification.service');
const { ESCALATION_DAYS } = require('../config/constants');

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const isPast = (date) => new Date() > new Date(date);

const startCronJobs = () => {
  // Run daily at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('⏰ Running daily escalation check...');
    try {
      const cycle = await Cycle.findOne({ isActive: true });
      if (!cycle) return;

      // Check unsubmitted goals
      const submitDeadline = addDays(cycle.goalSettingOpen, ESCALATION_DAYS.submit);
      if (isPast(submitDeadline)) {
        const draftSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'draft' }).populate('employeeId', 'name managerId');
        for (const sheet of draftSheets) {
          const emp = sheet.employeeId;
          if (!emp) continue;

          const existing = await Escalation.findOne({ employeeId: emp._id, cycleId: cycle._id, type: 'GOAL_NOT_SUBMITTED' });
          if (!existing) {
            await Escalation.create({ employeeId: emp._id, cycleId: cycle._id, type: 'GOAL_NOT_SUBMITTED', managerId: emp.managerId });
            try {
              await notificationService.sendEscalationEmail(emp._id, 'submit_reminder');
            } catch (err) {
              console.error('Escalation email error (submit_reminder):', err.message);
            }
          }
        }
      }

      // Check pending approvals
      const pendingSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'submitted' }).populate('employeeId', 'name');
      for (const sheet of pendingSheets) {
        if (!sheet.submittedAt || !sheet.employeeId) continue;
        const approveDeadline = addDays(sheet.submittedAt, ESCALATION_DAYS.approve);
        if (!isPast(approveDeadline) || !sheet.managerId) continue;

        const existing = await Escalation.findOne({ employeeId: sheet.employeeId._id, cycleId: cycle._id, type: 'APPROVAL_PENDING' });
        if (!existing) {
          await Escalation.create({ employeeId: sheet.employeeId._id, managerId: sheet.managerId, cycleId: cycle._id, type: 'APPROVAL_PENDING' });
          try {
            await notificationService.sendEscalationEmail(sheet.managerId, 'approval_reminder');
          } catch (err) {
            console.error('Escalation email error (approval_reminder):', err.message);
          }
        }
      }

      console.log('✅ Escalation check complete');
    } catch (err) {
      console.error('Cron job error:', err.message);
    }
  });

  console.log('⏰ Cron jobs scheduled');
};

module.exports = { startCronJobs };
