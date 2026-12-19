import { getTaskReminderText } from './taskReminderUtils.js';
import { buildWorkoutNudges } from './workoutUtils.js';

const PERIODIC_SYNC_TAG = 'dayboard-check-reminders';
const PERIODIC_SYNC_MIN_INTERVAL_MS = 15 * 60 * 1000;

/**
 * Builds a minimal, serializable snapshot of active task reminders and unlogged today doses
 * for the Service Worker to evaluate during Periodic Background Sync.
 */
export function buildSwReminderPayload(tasks = [], todayDoses = [], now = new Date()) {
  const taskItems = tasks
    .filter((t) => t && !t.isDeleted && t.column !== 'completed' && t.reminderAt)
    .map((t) => ({
      id: t.id,
      content: String(t.content || '').slice(0, 120),
      reminderAt: t.reminderAt,
      ...(() => {
        const { title, body } = getTaskReminderText(t, now);
        return { title, body };
      })(),
    }));

  const doseItems = todayDoses
    .filter((d) => d && !d.log && d.medicine)
    .map((d) => ({
      id: d.id,
      date: d.date,
      time: d.time,
      name: String(d.medicine.name || '').slice(0, 120),
      body: [d.medicine.dosage, `Scheduled for ${d.time}`].filter(Boolean).join(' · '),
    }));

  // Today's and tomorrow's evening workout nudges (already dropped once a workout is logged today).
  const workoutNudges = buildWorkoutNudges(tasks, now, 2).map((n) => ({
    id: n.id,
    date: n.dateStr,
    time: n.time,
    title: n.title,
    body: n.body,
  }));

  return {
    tasks: taskItems,
    doses: doseItems,
    workoutNudges,
    updatedAt: now.getTime(),
  };
}

/**
 * Mirrors active reminders to the active Service Worker and registers Periodic Background Sync
 * when supported by the browser (e.g. installed Chromium/Android PWAs).
 */
export async function syncRemindersToServiceWorker(tasks = [], todayDoses = [], now = new Date()) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const payload = buildSwReminderPayload(tasks, todayDoses, now);
    const worker = reg.active || navigator.serviceWorker.controller;
    if (worker) {
      worker.postMessage({ type: 'SYNC_REMINDERS', payload });
    }

    if ('periodicSync' in reg && typeof reg.periodicSync?.register === 'function') {
      try {
        const perm =
          navigator.permissions?.query
            ? await navigator.permissions.query({ name: 'periodic-background-sync' })
            : null;
        if (!perm || perm.state === 'granted') {
          await reg.periodicSync.register(PERIODIC_SYNC_TAG, {
            minInterval: PERIODIC_SYNC_MIN_INTERVAL_MS,
          });
        }
      } catch {
        // Periodic Background Sync is optional and only available in installed PWAs
      }
    }
    return true;
  } catch {
    return false;
  }
}

const VALID_ACTIONS = new Set(['open', 'done', 'snooze_60', 'med_taken', 'open_medicines']);

/**
 * Parses a notification deep-link action from URL query parameters (e.g. when a user clicks
 * an interactive notification while no Dayboard tab was open).
 */
export function parseNotificationActionFromSearch(search = '') {
  if (!search || typeof search !== 'string') return null;
  const params = new URLSearchParams(search);
  const action = params.get('notifAction');
  if (!action || !VALID_ACTIONS.has(action)) return null;

  return {
    action,
    data: {
      kind: params.get('kind') || '',
      taskId: params.get('taskId') || '',
      doseId: params.get('doseId') || '',
    },
  };
}

export function clearNotificationActionFromUrl() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const url = new URL(window.location.href);
  let changed = false;
  ['notifAction', 'kind', 'taskId', 'doseId'].forEach((key) => {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  });
  if (changed) {
    const clean = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, '', clean);
  }
}

export function subscribeToSwNotificationActions(onAction) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }
  const handler = (event) => {
    const msg = event.data;
    if (msg?.type === 'NOTIFICATION_ACTION' && VALID_ACTIONS.has(msg.action)) {
      onAction({ action: msg.action, data: msg.data || {} });
    }
  };
  navigator.serviceWorker.addEventListener('message', handler);
  return () => navigator.serviceWorker.removeEventListener('message', handler);
}
