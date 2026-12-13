import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const limiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.nodeEnv === 'test',
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests. Please try again in a few minutes' } }
  });

export const authLimiter = limiter(30);
export const apiLimiter = limiter(1500);
