import { motion } from 'framer-motion';
import { CalendarDays, Check, MapPin, Minus, Plus, Ticket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingApi, eventApi } from '../../api/index.js';
import { useNow } from '../../hooks/useNow.js';
import { dateLabel, dayOf, money, monthOf, multiplyPrice, priceLabel, TIMEZONE, timeLabel } from '../../utils/format.js';
import { quantityError, requestId } from '../../utils/seats.js';
import Modal from '../common/Modal.jsx';
import Spinner from '../common/Spinner.jsx';
import Poster from '../events/Poster.jsx';

const yearFormatter = new Intl.DateTimeFormat('en-IN', { timeZone: TIMEZONE, year: 'numeric' });
const shortDate = (date) => `${Number(dayOf(date))} ${monthOf(date)} ${yearFormatter.format(new Date(date))}`;

const storageKey = (eventId) => `booking:${eventId}`;

const readPending = (eventId) => {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey(eventId)));
  } catch {
    return null;
  }
};

const findBooking = async (key) => {
  try {
    return (await bookingApi.byKey(key)).booking;
  } catch {
    return null;
  }
};

function BookingForm({ event, onClose, onRefresh, onBusy, onConfirmedChange }) {
  const [quantity, setQuantity] = useState('1');
  const [acceptedPrice, setAcceptedPrice] = useState(event.price);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);
  const submitting = useRef(false);
  const navigate = useNavigate();
  const now = useNow(1000);

  const available = event.seatsAvailable;
  const started = new Date(event.startsAt).getTime() <= now;
  const count = Number(quantity) || 0;
  const invalid = quantityError(quantity, available);
  const priceChanged = event.price !== acceptedPrice;

  const complete = (booking, key) => {
    if (key) {
      sessionStorage.setItem(storageKey(event.id), JSON.stringify({ key, tickets: booking.tickets, confirmedId: booking.id }));
    }
    setConfirmed(booking);
    onConfirmedChange?.(true);
    onRefresh?.();
  };

  useEffect(() => {
    const pending = readPending(event.id);
    if (!pending) return;
    const lookup = pending.confirmedId
      ? bookingApi.get(pending.confirmedId).then((res) => res.booking).catch(() => null)
      : findBooking(pending.key);
    lookup.then((booking) => booking?.status === 'confirmed' && complete(booking, pending.key));
  }, [event.id]);

  const setBusyState = (value) => {
    submitting.current = value;
    setBusy(value);
    onBusy(value);
  };

  const submit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (submitting.current || invalid || priceChanged || started) return;
    setBusyState(true);
    setError('');

    const pending = readPending(event.id);
    const key = pending?.tickets === count ? pending.key : requestId();
    sessionStorage.setItem(storageKey(event.id), JSON.stringify({ key, tickets: count }));

    try {
      const { booking } = await eventApi.book(event.id, { tickets: count, expectedPrice: acceptedPrice }, key);
      complete(booking, key);
    } catch (failure) {
      const uncertain = failure.status === 0 || failure.status >= 500;
      const existing = uncertain ? await findBooking(key) : null;
      if (existing) {
        complete(existing, key);
      } else {
        if (!uncertain) sessionStorage.removeItem(storageKey(event.id));
        setError(uncertain ? `${failure.message}. It is safe to press Confirm again.` : failure.message);
        onRefresh?.();
      }
    } finally {
      setBusyState(false);
    }
  };

  if (confirmed) {
    return (
      <div className="pt-2 text-center">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-emerald-500/10" aria-hidden="true" />
          <span className="absolute inset-2.5 rounded-full bg-emerald-500/20" aria-hidden="true" />
          <motion.span
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#0ec472] text-white shadow-[0_12px_28px_-6px_rgba(14,196,114,0.65)]"
          >
            <Check size={30} strokeWidth={3} />
          </motion.span>
          <svg
            viewBox="0 0 140 100"
            className="pointer-events-none absolute -inset-x-6 -inset-y-1 h-[104px] w-[144px]"
            fill="none"
            aria-hidden="true"
          >
            <path d="M36 16C39 10 45 9 49 12" stroke="#FF525B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M23 35L25 39L29 41L25 43L23 47L21 43L17 41L21 39Z" fill="#FBBF24" />
            <path d="M31 66C34 71 39 73 43 72" stroke="#34D399" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M98 11L100 16L105 18L100 20L98 25L96 20L91 18L96 16Z" fill="#FBBF24" />
            <path d="M107 37C112 37 116 35 119 32" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
            <path d="M103 70C107 69 111 71 113 74" stroke="#FF525B" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>

        <h2 className="mt-3.5 text-2xl font-extrabold tracking-tight text-white sm:text-[28px]">Booking confirmed</h2>
        <p className="mt-1.5 text-sm text-white/55">
          You’ll find your ticket <span className="font-semibold text-white/90">in My bookings.</span>
        </p>

        <div className="relative mt-6 rounded-2xl border border-white/[0.12] bg-[#18161c] p-4 text-left">
          <div className="flex items-center gap-3.5">
            <Poster event={event} className="h-[72px] w-[72px] shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-base font-bold leading-snug text-white">{event.name}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/70">
                <CalendarDays size={13} className="shrink-0 text-white/50" aria-hidden="true" />
                <span className="truncate">
                  {shortDate(event.startsAt)} &nbsp;•&nbsp; {timeLabel(event.startsAt)}
                </span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
                <MapPin size={13} className="shrink-0 text-white/50" aria-hidden="true" />
                <span className="truncate">
                  {event.venue}, {event.city}
                </span>
              </p>
            </div>
          </div>

          <div className="relative -mx-4 my-4 border-t border-dashed border-white/15">
            <span className="absolute -left-[9px] -top-[9px] h-[18px] w-[18px] rounded-full border border-white/[0.12] bg-[#121015]" aria-hidden="true" />
            <span className="absolute -left-[11px] -top-[10px] h-5 w-[11px] bg-[#121015]" aria-hidden="true" />
            <span className="absolute -right-[9px] -top-[9px] h-[18px] w-[18px] rounded-full border border-white/[0.12] bg-[#121015]" aria-hidden="true" />
            <span className="absolute -right-[11px] -top-[10px] h-5 w-[11px] bg-[#121015]" aria-hidden="true" />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-white/85">
              <Ticket size={16} className="-rotate-12 text-white/55" aria-hidden="true" />
              {confirmed.tickets} ticket{confirmed.tickets === 1 ? '' : 's'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-white/55">Total</span>
              <span className="text-xl font-extrabold text-white">{priceLabel(confirmed.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.12] bg-[#1b1820] text-sm font-bold text-white transition hover:bg-[#24202b]"
            onClick={onClose}
          >
            Done
          </button>
          <button
            type="button"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#ff525b] text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d]"
            onClick={() => {
              sessionStorage.removeItem(storageKey(event.id));
              navigate(`/bookings/${confirmed.id}`, { replace: true });
            }}
          >
            <Ticket size={16} className="-rotate-12" aria-hidden="true" />
            View booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <Poster event={event} className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <p className="line-clamp-1 break-words text-sm font-bold text-white sm:text-base">{event.name}</p>
          <p className="mt-0.5 truncate text-xs text-white/60">
            {dateLabel(event.startsAt)} · {timeLabel(event.startsAt)}
          </p>
          <p className="truncate text-xs text-white/50">
            {event.venue}, {event.city}
          </p>
        </div>
      </div>

      <div className="my-6 flex items-center justify-center gap-4">
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-white transition hover:bg-white/[0.12] disabled:pointer-events-none disabled:opacity-35"
          aria-label="Remove a ticket"
          disabled={busy || count <= 1}
          onClick={() => setQuantity(String(count - 1))}
        >
          <Minus size={18} />
        </button>
        <input
          className="h-12 w-24 rounded-xl border border-white/[0.14] bg-white/[0.05] text-center text-2xl font-extrabold text-white focus:border-[#ff525b] focus:outline-none"
          inputMode="numeric"
          aria-label="Number of tickets"
          value={quantity}
          maxLength={6}
          disabled={busy}
          onChange={(change) => setQuantity(change.target.value.trim())}
        />
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-white transition hover:bg-white/[0.12] disabled:pointer-events-none disabled:opacity-35"
          aria-label="Add a ticket"
          disabled={busy || count >= available}
          onClick={() => setQuantity(String(count + 1))}
        >
          <Plus size={18} />
        </button>
      </div>
      {invalid && <p className="mb-4 text-center text-sm font-medium text-coral-400">{invalid}</p>}

      <dl className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-white/55">Price per ticket</dt>
          <dd className="font-semibold text-white">{priceLabel(event.price)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-white/55">Seats available</dt>
          <dd className="font-semibold text-white">{available}</dd>
        </div>
        <div className="flex justify-between border-t border-dashed border-white/15 pt-3 text-base">
          <dt className="font-semibold text-white/85">Total</dt>
          <dd className="text-lg font-extrabold text-white">{money(invalid ? 0 : multiplyPrice(event.price, count))}</dd>
        </div>
      </dl>

      {priceChanged && (
        <div className="mt-4 rounded-xl border border-orange-500/30 bg-orange-500/15 p-3.5 text-sm text-orange-100">
          The price changed from {priceLabel(acceptedPrice)} to {priceLabel(event.price)}.
          <button type="button" className="ml-2 font-bold underline" onClick={() => setAcceptedPrice(event.price)}>
            Accept new price
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-coral-500/30 bg-coral-500/15 p-3 text-sm text-coral-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff525b] text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d] disabled:pointer-events-none disabled:opacity-45"
        disabled={busy || Boolean(invalid) || priceChanged || started}
      >
        {busy ? (
          <>
            <Spinner /> Booking…
          </>
        ) : started ? (
          'Booking closed'
        ) : (
          'Confirm booking'
        )}
      </button>
    </form>
  );
}

export default function BookingModal({ open, event, onClose, onRefresh }) {
  const busy = useRef(false);
  const wasOpen = useRef(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    if (wasOpen.current && !open && event?.id) {
      sessionStorage.removeItem(storageKey(event.id));
    }
    wasOpen.current = open;
    if (!open) setIsConfirmed(false);
  }, [open, event?.id]);

  return (
    <Modal
      open={open}
      title={isConfirmed ? '' : 'Book tickets'}
      titleIcon={isConfirmed ? undefined : Ticket}
      ariaLabel="Booking confirmed"
      onClose={() => !busy.current && onClose()}
    >
      {event && (
        <BookingForm
          event={event}
          onClose={onClose}
          onRefresh={onRefresh}
          onConfirmedChange={setIsConfirmed}
          onBusy={(value) => {
            busy.current = value;
          }}
        />
      )}
    </Modal>
  );
}
