import { Armchair, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { eventApi } from '../../api/index.js';
import AddSeatsModal from '../../components/admin/AddSeatsModal.jsx';
import StatsCards from '../../components/admin/StatsCards.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchBar from '../../components/events/SearchBar.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useHistoryModal } from '../../hooks/useHistoryModal.js';
import { useNow } from '../../hooks/useNow.js';
import { useResource } from '../../hooks/useResource.js';
import { dateLabel, priceLabel, timeLabel } from '../../utils/format.js';

export default function AdminDashboard() {
  const [params, setParams] = useSearchParams();
  const notify = useToast();
  const now = useNow(10000);
  const seatsModal = useHistoryModal('seats');
  const deleteModal = useHistoryModal('delete');
  const [deleting, setDeleting] = useState(false);
  const query = new URLSearchParams({ ...Object.fromEntries(params), scope: 'all', sort: 'dateDesc', limit: '10' }).toString();
  const events = useResource((signal) => eventApi.search(query, signal), query, { refreshMs: 15000 });
  const stats = useResource((signal) => eventApi.stats(signal), 'stats', { refreshMs: 15000 });

  const update = (patch) => {
    const next = new URLSearchParams(window.location.search);
    if (!('page' in patch)) next.delete('page');
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const reloadAll = () => {
    events.refresh();
    stats.refresh();
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await eventApi.remove(deleteModal.target);
      notify('Event deleted');
    } catch (error) {
      notify(error.status === 404 ? 'Event unavailable' : error.message, 'error');
    } finally {
      setDeleting(false);
      deleteModal.close();
      reloadAll();
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Admin dashboard</h1>
        <Link to="/admin/events/new" className="btn-primary"><Plus size={18} /> New event</Link>
      </div>
      {stats.data && <StatsCards stats={stats.data} />}

      <div className="mt-8">
        <SearchBar value={params.get('q') ?? ''} loading={events.loading} onSearch={(q) => update({ q })} />
      </div>
      {events.error && <ErrorState error={events.error} onRetry={events.reload} />}
      {events.data?.total === 0 && <div className="mt-4"><EmptyState title="No events" message="Create one to get started." /></div>}
      <ul className="mt-4 space-y-3">
        {events.data?.events.map((event) => {
          const past = new Date(event.startsAt).getTime() <= now;
          return (
            <li key={event.id} className="panel flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="min-w-0 flex-1 basis-64">
                <Link to={`/events/${event.id}`} className="break-words font-bold">{event.name}</Link>
                <p className="text-xs text-white/55">{event.code} · {dateLabel(event.startsAt)}, {timeLabel(event.startsAt)} · {event.venue}</p>
                <p className="mt-1 text-xs font-semibold">
                  {priceLabel(event.price)} · {event.seatsAvailable}/{event.capacity} seats left {past && <span className="text-orange-300">· Past</span>}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="icon-btn" disabled={past} onClick={() => seatsModal.open(event.id)} aria-label={`Add seats to ${event.name}`}><Armchair size={18} /></button>
                <Link to={`/admin/events/${event.id}/edit`} className="icon-btn" aria-label={`Edit ${event.name}`}><Pencil size={18} /></Link>
                <button type="button" className="icon-btn" onClick={() => deleteModal.open(event.id)} aria-label={`Delete ${event.name}`}><Trash2 size={18} /></button>
              </div>
            </li>
          );
        })}
      </ul>
      {events.data && <Pagination page={events.data.page} totalPages={events.data.totalPages} onChange={(page) => update({ page: String(page) })} />}

      <AddSeatsModal open={seatsModal.isOpen} eventId={seatsModal.target} onClose={seatsModal.close} onDone={reloadAll} />
      <ConfirmDialog
        open={deleteModal.isOpen}
        title="Delete this event?"
        message="Events with confirmed bookings cannot be deleted. Booking history is always preserved."
        confirmLabel="Delete event"
        cancelLabel="Keep event"
        busy={deleting}
        onConfirm={remove}
        onClose={deleteModal.close}
      />
    </>
  );
}
