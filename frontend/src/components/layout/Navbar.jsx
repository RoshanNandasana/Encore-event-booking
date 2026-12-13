import { motion } from 'framer-motion';
import { ChevronDown, LogOut, MapPin, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { eventApi } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDismissible } from '../../hooks/useDismissible.js';
import EncoreMark from '../common/EncoreMark.jsx';
import SelectMenu from '../common/SelectMenu.jsx';
import { navItems } from './navItems.js';
import './Navbar.css';

const normalize = (value) => value.replace(/\s+/g, ' ').trim();

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const isHome = pathname === '/';

  const urlQuery = isHome ? params.get('q') ?? '' : '';
  const urlCity = isHome ? params.get('city') ?? '' : '';
  const [text, setText] = useState(urlQuery);
  const committed = useRef(urlQuery);
  const [cities, setCities] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useDismissible(menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    const controller = new AbortController();
    eventApi
      .venues(controller.signal)
      .then((res) => setCities(res.cities ?? []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isHome) {
      committed.current = '';
      setText('');
      return;
    }
    if (urlQuery === committed.current) return;
    committed.current = urlQuery;
    setText(urlQuery);
  }, [isHome, urlQuery]);

  const applyHomeParam = (key, value) => {
    const clean = normalize(value);
    if (isHome) {
      const next = new URLSearchParams(window.location.search);
      next.delete('page');
      if (clean) next.set(key, clean);
      else next.delete(key);
      setParams(next, { replace: true, preventScrollReset: true });
    } else {
      const next = new URLSearchParams();
      if (clean) next.set(key, clean);
      const query = next.toString();
      navigate(query ? `/?${query}` : '/');
    }
  };

  useEffect(() => {
    if (!isHome) return undefined;
    const timer = window.setTimeout(() => {
      const clean = normalize(text);
      if (clean === committed.current) return;
      committed.current = clean;
      applyHomeParam('q', clean);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text, isHome]);

  const submitSearch = (event) => {
    event.preventDefault();
    const clean = normalize(text);
    committed.current = clean;
    applyHomeParam('q', clean);
  };

  const cityOptions = [
    { value: '', label: 'All cities', icon: MapPin },
    ...[...new Set([...cities, urlCity].filter(Boolean))].map((city) => ({ value: city, label: city }))
  ];

  return (
    <header className="navbar">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-7">
          <Link to="/" className="shrink-0">
            <EncoreMark />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navItems(isAdmin).map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => `navbar-link ${isActive ? 'navbar-link-active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{label}</span>
                    {isActive && <motion.span layoutId="nav-underline" className="navbar-underline" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <form
            role="search"
            onSubmit={submitSearch}
            className="hidden h-10 w-60 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 transition focus-within:border-[#ff525b] focus-within:bg-white/[0.08] lg:flex xl:w-72"
          >
            <Search size={15} className="shrink-0 text-white/45" aria-hidden="true" />
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={100}
              placeholder="Search events or venues"
              aria-label="Search events or venues"
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none sm:text-sm"
            />
            {text && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setText('');
                  committed.current = '';
                  applyHomeParam('q', '');
                }}
                className="flex h-6 w-6 items-center justify-center rounded-full text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X size={13} />
              </button>
            )}
          </form>

          <div className="hidden sm:block">
            <SelectMenu
              ariaLabel="Filter by city"
              icon={MapPin}
              value={urlCity}
              options={cityOptions}
              onChange={(city) => applyHomeParam('city', city)}
            />
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
              className="flex items-center gap-1.5 rounded-full p-1 transition hover:bg-white/[0.06]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ff525b] to-[#d93848] text-sm font-bold text-white shadow-sm">
                {user.name[0].toUpperCase()}
              </span>
              <ChevronDown size={14} className={`text-white/60 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-[#171419] p-2 shadow-2xl"
              >
                <div className="border-b border-white/10 px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                  <p className="truncate text-xs text-white/50">{user.email}</p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <LogOut size={15} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
