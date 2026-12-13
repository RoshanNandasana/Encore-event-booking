import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { api, clearDatabase, createEvent, eventPayload, signUp, startDatabase, stopDatabase } from './helpers.js';

let admin;
let user;

before(startDatabase);
after(stopDatabase);
beforeEach(async () => {
  await clearDatabase();
  admin = await signUp('admin@example.com', { admin: true });
  user = await signUp();
});

const search = (query) => api.get('/api/events/search').query(query).set(user);

describe('event management', () => {
  it('creates a valid event', async () => {
    const response = await api.post('/api/events').set(admin).send(eventPayload());
    assert.equal(response.status, 201);
  });

  it('rejects a duplicate code ignoring case and spaces', async () => {
    await createEvent(admin);
    const response = await api.post('/api/events').set(admin).send(eventPayload({ code: ' evt001 ' }));
    assert.equal(response.status, 409);
  });

  it('rejects a duplicate code during update', async () => {
    await createEvent(admin);
    const second = await createEvent(admin, { code: 'EVT002' });
    const response = await api
      .put(`/api/events/${second.id}`)
      .set(admin)
      .send({ ...eventPayload({ code: 'EVT001' }), capacity: 10, revision: second.revision });
    assert.equal(response.status, 409);
  });

  it('rejects a past date', async () => {
    const response = await api.post('/api/events').set(admin).send(eventPayload({ startsAt: '2020-01-01T10:00:00Z' }));
    assert.equal(response.status, 400);
  });

  it('detects a stale edit', async () => {
    const event = await createEvent(admin);
    const body = { ...eventPayload({ startsAt: event.startsAt }), capacity: 10, revision: event.revision };
    await api.put(`/api/events/${event.id}`).set(admin).send(body);
    const response = await api.put(`/api/events/${event.id}`).set(admin).send(body);
    assert.equal(response.body.error.code, 'EDIT_CONFLICT');
  });

  it('refuses a capacity below the tickets sold', async () => {
    const event = await createEvent(admin);
    await api.post(`/api/events/${event.id}/book`).set(user).send({ tickets: 4 });
    const response = await api
      .put(`/api/events/${event.id}`)
      .set(admin)
      .send({ ...eventPayload({ startsAt: event.startsAt }), capacity: 3, revision: event.revision });
    assert.equal(response.body.error.code, 'CAPACITY_TOO_LOW');
  });

  it('blocks deletion while bookings are confirmed', async () => {
    const event = await createEvent(admin);
    await api.post(`/api/events/${event.id}/book`).set(user).send({ tickets: 1 });
    assert.equal((await api.delete(`/api/events/${event.id}`).set(admin)).status, 409);
    assert.equal((await api.get(`/api/events/${event.id}`).set(user)).status, 200);
  });

  it('adds seats once per request key', async () => {
    const event = await createEvent(admin);
    const add = () =>
      api.post(`/api/events/${event.id}/add-seats`).set(admin).set('Idempotency-Key', 'add-seats-1').send({ seats: 5 });
    await add();
    const response = await add();
    assert.equal(response.body.event.seatsAvailable, 15);
  });

  it('rejects invalid seat additions', async () => {
    const event = await createEvent(admin);
    for (const seats of [0, -1, 2.5]) {
      const response = await api.post(`/api/events/${event.id}/add-seats`).set(admin).send({ seats });
      assert.equal(response.status, 400);
    }
  });
});

describe('search', () => {
  beforeEach(async () => {
    await createEvent(admin);
    await createEvent(admin, { code: 'EVT002', name: 'Laugh Riot', category: 'comedy', city: 'Pune', price: 0 });
  });

  it('ignores case and matches several keywords across fields', async () => {
    const response = await search({ q: 'COLDPLAY mumbai' });
    assert.equal(response.body.total, 1);
  });

  it('combines search with filters', async () => {
    assert.equal((await search({ q: 'stand up', category: 'comedy', maxPrice: '0' })).body.total, 1);
    assert.equal((await search({ q: 'coldplay', category: 'comedy' })).body.total, 0);
  });

  it('suggests a fix for a typo', async () => {
    assert.equal((await search({ q: 'coldply' })).body.suggestion, 'coldplay');
  });

  it('handles special characters safely', async () => {
    assert.equal((await search({ q: '@#$%(' })).status, 200);
  });

  it('matches word prefixes only and excludes mid-word or hidden synonym noise for short prefixes', async () => {
    await createEvent(admin, { code: 'CRIC01', name: 'City Cricket Finals', venue: 'Stadium', city: 'Ahmedabad', category: 'sports' });
    await createEvent(admin, { code: 'XMAS01', name: 'Crishtmas Carols', venue: 'Town Hall', city: 'Mumbai', category: 'concert' });
    await createEvent(admin, { code: 'DEV001', name: 'DevCraft Conference', venue: 'HITEX', city: 'Hyderabad', category: 'conference' });

    const cr = await search({ q: 'cr' });
    assert.deepEqual(
      cr.body.events.map((event) => event.name).sort(),
      ['City Cricket Finals', 'Crishtmas Carols']
    );

    const su = await search({ q: 'su' });
    assert.equal(su.body.total, 0);
  });
});
