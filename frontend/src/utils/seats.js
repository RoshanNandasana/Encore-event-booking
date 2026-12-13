export function seatStatus(seats, started) {
  if (started) return { label: 'Booking closed', tone: 'bg-white/15 text-white/70', bookable: false };
  if (seats <= 0) return { label: 'Sold out', tone: 'bg-black/60 text-white/70', bookable: false };
  if (seats === 1) return { label: 'Only 1 seat left', tone: 'bg-red-600 text-white', bookable: true };
  if (seats <= 10) return { label: `Only ${seats} seats left`, tone: 'bg-orange-500 text-white', bookable: true };
  if (seats <= 50) return { label: `${seats} seats available`, tone: 'bg-emerald-600 text-white', bookable: true };
  return { label: 'Available', tone: 'bg-emerald-600 text-white', bookable: true };
}

export function quantityError(value, available) {
  if (value === '') return 'Enter the number of tickets';
  if (!/^\d+$/.test(value) || Number(value) < 1) return 'Tickets must be a whole number of at least 1';
  if (Number(value) > available) return available ? `Only ${available} seats are available` : 'This event is sold out';
  return '';
}

export const requestId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
