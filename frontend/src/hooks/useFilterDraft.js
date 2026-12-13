import { useEffect, useRef, useState } from 'react';
import { filterErrors } from '../utils/filters.js';

export function useFilterDraft(applied, onApply) {
  const [draft, setDraft] = useState(applied);
  const timer = useRef(null);
  const appliedKey = JSON.stringify(applied);

  useEffect(() => {
    clearTimeout(timer.current);
    setDraft(applied);
  }, [appliedKey]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (patch) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    clearTimeout(timer.current);
    if (!Object.keys(filterErrors(next)).length) timer.current = setTimeout(() => onApply(next), 350);
  };

  return { draft, errors: filterErrors(draft), change };
}
