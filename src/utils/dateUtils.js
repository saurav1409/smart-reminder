export const WEEKDAYS_MONDAY_FIRST = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const getSelectedWeekdays = (value) => {
  if (Array.isArray(value)) return value.filter((d) => WEEKDAYS_MONDAY_FIRST.includes(d));
  return WEEKDAYS_MONDAY_FIRST.includes(value) ? [value] : [];
};

const pad = (n) => String(n).padStart(2, '0');

export const formatLocalDate = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseLocalDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const shiftLocalDate = (dateStr, deltaDays) => {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  parsed.setDate(parsed.getDate() + deltaDays);
  return formatLocalDate(parsed);
};

export const formatLocalDateTime = (date = new Date()) =>
  `${formatLocalDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const parseLocalDateTime = (dateTimeStr) => {
  if (!dateTimeStr || typeof dateTimeStr !== 'string') return null;
  const match = dateTimeStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match.map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
};

export const localDayDiff = (fromMs, now = new Date()) => {
  if (!Number.isFinite(fromMs)) return null;
  const fromDate = new Date(fromMs);
  fromDate.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today.getTime() - fromDate.getTime()) / 86_400_000));
};

/**
 * Picks the initial board tab using the user's local timezone (or an optional IANA timeZone):
 * - Weekends (Sat/Sun): 'today'
 * - Weekdays 10:00 AM – 6:00 PM: 'work'
 * - Weekdays outside 10:00 AM – 6:00 PM: 'workout'
 */
export const getSmartDefaultTab = (date = new Date(), timeZone) => {
  let isWeekend = false;
  let hour = date.getHours();

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        weekday: 'short',
        hour: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(date);

      const weekday = parts.find((p) => p.type === 'weekday')?.value || '';
      const hourVal = Number(parts.find((p) => p.type === 'hour')?.value);
      isWeekend = weekday === 'Sat' || weekday === 'Sun';
      if (Number.isFinite(hourVal)) hour = hourVal % 24;
    } catch {
      const day = date.getDay();
      isWeekend = day === 0 || day === 6;
    }
  } else {
    const day = date.getDay();
    isWeekend = day === 0 || day === 6;
  }

  if (isWeekend) return 'today';
  if (hour >= 10 && hour < 18) return 'work';
  return 'workout';
};


