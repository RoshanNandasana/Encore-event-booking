import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { dateLabel, priceLabel, timeLabel } from '../../utils/format.js';
import Poster from '../events/Poster.jsx';

export default function BookingCard({ booking, onCancel }) {
  const { event } = booking;
  const cancelled = booking.status === 'cancelled';

  return (
    <motion.article layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="panel flex flex-col gap-4 p-4 sm:flex-row">
      <Poster event={event} className="h-36 w-full shrink-0 rounded-3xl sm:h-auto sm:w-40" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="line-clamp-2 break-words text-lg font-bold">{event.name}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${cancelled ? 'bg-white/15 text-white/70' : 'bg-emerald-600'}`}>
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <p className="mt-1 text-sm text-white/70">{dateLabel(event.startsAt)} · {timeLabel(event.startsAt)}</p>
        <p className="break-words text-sm text-white/70">{event.venue}, {event.city}</p>
        <p className="mt-2 text-sm font-semibold">{booking.tickets} ticket(s) · {priceLabel(booking.total)}</p>
        <p className="mt-1 break-all text-xs text-white/40">Booking {booking.id} · Booked {dateLabel(booking.bookedAt)}</p>
        {booking.eventRemoved && <p className="mt-2 text-xs font-medium text-orange-300">This event is no longer listed.</p>}
        {booking.eventChanged && <p className="mt-2 text-xs font-medium text-orange-300">Event details have changed since you booked.</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to={`/bookings/${booking.id}`} className="btn-light">View ticket</Link>
          {booking.canCancel && <button type="button" className="btn-ghost" onClick={() => onCancel(booking)}>Cancel booking</button>}
        </div>
      </div>
    </motion.article>
  );
}
