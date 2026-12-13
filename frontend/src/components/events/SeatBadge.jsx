import { seatStatus } from '../../utils/seats.js';

export default function SeatBadge({ seats, started }) {
  const status = seatStatus(seats, started);
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${status.tone}`}>{status.label}</span>;
}
