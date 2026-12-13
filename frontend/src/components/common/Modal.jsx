import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Modal.css';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select, textarea, a[href]';

function Dialog({ title, titleIcon: TitleIcon, ariaLabel, onClose, children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  const titleId = useId();
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab') return;
      const items = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && [first, panel.current].includes(document.activeElement)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => event.target === event.currentTarget && close.current()}
    >
      <motion.div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? ariaLabel : undefined}
        className="modal-panel"
        initial={{ y: 20, opacity: 0, scale: 0.985 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 12, opacity: 0, scale: 0.985 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {title ? (
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id={titleId} className="flex items-center gap-2.5 text-xl font-extrabold text-white">
              {TitleIcon && <TitleIcon size={20} className="text-[#ff525b]" aria-hidden="true" />}
              {title}
            </h2>
            <button
              type="button"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/75 transition hover:bg-white/15 hover:text-white"
              onClick={() => close.current()}
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/75 transition hover:bg-white/15 hover:text-white"
            onClick={() => close.current()}
            aria-label="Close dialog"
          >
            <X size={16} />
          </button>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Modal({ open, ...props }) {
  return createPortal(<AnimatePresence>{open && <Dialog {...props} />}</AnimatePresence>, document.body);
}
