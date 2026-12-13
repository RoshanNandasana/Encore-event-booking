import { CATEGORIES, LIMITS } from '../config/constants.js';
import { validationError } from '../utils/errors.js';
import { hasAtMostTwoDecimals, toPaise } from '../utils/money.js';
import { isWholeNumber, text } from './common.js';

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

export const normalizeCode = (code) => text(code).toUpperCase();

export function parseEventDate(value) {
  if (typeof value !== 'string' || !ISO_WITH_ZONE.test(value)) return null;
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const calendar = new Date(Date.UTC(year, month - 1, day));
  if (calendar.getUTCMonth() !== month - 1 || calendar.getUTCDate() !== day) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const isImageLink = (value) => {
  if (/^\/Images\/[^?#]+\.(png|jpe?g|webp|avif)$/i.test(value) && !value.includes('..')) {
    return true;
  }
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const lengthBetween = (value, min, max) => value.length >= min && value.length <= max;

export function validateEvent(body = {}, { seatField }) {
  const data = {
    name: text(body.name),
    code: normalizeCode(body.code),
    venue: text(body.venue),
    city: text(body.city),
    category: text(body.category).toLowerCase(),
    description: text(body.description),
    imageUrl: text(body.imageUrl)
  };
  const startsAt = parseEventDate(body.startsAt);
  const { price } = body;
  const seats = body[seatField];
  const fields = {};

  if (!lengthBetween(data.name, 3, 100)) fields.name = 'Event name must be 3 to 100 characters';
  if (!/^[A-Z0-9_-]{3,20}$/.test(data.code)) fields.code = 'Code must be 3 to 20 letters, numbers, - or _';
  if (!lengthBetween(data.venue, 3, 150)) fields.venue = 'Venue must be 3 to 150 characters';
  if (!lengthBetween(data.city, 2, 60)) fields.city = 'City must be 2 to 60 characters';
  if (!CATEGORIES.includes(data.category)) fields.category = 'Choose a valid category';
  if (data.description.length > 2000) fields.description = 'Description cannot exceed 2000 characters';
  if (data.imageUrl && (data.imageUrl.length > 500 || !isImageLink(data.imageUrl))) {
    fields.imageUrl = 'Image link must be a valid http or https URL';
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0 || price > LIMITS.maxPrice || !hasAtMostTwoDecimals(price)) {
    fields.price = 'Price must be 0 or more, with at most 2 decimals';
  }
  if (!isWholeNumber(seats, 0, LIMITS.maxSeats)) fields[seatField] = 'Seats must be a whole number of 0 or more';
  if (!startsAt) fields.startsAt = 'Enter a valid date and time';

  if (Object.keys(fields).length) throw validationError(fields);
  return { ...data, startsAt, pricePaise: toPaise(price), seats };
}

export function validateTicketCount(value) {
  if (!isWholeNumber(value, 1, LIMITS.maxSeats)) {
    throw validationError({ tickets: 'Tickets must be a whole number of at least 1' });
  }
  return value;
}

export function validateSeatIncrement(value) {
  if (!isWholeNumber(value, 1, LIMITS.maxSeats)) {
    throw validationError({ seats: 'Seats to add must be a whole number of at least 1' });
  }
  return value;
}
