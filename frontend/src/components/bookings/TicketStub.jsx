import { CalendarDays, Check, Clock, Copy, MapPin, Ticket, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { qrImage } from '../../utils/downloads.js';
import { resolveEventImage } from '../../utils/eventImages.js';
import { dayOf, monthOf, priceLabel, TIMEZONE, timeLabel } from '../../utils/format.js';
import './TicketStub.css';

const yearFormatter = new Intl.DateTimeFormat('en-IN', { timeZone: TIMEZONE, year: 'numeric' });
const shortDate = (date) => `${Number(dayOf(date))} ${monthOf(date)} ${yearFormatter.format(new Date(date))}`;

function splitTitle(name) {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return { lead: name, accent: '' };
  return { lead: words.slice(0, -1).join(' '), accent: words[words.length - 1] };
}

export default function TicketStub({ booking }) {
  const [qr, setQr] = useState('');
  const notify = useToast();
  const { event } = booking;
  const cancelled = booking.status === 'cancelled';
  const posterSrc = resolveEventImage(event);
  const { lead, accent } = splitTitle(event.name);
  const displayCode = `ENC-${booking.id.slice(-6).toUpperCase()}`;

  useEffect(() => {
    let current = true;
    qrImage(booking).then((image) => current && setQr(image));
    return () => {
      current = false;
    };
  }, [booking.id, booking.status]);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(booking.id);
      notify('Booking ID copied');
    } catch {
      notify('Could not copy booking ID', 'error');
    }
  };

  return (
    <div className="ticket-pass">
      <div className="ticket-main">
        <div className="relative flex min-h-[220px] flex-1 flex-col justify-center overflow-hidden px-6 py-7 sm:min-h-[250px] sm:px-9">
          {posterSrc && (
            <img
              src={posterSrc}
              alt={event.name}
              className="absolute right-0 top-0 h-full w-full object-cover object-center sm:w-[70%]"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #1b0a0e 0%, #1b0a0e 26%, rgba(27,10,14,0.88) 46%, rgba(27,10,14,0.2) 78%, rgba(27,10,14,0.35) 100%), linear-gradient(180deg, rgba(20,10,12,0.25) 0%, transparent 30%, rgba(22,21,26,0.75) 100%)'
            }}
          />

          <div className="relative z-10 max-w-md">
            {cancelled ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-coral-500/40 bg-coral-500/15 px-3 py-1 text-xs font-semibold text-coral-300 backdrop-blur-md">
                <XCircle size={14} aria-hidden="true" />
                Cancelled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[#0b0a0d]">
                  <Check size={11} strokeWidth={3} aria-hidden="true" />
                </span>
                Confirmed
              </span>
            )}

            <h2 className="mt-4 text-3xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-4xl">
              {lead}
              {accent && (
                <>
                  <br />
                  <span className="relative inline-block italic font-bold text-[#ff525b]">
                    {accent}
                    <svg
                      viewBox="0 0 180 14"
                      fill="none"
                      preserveAspectRatio="none"
                      className="mt-0.5 block h-2.5 w-full"
                      aria-hidden="true"
                    >
                      <path d="M2 10C48 3 122 2 178 6" stroke="#FF525B" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              )}
            </h2>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-4 border-t border-white/10 bg-[#16151a] px-6 py-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-5 sm:px-9">
          <div className="flex items-start gap-3 sm:border-r sm:border-white/10 sm:pr-6">
            <CalendarDays size={18} className="mt-0.5 shrink-0 text-white/50" aria-hidden="true" />
            <div>
              <dt className="text-xs text-white/45">Date</dt>
              <dd className="mt-0.5 text-sm font-bold text-white sm:text-base">{shortDate(event.startsAt)}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock size={18} className="mt-0.5 shrink-0 text-white/50" aria-hidden="true" />
            <div>
              <dt className="text-xs text-white/45">Time</dt>
              <dd className="mt-0.5 text-sm font-bold text-white sm:text-base">{timeLabel(event.startsAt)}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3 sm:border-r sm:border-white/10 sm:pr-6">
            <MapPin size={18} className="mt-0.5 shrink-0 text-white/50" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-white/45">Venue</dt>
              <dd className="mt-0.5 break-words text-sm font-bold text-white sm:text-base">
                {event.venue}, {event.city}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Ticket size={18} className="mt-0.5 shrink-0 text-white/50" aria-hidden="true" />
            <div>
              <dt className="text-xs text-white/45">Tickets</dt>
              <dd className="mt-0.5 text-sm font-bold text-white sm:text-base">
                {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} &nbsp;•&nbsp; {priceLabel(booking.total)}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="ticket-stub">
        <span className="ticket-notch-a" aria-hidden="true" />
        <span className="ticket-notch-b" aria-hidden="true" />

        {cancelled ? (
          <div className="my-auto py-8">
            <p className="ticket-void">CANCELLED</p>
            <p className="mt-3 text-xs text-[#706c78]">Booking ID</p>
            <p className="mt-1 font-mono text-sm font-bold tracking-wider text-[#111015]">{displayCode}</p>
            <p className="mt-1 text-[11px] text-[#8d8996]">{booking.id}</p>
          </div>
        ) : (
          <>
            <p className="text-lg font-extrabold tracking-tight text-[#111015]">Scan at entry</p>
            {qr && <img src={qr} alt="Ticket QR code" className="ticket-qr" />}
            <div>
              <p className="text-xs text-[#706c78]">Booking ID</p>
              <div className="mt-1 inline-flex items-center gap-2">
                <span className="font-mono text-base font-extrabold tracking-wider text-[#111015]" title={booking.id}>
                  {displayCode}
                </span>
                <button
                  type="button"
                  onClick={copyId}
                  aria-label="Copy booking ID"
                  title={`Copy full ID (${booking.id})`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5d5966] transition hover:bg-black/5 hover:text-[#111015]"
                >
                  <Copy size={15} />
                </button>
              </div>
              <div className="ticket-barcode" aria-hidden="true" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
