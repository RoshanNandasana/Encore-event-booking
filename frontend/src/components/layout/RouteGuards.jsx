import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Forbidden from '../../pages/Forbidden.jsx';
import ErrorState from '../common/ErrorState.jsx';
import Spinner from '../common/Spinner.jsx';

const FullScreen = ({ children }) => <div className="flex min-h-screen items-center justify-center p-4">{children}</div>;

export function ProtectedRoute() {
  const { user, loading, reason, offline, restore } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreen><Spinner size={36} /></FullScreen>;
  if (offline) {
    return (
      <FullScreen>
        <ErrorState error={{ message: 'The server is unavailable right now.' }} onRetry={restore} />
      </FullScreen>
    );
  }
  if (!user) {
    const state = reason === 'logout' ? null : { from: location.pathname + location.search, expired: reason === 'expired' };
    return <Navigate to="/login" replace state={state} />;
  }
  return <Outlet />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreen><Spinner size={36} /></FullScreen>;
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
}

export function AdminRoute() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Forbidden />;
}
