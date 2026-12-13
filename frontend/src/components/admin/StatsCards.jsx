import { motion } from 'framer-motion';
import { categoryLabel } from '../../utils/filters.js';
import { money } from '../../utils/format.js';

export default function StatsCards({ stats }) {
  const cards = [
    ['Upcoming events', stats.upcomingEvents],
    ['Tickets sold', stats.ticketsSold],
    ['Revenue', money(stats.revenue)],
    ['Sold out', stats.soldOutEvents]
  ];
  const top = Math.max(1, ...stats.byCategory.map((row) => row.tickets));

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([label, value], index) => (
          <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="panel p-5">
            <p className="text-xs text-white/55">{label}</p>
            <p className="mt-1 break-words text-2xl font-extrabold">{value}</p>
          </motion.div>
        ))}
      </div>
      {stats.byCategory.length > 0 && (
        <div className="panel mt-4 space-y-3 p-5">
          <h2 className="font-bold">Tickets by category</h2>
          {stats.byCategory.map((row) => (
            <div key={row.category} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm">
              <span className="truncate">{categoryLabel(row.category)}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <motion.span className="block h-full rounded-full bg-coral-500" initial={{ width: 0 }} animate={{ width: `${(row.tickets / top) * 100}%` }} />
              </span>
              <span className="text-right font-semibold">{row.tickets}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
