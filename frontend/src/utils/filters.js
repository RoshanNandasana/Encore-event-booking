import { money } from './format.js';

export const FILTER_KEYS = ['category', 'city', 'venue', 'from', 'to', 'minPrice', 'maxPrice', 'available'];

export const CATEGORIES = [
  { value: 'concert', label: 'Concerts' },
  { value: 'comedy', label: 'Stand-up Comedy' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'conference', label: 'Conferences' },
  { value: 'festival', label: 'Festivals' },
  { value: 'workshop', label: 'Workshops' }
];

export const SORT_OPTIONS = [
  { value: 'dateAsc', label: 'Date: earliest first' },
  { value: 'dateDesc', label: 'Date: latest first' },
  { value: 'priceAsc', label: 'Price: low to high' },
  { value: 'priceDesc', label: 'Price: high to low' }
];

export const categoryLabel = (value) => CATEGORIES.find((category) => category.value === value)?.label ?? value;

export const readFilters = (params) => Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? '']));

export function filterErrors({ minPrice, maxPrice, from, to }) {
  const errors = {};
  if (Number(minPrice) < 0) errors.minPrice = 'Price cannot be negative';
  if (Number(maxPrice) < 0) errors.maxPrice = 'Price cannot be negative';
  if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
    errors.maxPrice = 'Maximum must be at least the minimum';
  }
  if (from && to && from > to) errors.to = 'End date cannot be before start date';
  return errors;
}

export function activeChips(filters) {
  const chips = [];
  if (filters.category) chips.push({ keys: ['category'], label: categoryLabel(filters.category) });
  if (filters.city) chips.push({ keys: ['city'], label: filters.city });
  if (filters.venue) chips.push({ keys: ['venue'], label: filters.venue });
  if (filters.from || filters.to) {
    chips.push({ keys: ['from', 'to'], label: `${filters.from || 'Now'} → ${filters.to || 'Any date'}` });
  }
  if (filters.minPrice !== '') chips.push({ keys: ['minPrice'], label: `From ${money(Number(filters.minPrice))}` });
  if (filters.maxPrice !== '') chips.push({ keys: ['maxPrice'], label: `Up to ${money(Number(filters.maxPrice))}` });
  if (filters.available) chips.push({ keys: ['available'], label: 'Available only' });
  return chips;
}
