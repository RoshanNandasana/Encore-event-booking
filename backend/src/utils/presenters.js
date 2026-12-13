import { toRupees } from './money.js';

export const presentUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role
});

export const presentEvent = (event, savedIds = new Set()) => ({
  id: String(event._id),
  code: event.code,
  name: event.name,
  venue: event.venue,
  city: event.city,
  category: event.category,
  startsAt: event.startsAt,
  price: toRupees(event.pricePaise),
  seatsAvailable: event.availableSeats,
  capacity: event.capacity,
  description: event.description,
  imageUrl: event.imageUrl,
  revision: event.revision,
  saved: savedIds.has(String(event._id))
});

export function presentBooking(booking, event, now = new Date()) {
  const live = event && !event.isDeleted ? event : null;
  const details = live ?? booking.snapshot;
  const startsAt = event?.startsAt ?? booking.snapshot.startsAt;
  const changed = Boolean(
    live &&
      (live.name !== booking.snapshot.name ||
        live.venue !== booking.snapshot.venue ||
        live.city !== booking.snapshot.city ||
        new Date(live.startsAt).getTime() !== new Date(booking.snapshot.startsAt).getTime())
  );

  return {
    id: String(booking._id),
    eventId: String(booking.event),
    tickets: booking.tickets,
    unitPrice: toRupees(booking.unitPricePaise),
    total: toRupees(booking.totalPaise),
    status: booking.status,
    bookedAt: booking.createdAt,
    cancelledAt: booking.cancelledAt ?? null,
    eventRemoved: !live,
    eventChanged: changed,
    canCancel: booking.status === 'confirmed' && new Date(startsAt) > now,
    event: {
      name: details.name,
      venue: details.venue,
      city: details.city,
      category: details.category,
      imageUrl: details.imageUrl,
      startsAt
    }
  };
}
