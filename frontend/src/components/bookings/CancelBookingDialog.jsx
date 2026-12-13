import { useRef, useState } from 'react';
import { bookingApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

export default function CancelBookingDialog({ open, bookingId, onClose, onDone }) {
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const notify = useToast();

  const confirm = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      await bookingApi.cancel(bookingId);
      notify('Booking cancelled and seats released');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      submitting.current = false;
      setBusy(false);
      onClose();
      onDone();
    }
  };

  return (
    <ConfirmDialog
      open={open}
      title="Cancel this booking?"
      message="Your seats will be released for others. This cannot be undone."
      confirmLabel="Cancel booking"
      cancelLabel="Keep booking"
      busy={busy}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
