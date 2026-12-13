import { useRef, useState } from 'react';
import { eventApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { requestId } from '../../utils/seats.js';
import Field from '../common/Field.jsx';
import Modal from '../common/Modal.jsx';
import Spinner from '../common/Spinner.jsx';

function AddSeatsForm({ eventId, onClose, onDone }) {
  const [seats, setSeats] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const key = useRef(requestId());
  const notify = useToast();

  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    if (!/^\d+$/.test(seats) || Number(seats) < 1) return setError('Enter a whole number of at least 1');

    submitting.current = true;
    setBusy(true);
    try {
      await eventApi.addSeats(eventId, Number(seats), key.current);
      notify(`${seats} seats added`);
      onDone();
      onClose();
    } catch (failure) {
      setError(failure.fields.seats ?? failure.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field
        label="Seats to add"
        inputMode="numeric"
        value={seats}
        error={error}
        onChange={(event) => {
          setSeats(event.target.value.trim());
          setError('');
          key.current = requestId();
        }}
      />
      <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Add seats'}</button>
    </form>
  );
}

export default function AddSeatsModal({ open, eventId, onClose, onDone }) {
  return (
    <Modal open={open} title="Add seats" onClose={onClose}>
      <AddSeatsForm eventId={eventId} onClose={onClose} onDone={onDone} />
    </Modal>
  );
}
