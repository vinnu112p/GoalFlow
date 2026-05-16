const cron = require('node-cron');
const Cycle = require('../models/Cycle.model');
const { runEscalationChecks } = require('../services/escalation.service');

const startCronJobs = () => {
  // Run daily at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('⏰ Running daily escalation check...');
    try {
      const cycle = await Cycle.findOne({ isActive: true });
      if (!cycle) return;
      await runEscalationChecks(cycle);
      console.log('✅ Escalation check complete');
    } catch (err) {
      console.error('Cron job error:', err.message);
    }
  });

  console.log('⏰ Cron jobs scheduled');
};

module.exports = { startCronJobs };
