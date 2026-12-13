import { request } from './client.js';

const keyHeader = (key) => ({ 'Idempotency-Key': key });

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: (signal) => request('/auth/me', { signal })
};

export const eventApi = {
  search: (query, signal) => request(`/events/search?${query}`, { signal }),
  get: (id, signal) => request(`/events/${id}`, { signal }),
  venues: (signal) => request('/events/venues', { signal }),
  saved: (signal) => request('/events/saved', { signal }),
  setSaved: (id, saved) => request(`/events/${id}/save`, { method: saved ? 'PUT' : 'DELETE' }),
  create: (body) => request('/events', { method: 'POST', body }),
  update: (id, body) => request(`/events/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats, key) =>
    request(`/events/${id}/add-seats`, { method: 'POST', body: { seats }, headers: keyHeader(key) }),
  book: (id, body, key) => request(`/events/${id}/book`, { method: 'POST', body, headers: keyHeader(key) }),
  stats: (signal) => request('/admin/stats', { signal })
};

export const bookingApi = {
  mine: (query, signal) => request(`/bookings/me?${query}`, { signal }),
  get: (id, signal) => request(`/bookings/${id}`, { signal }),
  byKey: (key) => request(`/bookings/key/${key}`),
  cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' })
};
