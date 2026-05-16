require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { startCronJobs } = require('./src/jobs/cronJobs');

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 GoalFlow server running on port ${PORT}`);
    startCronJobs();
  });
});
