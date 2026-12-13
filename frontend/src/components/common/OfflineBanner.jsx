import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (online) return null;
  return (
    <div role="alert" className="sticky top-0 z-50 bg-orange-500 px-4 py-2 text-center text-sm font-semibold text-ink">
      You are offline. Changes cannot be saved until you reconnect.
    </div>
  );
}
