/**
 * Simple in-memory rate limiter (no extra dependencies).
 * For production, replace with express-rate-limit + Redis.
 */
const requests = new Map();

/**
 * createRateLimit(windowMs, max)
 * windowMs — time window in milliseconds
 * max      — max requests per window per IP
 */
const createRateLimit = (windowMs = 60_000, max = 100) => {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = requests.get(ip);

    if (!entry || now - entry.start > windowMs) {
      requests.set(ip, { start: now, count: 1 });
      return next();
    }

    entry.count += 1;

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests — please slow down and try again shortly.',
      });
    }

    next();
  };
};

// Pre-configured limiters
const authLimiter = createRateLimit(15 * 60_000, 20);   // 20 login attempts per 15 min
const apiLimiter  = createRateLimit(60_000, 200);        // 200 requests per minute

module.exports = { createRateLimit, authLimiter, apiLimiter };
