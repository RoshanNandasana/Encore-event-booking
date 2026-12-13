import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Spinner from '../common/Spinner.jsx';
import './SearchBar.css';

const normalize = (text) => text.replace(/\s+/g, ' ').trim();

export default function SearchBar({ value, loading, onSearch, onOpenFilters }) {
  const [text, setText] = useState(value);
  const committed = useRef(value);
  const search = useRef(onSearch);
  search.current = onSearch;

  const commit = (next) => {
    const clean = normalize(next);
    if (clean === committed.current) return;
    committed.current = clean;
    search.current(clean);
  };

  useEffect(() => {
    if (value === committed.current) return;
    committed.current = value;
    setText(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => commit(text), 300);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <form
      role="search"
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault();
        commit(text);
      }}
    >
      <Search size={20} className="shrink-0 text-white/60" />
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={100}
        placeholder="Search events, venues or cities"
        aria-label="Search events"
        enterKeyHint="search"
      />
      {loading && <Spinner />}
      {text && (
        <button
          type="button"
          className="icon-btn !h-9 !w-9"
          aria-label="Clear search"
          onClick={() => {
            setText('');
            commit('');
          }}
        >
          <X size={16} />
        </button>
      )}
      {onOpenFilters && (
        <button type="button" className="icon-btn lg:!hidden" onClick={onOpenFilters} aria-label="Open filters">
          <SlidersHorizontal size={18} />
        </button>
      )}
    </form>
  );
}
