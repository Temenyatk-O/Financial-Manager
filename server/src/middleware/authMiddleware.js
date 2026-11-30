const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { AppError } = require('./errorHandler');

const JWT_ISSUER = 'financial-manager';
const JWT_AUDIENCE = 'financial-manager-client';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') {
    return null;
  }
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return undefined; // malformed header
  }
  return parts[1];
}

function verifyToken(token) {
  const payload = jwt.verify(token, env.JWT_SECRET, {
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
  const userId = Number(payload.sub);
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid authentication token subject');
  }
  return {
    id: userId,
    email: typeof payload.email === 'string' ? payload.email : '',
  };
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (token === null || token === undefined) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token'));
  }
}

function optionalAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (token === null) {
    req.user = null;
    return next();
  }
  if (token === undefined) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Malformed authorization header'));
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired authentication token'));
  }
}

module.exports = {
  JWT_ISSUER,
  JWT_AUDIENCE,
  requireAuth,
  optionalAuth,
};
