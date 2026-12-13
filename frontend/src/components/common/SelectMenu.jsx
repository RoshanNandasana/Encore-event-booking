import { Check, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { useDismissible } from '../../hooks/useDismissible.js';

export default function SelectMenu({
  label,
  value,
  options,
  icon: Icon,
  ariaLabel,
  error,
  fullWidth = false,
  align = 'right',
  highlightWhenSet = true,
  onChange
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useDismissible(open, () => setOpen(false));
  const selectedOption = options.find((option) => option.value === value) ?? options[0];
  const isSet = highlightWhenSet && Boolean(value);

  return (
    <div className={`relative ${fullWidth ? 'w-full' : ''}`} ref={ref}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-white sm:text-sm">
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 text-xs font-medium transition sm:text-sm ${
          fullWidth ? 'h-11 w-full' : 'h-10'
        } ${
          error
            ? 'border-coral-500 bg-white/[0.04] text-white'
            : open || isSet
              ? 'border-[#ff525b]/70 bg-[#ff525b]/10 text-white'
              : 'border-white/[0.12] bg-white/[0.04] text-white/85 hover:border-white/25 hover:bg-white/[0.08]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {Icon && (
            <Icon
              size={15}
              className={`shrink-0 ${open || isSet ? 'text-[#ff5a63]' : 'text-white/55'}`}
              aria-hidden="true"
            />
          )}
          <span className="truncate">{selectedOption?.label ?? ''}</span>
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 transition-transform ${open ? 'rotate-180 text-[#ff5a63]' : 'text-white/55'}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel ?? label}
          className={`absolute z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#141217] p-1.5 shadow-2xl ${
            fullWidth ? 'left-0 right-0' : align === 'left' ? 'left-0 min-w-[13rem]' : 'right-0 min-w-[13rem]'
          }`}
        >
          {options.map((option) => {
            const OptionIcon = option.icon;
            const selected = option.value === value;
            return (
              <button
                key={`${option.value}-${option.label}`}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setOpen(false);
                  onChange(option.value);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                  selected
                    ? 'bg-[#ff525b]/15 font-semibold text-[#ff5a63]'
                    : 'text-white/85 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {OptionIcon && (
                    <OptionIcon
                      size={15}
                      className={`shrink-0 ${selected ? 'text-[#ff5a63]' : 'text-white/60'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{option.label}</span>
                </span>
                {selected && <Check size={15} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
      {error && <p className="mt-1.5 text-xs font-medium text-coral-400">{error}</p>}
    </div>
  );
}
