import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { eventApi } from '../api/index.js';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EventGrid from '../components/events/EventGrid.jsx';
import GridSkeleton from '../components/events/GridSkeleton.jsx';
import { useResource } from '../hooks/useResource.js';

export default function Saved() {
  const { data, error, reload, refresh } = useResource((signal) => eventApi.saved(signal), 'saved', { refreshMs: 30000 });

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold">Saved events</h1>
      {error && <ErrorState error={error} onRetry={reload} />}
      {!error && !data && <GridSkeleton count={3} />}
      {data?.events.length === 0 && (
        <EmptyState icon={Heart} title="Nothing saved yet" message="Tap the heart on any event to keep it here.">
          <Link to="/" className="btn-primary">Explore events</Link>
        </EmptyState>
      )}
      {data?.events.length > 0 && <EventGrid events={data.events} onRefresh={refresh} />}
    </>
  );
}
