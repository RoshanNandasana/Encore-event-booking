import { CalendarPlus, ChevronLeft, Download, ImageDown } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { bookingApi } from '../api/index.js';
import CancelBookingDialog from '../components/bookings/CancelBookingDialog.jsx';
import TicketStub from '../components/bookings/TicketStub.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useHistoryModal } from '../hooks/useHistoryModal.js';
import { useResource } from '../hooks/useResource.js';
import { downloadCalendar, downloadImage, downloadPdf } from '../utils/downloads.js';
import Forbidden from './Forbidden.jsx';
import NotFound from './NotFound.jsx';

export default function TicketPage() {
  const { id } = useParams();
  const notify = useToast();
  const cancel = useHistoryModal('cancel');
  const { data, error, reload } = useResource((signal) => bookingApi.get(id, signal), id, { refreshMs: 30000 });

  if (error?.status === 403) return <Forbidden />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (data?.booking.id !== id) return <div className="skeleton mx-auto h-[24rem] max-w-5xl !rounded-[22px]" />;

  const { booking } = data;
  const confirmed = booking.status === 'confirmed';
  const run = (action) => async () => {
    try {
      await action(booking);
    } catch {
      notify('Could not create the file', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-1">
      <div className="mb-5">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-white/75 transition hover:text-white"
        >
          <ChevronLeft size={16} />
          My bookings
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-[34px]">Your ticket</h1>
      </div>

      <TicketStub booking={booking} />

      {booking.eventChanged && (
        <p className="mt-4 text-center text-sm text-orange-300">
          Event details have changed. This ticket shows the latest information.
        </p>
      )}

      {confirmed && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={run(downloadPdf)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#ff525b] px-5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(255,82,91,0.65)] transition hover:bg-[#ff656d]"
            >
              <Download size={16} />
              Download PDF
            </button>
            <button
              type="button"
              onClick={run(downloadImage)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.09]"
            >
              <ImageDown size={16} />
              Save image
            </button>
            <button
              type="button"
              onClick={run(downloadCalendar)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.09]"
            >
              <CalendarPlus size={16} />
              Add to calendar
            </button>
          </div>

          {booking.canCancel && (
            <button
              type="button"
              onClick={() => cancel.open(booking.id)}
              className="text-sm font-semibold text-[#ff5a63] transition hover:text-[#ff7880]"
            >
              Cancel booking
            </button>
          )}
        </div>
      )}

      <CancelBookingDialog open={cancel.isOpen} bookingId={booking.id} onClose={cancel.close} onDone={reload} />
    </div>
  );
}
