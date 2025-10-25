// backend/middleware/rateLimiter.js
// Simple in-memory rate limiter for demo (replace with redis for production)
const LIMIT = 30; // requests
const WINDOW_MS = 60 * 1000; // 1 minute
const store = new Map();

module.exports = (req, res, next) => {
  const key = req.user?.uid || req.ip;
  const now = Date.now();
  const entry = store.get(key) || { count: 0, start: now };

  if (now - entry.start > WINDOW_MS) {
    entry.count = 1;
    entry.start = now;
  } else {
    entry.count += 1;
  }

  store.set(key, entry);

  if (entry.count > LIMIT) {
    return res.status(429).json({ message: 'Too many requests — slow down.' });
  }
  next();
};
