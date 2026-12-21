import { useEffect, useMemo } from 'react';
import { formatLocalDate } from '../utils/dateUtils';
import { getCheckinStatus, splitBodyDocs } from '../utils/bodyMetricsUtils';

const SHOWN_KEY = 'dayboard_body_checkin_reminded';

// Body check-in reminder while the app is open: once per day on/after the check-in day,
// from 7 AM, an in-app toast (plus a system notification if notifications are allowed).
// Returns the check-in status so the sidebar can show a dot.
export function useBodyCheckinReminder(user, bodyDocs, loaded, now, showToast) {
  const todayStr = formatLocalDate(now instanceof Date ? now : new Date());
  const status = useMemo(() => {
    const { entries, settings } = splitBodyDocs(bodyDocs);
    return getCheckinStatus(entries, settings, todayStr);
  }, [bodyDocs, todayStr]);

  const hour = (now instanceof Date ? now : new Date()).getHours();

  useEffect(() => {
    // First-time users get the sidebar dot only; the toast starts after the first check-in.
    if (!user || !loaded || !status.due || status.firstTime || hour < 7) return;
    try {
      if (localStorage.getItem(SHOWN_KEY) === todayStr) return;
      localStorage.setItem(SHOWN_KEY, todayStr);
    } catch {
      return;
    }
    const message = 'Body check-in day 📏 Log your weight and measurements under Exercises → Body.';
    showToast?.(message, { durationMs: 9000 });
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('Dayboard · Body check-in', { body: 'Time to log your weight and measurements.', tag: `body-checkin-${todayStr}` });
      }
    } catch {
      // Some Android WebViews throw on `new Notification`; the toast is enough.
    }
  }, [user, loaded, status.due, status.firstTime, hour, todayStr, showToast]);

  return status;
}
