import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errors.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'eventgrid-dev-secret-change-in-production';
}

/**
 * Verify the Bearer JWT from the Authorization header and attach decoded user claims to req.user.
 */
export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is required', 401));
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch {
    return next(new AppError('Invalid or expired authentication token', 401));
  }
}

/**
 * Restrict route access to authenticated users with the 'admin' role.
 */
export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin privileges are required', 403));
  }
  return next();
}
