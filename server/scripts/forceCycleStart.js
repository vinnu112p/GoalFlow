require('dotenv').config();
const connectDB = require('../src/config/db');
const Cycle = require('../src/models/Cycle.model');

const run = async () => {
  await connectDB();

  const now = new Date();
  const open = new Date(now);
  open.setDate(open.getDate() - 1); // opened yesterday
  const close = new Date(now);
  close.setDate(close.getDate() + 30); // close in 30 days

  let cycle = await Cycle.findOne({ isActive: true });
  if (!cycle) {
    // create a minimal cycle if none exists
    cycle = await Cycle.create({
      year: now.getFullYear(),
      name: `${now.getFullYear()}`,
      goalSettingOpen: open,
      goalSettingClose: close,
      quarters: [
        { name: 'Q1', opens: open, closes: close },
        { name: 'Q2', opens: open, closes: close },
        { name: 'Q3', opens: open, closes: close },
        { name: 'Q4', opens: open, closes: close },
      ],
      isActive: true,
    });
    console.log('Created new active cycle:', cycle._id);
  } else {
    cycle.goalSettingOpen = open;
    cycle.goalSettingClose = close;
    // also move quarter windows to be within the same span if present
    if (Array.isArray(cycle.quarters) && cycle.quarters.length) {
      cycle.quarters = cycle.quarters.map((q) => ({
        name: q.name,
        opens: open,
        closes: close,
      }));
    }
    await cycle.save();
    console.log('Updated existing active cycle:', cycle._id);
  }

  console.log('Goal setting now open from', open.toISOString(), 'to', close.toISOString());
  process.exit(0);
};

run().catch((err) => {
  console.error('forceCycleStart error:', err.message);
  process.exit(1);
});
