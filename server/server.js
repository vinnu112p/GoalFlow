require('dotenv').config();
const { validateEnv } = require('./src/config/validateEnv');
validateEnv(); // Validate environment before loading routes or database

const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { startCronJobs } = require('./src/jobs/cronJobs');
const { initSocket } = require('./src/socket/index');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 GoalFlow server running on port ${PORT}`);
    startCronJobs();
  });
});
