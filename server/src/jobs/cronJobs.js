const cron = require('node-cron');
const Cycle = require('../models/Cycle.model');
const GoalSheet = require('../models/GoalSheet.model');
const User = require('../models/User.model');
const Escalation = require('../models/Escalation.model');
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

      // Check: employees who haven't submitted goals N days after window opened
      const submitDeadline = addDays(cycle.goalSettingOpen, ESCALATION_DAYS.submit);
      if (isPast(submitDeadline)) {
        const draftSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'draft' })
          .populate('employeeId', 'name email managerId');

        for (const sheet of draftSheets) {
          const emp = sheet.employeeId;
          if (!emp) continue;

          // Avoid duplicate escalations
          const existing = await Escalation.findOne({
            employeeId: emp._id,
            cycleId: cycle._id,
            type: 'GOAL_NOT_SUBMITTED',
          });
          if (!existing) {
            await Escalation.create({ employeeId: emp._id, cycleId: cycle._id, type: 'GOAL_NOT_SUBMITTED', managerId: emp.managerId });
            await notificationService.send({ to: emp.email, template: 'checkin_reminder', data: { quarter: 'Goal Setting' } });
          }
        }
      }

      // Check: managers who haven't approved N days after submission
      const pendingSheets = await GoalSheet.find({ cycleId: cycle._id, sheetStatus: 'submitted' })
        .populate('employeeId', 'name email managerId');

      for (const sheet of pendingSheets) {
        if (!sheet.submittedAt) continue;
        const approveDeadline = addDays(sheet.submittedAt, ESCALATION_DAYS.approve);
        if (isPast(approveDeadline) && sheet.managerId) {
          const existing = await Escalation.findOne({
            employeeId: sheet.employeeId._id,
            cycleId: cycle._id,
            type: 'APPROVAL_PENDING',
          });
          if (!existing) {
            await Escalation.create({ employeeId: sheet.employeeId._id, managerId: sheet.managerId, cycleId: cycle._id, type: 'APPROVAL_PENDING' });
            const manager = await User.findById(sheet.managerId);
            if (manager) {
              await notificationService.send({ to: manager.email, template: 'checkin_reminder', data: { quarter: 'Approval Pending' } });
            }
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
