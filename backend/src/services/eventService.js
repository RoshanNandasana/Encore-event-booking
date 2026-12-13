import { runInTransaction } from '../config/db.js';
import { LIMITS } from '../config/constants.js';
import { Booking } from '../models/Booking.js';
import { Event } from '../models/Event.js';
import { AppError, notFound, validationError } from '../utils/errors.js';
import { buildSearchText, suggestQuery } from '../utils/search.js';

const duplicateCode = () =>
  new AppError(409, 'DUPLICATE_CODE', 'An event with this code already exists', {
    fields: { code: 'This event code is already in use' }
  });

const assertFutureDate = (startsAt, now) => {
  if (startsAt <= now) throw validationError({ startsAt: 'Event date and time must be in the future' });
};

async function suggestionFor(tokens, now) {
  const events = await Event.find({ isDeleted: false, startsAt: { $gt: now } }, 'searchText').limit(500).lean();
  const vocabulary = [...new Set(events.flatMap((event) => event.searchText.split(/[^a-z0-9]+/).filter((w) => w.length >= 2)))];
  return suggestQuery(tokens, vocabulary);
}

export async function searchEvents({ filter, tokens, sort, page, limit }) {
  const total = await Event.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);
  const events = await Event.find(filter)
    .sort(sort)
    .skip((currentPage - 1) * limit)
    .limit(limit)
    .lean();
  const suggestion = !total && tokens.length ? await suggestionFor(tokens, new Date()) : null;
  return { events, total, page: currentPage, totalPages, suggestion };
}

export async function getEvent(id) {
  const event = await Event.findOne({ _id: id, isDeleted: false }).lean();
  if (!event) throw notFound();
  return event;
}

export async function listVenues() {
  return (await Event.distinct('venue', { isDeleted: false, startsAt: { $gt: new Date() } })).sort();
}

export async function listCities() {
  return (await Event.distinct('city', { isDeleted: false, startsAt: { $gt: new Date() } })).sort();
}

export async function createEvent({ seats, ...data }, now = new Date()) {
  assertFutureDate(data.startsAt, now);
  if (await Event.exists({ code: data.code })) throw duplicateCode();
  try {
    const event = await Event.create({
      ...data,
      capacity: seats,
      availableSeats: seats,
      searchText: buildSearchText(data)
    });
    return event.toObject();
  } catch (error) {
    if (error.code === 11000) throw duplicateCode();
    throw error;
  }
}

export async function updateEvent(id, { seats: capacity, ...data }, revision, now = new Date()) {
  const current = await getEvent(id);
  if (data.startsAt.getTime() !== current.startsAt.getTime()) assertFutureDate(data.startsAt, now);
  if (await Event.exists({ code: data.code, _id: { $ne: id } })) throw duplicateCode();

  const expectedRevision = Number.isInteger(revision) ? revision : current.revision;
  const changes = Object.fromEntries(
    Object.entries({ ...data, searchText: buildSearchText(data) }).map(([key, value]) => [key, { $literal: value }])
  );

  try {
    const updated = await Event.findOneAndUpdate(
      {
        _id: current._id,
        isDeleted: false,
        revision: expectedRevision,
        $expr: { $lte: [{ $subtract: ['$capacity', '$availableSeats'] }, capacity] }
      },
      [
        {
          $set: {
            ...changes,
            availableSeats: { $subtract: [capacity, { $subtract: ['$capacity', '$availableSeats'] }] },
            capacity,
            revision: { $add: ['$revision', 1] },
            updatedAt: '$$NOW'
          }
        }
      ],
      { new: true }
    ).lean();
    if (updated) return updated;
  } catch (error) {
    if (error.code === 11000) throw duplicateCode();
    throw error;
  }

  const latest = await getEvent(id);
  if (latest.revision !== expectedRevision) {
    throw new AppError(409, 'EDIT_CONFLICT', 'This event was changed by someone else. Reload and try again');
  }
  const sold = latest.capacity - latest.availableSeats;
  throw new AppError(409, 'CAPACITY_TOO_LOW', `Capacity cannot be lower than the ${sold} tickets already booked`, {
    fields: { capacity: `At least ${sold} seats are required` }
  });
}

export function deleteEvent(id) {
  return runInTransaction(async (session) => {
    const event = await Event.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true }, $inc: { revision: 1 } },
      { session }
    );
    if (!event) throw notFound();
    const activeBookings = await Booking.countDocuments({ event: id, status: 'confirmed' }).session(session);
    if (activeBookings) {
      throw new AppError(409, 'HAS_ACTIVE_BOOKINGS', 'This event has confirmed bookings and cannot be deleted');
    }
  });
}

export async function addSeats(id, seats, key, now = new Date()) {
  const updated = await Event.findOneAndUpdate(
    {
      _id: id,
      isDeleted: false,
      startsAt: { $gt: now },
      capacity: { $lte: LIMITS.maxSeats - seats },
      seatOperationKeys: { $ne: key }
    },
    {
      $inc: { capacity: seats, availableSeats: seats, revision: 1 },
      $push: { seatOperationKeys: { $each: [key], $slice: -50 } }
    },
    { new: true }
  ).lean();
  if (updated) return updated;

  const event = await Event.findById(id).select('+seatOperationKeys').lean();
  if (!event || event.isDeleted) throw notFound();
  if (event.seatOperationKeys.includes(key)) return event;
  if (event.startsAt <= now) throw new AppError(409, 'EVENT_STARTED', 'Seats cannot be added to a past event');
  throw validationError({ seats: `Total capacity cannot exceed ${LIMITS.maxSeats}` });
}
