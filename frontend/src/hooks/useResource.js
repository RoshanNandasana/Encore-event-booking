import { useCallback, useEffect, useRef, useState } from 'react';

export function useResource(load, key, { refreshMs } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const loader = useRef(load);
  const active = useRef(null);
  loader.current = load;

  const run = useCallback(async (silent) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    if (!silent) setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await loader.current(controller.signal);
      if (!controller.signal.aborted) setState({ data, error: null, loading: false });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState((current) =>
        silent && current.data && error.status !== 404
          ? { ...current, loading: false }
          : { data: null, error, loading: false }
      );
    }
  }, []);

  useEffect(() => {
    run(false);
    return () => active.current?.abort();
  }, [key, run]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') run(true);
    };
    const timer = refreshMs ? setInterval(refresh, refreshMs) : null;
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [refreshMs, run]);

  const reload = useCallback(() => run(false), [run]);
  const refresh = useCallback(() => run(true), [run]);

  return { ...state, reload, refresh };
}
