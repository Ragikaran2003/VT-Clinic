const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/** Local calendar date as YYYY-MM-DD (device time, expected Asia/Colombo). */
const toISODate = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const fromISODate = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (iso: string, days: number): string => {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const todayISO = (): string => toISODate(new Date());

export const nextDays = (count: number, from: string = todayISO()): string[] =>
  Array.from({ length: count }, (_, i) => addDays(from, i));

export const weekdayOf = (iso: string): number => fromISODate(iso).getDay();

/** "HH:MM" (24h) → minutes since midnight */
export const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins: number): string => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

export const nowMinutes = (): number => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

/** "14:30" → "2:30 PM" */
export const formatTime = (hhmm: string): string => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${suffix}`;
};

export const dayShort = (iso: string): string => DAYS_SHORT[weekdayOf(iso)];
export const dayNumber = (iso: string): string => pad(fromISODate(iso).getDate());
export const monthShort = (iso: string): string => MONTHS_SHORT[fromISODate(iso).getMonth()];

/** "Today" / "Tomorrow" / "Mon, 08 Dec" */
export const formatDateLabel = (iso: string): string => {
  const today = todayISO();
  if (iso === today) return 'Today';
  if (iso === addDays(today, 1)) return 'Tomorrow';
  if (iso === addDays(today, -1)) return 'Yesterday';
  return `${dayShort(iso)}, ${dayNumber(iso)} ${monthShort(iso)}`;
};

/** "Saturday, 05 December 2026" */
export const formatDateLong = (iso: string): string => {
  const d = fromISODate(iso);
  return `${DAYS_LONG[d.getDay()]}, ${pad(d.getDate())} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatWeekdays = (days: number[]): string => {
  const sorted = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  if (sorted.length === 7) return 'Every day';
  const monToSat = [1, 2, 3, 4, 5, 6];
  if (sorted.length === 6 && monToSat.every((d) => sorted.includes(d))) return 'Mon – Sat';
  return sorted.map((d) => DAYS_SHORT[d]).join(', ');
};

export const formatLkr = (amount: number): string =>
  `LKR ${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

export const formatLkrCompact = (amount: number): string => {
  if (amount >= 1_000_000) return `LKR ${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `LKR ${(amount / 1_000).toFixed(amount >= 10_000 ? 0 : 1)}K`;
  return formatLkr(amount);
};

export const greeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const initialsOf = (name: string): string =>
  name
    .replace(/^Dr\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
