const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

function createRateLimitHandler(message) {
  return (req, res) => {
    res.status(429).json({
      error: message,
      code: 'RATE_LIMITED',
    });
  };
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'production' ? 20 : 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: createRateLimitHandler('Too many authentication attempts, please try again later'),
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'production' ? 300 : 1000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: createRateLimitHandler('Too many requests, please try again later'),
});

module.exports = {
  authLimiter,
  apiLimiter,
};
