import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRoutes = Router();

authRoutes.post('/register', authLimiter, asyncHandler(auth.register));
authRoutes.post('/login', authLimiter, asyncHandler(auth.login));
authRoutes.get('/me', authenticate, asyncHandler(auth.me));
