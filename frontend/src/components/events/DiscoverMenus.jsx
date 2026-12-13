import {
  ArrowUpDown,
  Calendar,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronRight,
  Coffee,
  Sun,
  Sunrise
} from 'lucide-react';
import { useState } from 'react';
import { useDismissible } from '../../hooks/useDismissible.js';

const DATE_OPTIONS = [
  { value: '', label: 'Any date', icon: Calendar },
  { value: 'today', label: 'Today', icon: Sun },
  { value: 'tomorrow', label: 'Tomorrow', icon: Sunrise },
  { value: 'weekend', label: 'This weekend', icon: Coffee }
];

const DATE_LABELS = {
  '': 'Any date',
  today: 'Today',
  tomorrow: 'Tomorrow',
  weekend: 'This weekend',
  custom: 'Custom range'
};

export function DateMenu({ value, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useDismissible(open, () => setOpen(false));
  const active = Boolean(value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Filter by date"
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition sm:text-sm ${
          open || active
            ? 'border-[#ff525b]/70 bg-[#ff525b]/10 text-white'
            : 'border-white/[0.12] bg-white/[0.04] text-white/85 hover:border-white/25 hover:bg-white/[0.08]'
        }`}
      >
        <Calendar size={14} className={open || active ? 'text-[#ff5a63]' : 'text-white/55'} aria-hidden="true" />
        <span>{DATE_LABELS[value] ?? 'Any date'}</span>
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? 'rotate-180 text-[#ff5a63]' : 'text-white/55'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-white/[0.12] bg-[#141217] p-1.5 shadow-2xl"
        >
          {DATE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = value === option.value;
            return (
              <button
                key={option.label}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setOpen(false);
                  onSelect(option.value);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  selected
                    ? 'bg-[#ff525b]/15 font-semibold text-[#ff5a63]'
                    : 'text-white/85 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={16} className={selected ? 'text-[#ff5a63]' : 'text-white/65'} aria-hidden="true" />
                  {option.label}
                </span>
                {selected && <Check size={15} strokeWidth={2.5} aria-hidden="true" />}
              </button>
            );
          })}
          <div className="my-1.5 border-t border-white/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSelect('custom');
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
              value === 'custom'
                ? 'bg-[#ff525b]/15 font-semibold text-[#ff5a63]'
                : 'text-white/85 hover:bg-white/[0.07] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <CalendarRange size={16} className="text-white/65" aria-hidden="true" />
              Custom range
            </span>
            <ChevronRight size={15} className="text-white/45" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function SignalBarsIcon({ ascending = true, className = '' }) {
  const heights = ascending ? [4, 7, 10, 13] : [13, 10, 7, 4];
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      {heights.map((height, index) => (
        <rect key={index} x={1 + index * 3.7} y={14 - height} width="2.2" height={height} rx="1" />
      ))}
    </svg>
  );
}

const SORT_LABELS = {
  dateAsc: 'Earliest first',
  dateDesc: 'Latest first',
  priceAsc: 'Low to high',
  priceDesc: 'High to low'
};

export function SortMenu({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useDismissible(open, () => setOpen(false));
  const active = value !== 'dateAsc';

  const renderItem = (optionValue, label, icon) => {
    const selected = value === optionValue;
    return (
      <button
        key={optionValue}
        type="button"
        role="menuitemradio"
        aria-checked={selected}
        onClick={() => {
          setOpen(false);
          onChange(optionValue);
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
          selected
            ? 'bg-[#ff525b]/15 font-semibold text-[#ff5a63]'
            : 'text-white/85 hover:bg-white/[0.07] hover:text-white'
        }`}
      >
        <span className="flex items-center gap-2.5">
          {icon(selected)}
          {label}
        </span>
        {selected && <Check size={15} strokeWidth={2.5} aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Sort events"
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition sm:text-sm ${
          open || active
            ? 'border-[#ff525b]/70 bg-[#ff525b]/10 text-white'
            : 'border-white/[0.12] bg-white/[0.04] text-white/85 hover:border-white/25 hover:bg-white/[0.08]'
        }`}
      >
        <ArrowUpDown size={14} className={open || active ? 'text-[#ff5a63]' : 'text-white/55'} aria-hidden="true" />
        <span>{active ? SORT_LABELS[value] : 'Sort by'}</span>
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? 'rotate-180 text-[#ff5a63]' : 'text-white/55'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-white/[0.12] bg-[#141217] p-1.5 shadow-2xl"
        >
          <p className="px-3 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">Date</p>
          {renderItem('dateAsc', 'Earliest first', (sel) => (
            <Calendar size={15} className={sel ? 'text-[#ff5a63]' : 'text-white/65'} aria-hidden="true" />
          ))}
          {renderItem('dateDesc', 'Latest first', (sel) => (
            <Calendar size={15} className={sel ? 'text-[#ff5a63]' : 'text-white/65'} aria-hidden="true" />
          ))}
          <div className="my-1.5 border-t border-white/10" />
          <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">Price</p>
          {renderItem('priceAsc', 'Low to high', (sel) => (
            <SignalBarsIcon ascending className={sel ? 'text-[#ff5a63]' : 'text-white/65'} />
          ))}
          {renderItem('priceDesc', 'High to low', (sel) => (
            <SignalBarsIcon ascending={false} className={sel ? 'text-[#ff5a63]' : 'text-white/65'} />
          ))}
        </div>
      )}
    </div>
  );
}
