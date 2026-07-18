const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const goalRoutes = require('./routes/goal.routes');
const checkinRoutes = require('./routes/checkin.routes');
const reportRoutes = require('./routes/report.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const healthRoutes = require('./routes/health.routes');
const notificationRoutes = require('./routes/notification.routes');
const auditRoutes = require('./routes/audit.routes');
const aiRoutes = require('./routes/ai.routes');
const templateRoutes = require('./routes/template.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const { authLimiter, apiLimiter } = require('./middleware/rateLimit.middleware');
const { sanitizeInput } = require('./middleware/sanitize.middleware');
const { setupSwagger } = require('./config/swagger');

const app = express();

// Security headers
app.use(helmet());

// Strict CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// NoSQL query injection sanitization
app.use(sanitizeInput);

// Version 1 Routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/goals', apiLimiter, goalRoutes);
app.use('/api/v1/checkins', apiLimiter, checkinRoutes);
app.use('/api/v1/reports', apiLimiter, reportRoutes);
app.use('/api/v1/admin', apiLimiter, adminRoutes);
app.use('/api/v1/users', apiLimiter, userRoutes);
app.use('/api/v1/notifications', apiLimiter, notificationRoutes);
app.use('/api/v1/audit', apiLimiter, auditRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/templates', apiLimiter, templateRoutes);
app.use('/api/v1/analytics', apiLimiter, analyticsRoutes);
app.use('/api/v1', healthRoutes); // GET /api/v1/health

// Initialize Swagger docs
setupSwagger(app);

// Legacy Health check redirect / support
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'GoalFlow API is running (Legacy Endpoint)' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;

