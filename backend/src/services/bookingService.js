import mongoose from 'mongoose';
import { runInTransaction } from '../config/db.js';
import { CATEGORIES } from '../config/constants.js';
import { Booking } from '../models/Booking.js';
import { Event } from '../models/Event.js';
import { AppError, notFound } from '../utils/errors.js';
import { toPaise, toRupees } from '../utils/money.js';
import { presentBooking } from '../utils/presenters.js';

const TAB_FILTERS = {
  upcoming: (now) => ({ status: 'confirmed', startsAt: { $gt: now } }),
  past: (now) => ({ status: 'confirmed', startsAt: { $lte: now } }),
  cancelled: () => ({ status: 'cancelled' })
};

const BOOKING_SORTS = {
  bookedDesc: { createdAt: -1, _id: -1 },
  bookedAsc: { createdAt: 1, _id: 1 },
  dateAsc: { startsAt: 1, _id: 1 },
  dateDesc: { startsAt: -1, _id: 1 }
};

const withEvent = async (booking) => presentBooking(booking, await Event.findById(booking.event).lean());

async function replayOf(userId, key, eventId, tickets) {
  const booking = await Booking.findOne({ user: userId, idempotencyKey: key }).lean();
  if (!booking) return null;
  if (String(booking.event) !== String(eventId) || booking.tickets !== tickets) {
    throw new AppError(409, 'KEY_REUSED', 'This request key was already used for a different booking');
  }
  return withEvent(booking);
}

async function explainRejection(eventId, tickets, expectedPaise, now, session) {
  const event = await Event.findById(eventId).session(session).lean();
  if (!event || event.isDeleted) return notFound();
  if (event.startsAt <= now) return new AppError(409, 'EVENT_STARTED', 'Booking is closed as this event has started');
  if (event.availableSeats < tickets) {
    const message = event.availableSeats ? `Only ${event.availableSeats} seats are available` : 'This event is sold out';
    return new AppError(409, 'INSUFFICIENT_SEATS', message, { seatsAvailable: event.availableSeats });
  }
  if (expectedPaise !== null && event.pricePaise !== expectedPaise) {
    return new AppError(409, 'PRICE_CHANGED', 'The ticket price has changed. Please confirm the new price', {
      price: toRupees(event.pricePaise)
    });
  }
  return new AppError(409, 'BOOKING_CONFLICT', 'Could not complete the booking. Please try again');
}

export async function bookTickets({ userId, eventId, tickets, key, expectedPrice }) {
  const replay = await replayOf(userId, key, eventId, tickets);
  if (replay) return { booking: replay, replayed: true };

  const expectedPaise = typeof expectedPrice === 'number' ? toPaise(expectedPrice) : null;
  try {
    const booking = await runInTransaction(async (session) => {
      const now = new Date();
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,
          isDeleted: false,
          startsAt: { $gt: now },
          availableSeats: { $gte: tickets },
          ...(expectedPaise !== null && { pricePaise: expectedPaise })
        },
        { $inc: { availableSeats: -tickets } },
        { new: true, session }
      ).lean();
      if (!event) throw await explainRejection(eventId, tickets, expectedPaise, now, session);

      const [created] = await Booking.create(
        [
          {
            user: userId,
            event: event._id,
            tickets,
            unitPricePaise: event.pricePaise,
            totalPaise: event.pricePaise * tickets,
            idempotencyKey: key,
            snapshot: {
              name: event.name,
              venue: event.venue,
              city: event.city,
              category: event.category,
              startsAt: event.startsAt,
              imageUrl: event.imageUrl
            }
          }
        ],
        { session }
      );
      return created.toObject();
    });
    return { booking: await withEvent(booking), replayed: false };
  } catch (error) {
    const existing = await replayOf(userId, key, eventId, tickets);
    if (existing) return { booking: existing, replayed: true };
    throw error;
  }
}

async function ownedBooking(id, userId) {
  const booking = await Booking.findById(id).lean();
  if (!booking) throw notFound('Booking not found');
  if (String(booking.user) !== String(userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You cannot access this booking');
  }
  return booking;
}

export async function getBooking(id, userId) {
  return withEvent(await ownedBooking(id, userId));
}

export async function findByKey(key, userId) {
  const booking = await Booking.findOne({ user: userId, idempotencyKey: key }).lean();
  if (!booking) throw notFound('Booking not found');
  return withEvent(booking);
}

export async function cancelBooking(id, userId) {
  await ownedBooking(id, userId);
  const cancelled = await runInTransaction(async (session) => {
    const now = new Date();
    const booking = await Booking.findOneAndUpdate(
      { _id: id, user: userId, status: 'confirmed' },
      { $set: { status: 'cancelled', cancelledAt: now } },
      { new: true, session }
    ).lean();
    if (!booking) throw new AppError(409, 'ALREADY_CANCELLED', 'This booking is already cancelled');

    const event = await Event.findById(booking.event).session(session).lean();
    if ((event?.startsAt ?? booking.snapshot.startsAt) <= now) {
      throw new AppError(409, 'EVENT_STARTED', 'Bookings cannot be cancelled once the event has started');
    }
    await Event.updateOne({ _id: booking.event }, { $inc: { availableSeats: booking.tickets } }, { session });
    return booking;
  });
  return withEvent(cancelled);
}

export async function listBookings(userId, { tab, sort, category, page, limit }) {
  const now = new Date();
  const tabFilter = (TAB_FILTERS[tab] ?? TAB_FILTERS.upcoming)(now);
  const pipeline = [
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    { $lookup: { from: Event.collection.name, localField: 'event', foreignField: '_id', as: 'eventDoc' } },
    { $addFields: { eventDoc: { $first: '$eventDoc' } } },
    { $addFields: { startsAt: { $ifNull: ['$eventDoc.startsAt', '$snapshot.startsAt'] } } },
    { $match: { ...tabFilter, ...(CATEGORIES.includes(category) && { 'snapshot.category': category }) } }
  ];
  const [{ count } = { count: 0 }] = await Booking.aggregate([...pipeline, { $count: 'count' }]);
  const totalPages = Math.max(1, Math.ceil(count / limit));
  const currentPage = Math.min(page, totalPages);
  const rows = await Booking.aggregate([
    ...pipeline,
    { $sort: Object.hasOwn(BOOKING_SORTS, sort) ? BOOKING_SORTS[sort] : BOOKING_SORTS.bookedDesc },
    { $skip: (currentPage - 1) * limit },
    { $limit: limit }
  ]);
  return {
    bookings: rows.map((row) => presentBooking(row, row.eventDoc, now)),
    total: count,
    page: currentPage,
    totalPages
  };
}
