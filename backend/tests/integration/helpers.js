import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import supertest from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-longer-than-32-characters';
process.env.MONGODB_URI = 'mongodb://placeholder';

const { app } = await import('../../src/app.js');
const { connectDatabase } = await import('../../src/config/db.js');
const { User } = await import('../../src/models/User.js');
const { Event } = await import('../../src/models/Event.js');
const { Booking } = await import('../../src/models/Booking.js');

export const api = supertest(app);
export { Booking, Event, User };

let replicaSet;

export async function startDatabase() {
  replicaSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await connectDatabase(replicaSet.getUri());
}

export async function stopDatabase() {
  await mongoose.disconnect();
  await replicaSet.stop();
}

export const clearDatabase = () => Promise.all([User.deleteMany(), Event.deleteMany(), Booking.deleteMany()]);

export async function signUp(email = 'user@example.com', { admin = false } = {}) {
  const { body } = await api.post('/api/auth/register').send({ name: 'Tester', email, password: 'secret123' });
  if (admin) await User.updateOne({ email }, { role: 'admin' });
  return { Authorization: `Bearer ${body.token}` };
}

export const eventPayload = (overrides = {}) => ({
  code: 'EVT001',
  name: 'Coldplay Night',
  venue: 'DY Patil Stadium',
  city: 'Mumbai',
  category: 'concert',
  startsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
  price: 1499,
  seatsAvailable: 10,
  ...overrides
});

export async function createEvent(admin, overrides) {
  const response = await api.post('/api/events').set(admin).send(eventPayload(overrides));
  return response.body.event;
}
