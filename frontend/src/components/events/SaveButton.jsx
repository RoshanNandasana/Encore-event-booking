import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { eventApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function SaveButton({ event, onChange, className = '' }) {
  const [saved, setSaved] = useState(event.saved);
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  useEffect(() => setSaved(event.saved), [event.saved]);

  const toggle = async () => {
    setBusy(true);
    setSaved(!saved);
    try {
      await eventApi.setSaved(event.id, !saved);
      onChange?.();
    } catch (error) {
      setSaved(saved);
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.8 }}
      className={`icon-btn ${className}`}
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved events' : 'Save event'}
    >
      <Heart size={19} className={saved ? 'fill-coral-500 text-coral-500' : ''} />
    </motion.button>
  );
}
