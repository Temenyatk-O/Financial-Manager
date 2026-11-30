const { AppError } = require('./errorHandler');

function formatIssues(issues) {
  return (issues || []).map((issue) => ({
    path: Array.isArray(issue.path) ? issue.path.join('.') : '',
    message: issue.message,
    code: issue.code,
  }));
}

function validate(schemas) {
  return (req, res, next) => {
    const validated = {};
    const allDetails = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        allDetails.push(...formatIssues(result.error.issues));
      } else {
        validated.params = result.data;
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        allDetails.push(...formatIssues(result.error.issues));
      } else {
        validated.query = result.data;
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) {
        allDetails.push(...formatIssues(result.error.issues));
      } else {
        validated.body = result.data;
      }
    }

    if (allDetails.length > 0) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'Validation failed', allDetails));
    }

    req.validated = { ...(req.validated || {}), ...validated };
    return next();
  };
}

module.exports = { validate };
