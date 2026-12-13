import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';

const unauthorized = () => new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue');

export const authenticate = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw unauthorized();
  }

  const user = await User.findById(payload.sub);
  if (!user) throw unauthorized();
  req.user = user;
  next();
});

export const requireAdmin = (req, res, next) =>
  next(req.user.role === 'admin' ? undefined : new AppError(403, 'FORBIDDEN', 'Admin access is required'));
