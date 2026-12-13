import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/apiHelpers.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details || undefined,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Request validation failed.',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for field "${err.path}".`,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Database validation failed.',
      details: Object.values(err.errors).map((e) => e.message),
    });
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}.`,
    });
  }

  if (env.nodeEnv !== 'test') {
    console.error('[ServerError]', err);
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
}
