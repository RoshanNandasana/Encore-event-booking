export const TIMEZONE = 'Asia/Kolkata';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money = (amount) => rupees.format(amount);

export const priceLabel = (amount) => (amount === 0 ? 'FREE' : money(amount));

export const multiplyPrice = (price, quantity) => (Math.round(price * 100) * quantity) / 100;

const formatter = (options) => new Intl.DateTimeFormat('en-IN', { timeZone: TIMEZONE, ...options });

const day = formatter({ day: '2-digit' });
const month = formatter({ month: 'short' });
const full = formatter({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const time = formatter({ hour: 'numeric', minute: '2-digit', hour12: true });

export const dayOf = (date) => day.format(new Date(date));
export const monthOf = (date) => month.format(new Date(date));
export const dateLabel = (date) => full.format(new Date(date));
export const timeLabel = (date) => time.format(new Date(date)).toUpperCase();

export const toInputDateTime = (iso) => new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 16);

export const fromInputDateTime = (value) => (value ? `${value}:00+05:30` : '');

export const istDate = (now, offsetDays = 0) =>
  new Date(now + IST_OFFSET_MS + offsetDays * 86400000).toISOString().slice(0, 10);

export function weekendRange(now) {
  const weekday = new Date(now + IST_OFFSET_MS).getUTCDay();
  if (weekday === 0) return { from: istDate(now), to: istDate(now) };
  return { from: istDate(now, 6 - weekday), to: istDate(now, 7 - weekday) };
}
