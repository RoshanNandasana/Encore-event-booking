export const text = (value) => (typeof value === 'string' ? value.trim() : '');

export const isWholeNumber = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

export const isObjectId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

export const idempotencyKey = (value) =>
  typeof value === 'string' && /^[\w-]{8,80}$/.test(value) ? value : null;
