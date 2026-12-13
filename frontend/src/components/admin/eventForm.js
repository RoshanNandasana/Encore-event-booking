import { fromInputDateTime, toInputDateTime } from '../../utils/format.js';

export const toFormValues = (event) => ({
  name: event?.name ?? '',
  code: event?.code ?? '',
  venue: event?.venue ?? '',
  city: event?.city ?? '',
  category: event?.category ?? 'concert',
  startsAt: event ? toInputDateTime(event.startsAt) : '',
  price: event ? String(event.price) : '',
  seats: event ? String(event.capacity) : '',
  imageUrl: event?.imageUrl ?? '',
  description: event?.description ?? ''
});

export function formErrors(values, initial, now) {
  const errors = {};
  const length = (key) => values[key].trim().length;
  if (length('name') < 3) errors.name = 'Event name must be 3 to 100 characters';
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(values.code.trim())) errors.code = 'Use 3 to 20 letters, numbers, - or _';
  if (length('venue') < 3) errors.venue = 'Venue must be 3 to 150 characters';
  if (length('city') < 2) errors.city = 'City is required';
  if (!values.startsAt) errors.startsAt = 'Date and time are required';
  else if (values.startsAt !== initial.startsAt && new Date(fromInputDateTime(values.startsAt)).getTime() <= now) {
    errors.startsAt = 'Choose a date and time in the future';
  }
  if (!/^\d+(\.\d{1,2})?$/.test(values.price)) errors.price = 'Enter 0 or a positive price';
  if (!/^\d+$/.test(values.seats)) errors.seats = 'Enter a whole number of 0 or more';
  return errors;
}

export function toPayload(values, initial, event) {
  const { seats, price, startsAt, ...rest } = values;
  return {
    ...rest,
    price: Number(price),
    startsAt: event && startsAt === initial.startsAt ? event.startsAt : fromInputDateTime(startsAt),
    ...(event ? { capacity: Number(seats), revision: event.revision } : { seatsAvailable: Number(seats) })
  };
}
