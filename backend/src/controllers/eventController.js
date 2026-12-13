import { randomUUID } from 'node:crypto';
import { User } from '../models/User.js';
import * as bookingService from '../services/bookingService.js';
import * as eventService from '../services/eventService.js';
import { presentEvent } from '../utils/presenters.js';
import { idempotencyKey } from '../validators/common.js';
import { validateEvent, validateSeatIncrement, validateTicketCount } from '../validators/eventValidator.js';
import { buildEventQuery } from '../validators/queryValidator.js';

const savedIds = (user) => new Set(user.savedEvents.map(String));

const requestKey = (req) => idempotencyKey(req.get('Idempotency-Key')) ?? randomUUID();

export const search = async (req, res) => {
  const includePast = req.user.role === 'admin' && req.query.scope === 'all';
  const { events, ...meta } = await eventService.searchEvents(buildEventQuery(req.query, { includePast }));
  const saved = savedIds(req.user);
  res.json({ ...meta, events: events.map((event) => presentEvent(event, saved)) });
};

export const venues = async (req, res) => {
  const [venueList, cities] = await Promise.all([eventService.listVenues(), eventService.listCities()]);
  res.json({ venues: venueList, cities });
};

export const show = async (req, res) => {
  const event = await eventService.getEvent(req.params.id);
  res.json({ event: presentEvent(event, savedIds(req.user)) });
};

export const create = async (req, res) => {
  const event = await eventService.createEvent(validateEvent(req.body, { seatField: 'seatsAvailable' }));
  res.status(201).json({ event: presentEvent(event) });
};

export const update = async (req, res) => {
  const data = validateEvent(req.body, { seatField: 'capacity' });
  const event = await eventService.updateEvent(req.params.id, data, req.body.revision);
  res.json({ event: presentEvent(event) });
};

export const remove = async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.json({ message: 'Event deleted' });
};

export const addSeats = async (req, res) => {
  const seats = validateSeatIncrement(req.body?.seats);
  const event = await eventService.addSeats(req.params.id, seats, requestKey(req));
  res.json({ event: presentEvent(event) });
};

export const book = async (req, res) => {
  const { booking, replayed } = await bookingService.bookTickets({
    userId: req.user._id,
    eventId: req.params.id,
    tickets: validateTicketCount(req.body?.tickets),
    expectedPrice: req.body?.expectedPrice,
    key: requestKey(req)
  });
  res.status(replayed ? 200 : 201).json({ booking });
};

export const saved = async (req, res) => {
  const { savedEvents } = await User.findById(req.user._id).populate({
    path: 'savedEvents',
    match: { isDeleted: false },
    options: { sort: { startsAt: 1 } }
  });
  const ids = new Set(savedEvents.map((event) => String(event._id)));
  res.json({ events: savedEvents.map((event) => presentEvent(event, ids)) });
};

export const save = async (req, res) => {
  await eventService.getEvent(req.params.id);
  await User.updateOne({ _id: req.user._id }, { $addToSet: { savedEvents: req.params.id } });
  res.json({ saved: true });
};

export const unsave = async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $pull: { savedEvents: req.params.id } });
  res.json({ saved: false });
};
