import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { stats } from './controllers/bookingController.js';
import { authenticate, requireAdmin } from './middleware/auth.js';
import { errorHandler, routeNotFound } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { authRoutes } from './routes/authRoutes.js';
import { bookingRoutes } from './routes/bookingRoutes.js';
import { eventRoutes } from './routes/eventRoutes.js';
import { asyncHandler } from './utils/asyncHandler.js';

export const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.clientOrigins, exposedHeaders: ['X-Server-Time'] }));
app.use(express.json({ limit: '20kb' }));
app.use((req, res, next) => {
  res.set({ 'X-Server-Time': String(Date.now()), 'Cache-Control': 'no-store' });
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.get('/api/admin/stats', authenticate, requireAdmin, asyncHandler(stats));

app.use(routeNotFound);
app.use(errorHandler);
