import { useEffect, useMemo, useRef, useState } from 'react';
import { notificationsSupported, requestMedicineNotificationPermission } from '../medicineUtils';
import { isTaskReminderDue, showTaskReminderNotification } from '../utils/taskReminderUtils';

const REPEAT_AFTER_MS = 30 * 60 * 1000;
const MAX_NOTIFICATIONS_PER_REMINDER = 2;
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
  const [permission, setPermission] = useState(() =>
    notificationsSupported() ? Notification.permission : 'unsupported'
  );

  const dueTaskReminders = useMemo(() => {
    return tasks
      .filter((task) => isTaskReminderDue(task, now))
      .sort((a, b) => (a.reminderAt || '').localeCompare(b.reminderAt || ''));
  }, [tasks, now]);

  useEffect(() => {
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
  }, [dueTaskReminders, now]);

  const requestNotificationPermission = async () => {
    const next = await requestMedicineNotificationPermission();
    setPermission(next);
    return next;
  };

  return { dueTaskReminders, notificationPermission: permission, requestNotificationPermission };
}
