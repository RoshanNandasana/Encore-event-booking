import { Router } from 'express';
import * as bookings from '../controllers/bookingController.js';
import { authenticate } from '../middleware/auth.js';
import { validateId } from '../middleware/validateId.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const bookingRoutes = Router();

bookingRoutes.use(authenticate);
bookingRoutes.param('id', validateId);

bookingRoutes.get('/me', asyncHandler(bookings.mine));
bookingRoutes.get('/key/:key', asyncHandler(bookings.byKey));
bookingRoutes.get('/:id', asyncHandler(bookings.show));
bookingRoutes.post('/:id/cancel', asyncHandler(bookings.cancel));
