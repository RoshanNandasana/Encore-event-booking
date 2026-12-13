import { motion } from 'framer-motion';
import { Ticket } from 'lucide-react';

export default function EmptyState({ icon: Icon = Ticket, title, message, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel flex flex-col items-center px-6 py-16 text-center">
      <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-coral-500/15 text-coral-400">
        <Icon size={34} />
      </span>
      <h2 className="text-xl font-bold">{title}</h2>
      {message && <p className="mt-2 max-w-sm text-sm text-white/60">{message}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </motion.div>
  );
}
