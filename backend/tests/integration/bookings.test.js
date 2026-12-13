import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { api, Booking, clearDatabase, createEvent, Event, eventPayload, signUp, startDatabase, stopDatabase } from './helpers.js';

let admin;
let user;
let event;

before(startDatabase);
after(stopDatabase);
beforeEach(async () => {
  await clearDatabase();
  admin = await signUp('admin@example.com', { admin: true });
  user = await signUp();
  event = await createEvent(admin);
});

const book = (tickets, headers = user) => api.post(`/api/events/${event.id}/book`).set(headers).send({ tickets });
const cancel = (id, headers = user) => api.post(`/api/bookings/${id}/cancel`).set(headers);
const seatsLeft = async () => (await Event.findById(event.id)).availableSeats;
const startEventNow = () => Event.updateOne({ _id: event.id }, { startsAt: new Date(Date.now() - 1000) });

describe('booking', () => {
  it('books tickets and calculates the total', async () => {
    const response = await book(2);
    assert.equal(response.status, 201);
    assert.equal(response.body.booking.total, 2998);
    assert.equal(await seatsLeft(), 8);
  });

  for (const tickets of [0, -1, 1.5, 'abc', 11]) {
    it(`leaves seats unchanged for ${tickets} tickets`, async () => {
      const response = await book(tickets);
      assert.ok([400, 409].includes(response.status));
      assert.equal(await seatsLeft(), 10);
    });
  }

  it('rejects a past event', async () => {
    await startEventNow();
    assert.equal((await book(1)).body.error.code, 'EVENT_STARTED');
  });

  it('never oversells under concurrent requests', async () => {
    const other = await signUp('other@example.com');
    const results = await Promise.all([book(6), book(6, other)]);
    assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
    assert.equal(await seatsLeft(), 4);
  });

  it('creates one booking for a repeated request', async () => {
    const send = () => book(2).set('Idempotency-Key', 'same-request-1');
    await Promise.all([send(), send()]);
    assert.equal(await Booking.countDocuments(), 1);
    assert.equal(await seatsLeft(), 8);
  });

  it('rolls back the seats when the booking cannot be saved', async (context) => {
    context.mock.method(Booking, 'create', async () => {
      throw new Error('write failed');
    });
    context.mock.method(console, 'error', () => {});
    assert.equal((await book(2)).status, 500);
    assert.equal(await seatsLeft(), 10);
  });

  it('asks again when the price has changed', async () => {
    const response = await api.post(`/api/events/${event.id}/book`).set(user).send({ tickets: 1, expectedPrice: 100 });
    assert.equal(response.body.error.code, 'PRICE_CHANGED');
  });

  it('keeps the original price after an event update', async () => {
    const { body } = await book(1);
    await api
      .put(`/api/events/${event.id}`)
      .set(admin)
      .send({ ...eventPayload({ startsAt: event.startsAt, price: 9999 }), capacity: 10 });
    const stored = await api.get(`/api/bookings/${body.booking.id}`).set(user);
    assert.equal(stored.body.booking.total, 1499);
  });

  it('lists only the signed-in user bookings', async () => {
    const other = await signUp('other@example.com');
    await book(1);
    const response = await api.get('/api/bookings/me').set(other);
    assert.equal(response.body.total, 0);
  });
});

describe('cancellation', () => {
  it('restores seats exactly once', async () => {
    const { body } = await book(4);
    const results = await Promise.all([cancel(body.booking.id), cancel(body.booking.id)]);
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
    assert.equal(await seatsLeft(), 10);
  });

  it('denies another user', async () => {
    const other = await signUp('other@example.com');
    const { body } = await book(1);
    assert.equal((await cancel(body.booking.id, other)).status, 403);
  });

  it('is closed once the event starts', async () => {
    const { body } = await book(1);
    await startEventNow();
    assert.equal((await cancel(body.booking.id)).body.error.code, 'EVENT_STARTED');
    assert.equal((await Booking.findById(body.booking.id)).status, 'confirmed');
  });
});
