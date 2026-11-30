const { env } = require('../config/env');

class AppError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function notFoundHandler(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
}

// 4-argument Express error middleware (err, req, res, next)
function errorHandler(err, req, res, _next) {
  if (res.headersSent) {
    return;
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && (err.type === 'entity.parse.failed' || 'body' in err)) {
    return res.status(400).json({
      error: 'Invalid JSON request body',
      code: 'INVALID_JSON',
    });
  }

  // Zod validation error (Zod 4 uses .issues)
  if (err && (err.name === 'ZodError' || Array.isArray(err.issues))) {
    const details = (err.issues || []).map((issue) => ({
      path: Array.isArray(issue.path) ? issue.path.join('.') : '',
      message: issue.message,
      code: issue.code,
    }));
    return res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details,
    });
  }

  // Explicit application errors
  if (err instanceof AppError) {
    const payload = {
      error: err.message,
      code: err.code,
    };
    if (err.details !== undefined) {
      payload.details = err.details;
    }
    return res.status(err.statusCode).json(payload);
  }

  // JWT errors
  if (err && (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' || err.name === 'NotBeforeError')) {
    return res.status(401).json({
      error: 'Invalid or expired authentication token',
      code: 'UNAUTHORIZED',
    });
  }

  // MySQL / MariaDB constraint & duplicate errors
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      error: 'Resource already exists',
      code: 'CONFLICT',
    });
  }

  if (err && (err.code === 'ER_CONSTRAINT_FAILED' || err.errno === 4025 || err.errno === 3819)) {
    return res.status(400).json({
      error: 'Constraint validation failed',
      code: 'VALIDATION_ERROR',
    });
  }

  if (err && (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW')) {
    return res.status(400).json({
      error: 'Referenced resource does not exist',
      code: 'INVALID_REFERENCE',
    });
  }

  if (err && (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED')) {
    return res.status(409).json({
      error: 'Resource is referenced by existing records',
      code: 'CONFLICT',
    });
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[errorHandler]', err);
  }

  // Never leak stack traces or raw SQL errors in production
  const isProd = env.NODE_ENV === 'production';
  return res.status(500).json({
    error: isProd ? 'Internal server error' : (err && err.message ? err.message : 'Internal server error'),
    code: 'INTERNAL_ERROR',
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
