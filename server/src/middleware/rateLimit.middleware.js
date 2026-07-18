const rateLimit = require('express-rate-limit');

// Strict — for auth routes (login, register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Allow 20 attempts per 15 minutes
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Standard — for general API
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 150, // Allow 150 requests per minute
  message: { success: false, message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict — for AI-powered routes (to protect Groq quota)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Allow 10 requests per minute
  message: { success: false, message: 'AI suggestion limit reached. Try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, apiLimiter, aiLimiter };
