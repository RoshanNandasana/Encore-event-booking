import { Router } from 'express';
import * as events from '../controllers/eventController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validateId } from '../middleware/validateId.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const eventRoutes = Router();

eventRoutes.use(authenticate);
eventRoutes.param('id', validateId);

eventRoutes.get('/', asyncHandler(events.search));
eventRoutes.get('/search', asyncHandler(events.search));
eventRoutes.get('/venues', asyncHandler(events.venues));
eventRoutes.get('/saved', asyncHandler(events.saved));
eventRoutes.get('/:id', asyncHandler(events.show));
eventRoutes.post('/', requireAdmin, asyncHandler(events.create));
eventRoutes.put('/:id', requireAdmin, asyncHandler(events.update));
eventRoutes.delete('/:id', requireAdmin, asyncHandler(events.remove));
eventRoutes.post('/:id/add-seats', requireAdmin, asyncHandler(events.addSeats));
eventRoutes.post('/:id/book', asyncHandler(events.book));
eventRoutes.put('/:id/save', asyncHandler(events.save));
eventRoutes.delete('/:id/save', asyncHandler(events.unsave));
