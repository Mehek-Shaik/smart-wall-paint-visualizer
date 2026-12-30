import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  let statusCode = err.statusCode;
  let message = err.message || 'An unexpected server error occurred';

  if (!statusCode) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      message = 'Image size exceeds maximum limit of 10MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
      statusCode = 400;
      message = 'Only a single image file upload is allowed.';
    } else if (err.code === 11000) {
      statusCode = 409;
      message = 'A record with this unique value already exists.';
    } else if (err.name === 'ValidationError' || err.name === 'CastError') {
      statusCode = 400;
    } else if (err.message && err.message.includes('Invalid email or password')) {
      statusCode = 401;
    } else if (
      err.message &&
      (err.message.includes('Access denied') ||
        err.message.includes('permission') ||
        err.message.includes('Admin access required') ||
        err.message.includes('CORS policy') ||
        err.message.includes('Cannot demote or delete'))
    ) {
      statusCode = 403;
    } else if (err.message && err.message.toLowerCase().includes('not found')) {
      statusCode = 404;
    } else if (err.message && err.message.includes('already exists')) {
      statusCode = 409;
    } else if (
      err.message &&
      (err.message.includes('required') ||
        err.message.includes('Invalid') ||
        err.message.includes('must be') ||
        err.message.includes('Unsupported') ||
        err.message.includes('Only JPG') ||
        err.message.includes('No image file'))
    ) {
      statusCode = 400;
    } else {
      statusCode = 500;
    }
  }

  if (statusCode >= 500) {
    console.error('[Error Middleware]:', err.message || err);
  }

  if (statusCode === 500 && process.env.NODE_ENV !== 'development') {
    message = 'An unexpected server error occurred.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
}
