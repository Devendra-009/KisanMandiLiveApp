/**
 * Reference only: adapt to your existing Express backend.
 * Register notFoundHandler AFTER all API routes and errorHandler LAST.
 */
class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = Number(err.statusCode || err.status || (err.name === 'ValidationError' ? 400 : 500));
  const safeStatus = status >= 400 && status <= 599 ? status : 500;
  const message = safeStatus >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : (err.message || 'Request failed');

  if (safeStatus >= 500) req.log?.error?.({ err, path: req.originalUrl }, 'API request failed');

  return res.status(safeStatus).json({
    success: false,
    message,
    ...(safeStatus < 500 && err.details ? { details: err.details } : {}),
    ...(process.env.NODE_ENV !== 'production' && safeStatus >= 500 ? { debug: err.message } : {})
  });
}

module.exports = { ApiError, asyncHandler, notFoundHandler, errorHandler };
