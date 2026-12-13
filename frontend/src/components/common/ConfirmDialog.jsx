import Modal from './Modal.jsx';
import Spinner from './Spinner.jsx';

export default function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel = 'Keep as is', busy, onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={busy ? () => {} : onClose}>
      <p className="mb-6 text-sm leading-relaxed text-white/70">{message}</p>
      <div className="flex gap-3">
        <button type="button" className="btn-ghost flex-1" onClick={onClose} disabled={busy}>{cancelLabel}</button>
        <button type="button" className="btn-primary flex-1" onClick={onConfirm} disabled={busy}>
          {busy ? <Spinner /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
