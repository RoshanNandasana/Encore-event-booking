import { describe, expect, it } from 'vitest';
import { registrationErrors } from '../src/utils/authRules.js';
import { resolveEventImage } from '../src/utils/eventImages.js';
import { activeChips, filterErrors, readFilters } from '../src/utils/filters.js';
import { fromInputDateTime, multiplyPrice, priceLabel, toInputDateTime, weekendRange } from '../src/utils/format.js';
import { quantityError, seatStatus } from '../src/utils/seats.js';

describe('money', () => {
  it('shows FREE for a zero price', () => {
    expect(priceLabel(0)).toBe('FREE');
  });

  it('multiplies without float drift', () => {
    expect(multiplyPrice(19.99, 3)).toBe(59.97);
  });
});

describe('seats', () => {
  it.each([
    [0, false, 'Sold out'],
    [1, false, 'Only 1 seat left'],
    [5, false, 'Only 5 seats left'],
    [32, false, '32 seats available'],
    [80, false, 'Available'],
    [80, true, 'Booking closed']
  ])('labels %i seats', (seats, started, label) => {
    expect(seatStatus(seats, started).label).toBe(label);
  });

  it.each(['', '0', '-1', '1.5', 'abc', '11'])('rejects quantity "%s"', (value) => {
    expect(quantityError(value, 10)).not.toBe('');
  });
});

describe('dates', () => {
  it('round-trips an IST date input', () => {
    expect(toInputDateTime(new Date(fromInputDateTime('2028-02-29T00:00')).toISOString())).toBe('2028-02-29T00:00');
  });

  it('finds the coming weekend', () => {
    expect(weekendRange(Date.parse('2026-12-09T12:00:00+05:30'))).toEqual({ from: '2026-12-12', to: '2026-12-13' });
  });
});

describe('forms and filters', () => {
  it('flags a reversed price range', () => {
    expect(filterErrors({ ...readFilters(new URLSearchParams()), minPrice: '9', maxPrice: '1' }).maxPrice).toBeDefined();
  });

  it('creates one chip for a date range', () => {
    expect(activeChips(readFilters(new URLSearchParams('from=2030-01-01&to=2030-01-02')))).toHaveLength(1);
  });

  it('creates a chip for a city filter', () => {
    expect(activeChips(readFilters(new URLSearchParams('city=Mumbai')))).toEqual([{ keys: ['city'], label: 'Mumbai' }]);
  });

  it('rejects a password of only spaces', () => {
    const values = { name: 'Asha', email: 'a@b.co', password: '        ', confirmPassword: '        ' };
    expect(registrationErrors(values).password).toBeDefined();
  });
});

describe('event images', () => {
  it('prefers explicit imageUrl when present', () => {
    expect(resolveEventImage({ code: 'ARIJIT01', name: 'Arijit Singh Live', imageUrl: 'https://example.com/a.jpg' })).toBe('https://example.com/a.jpg');
  });

  it('resolves seeded event images by code or name', () => {
    expect(resolveEventImage({ code: 'ARIJIT01' })).toBe('/Images/Arijit Singh singing under indigo lights.png');
    expect(resolveEventImage({ name: 'Coastal Night Run' })).toBe('/Images/Midnight runners beneath Mumbai\u2019s Queen\u2019s Necklace.png');
  });
});
