import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateLogin, validateRegistration } from '../../src/validators/authValidator.js';
import { parseEventDate, validateEvent, validateSeatIncrement, validateTicketCount } from '../../src/validators/eventValidator.js';
import { buildEventQuery } from '../../src/validators/queryValidator.js';

const event = {
  name: 'Coldplay Night',
  code: '  cp-01 ',
  venue: 'DY Patil Stadium',
  city: 'Mumbai',
  category: 'concert',
  startsAt: '2030-01-01T19:00:00+05:30',
  price: 1499,
  seatsAvailable: 10
};
const options = { seatField: 'seatsAvailable' };
const fieldError = (field) => (error) => error.status === 400 && field in error.extra.fields;

describe('registration', () => {
  const user = { name: 'Asha', email: '  Asha@Example.com ', password: 'secret123' };

  it('trims and lowercases the email', () => {
    assert.equal(validateRegistration(user).email, 'asha@example.com');
  });

  it('never accepts a role from the client', () => {
    assert.equal('role' in validateRegistration({ ...user, role: 'admin' }), false);
  });

  for (const password of ['        ', 'short1', 'onlyletters', '12345678']) {
    it(`rejects the password "${password}"`, () => {
      assert.throws(() => validateRegistration({ ...user, password }), fieldError('password'));
    });
  }

  it('rejects mismatched confirmation', () => {
    assert.throws(() => validateRegistration({ ...user, confirmPassword: 'other1234' }), fieldError('confirmPassword'));
  });

  it('requires both login fields', () => {
    assert.throws(() => validateLogin({}), fieldError('email'));
  });
});

describe('event validation', () => {
  it('normalises the code and stores money in paise', () => {
    const result = validateEvent(event, options);
    assert.equal(result.code, 'CP-01');
    assert.equal(result.pricePaise, 149900);
  });

  it('allows a free event with zero seats', () => {
    assert.equal(validateEvent({ ...event, price: 0, seatsAvailable: 0 }, options).seats, 0);
  });

  it('allows local /Images/ event poster paths', () => {
    const result = validateEvent({ ...event, imageUrl: '/Images/Coral1.png' }, options);
    assert.equal(result.imageUrl, '/Images/Coral1.png');
  });

  const invalid = [
    ['name', '   '],
    ['price', -1],
    ['price', '100'],
    ['seatsAvailable', -5],
    ['seatsAvailable', 1.5],
    ['venue', ''],
    ['category', 'party'],
    ['description', 'x'.repeat(2001)],
    ['imageUrl', 'javascript:alert(1)']
  ];
  for (const [field, value] of invalid) {
    it(`rejects an invalid ${field}: ${String(value).slice(0, 20)}`, () => {
      assert.throws(() => validateEvent({ ...event, [field]: value }, options), fieldError(field));
    });
  }

  it('handles leap days', () => {
    assert.ok(parseEventDate('2028-02-29T10:00:00Z'));
    assert.equal(parseEventDate('2027-02-29T10:00:00Z'), null);
  });
});

describe('ticket and seat counts', () => {
  for (const value of [0, -1, 1.5, 'abc', '2', '', undefined, null]) {
    it(`rejects ${JSON.stringify(value)}`, () => {
      assert.throws(() => validateTicketCount(value));
      assert.throws(() => validateSeatIncrement(value));
    });
  }
});

describe('event query', () => {
  it('rejects a minimum price above the maximum', () => {
    assert.throws(() => buildEventQuery({ minPrice: '500', maxPrice: '100' }), fieldError('minPrice'));
  });

  it('rejects a reversed date range', () => {
    assert.throws(() => buildEventQuery({ from: '2030-02-02', to: '2030-02-01' }), fieldError('from'));
  });

  it('includes the whole final day in IST', () => {
    const { filter } = buildEventQuery({ from: '2030-01-05', to: '2030-01-05' });
    assert.equal(filter.startsAt.$gte.toISOString(), '2030-01-04T18:30:00.000Z');
    assert.equal(filter.startsAt.$lt.toISOString(), '2030-01-05T18:30:00.000Z');
  });

  it('ignores injected operator objects', () => {
    const { filter } = buildEventQuery({ q: { $ne: null }, category: { $gt: '' }, venue: ['x'] });
    assert.deepEqual(Object.keys(filter).sort(), ['isDeleted', 'startsAt']);
  });

  it('filters by city when provided', () => {
    const { filter } = buildEventQuery({ city: 'Mumbai' });
    assert.ok(filter.city instanceof Object);
    assert.equal(filter.city.$regex, 'Mumbai');
  });
});
