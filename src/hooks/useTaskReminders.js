import { useEffect, useMemo, useRef, useState } from 'react';
import { notificationsSupported, requestMedicineNotificationPermission } from '../medicineUtils';
import { parseLocalDateTime } from '../utils/dateUtils';
import { formatReminderLabel, isTaskReminderDue, showTaskReminderNotification } from '../utils/taskReminderUtils';
import {
  checkNativeNotificationPermission,
  isAndroidWidgetAvailable,
  requestNativeNotificationPermission,
  syncNativeNotifications,
} from '../utils/androidWidgetBridge';

const REPEAT_AFTER_MS = 30 * 60 * 1000;
const MAX_NOTIFICATIONS_PER_REMINDER = 2;
const MAX_NATIVE_SYNC_REMINDERS = 40;
const MAX_NATIVE_LOOKAHEAD_MS = 30 * 86_400_000;
const STORAGE_KEY = 'dayboard_task_reminded';

const loadNotifiedMap = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export function useTaskReminders(tasks, now) {
  const notifiedRef = useRef(null);
  const isNativeAndroid = isAndroidWidgetAvailable();
  const [permission, setPermission] = useState(() => {
    if (isNativeAndroid) return 'default';
    return notificationsSupported() ? Notification.permission : 'unsupported';
  });

  // Sync native Android POST_NOTIFICATIONS status on mount and app resume.
  useEffect(() => {
    if (!isNativeAndroid) return;
    let active = true;
    const refresh = () => {
      checkNativeNotificationPermission().then((status) => {
        if (active && status) setPermission(status);
      });
    };
    refresh();
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isNativeAndroid]);

  const dueTaskReminders = useMemo(() => {
    return tasks
      .filter((task) => isTaskReminderDue(task, now))
      .sort((a, b) => (a.reminderAt || '').localeCompare(b.reminderAt || ''));
  }, [tasks, now]);

  // Schedule upcoming task reminders with native Android AlarmManager so alerts fire
  // even when the phone is locked or Dayboard is closed.
  useEffect(() => {
    if (!isNativeAndroid) return;
    const nowMs = Date.now();
    const horizonMs = nowMs + MAX_NATIVE_LOOKAHEAD_MS;

    const upcoming = (tasks || [])
      .filter((task) => task && !task.isDeleted && task.column !== 'completed' && task.reminderAt)
      .map((task) => {
        const dt = parseLocalDateTime(task.reminderAt);
        if (!dt) return null;
        const triggerAtMs = dt.getTime();
        if (triggerAtMs <= nowMs + 1000 || triggerAtMs > horizonMs) return null;
        return {
          id: `task_${task.id}`,
          title: `Reminder: ${task.content || 'Task'}`,
          body: task.remarks
            ? String(task.remarks).slice(0, 120)
            : `Scheduled for ${formatReminderLabel(task.reminderAt, new Date(nowMs))}`,
          triggerAtMs,
          channelId: 'dayboard_reminders',
          action: 'open',
          tab: ['today', 'work', 'workout', 'habit'].includes(task.column) ? task.column : 'today',
          taskId: task.id,
          vibrationMs: 0,
          soundEnabled: true,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.triggerAtMs - b.triggerAtMs)
      .slice(0, MAX_NATIVE_SYNC_REMINDERS);

    syncNativeNotifications('task_', upcoming);
  }, [isNativeAndroid, tasks]);

  // Web/PWA browser notifications (skipped on Android native where AlarmManager delivers them).
  useEffect(() => {
    if (isNativeAndroid) return;
    if (!notificationsSupported() || Notification.permission !== 'granted') return;
    if (!notifiedRef.current) {
      notifiedRef.current = loadNotifiedMap();
    }

    const record = notifiedRef.current;
    const activeKeys = new Set();
    let changed = false;

    dueTaskReminders.forEach((task) => {
      const key = `${task.id}_${task.reminderAt}`;
      activeKeys.add(key);
      const entry = record[key] || { count: 0, lastAt: 0 };
      if (entry.count >= MAX_NOTIFICATIONS_PER_REMINDER) return;
      if (entry.count > 0 && now.getTime() - entry.lastAt < REPEAT_AFTER_MS) return;

      showTaskReminderNotification(task, entry.count > 0);
      record[key] = { count: entry.count + 1, lastAt: now.getTime() };
      changed = true;
    });

    // Prune stale entries older than 7 days so localStorage stays tiny.
    const cutoff = now.getTime() - 7 * 86_400_000;
    Object.keys(record).forEach((key) => {
      if (!activeKeys.has(key) && (record[key]?.lastAt || 0) < cutoff) {
        delete record[key];
        changed = true;
      }
    });

    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [isNativeAndroid, dueTaskReminders, now]);

  const requestNotificationPermission = async () => {
    if (isNativeAndroid) {
      const next = await requestNativeNotificationPermission();
      setPermission(next);
      return next;
    }
    const next = await requestMedicineNotificationPermission();
    setPermission(next);
    return next;
  };

  return { dueTaskReminders, notificationPermission: permission, requestNotificationPermission };
}
