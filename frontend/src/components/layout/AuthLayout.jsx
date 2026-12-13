import { Headphones } from 'lucide-react';
import { useEffect, useState } from 'react';
import EncoreMark from '../common/EncoreMark.jsx';
import Modal from '../common/Modal.jsx';
import './Auth.css';

const AUTOPLAY_DELAY_MS = 3000;

const CAROUSEL_SLIDES = [
  { src: '/Images/Coral1.png', alt: 'Your next great night starts here.' },
  { src: '/Images/Coral2.png', alt: 'Some moments need a crowd.' },
  { src: '/Images/Coral3.png', alt: 'Laugh louder together.' }
];

const INFO_DIALOGS = {
  help: {
    title: 'Help center',
    body: 'Sign in with your Encore account to browse upcoming shows, check live seat availability, and download QR tickets. For booking changes or account assistance, contact support@encore.events.'
  },
  privacy: {
    title: 'Privacy policy',
    body: 'Encore stores your name, email address, saved events, and ticket bookings solely to manage event access and bookings. Passwords are encrypted and never shared with third parties.'
  },
  terms: {
    title: 'Terms of use',
    body: 'Tickets are issued per account and verified at the venue via QR code. Cancellations are allowed before an event starts in accordance with event availability.'
  }
};

export default function AuthLayout({ title, subtitle, children }) {
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: null });
  const [dialogKey, setDialogKey] = useState(null);

  const goTo = (nextIndex) => {
    setSlide((state) => (state.active === nextIndex ? state : { active: nextIndex, prev: state.active }));
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSlide((state) => ({
        active: (state.active + 1) % CAROUSEL_SLIDES.length,
        prev: state.active
      }));
    }, AUTOPLAY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  const activeDialog = dialogKey ? INFO_DIALOGS[dialogKey] : null;

  return (
    <main className="auth-shell">
      <section className="auth-hero" aria-label="Featured live events">
        {CAROUSEL_SLIDES.map((slide, index) => {
          const isActive = index === active;
          const isPrev = index === prev;
          return (
            <img
              key={isActive ? `${slide.src}-active` : slide.src}
              src={slide.src}
              alt={slide.alt}
              loading="eager"
              decoding="async"
              className={`auth-slide ${isActive ? 'auth-slide-active' : isPrev ? 'auth-slide-prev' : ''}`}
            />
          );
        })}
        <div className="auth-hero-scrim" />

        <div className="absolute left-6 top-6 z-10 lg:left-10 lg:top-8">
          <EncoreMark size="lg" />
        </div>

        <div className="absolute bottom-5 left-6 z-10 flex items-center gap-2 lg:bottom-8 lg:left-10" role="tablist" aria-label="Hero slides">
          {CAROUSEL_SLIDES.map((slide, index) => {
            const selected = index === active;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Slide ${index + 1}: ${slide.alt}`}
                onClick={() => goTo(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  selected ? 'w-7 bg-[#ff525b]' : 'w-1.5 bg-white/85 hover:bg-white'
                }`}
              />
            );
          })}
        </div>
      </section>

      <section className="auth-panel">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setDialogKey('help')}
            className="inline-flex items-center gap-2 text-xs font-medium text-white/80 transition hover:text-white sm:text-sm"
          >
            <Headphones size={16} />
            Help center
          </button>
        </div>

        <div className="mx-auto my-auto w-full max-w-[380px] py-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-[34px]">{title}</h1>
          <p className="mt-1.5 text-sm text-white/60">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>

        <footer className="flex items-center justify-center gap-2 text-xs text-white/40">
          <button type="button" onClick={() => setDialogKey('privacy')} className="transition hover:text-white/75">
            Privacy policy
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" onClick={() => setDialogKey('terms')} className="transition hover:text-white/75">
            Terms of use
          </button>
        </footer>
      </section>

      <Modal open={Boolean(activeDialog)} title={activeDialog?.title ?? ''} onClose={() => setDialogKey(null)}>
        <p className="text-sm leading-relaxed text-white/75">{activeDialog?.body}</p>
      </Modal>
    </main>
  );
}
