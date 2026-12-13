import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Sparkles, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNow } from '../../hooks/useNow.js';
import { resolveEventImage } from '../../utils/eventImages.js';
import { dayOf, monthOf, priceLabel, timeLabel } from '../../utils/format.js';
import { seatStatus } from '../../utils/seats.js';
import './FeaturedCarousel.css';

const AUTOPLAY_DELAY_MS = 3000;
const FEATURED_PRIORITY = ['CLDPLY01', 'ARIJIT01', 'CRICKET1'];

function splitTitle(name) {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return { lead: name, accent: '' };
  return { lead: words.slice(0, -1).join(' '), accent: words[words.length - 1] };
}

export function selectFeaturedEvents(events = []) {
  if (!events.length) return [];
  const prioritized = FEATURED_PRIORITY.map((code) => events.find((event) => event.code === code)).filter(Boolean);
  const used = new Set(prioritized.map((event) => event.id));
  const rest = events.filter((event) => !used.has(event.id));
  return [...prioritized, ...rest].slice(0, 3);
}

export default function FeaturedCarousel({ events, loading, onBook }) {
  const slides = selectFeaturedEvents(events);
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: null });
  const [paused, setPaused] = useState(false);
  const now = useNow(30000);

  const goTo = (nextIndex) => {
    setSlide((state) => (state.active === nextIndex ? state : { active: nextIndex, prev: state.active }));
  };

  useEffect(() => {
    if (active >= slides.length && slides.length > 0) {
      setSlide({ active: 0, prev: null });
    }
  }, [active, slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || paused) return undefined;
    const timer = window.setTimeout(() => {
      setSlide((state) => ({
        active: (state.active + 1) % slides.length,
        prev: state.active
      }));
    }, AUTOPLAY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, slides.length]);

  if (loading && !slides.length) {
    return <div className="skeleton h-[290px] w-full !rounded-[22px] sm:h-[320px] lg:h-[345px]" />;
  }

  if (!slides.length) return null;

  const step = (delta) => goTo((active + delta + slides.length) % slides.length);

  return (
    <section
      aria-label="Featured events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="featured-carousel relative h-[290px] w-full overflow-hidden rounded-[22px] border border-white/10 bg-[#141013] shadow-2xl sm:h-[320px] lg:h-[345px]"
    >
      {slides.map((event, index) => {
        const isActive = index === active;
        const isPrev = index === prev;
        const src = resolveEventImage(event);
        const started = new Date(event.startsAt).getTime() <= now;
        const status = seatStatus(event.seatsAvailable, started);
        const { lead, accent } = splitTitle(event.name);

        return (
          <div
            key={isActive ? `${event.id}-active` : event.id}
            aria-hidden={!isActive}
            className={`featured-slide ${isActive ? 'featured-slide-active' : isPrev ? 'featured-slide-prev' : ''}`}
          >
            {src && (
              <img
                src={src}
                alt={event.name}
                loading="eager"
                decoding="async"
                className="featured-slide-img absolute right-0 top-0 h-full w-full object-cover object-center lg:w-[68%]"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #141013 0%, #141013 24%, rgba(20,16,19,0.88) 46%, rgba(20,16,19,0.22) 78%, rgba(20,16,19,0.45) 100%), linear-gradient(180deg, rgba(20,16,19,0.25) 0%, transparent 28%, rgba(20,16,19,0.65) 100%)'
              }}
            />

            <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center px-6 py-6 sm:px-10">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff5a63]">
                <Sparkles size={13} aria-hidden="true" />
                Featured event
              </div>

              <h2 className="mt-2.5 text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[42px]">
                <Link to={`/events/${event.id}`} className="transition hover:opacity-90">
                  {lead}{' '}
                  {accent && <span className="italic font-bold text-[#ff5a63]">{accent}</span>}
                </Link>
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/75 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-white/55" aria-hidden="true" />
                  {Number(dayOf(event.startsAt))} {monthOf(event.startsAt)} &nbsp;•&nbsp; {timeLabel(event.startsAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-white/55" aria-hidden="true" />
                  {event.venue}, {event.city}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                {status.bookable ? (
                  <button
                    type="button"
                    onClick={() => onBook(event)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff525b] px-5 text-sm font-bold text-white shadow-[0_10px_26px_-8px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d] active:scale-95"
                  >
                    <Ticket size={16} aria-hidden="true" />
                    Book tickets
                  </button>
                ) : (
                  <Link
                    to={`/events/${event.id}`}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/15"
                  >
                    {status.label}
                  </Link>
                )}
                <span className="hidden h-5 w-px bg-white/15 sm:inline-block" aria-hidden="true" />
                <span className="text-sm font-bold text-white sm:text-base">
                  <span className="font-normal text-white/60">From </span>
                  {priceLabel(event.price)}
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5" role="tablist" aria-label="Featured event slides">
            {slides.map((slide, index) => {
              const selected = index === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Show featured event ${index + 1}: ${slide.name}`}
                  onClick={() => goTo(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    selected ? 'w-6 bg-[#ff525b]' : 'w-1.5 bg-white/55 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>

          <div className="absolute bottom-4 right-5 z-20 hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous featured event"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next featured event"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/85 transition hover:bg-white/15 hover:text-white"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
