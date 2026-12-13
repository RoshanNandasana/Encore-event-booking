import { Outlet, ScrollRestoration } from 'react-router-dom';
import OfflineBanner from '../common/OfflineBanner.jsx';

export default function RootLayout() {
  return (
    <>
      <OfflineBanner />
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
