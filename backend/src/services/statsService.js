import { Booking } from '../models/Booking.js';
import { Event } from '../models/Event.js';
import { toRupees } from '../utils/money.js';

export async function getStats() {
  const now = new Date();
  const [upcomingEvents, soldOutEvents, byCategory] = await Promise.all([
    Event.countDocuments({ isDeleted: false, startsAt: { $gt: now } }),
    Event.countDocuments({ isDeleted: false, startsAt: { $gt: now }, availableSeats: 0 }),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: '$snapshot.category', tickets: { $sum: '$tickets' }, revenuePaise: { $sum: '$totalPaise' } } },
      { $sort: { revenuePaise: -1 } }
    ])
  ]);

  return {
    upcomingEvents,
    soldOutEvents,
    ticketsSold: byCategory.reduce((sum, row) => sum + row.tickets, 0),
    revenue: toRupees(byCategory.reduce((sum, row) => sum + row.revenuePaise, 0)),
    byCategory: byCategory.map((row) => ({ category: row._id, tickets: row.tickets, revenue: toRupees(row.revenuePaise) }))
  };
}
