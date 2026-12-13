import { CalendarDays, ChevronLeft, Clock, MapPin, Pencil, Share2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { eventApi } from '../api/index.js';
import BookingModal from '../components/bookings/BookingModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import Poster from '../components/events/Poster.jsx';
import SaveButton from '../components/events/SaveButton.jsx';
import SeatBadge from '../components/events/SeatBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useHistoryModal } from '../hooks/useHistoryModal.js';
import { useNow } from '../hooks/useNow.js';
import { useResource } from '../hooks/useResource.js';
import { categoryLabel } from '../utils/filters.js';
import { dateLabel, priceLabel, timeLabel } from '../utils/format.js';
import { seatStatus } from '../utils/seats.js';

export default function EventDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useToast();
  const now = useNow(1000);
  const booking = useHistoryModal('book');
  const { data, error, loading, reload, refresh } = useResource((signal) => eventApi.get(id, signal), id, { refreshMs: 10000 });

  const goBack = () => (location.key === 'default' ? navigate('/', { replace: true }) : navigate(-1));

  if (error) {
    return error.status === 404 ? (
      <EmptyState title="Event unavailable" message="This event may have been removed."><Link to="/" className="btn-primary">Explore events</Link></EmptyState>
    ) : (
      <ErrorState error={error} onRetry={reload} />
    );
  }
  if (loading && data?.event.id !== id) return <div className="skeleton h-[28rem] !rounded-[32px]" />;

  const event = data.event;
  const started = new Date(event.startsAt).getTime() <= now;
  const status = seatStatus(event.seatsAvailable, started);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Link copied');
    } catch {
      notify('Copy the link from your address bar', 'error');
    }
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative overflow-hidden rounded-[36px] shadow-card">
          <Poster event={event} className="h-80 w-full lg:h-[34rem]" />
          <div className="absolute inset-x-4 top-4 flex justify-between">
            <button type="button" className="icon-btn !bg-black/45 backdrop-blur" onClick={goBack} aria-label="Go back"><ChevronLeft /></button>
            <button type="button" className="icon-btn !bg-black/45 backdrop-blur" onClick={share} aria-label="Copy event link"><Share2 size={18} /></button>
          </div>
        </div>

        <div className="panel flex flex-col p-6">
          <span className="text-xs font-bold text-coral-400">{categoryLabel(event.category)}</span>
          <h1 className="mt-1 break-words text-3xl font-extrabold">{event.name}</h1>
          <p className="mt-2 flex items-start gap-2 text-sm text-white/70"><MapPin size={17} className="shrink-0" /><span className="break-words">{event.venue}, {event.city}</span></p>
          <p className="mt-2 flex items-center gap-2 text-sm text-white/70"><CalendarDays size={17} /> {dateLabel(event.startsAt)}</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-white/70"><Clock size={17} /> {timeLabel(event.startsAt)} IST</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white px-5 py-2 text-xl font-extrabold text-ink">{priceLabel(event.price)}</span>
            <SeatBadge seats={event.seatsAvailable} started={started} />
          </div>
          <h2 className="mt-6 font-bold">About this event</h2>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-white/65">{event.description || 'Details will be announced soon.'}</p>
          <div className="mt-auto flex items-center gap-3 pt-8">
            <SaveButton event={event} onChange={refresh} />
            <button type="button" className="btn-primary flex-1" disabled={!status.bookable} onClick={() => booking.open(event.id)}>
              {status.bookable ? 'Get a ticket' : status.label}
            </button>
            {isAdmin && <Link to={`/admin/events/${event.id}/edit`} className="icon-btn" aria-label="Edit event"><Pencil size={18} /></Link>}
          </div>
        </div>
      </div>
      <BookingModal open={booking.isOpen} event={event} onClose={booking.close} onRefresh={refresh} />
    </>
  );
}
