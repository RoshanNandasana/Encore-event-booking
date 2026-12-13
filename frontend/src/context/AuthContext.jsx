import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/index.js';
import { tokenStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: null, loading: Boolean(tokenStore.get()), reason: null, offline: false });

  const restore = useCallback(async () => {
    if (!tokenStore.get()) return setState({ user: null, loading: false, reason: null, offline: false });
    setState((current) => ({ ...current, loading: true, offline: false }));
    try {
      const { user } = await authApi.me();
      setState({ user, loading: false, reason: null, offline: false });
    } catch (error) {
      if (error.status === 401) tokenStore.clear();
      setState({ user: null, loading: false, reason: error.status === 401 ? 'expired' : null, offline: error.status !== 401 });
    }
  }, []);

  const end = useCallback((reason) => {
    tokenStore.clear();
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith('booking:'))
      .forEach((key) => sessionStorage.removeItem(key));
    setState({ user: null, loading: false, reason, offline: false });
  }, []);

  useEffect(() => {
    restore();
    const expire = () => end('expired');
    const sync = (event) => {
      if (event.key === 'encore.token') restore();
    };
    window.addEventListener('session-expired', expire);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('session-expired', expire);
      window.removeEventListener('storage', sync);
    };
  }, [restore, end]);

  const value = useMemo(() => {
    const start = async (call) => {
      const { token, user } = await call;
      tokenStore.set(token);
      setState({ user, loading: false, reason: null, offline: false });
    };
    return {
      ...state,
      isAdmin: state.user?.role === 'admin',
      login: (body) => start(authApi.login(body)),
      register: (body) => start(authApi.register(body)),
      logout: () => end('logout'),
      restore
    };
  }, [state, restore, end]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
