import { ArrowUpDown, LayoutGrid } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { bookingApi } from '../api/index.js';
import BookingCard from '../components/bookings/BookingCard.jsx';
import CancelBookingDialog from '../components/bookings/CancelBookingDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import Pagination from '../components/common/Pagination.jsx';
import SelectMenu from '../components/common/SelectMenu.jsx';
import { useHistoryModal } from '../hooks/useHistoryModal.js';
import { useResource } from '../hooks/useResource.js';
import { CATEGORIES } from '../utils/filters.js';

const TABS = ['upcoming', 'past', 'cancelled'];

const BOOKING_SORTS = [
  { value: 'bookedDesc', label: 'Recently booked' },
  { value: 'bookedAsc', label: 'Oldest booking' },
  { value: 'dateAsc', label: 'Event date: earliest' },
  { value: 'dateDesc', label: 'Event date: latest' }
];

export default function MyBookings() {
  const [params, setParams] = useSearchParams();
  const cancel = useHistoryModal('cancel');
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'upcoming';
  const query = new URLSearchParams({ ...Object.fromEntries(params), tab }).toString();
  const { data, error, loading, reload } = useResource((signal) => bookingApi.mine(query, signal), query, { refreshMs: 30000 });

  const update = (patch) => {
    const next = new URLSearchParams(params);
    if (!('page' in patch)) next.delete('page');
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const categoryOptions = [{ value: '', label: 'All categories' }, ...CATEGORIES];

  return (
    <>
      <h1 className="mb-6 text-3xl font-extrabold">My bookings</h1>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="tablist">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              className={`chip capitalize ${tab === name ? 'chip-active' : ''}`}
              onClick={() => update({ tab: name })}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <SelectMenu
            ariaLabel="Filter by category"
            icon={LayoutGrid}
            value={params.get('category') ?? ''}
            options={categoryOptions}
            onChange={(category) => update({ category })}
          />
          <SelectMenu
            ariaLabel="Sort bookings"
            icon={ArrowUpDown}
            value={params.get('sort') ?? 'bookedDesc'}
            options={BOOKING_SORTS}
            highlightWhenSet={false}
            onChange={(sort) => update({ sort })}
          />
        </div>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((key) => (
            <div key={key} className="skeleton h-40 !rounded-[24px]" />
          ))}
        </div>
      )}
      {data?.total === 0 && (
        <EmptyState title={`No ${tab} bookings`} message="Once you book an event it will show up here.">
          <Link to="/" className="btn-primary">
            Explore events
          </Link>
        </EmptyState>
      )}
      {data?.total > 0 && (
        <div className={`space-y-4 ${loading ? 'opacity-50' : ''}`}>
          {data.bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={(item) => cancel.open(item.id)} />
          ))}
          <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => update({ page: String(page) })} />
        </div>
      )}
      <CancelBookingDialog open={cancel.isOpen} bookingId={cancel.target} onClose={cancel.close} onDone={reload} />
    </>
  );
}
