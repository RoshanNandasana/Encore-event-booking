import { LayoutGrid } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import { eventApi } from '../../api/index.js';
import { serverNow } from '../../api/client.js';
import { formErrors, toFormValues, toPayload } from '../../components/admin/eventForm.js';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Field from '../../components/common/Field.jsx';
import SelectMenu from '../../components/common/SelectMenu.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { CATEGORIES } from '../../utils/filters.js';

function EventForm({ event, onReload }) {
  const [initial] = useState(() => toFormValues(event));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [busy, setBusy] = useState(false);
  const saved = useRef(false);
  const submitting = useRef(false);
  const navigate = useNavigate();
  const notify = useToast();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && !saved.current && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    const warn = (unload) => dirty && !saved.current && unload.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const bind = (key, serverKey = key) => ({
    value: values[key],
    error: errors[key] ?? errors[serverKey],
    onChange: (change) => {
      setValues({ ...values, [key]: change.target.value });
      setErrors({ ...errors, [key]: undefined, [serverKey]: undefined });
    }
  });

  const submit = async (submitEvent) => {
    submitEvent.preventDefault();
    const next = formErrors(values, initial, serverNow());
    setErrors(next);
    setFailure(null);
    if (submitting.current || Object.keys(next).length) return;

    submitting.current = true;
    setBusy(true);
    try {
      const payload = toPayload(values, initial, event);
      await (event ? eventApi.update(event.id, payload) : eventApi.create(payload));
      saved.current = true;
      notify(event ? 'Event updated' : 'Event created');
      navigate('/admin', { replace: true });
    } catch (error) {
      setErrors(error.fields);
      setFailure(error);
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="panel grid gap-4 p-6 sm:grid-cols-2">
      <Field label="Event name" maxLength={100} {...bind('name')} />
      <Field label="Event code" maxLength={20} {...bind('code')} />
      <Field label="Venue" maxLength={150} {...bind('venue')} />
      <Field label="City" maxLength={60} {...bind('city')} />
      <SelectMenu
        label="Category"
        icon={LayoutGrid}
        fullWidth
        align="left"
        highlightWhenSet={false}
        value={values.category}
        error={errors.category}
        options={CATEGORIES}
        onChange={(category) => {
          setValues({ ...values, category });
          setErrors({ ...errors, category: undefined });
        }}
      />
      <Field label="Date and time (IST)" type="datetime-local" {...bind('startsAt')} />
      <Field label="Ticket price (₹)" inputMode="decimal" hint="Use 0 for a free event" {...bind('price')} />
      <Field label={event ? 'Total capacity' : 'Number of seats'} inputMode="numeric" {...bind('seats', event ? 'capacity' : 'seatsAvailable')} />
      <Field label="Image URL (optional)" type="url" maxLength={500} className="sm:col-span-2" {...bind('imageUrl')} />
      <Field label="Description" as="textarea" rows={5} maxLength={2000} className="sm:col-span-2" hint={`${values.description.length}/2000`} {...bind('description')} />

      {failure && (
        <div role="alert" className="rounded-2xl bg-coral-500/20 p-3 text-sm sm:col-span-2">
          {failure.message}
          {failure.code === 'EDIT_CONFLICT' && <button type="button" className="ml-2 font-bold underline" onClick={onReload}>Reload latest</button>}
        </div>
      )}
      <div className="flex justify-end gap-3 sm:col-span-2">
        <button type="button" className="btn-ghost" onClick={() => navigate('/admin')}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? <Spinner /> : event ? 'Save changes' : 'Create event'}</button>
      </div>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Discard changes?"
        message="You have unsaved changes that will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => blocker.proceed()}
        onClose={() => blocker.reset()}
      />
    </form>
  );
}

export default function AdminEventForm() {
  const { id } = useParams();
  const [state, setState] = useState({ event: null, error: null, loading: Boolean(id), version: 0 });

  const load = useCallback(async () => {
    if (!id) return setState((current) => ({ ...current, event: null, loading: false }));
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const { event } = await eventApi.get(id);
      setState((current) => ({ event, error: null, loading: false, version: current.version + 1 }));
    } catch (error) {
      setState((current) => ({ ...current, error, loading: false }));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-extrabold">{id ? 'Edit event' : 'New event'}</h1>
      {state.error ? (
        <ErrorState error={state.error} onRetry={load} />
      ) : state.loading || (id && state.event?.id !== id) ? (
        <div className="skeleton h-96 !rounded-[28px]" />
      ) : (
        <EventForm key={`${id ?? 'new'}-${state.version}`} event={state.event} onReload={load} />
      )}
    </div>
  );
}
