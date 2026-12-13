import { AnimatePresence, motion } from 'framer-motion';
import {
  Drama,
  GraduationCap,
  LayoutGrid,
  Mic2,
  Music,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  X
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { serverNow } from '../api/client.js';
import { eventApi } from '../api/index.js';
import BookingModal from '../components/bookings/BookingModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import Modal from '../components/common/Modal.jsx';
import Pagination from '../components/common/Pagination.jsx';
import { DateMenu, SortMenu } from '../components/events/DiscoverMenus.jsx';
import EventGrid from '../components/events/EventGrid.jsx';
import FeaturedCarousel from '../components/events/FeaturedCarousel.jsx';
import FilterPanel from '../components/events/FilterPanel.jsx';
import GridSkeleton from '../components/events/GridSkeleton.jsx';
import SearchBar from '../components/events/SearchBar.jsx';
import { useHistoryModal } from '../hooks/useHistoryModal.js';
import { useResource } from '../hooks/useResource.js';
import { activeChips, CATEGORIES, FILTER_KEYS, filterErrors, readFilters } from '../utils/filters.js';
import { istDate, weekendRange } from '../utils/format.js';

const CATEGORY_ICONS = {
  '': LayoutGrid,
  concert: Music,
  comedy: Mic2,
  sports: Trophy,
  theatre: Drama,
  conference: Users,
  festival: Sparkles,
  workshop: GraduationCap
};

function datePresetValue(applied, now) {
  if (!applied.from && !applied.to) return '';
  const today = istDate(now);
  const tomorrow = istDate(now, 1);
  const weekend = weekendRange(now);
  if (applied.from === today && applied.to === today) return 'today';
  if (applied.from === tomorrow && applied.to === tomorrow) return 'tomorrow';
  if (applied.from === weekend.from && applied.to === weekend.to) return 'weekend';
  return 'custom';
}

function FiltersModalBody({ applied, currentQuery, currentTotal, venues, cities, onApply }) {
  const [draft, setDraft] = useState(applied);
  const [previewTotal, setPreviewTotal] = useState(currentTotal);
  const errors = filterErrors(draft);
  const hasErrors = Object.keys(errors).length > 0;

  useEffect(() => {
    if (hasErrors) return undefined;
    const next = new URLSearchParams();
    if (currentQuery) next.set('q', currentQuery);
    FILTER_KEYS.forEach((key) => {
      if (draft[key]) next.set(key, draft[key]);
    });
    next.set('limit', '1');
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      eventApi
        .search(next.toString(), controller.signal)
        .then((res) => setPreviewTotal(res.total))
        .catch(() => {});
    }, 150);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [draft, currentQuery, hasErrors]);

  const countLabel =
    typeof previewTotal === 'number' ? `Show ${previewTotal} event${previewTotal === 1 ? '' : 's'}` : 'Show results';

  return (
    <>
      <FilterPanel
        value={draft}
        errors={errors}
        venues={venues}
        cities={cities}
        onChange={(patch) => setDraft({ ...draft, ...patch })}
      />
      <div className="mt-6 grid grid-cols-[1fr_1.45fr] gap-3">
        <button
          type="button"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.04] text-sm font-semibold text-white transition hover:bg-white/[0.08]"
          onClick={() => setDraft(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])))}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Reset
        </button>
        <button
          type="button"
          className="inline-flex h-12 items-center justify-center rounded-xl bg-[#ff525b] px-4 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d] disabled:pointer-events-none disabled:opacity-45"
          disabled={hasErrors}
          onClick={() => onApply(draft)}
        >
          {countLabel}
        </button>
      </div>
    </>
  );
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const filterSheet = useHistoryModal('filters');
  const featuredBooking = useHistoryModal('featured');
  const lastFeatured = useRef(null);
  const query = params.toString();
  const applied = readFilters(params);

  const update = (patch, { push = false } = {}) => {
    const next = new URLSearchParams(window.location.search);
    if (!('page' in patch)) next.delete('page');
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: !push, preventScrollReset: !push });
  };
  const clearAll = () => update(Object.fromEntries(['q', ...FILTER_KEYS].map((key) => [key, ''])));

  const results = useResource((signal) => eventApi.search(query, signal), query, { refreshMs: 15000 });
  const featured = useResource((signal) => eventApi.search('limit=10&sort=dateAsc', signal), 'featured', { refreshMs: 15000 });
  const venueList = useResource((signal) => eventApi.venues(signal), 'venues');

  const venues = venueList.data?.venues ?? [];
  const cities = venueList.data?.cities ?? [];
  const chips = activeChips(applied);
  const data = results.data;
  const featuredEvents = featured.data?.events ?? [];
  const filtered = chips.length > 0 || params.has('q');
  const currentDatePreset = datePresetValue(applied, serverNow());

  const featuredMatch = featuredEvents.find((event) => event.id === featuredBooking.target);
  if (featuredMatch) lastFeatured.current = featuredMatch;
  const selectedFeatured = lastFeatured.current?.id === featuredBooking.target ? lastFeatured.current : featuredMatch;

  const refreshAll = () => {
    results.refresh();
    featured.refresh();
  };

  const handleDatePreset = (preset) => {
    const now = serverNow();
    if (preset === '') update({ from: '', to: '' });
    else if (preset === 'today') update({ from: istDate(now), to: istDate(now) });
    else if (preset === 'tomorrow') update({ from: istDate(now, 1), to: istDate(now, 1) });
    else if (preset === 'weekend') update(weekendRange(now));
    else if (preset === 'custom') filterSheet.open();
  };

  return (
    <>
      <FeaturedCarousel
        events={featuredEvents}
        loading={featured.loading}
        onBook={(event) => featuredBooking.open(event.id)}
      />

      <div className="mt-4 lg:hidden">
        <SearchBar
          value={params.get('q') ?? ''}
          loading={results.loading}
          onSearch={(q) => update({ q })}
          onOpenFilters={() => filterSheet.open()}
        />
      </div>

      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">Explore events</h1>
            <p className="text-xs font-medium text-white/45 sm:text-sm" aria-live="polite">
              {data ? `${data.total} event${data.total === 1 ? '' : 's'}` : 'Looking for events…'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <DateMenu value={currentDatePreset} onSelect={handleDatePreset} />

            <button
              type="button"
              onClick={() => filterSheet.open()}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition sm:text-sm ${
                chips.length > 0
                  ? 'border-[#ff525b]/70 bg-[#ff525b]/[0.12] text-white'
                  : 'border-white/[0.12] bg-white/[0.04] text-white/85 hover:border-white/25 hover:bg-white/[0.08]'
              }`}
            >
              <SlidersHorizontal size={14} className={chips.length > 0 ? 'text-[#ff5a63]' : 'text-white/65'} aria-hidden="true" />
              <span>Filters</span>
              {chips.length > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff525b] px-1.5 text-[11px] font-bold text-white">
                  {chips.length}
                </span>
              )}
            </button>

            <SortMenu value={params.get('sort') ?? 'dateAsc'} onChange={(sort) => update({ sort })} />
          </div>
        </div>

        <div className="-mx-4 mt-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
          {[{ value: '', label: 'All events' }, ...CATEGORIES].map(({ value, label }) => {
            const Icon = CATEGORY_ICONS[value] ?? LayoutGrid;
            const active = applied.category === value;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => update({ category: value })}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'border-[#ff525b] bg-[#ff525b] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(255,82,91,0.65)]'
                    : 'border-white/10 bg-white/[0.04] text-white/75 hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <AnimatePresence>
              {chips.map((chip) => (
                <motion.button
                  key={chip.label}
                  type="button"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/85 transition hover:bg-white/[0.12]"
                  aria-label={`Remove filter ${chip.label}`}
                  onClick={() => update(Object.fromEntries(chip.keys.map((key) => [key, ''])))}
                >
                  {chip.label} <X size={13} />
                </motion.button>
              ))}
            </AnimatePresence>
            <button type="button" className="ml-1 text-xs font-bold text-[#ff5a63] hover:text-[#ff7880]" onClick={clearAll}>
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-6">
          {results.error && (
            <ErrorState error={results.error} onRetry={results.reload}>
              {filtered && (
                <button type="button" className="btn-ghost" onClick={clearAll}>
                  Clear filters
                </button>
              )}
            </ErrorState>
          )}
          {!data && results.loading && <GridSkeleton />}
          {data && data.total === 0 && (
            <EmptyState
              icon={SearchX}
              title={filtered ? 'No matching events' : 'No upcoming events'}
              message={filtered ? 'Try a different search or remove some filters.' : 'Check back soon for new shows.'}
            >
              {data.suggestion && (
                <button type="button" className="btn-primary" onClick={() => update({ q: data.suggestion })}>
                  Did you mean “{data.suggestion}”?
                </button>
              )}
              {filtered && (
                <button type="button" className="btn-ghost" onClick={clearAll}>
                  Clear filters
                </button>
              )}
            </EmptyState>
          )}
          {data && data.total > 0 && (
            <div className={`transition-opacity ${results.loading ? 'opacity-50' : ''}`}>
              <EventGrid events={data.events} onRefresh={refreshAll} />
              <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => update({ page: String(page) }, { push: true })} />
            </div>
          )}
        </div>
      </section>

      <Modal open={filterSheet.isOpen} title="Filters" titleIcon={SlidersHorizontal} onClose={filterSheet.close}>
        <FiltersModalBody
          applied={applied}
          currentQuery={params.get('q') ?? ''}
          currentTotal={data?.total}
          venues={venues}
          cities={cities}
          onApply={(next) => {
            update(next);
            filterSheet.close();
          }}
        />
      </Modal>

      <BookingModal
        open={featuredBooking.isOpen && Boolean(selectedFeatured)}
        event={selectedFeatured}
        onClose={featuredBooking.close}
        onRefresh={refreshAll}
      />
    </>
  );
}
