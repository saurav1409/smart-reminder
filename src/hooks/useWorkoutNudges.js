import { useEffect, useMemo, useRef } from 'react';
import { notificationsSupported } from '../medicineUtils';
import { formatLocalDate } from '../utils/dateUtils';
import { isAndroidWidgetAvailable, syncNativeNotifications } from '../utils/androidWidgetBridge';
import { buildWorkoutNudges, WORKOUT_NUDGE_PREFIX, WORKOUT_NUDGE_TIMES } from '../utils/workoutUtils';

const SHOWN_KEY = 'dayboard_workout_nudges_shown';
const LATE_WINDOW_MS = 30 * 60 * 1000;
const NATIVE_DAYS_AHEAD = 14;

const loadShown = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(SHOWN_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveShown = (map) => {
  try {
    localStorage.setItem(SHOWN_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
};

async function showBrowserNudge(nudge) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  const options = {
    body: nudge.body,
    icon: '/icons/icon-192.svg',
    badge: '/icons/icon-192.svg',
    tag: nudge.id,
    data: { kind: 'workout_nudge' },
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      await reg.showNotification(nudge.title, options);
      return;
    }
  } catch {
    // Fall through to the Notification constructor
  }
  try {
    new Notification(nudge.title, options);
  } catch {
    // Notifications unsupported here
  }
}

/**
 * Evening workout nudges at 7:50 PM and 8:00 PM, only on days with no logged workout.
 * - Android app: scheduled with AlarmManager for the next two weeks, so they fire with the app closed.
 *   Today's are cancelled as soon as a workout is logged.
 * - Browser: shown while Dayboard is open (in-app toast + notification); the service worker
 *   also gets them through the reminder payload for Periodic Background Sync.
 */
export function useWorkoutNudges(tasks, tasksLoaded, now, showToast) {
  const isNativeAndroid = isAndroidWidgetAvailable();
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;
  const todayStr = formatLocalDate(now || new Date());

  // Recompute the native schedule when tasks change or the day rolls over (not every 30s tick).
  const nativeNudges = useMemo(() => {
    if (!isNativeAndroid || !tasksLoaded) return null;
    return buildWorkoutNudges(tasks, new Date(), NATIVE_DAYS_AHEAD);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNativeAndroid, tasksLoaded, tasks, todayStr]);

  useEffect(() => {
    if (!nativeNudges) return;
    syncNativeNotifications(
      WORKOUT_NUDGE_PREFIX,
      nativeNudges.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        triggerAtMs: n.triggerAtMs,
        channelId: 'dayboard_reminders',
        action: 'open',
        tab: 'workout',
        taskId: '',
        vibrationMs: 0,
        soundEnabled: true,
      }))
    );
  }, [nativeNudges]);

  useEffect(() => {
    if (isNativeAndroid || !tasksLoaded || !now) return;
    const nowMs = now.getTime();
    // Look at today's nudges as if it were the start of the day, so passed ones are included.
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const todays = buildWorkoutNudges(tasks, startOfDay, 1);
    if (todays.length === 0) return;

    const shown = loadShown();
    let changed = false;
    todays.forEach((nudge) => {
      if (shown[nudge.id]) return;
      if (nudge.triggerAtMs > nowMs || nowMs - nudge.triggerAtMs > LATE_WINDOW_MS) return;
      // Only the latest due nudge if both are due at once (e.g. app opened at 8:05 PM).
      const later = todays.find(
        (n) => n.triggerAtMs > nudge.triggerAtMs && n.triggerAtMs <= nowMs && !shown[n.id]
      );
      shown[nudge.id] = nowMs;
      changed = true;
      if (later) return;
      showToastRef.current?.(`${nudge.title}: ${nudge.body}`, { durationMs: 8000 });
      showBrowserNudge(nudge);
    });

    // Keep only the last week of entries.
    const cutoff = nowMs - 7 * 86_400_000;
    Object.keys(shown).forEach((key) => {
      if (shown[key] < cutoff) {
        delete shown[key];
        changed = true;
      }
    });
    if (changed) saveShown(shown);
  }, [isNativeAndroid, tasksLoaded, tasks, now]);

  return { nudgeTimes: WORKOUT_NUDGE_TIMES };
}
