import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from './firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import {
  formatLocalDate, getDosesForDate, isBeforeMedicineCreated,
  notificationsSupported, showMedicineNotification,
} from './medicineUtils';

const CHECK_INTERVAL_MS = 30 * 1000;
const REPEAT_AFTER_MS = 30 * 60 * 1000; // re-notify every 30 min while a dose is untouched
const MAX_NOTIFICATIONS_PER_DOSE = 3;
const STORAGE_KEY = 'dayboard_med_notified';
const SNOOZE_STORAGE_KEY = 'dayboard_med_snooze_v1';

const loadNotified = (todayStr) => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return saved.date === todayStr ? saved.doses || {} : {};
  } catch { return {}; }
};

const loadSnoozes = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(SNOOZE_STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    const nowMs = Date.now();
    const clean = {};
    Object.entries(parsed).forEach(([k, v]) => {
      if (Number.isFinite(v) && v > nowMs) clean[k] = v;
    });
    return clean;
  } catch {
    return {};
  }
};

export function useMedicines(user) {
  const [medicines, setMedicines] = useState([]);
  const [medicineLogs, setMedicineLogs] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const [snoozedUntil, setSnoozedUntil] = useState(loadSnoozes);
  const notifiedRef = useRef(null);

  const snoozeDose = (doseId, minutes = 15) => {
    const untilMs = Date.now() + Math.max(1, Number(minutes) || 15) * 60_000;
    setSnoozedUntil((prev) => {
      const next = { ...prev, [doseId]: untilMs };
      try {
        localStorage.setItem(SNOOZE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    if (!user) return;
    const toList = (snap) => snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const unsubMeds = onSnapshot(
      query(collection(db, 'medicines'), where('userId', '==', user.uid)),
      snap => setMedicines(toList(snap)),
      err => console.error('medicines listener:', err)
    );
    const unsubLogs = onSnapshot(
      query(collection(db, 'medicine_logs'), where('userId', '==', user.uid)),
      snap => setMedicineLogs(toList(snap)),
      err => console.error('medicine_logs listener:', err)
    );
    return () => { unsubMeds(); unsubLogs(); };
  }, [user]);

  // Clock tick: drives "due" detection and rolls over at midnight.
  useEffect(() => {
    const refreshNow = () => setNow(new Date());
    const t = setInterval(refreshNow, CHECK_INTERVAL_MS);
    const onVisible = () => { if (!document.hidden) refreshNow(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refreshNow);
    window.addEventListener('online', refreshNow);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refreshNow);
      window.removeEventListener('online', refreshNow);
    };
  }, []);

  // All doses scheduled for today (for SW sync & due detection).
  const todayDoses = useMemo(() => {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    return getDosesForDate(medicines, medicineLogs, today);
  }, [medicines, medicineLogs, now]);

  // Doses whose time has arrived, aren't snoozed, and haven't been marked taken/skipped.
  const dueDoses = useMemo(() => {
    const nowMs = now.getTime();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return todayDoses.filter(
      (d) =>
        !d.log &&
        d.time <= hhmm &&
        !isBeforeMedicineCreated(d) &&
        !(Number(snoozedUntil[d.id] || 0) > nowMs)
    );
  }, [todayDoses, now, snoozedUntil]);

  // Browser notifications (works while the app/PWA is open or backgrounded).
  useEffect(() => {
    if (!notificationsSupported() || Notification.permission !== 'granted') return;
    const todayStr = formatLocalDate(now);
    if (!notifiedRef.current || notifiedRef.current.date !== todayStr) {
      notifiedRef.current = { date: todayStr, doses: loadNotified(todayStr) };
    }
    const record = notifiedRef.current.doses;
    let changed = false;

    dueDoses.forEach(dose => {
      const rec = record[dose.id] || { count: 0, lastAt: 0 };
      if (rec.count >= MAX_NOTIFICATIONS_PER_DOSE) return;
      if (rec.count > 0 && now.getTime() - rec.lastAt < REPEAT_AFTER_MS) return;
      showMedicineNotification(dose, rec.count > 0);
      record[dose.id] = { count: rec.count + 1, lastAt: now.getTime() };
      changed = true;
    });

    if (changed) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notifiedRef.current)); } catch { /* ignore */ }
    }
  }, [dueDoses, now]);

  return { medicines, medicineLogs, todayDoses, dueDoses, snoozeDose, now };
}
