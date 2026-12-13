import { Building2, Calendar, Check, LayoutGrid, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { serverNow } from '../../api/client.js';
import { CATEGORIES } from '../../utils/filters.js';
import { istDate, weekendRange } from '../../utils/format.js';
import SelectMenu from '../common/SelectMenu.jsx';
import './FilterPanel.css';

const SLIDER_MAX = 5000;
const SLIDER_STEP = 50;

const quickRanges = () => {
  const now = serverNow();
  return [
    { label: 'Any date', from: '', to: '' },
    { label: 'Today', from: istDate(now), to: istDate(now) },
    { label: 'Tomorrow', from: istDate(now, 1), to: istDate(now, 1) },
    { label: 'This weekend', ...weekendRange(now) }
  ];
};

function DateBox({ label, value, error, onChange }) {
  const [focused, setFocused] = useState(false);
  const showDate = focused || Boolean(value);

  return (
    <div className="relative">
      <Calendar
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50"
      />
      <input
        type={showDate ? 'date' : 'text'}
        aria-label={label}
        placeholder={label}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => onChange(event.target.value)}
        className={`h-11 w-full rounded-xl border bg-white/[0.04] pl-10 pr-3 text-xs text-white placeholder:text-white/55 transition focus:border-[#ff525b] focus:bg-white/[0.07] focus:outline-none sm:text-sm ${
          error ? 'border-coral-500' : 'border-white/[0.12]'
        }`}
      />
    </div>
  );
}

export default function FilterPanel({ value, errors, venues, cities = [], onChange }) {
  const ranges = quickRanges();
  const minVal = value.minPrice === '' ? 0 : Math.min(SLIDER_MAX, Math.max(0, Number(value.minPrice) || 0));
  const maxVal = value.maxPrice === '' ? SLIDER_MAX : Math.min(SLIDER_MAX, Math.max(0, Number(value.maxPrice) || 0));
  const leftPct = (Math.min(minVal, maxVal) / SLIDER_MAX) * 100;
  const rightPct = 100 - (Math.max(minVal, maxVal) / SLIDER_MAX) * 100;
  const availableOnly = value.available === 'true';

  const categoryOptions = [{ value: '', label: 'All categories' }, ...CATEGORIES];
  const cityOptions = [
    { value: '', label: 'All cities' },
    ...[...new Set([...cities, value.city].filter(Boolean))].map((city) => ({ value: city, label: city }))
  ];
  const venueOptions = [
    { value: '', label: 'All venues' },
    ...[...new Set([...venues, value.venue].filter(Boolean))].map((venue) => ({ value: venue, label: venue }))
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2.5 text-xs font-semibold text-white sm:text-sm">Date</p>
        <div className="flex flex-wrap gap-2">
          {ranges.map(({ label, from, to }) => {
            const active = value.from === from && value.to === to;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ from, to })}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition ${
                  active
                    ? 'border-[#ff525b]/70 bg-[#ff525b]/[0.12] font-semibold text-[#ff5a63]'
                    : 'border-white/[0.12] bg-white/[0.03] text-white/80 hover:border-white/25 hover:text-white'
                }`}
              >
                {active && <Check size={13} strokeWidth={2.5} aria-hidden="true" />}
                {label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <DateBox label="From date" value={value.from} error={errors.from} onChange={(from) => onChange({ from })} />
          <DateBox label="To date" value={value.to} error={errors.to} onChange={(to) => onChange({ to })} />
        </div>
        {errors.to && <p className="mt-1.5 text-xs font-medium text-coral-400">{errors.to}</p>}
      </div>

      <SelectMenu
        label="Category"
        icon={LayoutGrid}
        fullWidth
        align="left"
        value={value.category}
        options={categoryOptions}
        onChange={(category) => onChange({ category })}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectMenu
          label="City"
          icon={MapPin}
          fullWidth
          align="left"
          value={value.city}
          options={cityOptions}
          onChange={(city) => onChange({ city })}
        />
        <SelectMenu
          label="Venue"
          icon={Building2}
          fullWidth
          align="left"
          value={value.venue}
          options={venueOptions}
          onChange={(venue) => onChange({ venue })}
        />
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold text-white sm:text-sm">Price range</p>
        <div className="price-slider">
          <div className="price-slider-track">
            <div className="price-slider-fill" style={{ left: `${leftPct}%`, right: `${rightPct}%` }} />
          </div>
          <input
            type="range"
            aria-label="Minimum price slider"
            min={0}
            max={SLIDER_MAX}
            step={SLIDER_STEP}
            value={minVal}
            onChange={(event) => {
              const next = Math.min(Number(event.target.value), maxVal);
              onChange({ minPrice: next === 0 ? '' : String(next) });
            }}
            className="price-slider-input"
          />
          <input
            type="range"
            aria-label="Maximum price slider"
            min={0}
            max={SLIDER_MAX}
            step={SLIDER_STEP}
            value={maxVal}
            onChange={(event) => {
              const next = Math.max(Number(event.target.value), minVal);
              onChange({ maxPrice: next >= SLIDER_MAX ? '' : String(next) });
            }}
            className="price-slider-input"
          />
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-3">
          <label className={`block rounded-xl border bg-white/[0.04] px-3.5 py-2 transition focus-within:border-[#ff525b] ${errors.minPrice ? 'border-coral-500' : 'border-white/[0.12]'}`}>
            <span className="block text-[11px] text-white/45">Min price</span>
            <div className="mt-0.5 flex items-center gap-0.5 text-sm font-semibold text-white">
              <span>₹</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                aria-label="Min price (₹)"
                placeholder="0"
                value={value.minPrice}
                onChange={(event) => onChange({ minPrice: event.target.value })}
                className="w-full bg-transparent text-white placeholder:text-white/80 focus:outline-none"
              />
            </div>
          </label>
          <label className={`block rounded-xl border bg-white/[0.04] px-3.5 py-2 transition focus-within:border-[#ff525b] ${errors.maxPrice ? 'border-coral-500' : 'border-white/[0.12]'}`}>
            <span className="block text-[11px] text-white/45">Max price</span>
            <div className="mt-0.5 flex items-center gap-0.5 text-sm font-semibold text-white">
              <span>₹</span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                aria-label="Max price (₹)"
                placeholder="5,000+"
                value={value.maxPrice}
                onChange={(event) => onChange({ maxPrice: event.target.value })}
                className="w-full bg-transparent text-white placeholder:text-white/80 focus:outline-none"
              />
            </div>
          </label>
        </div>
        {(errors.minPrice || errors.maxPrice) && (
          <p className="mt-1.5 text-xs font-medium text-coral-400">{errors.minPrice || errors.maxPrice}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <span className="flex items-center gap-2.5 text-sm font-medium text-white">
          <Ticket size={17} className="text-white/60" aria-hidden="true" />
          Available tickets only
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={availableOnly}
          aria-label="Available tickets only"
          onClick={() => onChange({ available: availableOnly ? '' : 'true' })}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
            availableOnly ? 'bg-[#ff525b]' : 'bg-white/20'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              availableOnly ? 'translate-x-[22px]' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
