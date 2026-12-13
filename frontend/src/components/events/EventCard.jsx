import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dayOf, monthOf, priceLabel, timeLabel } from '../../utils/format.js';
import { seatStatus } from '../../utils/seats.js';
import Poster from './Poster.jsx';
import SaveButton from './SaveButton.jsx';
import './EventCard.css';

export default function EventCard({ event, now, index, onBook, onSavedChange }) {
  const started = new Date(event.startsAt).getTime() <= now;
  const status = seatStatus(event.seatsAvailable, started);
  const lowSeats = !started && event.seatsAvailable > 0 && event.seatsAvailable <= 10;

  return (
    <article
      className="event-card"
      style={{ animationDelay: `${Math.min(index, 7) * 30}ms` }}
    >
      <div className="event-card-media">
        <Link to={`/events/${event.id}`} className="block h-full w-full" aria-label={`View ${event.name}`}>
          <Poster event={event} className="event-card-image" />
        </Link>
        <div className="event-card-date">
          <strong>{dayOf(event.startsAt)}</strong>
          <span>{monthOf(event.startsAt)}</span>
        </div>
        <SaveButton
          event={event}
          onChange={onSavedChange}
          className="absolute right-3 top-3 z-10 !h-9 !w-9 !border !border-white/15 !bg-black/60 hover:!bg-black/80"
        />
        {(lowSeats || started) && (
          <span
            className={`absolute bottom-3 left-3 z-10 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              started
                ? 'border-white/15 bg-black/75 text-white/80'
                : 'border-amber-400/35 bg-black/80 text-amber-300'
            }`}
          >
            {status.label}
          </span>
        )}
      </div>

      <div className="event-card-body">
        <div>
          <Link
            to={`/events/${event.id}`}
            className="line-clamp-1 break-words text-[15px] font-bold leading-snug text-white transition hover:text-[#ff6b73]"
            title={event.name}
          >
            {event.name}
          </Link>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/55">
            <MapPin size={12} className="shrink-0 text-white/45" aria-hidden="true" />
            <span className="truncate">
              {event.venue}, {event.city} · {timeLabel(event.startsAt)}
            </span>
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-base font-extrabold text-white">{priceLabel(event.price)}</span>
          <button
            type="button"
            onClick={() => onBook(event)}
            disabled={!status.bookable}
            className={
              status.bookable
                ? 'inline-flex h-9 items-center justify-center rounded-xl bg-[#ff525b] px-4 text-xs font-bold text-white shadow-[0_6px_18px_-6px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d] active:scale-95'
                : 'inline-flex h-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] px-3.5 text-xs font-semibold text-white/45 cursor-not-allowed'
            }
          >
            {status.bookable ? 'Book' : status.label}
          </button>
        </div>
      </div>
    </article>
  );
}
