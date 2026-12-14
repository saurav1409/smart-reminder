import { db } from './firebase';
import { doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { isTaskScheduledOnDate } from './recurrence';
import { formatLocalDate } from './utils/dateUtils';

export { formatLocalDate };
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n) => String(n).padStart(2, '0');

// "14:30" -> "2:30 PM"
export const formatTime12 = (hhmm) => {
  const [h, m] = (hhmm || '00:00').split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${pad(m)} ${suffix}`;
};

// Local timestamp (ms) of a scheduled dose.
export const scheduledMs = (dateStr, hhmm) => new Date(`${dateStr}T${hhmm}:00`).getTime();

// One log doc per dose, keyed deterministically so marking twice can't create duplicates.
export const doseKey = (medicineId, dateStr, hhmm) => `${medicineId}_${dateStr}_${hhmm.replace(':', '')}`;

/**
 * Every dose scheduled on `date`, joined with its log (if any).
 * A medicine document has the same recurrence shape as a task (frequency / recurrenceData /
 * startDate), so the recurrence helper does the schedule matching.
 */
export function getDosesForDate(medicines, logs, date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const dateStr = formatLocalDate(day);
  const logById = new Map(logs.map(l => [l.id, l]));
  const doses = [];

  medicines.forEach(med => {
    if (med.isActive === false) return;
    if (med.startDate && dateStr < med.startDate) return;
    if (med.endDate && dateStr > med.endDate) return;
    if (!isTaskScheduledOnDate(med, day)) return;

    (med.times || []).forEach(time => {
      const id = doseKey(med.id, dateStr, time);
      doses.push({ id, medicine: med, date: dateStr, time, log: logById.get(id) || null });
    });
  });

  return doses.sort((a, b) =>
    a.time.localeCompare(b.time) || (a.medicine.name || '').localeCompare(b.medicine.name || '')
  );
}

// A dose that was scheduled before the medicine was added shouldn't count as missed or nag the user.
export const isBeforeMedicineCreated = (dose) =>
  !!dose.medicine.createdAt && scheduledMs(dose.date, dose.time) < dose.medicine.createdAt;

export const isMedicineLowStock = (med) => {
  if (!med || med.isActive === false) return false;
  if (med.stockCount === null || med.stockCount === undefined || med.stockCount === '') return false;
  const count = Number(med.stockCount);
  if (!Number.isFinite(count)) return false;
  const threshold =
    med.lowStockThreshold !== null &&
    med.lowStockThreshold !== undefined &&
    med.lowStockThreshold !== '' &&
    Number.isFinite(Number(med.lowStockThreshold))
      ? Number(med.lowStockThreshold)
      : 5;
  return count <= threshold;
};

export async function markDose(user, dose, status = 'taken') {
  const med = dose.medicine;
  const hasStock =
    status === 'taken' &&
    dose.log?.status !== 'taken' &&
    med?.id &&
    med.stockCount !== null &&
    med.stockCount !== undefined &&
    med.stockCount !== '' &&
    Number.isFinite(Number(med.stockCount));

  const logPayload = {
    userId: user.uid,
    medicineId: med.id,
    medicineName: med.name,
    dosage: med.dosage || '',
    date: dose.date,
    scheduledTime: dose.time,
    status, // 'taken' | 'skipped'
    loggedAt: Date.now(),
  };

  if (hasStock) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'medicine_logs', dose.id), logPayload);
    batch.update(doc(db, 'medicines', med.id), {
      stockCount: Math.max(0, Number(med.stockCount) - 1),
    });
    await batch.commit();
    return;
  }

  await setDoc(doc(db, 'medicine_logs', dose.id), logPayload);
}

export async function undoDose(dose, medicineOverride = null) {
  const med = medicineOverride || dose.medicine;
  const wasTaken = (dose.log?.status || dose.status) === 'taken';
  const hasStock =
    wasTaken &&
    med?.id &&
    med.stockCount !== null &&
    med.stockCount !== undefined &&
    med.stockCount !== '' &&
    Number.isFinite(Number(med.stockCount));

  if (hasStock) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'medicine_logs', dose.id));
    batch.update(doc(db, 'medicines', med.id), {
      stockCount: Math.min(100000, Number(med.stockCount) + 1),
    });
    await batch.commit();
    return;
  }

  await deleteDoc(doc(db, 'medicine_logs', dose.id));
}

export function describeSchedule(med) {
  const times = (med.times || []).map(formatTime12).join(', ');
  let when = 'Every day';
  if (med.frequency === 'Day of Week') {
    const days = Array.isArray(med.recurrenceData) ? med.recurrenceData : [];
    when = days.map(d => d.slice(0, 3)).join(', ') || 'Weekly';
  } else if (med.frequency === 'Day of Month') {
    when = `Day ${med.recurrenceData} of each month`;
  } else if (med.frequency === 'In X Days') {
    when = `Every ${med.recurrenceData} days`;
  }
  return `${when} · ${times}`;
}

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export async function requestMedicineNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.requestPermission();
}

// Uses the service worker when there is one (required for notifications on Android/PWA installs).
export async function showMedicineNotification(dose, isRepeat) {
  const title = `💊 ${isRepeat ? 'Still due: ' : 'Time for '}${dose.medicine.name}`;
  const baseOptions = {
    body: [dose.medicine.dosage, `Scheduled for ${formatTime12(dose.time)}`].filter(Boolean).join(' · '),
    icon: '/icons/icon-192.svg',
    badge: '/icons/icon-192.svg',
    tag: dose.id,
    renotify: true,
    data: {
      kind: 'medicine',
      doseId: dose.id,
    },
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      return await reg.showNotification(title, {
        ...baseOptions,
        actions: [
          { action: 'med_taken', title: '✓ Mark taken' },
          { action: 'open_medicines', title: 'Open' },
        ],
      });
    }
  } catch { /* fall through to the page-level API */ }
  try { new Notification(title, baseOptions); } catch { /* not supported in this context */ }
}
