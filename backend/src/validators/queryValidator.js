import { CATEGORIES, LIMITS, TIMEZONE_OFFSET } from '../config/constants.js';
import { validationError } from '../utils/errors.js';
import { toPaise } from '../utils/money.js';
import { escapeRegex, tokenize, wordPrefixPattern } from '../utils/search.js';
import { text } from './common.js';

const SORTS = {
  dateAsc: { startsAt: 1, _id: 1 },
  dateDesc: { startsAt: -1, _id: 1 },
  priceAsc: { pricePaise: 1, startsAt: 1, _id: 1 },
  priceDesc: { pricePaise: -1, startsAt: 1, _id: 1 }
};

export const positivePage = (value) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

export const pageLimit = (value) => Math.min(positivePage(value ?? LIMITS.pageSize), LIMITS.maxPageSize);

function priceBound(value, field, fields) {
  const raw = text(value);
  if (!raw) return null;
  const number = Number(raw);
  if (!Number.isFinite(number) || number < 0) {
    fields[field] = 'Price cannot be negative';
    return null;
  }
  return toPaise(number);
}

function dayStart(value, field, fields) {
  const raw = text(value);
  if (!raw) return null;
  const date = new Date(`${raw}T00:00:00${TIMEZONE_OFFSET}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(date.getTime())) {
    fields[field] = 'Enter a valid date';
    return null;
  }
  return date;
}

export function buildEventQuery(params = {}, { now = new Date(), includePast = false } = {}) {
  const fields = {};
  const minPrice = priceBound(params.minPrice, 'minPrice', fields);
  const maxPrice = priceBound(params.maxPrice, 'maxPrice', fields);
  const from = dayStart(params.from, 'from', fields);
  const to = dayStart(params.to, 'to', fields);

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    fields.minPrice = 'Minimum price cannot exceed maximum price';
  }
  if (from && to && from > to) fields.from = 'Start date cannot be after end date';
  if (Object.keys(fields).length) throw validationError(fields);

  const startsAt = { $gt: now };
  if (from && from > now) {
    delete startsAt.$gt;
    startsAt.$gte = from;
  }
  if (to) startsAt.$lt = new Date(to.getTime() + 24 * 60 * 60 * 1000);

  const filter = { isDeleted: false, startsAt };
  if (includePast && !from && !to) delete filter.startsAt;
  const tokens = tokenize(params.q);
  if (tokens.length) {
    const hasRichToken = tokens.some((token) => token.length >= 3);
    filter.$and = tokens.map((token) => {
      const pattern = wordPrefixPattern(token);
      if (hasRichToken) return { searchText: { $regex: pattern } };
      return {
        $or: [
          { name: { $regex: pattern, $options: 'i' } },
          { venue: { $regex: pattern, $options: 'i' } },
          { city: { $regex: pattern, $options: 'i' } }
        ]
      };
    });
  }

  const category = text(params.category).toLowerCase();
  if (CATEGORIES.includes(category)) filter.category = category;

  const venue = text(params.venue).slice(0, 150);
  if (venue) filter.venue = { $regex: escapeRegex(venue), $options: 'i' };

  const city = text(params.city).slice(0, 60);
  if (city) filter.city = { $regex: escapeRegex(city), $options: 'i' };

  if (minPrice !== null || maxPrice !== null) {
    filter.pricePaise = {
      ...(minPrice !== null && { $gte: minPrice }),
      ...(maxPrice !== null && { $lte: maxPrice })
    };
  }
  if (params.available === 'true') filter.availableSeats = { $gt: 0 };

  return {
    filter,
    tokens,
    sort: Object.hasOwn(SORTS, params.sort) ? SORTS[params.sort] : SORTS.dateAsc,
    page: positivePage(params.page),
    limit: pageLimit(params.limit)
  };
}
