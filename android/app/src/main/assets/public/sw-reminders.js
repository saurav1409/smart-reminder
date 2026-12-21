/* global self, clients, indexedDB */
// Imported by the Workbox-generated PWA Service Worker via workbox.importScripts.
// Handles interactive notification actions, click-to-focus/open, and Periodic Background Sync
// checks against the reminder schedule mirrored from the Dayboard client.

const DB_NAME = 'dayboard-sw-reminders';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const SCHEDULE_KEY = 'schedule';
const NOTIFIED_KEY = 'notified';
const REPEAT_AFTER_MS = 30 * 60 * 1000;
const MAX_TASK_NOTIFICATIONS = 2;
const MAX_MED_NOTIFICATIONS = 3;

function openReminderDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openReminderDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet(key, value) {
  try {
    const db = await openReminderDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore storage errors inside SW
  }
}

function formatLocalDateSw(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseLocalDateTimeSw(str) {
  if (!str || typeof str !== 'string') return null;
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match.map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

async function checkScheduledRemindersInSw() {
  const schedule = await idbGet(SCHEDULE_KEY);
  if (!schedule) return;

  const now = new Date();
  const nowMs = now.getTime();
  const todayStr = formatLocalDateSw(now);
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const notified = (await idbGet(NOTIFIED_KEY)) || {};
  let changed = false;

  const tasks = Array.isArray(schedule.tasks) ? schedule.tasks : [];
  for (const task of tasks) {
    if (!task?.id || !task?.reminderAt) continue;
    const dueDt = parseLocalDateTimeSw(task.reminderAt);
    if (!dueDt || dueDt.getTime() > nowMs) continue;

    const key = `task_${task.id}_${task.reminderAt}`;
    const entry = notified[key] || { count: 0, lastAt: 0 };
    if (entry.count >= MAX_TASK_NOTIFICATIONS) continue;
    if (entry.count > 0 && nowMs - entry.lastAt < REPEAT_AFTER_MS) continue;

    const isWaitingCheck = typeof task.title === 'string' && task.title.startsWith('📧');
    const title = isWaitingCheck
      ? task.title
      : `🔔 ${entry.count > 0 ? 'Reminder still due: ' : 'Reminder: '}${task.content}`;
    await self.registration.showNotification(title, {
      body: task.body || 'Tap to open Dayboard',
      icon: '/icons/icon-192.svg',
      badge: '/icons/icon-192.svg',
      tag: `task-reminder-${task.id}`,
      renotify: true,
      data: {
        kind: 'task',
        taskId: task.id,
        reminderAt: task.reminderAt,
      },
      actions: [
        { action: 'done', title: '✓ Done' },
        { action: 'snooze_60', title: '⏰ +1h' },
      ],
    });

    notified[key] = { count: entry.count + 1, lastAt: nowMs };
    changed = true;
  }

  const doses = Array.isArray(schedule.doses) ? schedule.doses : [];
  for (const dose of doses) {
    if (!dose?.id || dose.date !== todayStr || !dose.time) continue;
    if (dose.time > hhmm) continue;

    const key = `med_${dose.id}`;
    const entry = notified[key] || { count: 0, lastAt: 0 };
    if (entry.count >= MAX_MED_NOTIFICATIONS) continue;
    if (entry.count > 0 && nowMs - entry.lastAt < REPEAT_AFTER_MS) continue;

    const title = `💊 ${entry.count > 0 ? 'Still due: ' : 'Time for '}${dose.name}`;
    await self.registration.showNotification(title, {
      body: dose.body || 'Scheduled dose due now',
      icon: '/icons/icon-192.svg',
      badge: '/icons/icon-192.svg',
      tag: dose.id,
      renotify: true,
      data: {
        kind: 'medicine',
        doseId: dose.id,
      },
      actions: [
        { action: 'med_taken', title: '✓ Mark taken' },
        { action: 'open_medicines', title: 'Open' },
      ],
    });

    notified[key] = { count: entry.count + 1, lastAt: nowMs };
    changed = true;
  }

  // Evening workout nudges: shown once each, only within an hour of their time.
  const nudges = Array.isArray(schedule.workoutNudges) ? schedule.workoutNudges : [];
  for (const nudge of nudges) {
    if (!nudge?.id || nudge.date !== todayStr || !nudge.time || nudge.time > hhmm) continue;
    const [nh, nm] = nudge.time.split(':').map(Number);
    const nudgeAt = new Date(now);
    nudgeAt.setHours(nh, nm, 0, 0);
    if (nowMs - nudgeAt.getTime() > 60 * 60 * 1000) continue;
    const key = `nudge_${nudge.id}`;
    if (notified[key]) continue;
    await self.registration.showNotification(nudge.title || 'Workout time', {
      body: nudge.body || 'Tap to open Dayboard',
      icon: '/icons/icon-192.svg',
      badge: '/icons/icon-192.svg',
      tag: nudge.id,
      data: { kind: 'workout_nudge' },
    });
    notified[key] = { count: 1, lastAt: nowMs };
    changed = true;
  }

  // Prune notification history older than 7 days
  const cutoff = nowMs - 7 * 86_400_000;
  for (const key of Object.keys(notified)) {
    if ((notified[key]?.lastAt || 0) < cutoff) {
      delete notified[key];
      changed = true;
    }
  }

  if (changed) {
    await idbSet(NOTIFIED_KEY, notified);
  }
}

self.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'SYNC_REMINDERS' && msg.payload) {
    event.waitUntil(idbSet(SCHEDULE_KEY, msg.payload));
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'dayboard-check-reminders') {
    event.waitUntil(checkScheduledRemindersInSw());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const action = event.action || 'open';

  event.waitUntil(
    (async () => {
      const windowClients = await clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      const appClient =
        windowClients.find((c) => c.visibilityState === 'visible') || windowClients[0];

      if (appClient) {
        appClient.postMessage({
          type: 'NOTIFICATION_ACTION',
          action,
          data,
        });
        if (action === 'open' || action === 'open_medicines') {
          try {
            await appClient.focus();
          } catch {
            // Focus may be restricted on some platforms
          }
        }
        return;
      }

      const params = new URLSearchParams();
      params.set('notifAction', action);
      if (data.kind) params.set('kind', data.kind);
      if (data.taskId) params.set('taskId', data.taskId);
      if (data.doseId) params.set('doseId', data.doseId);
      const targetUrl = `/?${params.toString()}`;
      if (clients.openWindow) {
        await clients.openWindow(targetUrl);
      }
    })()
  );
});
