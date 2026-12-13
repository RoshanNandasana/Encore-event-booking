import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { api, clearDatabase, eventPayload, signUp, startDatabase, stopDatabase, User } from './helpers.js';

before(startDatabase);
after(stopDatabase);
beforeEach(clearDatabase);

const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

describe('authentication', () => {
  it('registers a user and hashes the password', async () => {
    const response = await api.post('/api/auth/register').send({ ...user, role: 'admin' });
    const stored = await User.findOne().select('+passwordHash');
    assert.equal(response.status, 201);
    assert.equal(stored.role, 'user');
    assert.notEqual(stored.passwordHash, user.password);
  });

  it('rejects a duplicate email in any capitalisation', async () => {
    await api.post('/api/auth/register').send(user);
    const response = await api.post('/api/auth/register').send({ ...user, email: 'ASHA@example.com' });
    assert.equal(response.status, 409);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    await api.post('/api/auth/register').send(user);
    const wrong = await api.post('/api/auth/login').send({ ...user, password: 'wrong1234' });
    const unknown = await api.post('/api/auth/login').send({ ...user, email: 'no@example.com' });
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.body, unknown.body);
  });

  it('protects event routes', async () => {
    assert.equal((await api.get('/api/events')).status, 401);
    assert.equal((await api.get('/api/events').set({ Authorization: 'Bearer nonsense' })).status, 401);
  });

  it('stops a normal user from creating events', async () => {
    const headers = await signUp();
    const response = await api.post('/api/events').set(headers).send(eventPayload());
    assert.equal(response.status, 403);
  });
});
