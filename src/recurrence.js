import { formatLocalDate, parseLocalDate } from './utils/dateUtils.js';

const matchesSchedule = (task, evaluationDate, startDate) => {
  const freq = task.frequency || 'One Time';
  const normalizedFreq = freq.toLowerCase();

  if (normalizedFreq === 'one time' || normalizedFreq === 'daily') {
    return true;
  }

  if (normalizedFreq === 'day of week' || normalizedFreq === 'weekly') {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const selectedDays = Array.isArray(task.recurrenceData)
      ? task.recurrenceData
      : task.recurrenceData ? [task.recurrenceData] : [];
    const legacyWeeklyDay = days[startDate.getDay()];
    const scheduledDayIndexes = (selectedDays.length > 0 ? selectedDays : [legacyWeeklyDay])
      .map(day => days.indexOf(day))
      .filter(dayIndex => dayIndex >= 0);
    return scheduledDayIndexes.includes(evaluationDate.getDay());
  }

  if (normalizedFreq === 'day of month') {
    const targetDayNum = parseInt(task.recurrenceData, 10);
    if (isNaN(targetDayNum) || targetDayNum < 1) return false;
    const lastDayOfMonth = new Date(
      evaluationDate.getFullYear(),
      evaluationDate.getMonth() + 1,
      0
    ).getDate();
    return evaluationDate.getDate() === Math.min(targetDayNum, lastDayOfMonth);
  }

  if (normalizedFreq === 'in x days') {
    const intervalDays = parseInt(task.recurrenceData, 10);
    if (isNaN(intervalDays) || intervalDays <= 0) return false;

    const diffTime = evaluationDate.getTime() - startDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays % intervalDays === 0;
  }

  return false;
};

function getDates(task, evaluationDate) {
  if (!task || !task.startDate) return null;

  const evalTime = new Date(evaluationDate);
  evalTime.setHours(0, 0, 0, 0);

  const startParts = task.startDate.split('-');
  const startDate = new Date(
    parseInt(startParts[0], 10),
    parseInt(startParts[1], 10) - 1,
    parseInt(startParts[2], 10)
  );
  startDate.setHours(0, 0, 0, 0);

  if (evalTime < startDate) return null;
  return { evalTime, startDate };
}

// Checks whether a task or medicine is scheduled on this exact date.
export function isTaskScheduledOnDate(task, evaluationDate) {
  const dates = getDates(task, evaluationDate);
  if (!dates) return false;

  const evalDateStr = formatLocalDate(dates.evalTime);
  if (task.skippedDates?.includes(evalDateStr)) return false;
  return matchesSchedule(task, dates.evalTime, dates.startDate);
}

// A missed recurring occurrence stays active until completed or explicitly skipped.
export function isTaskActiveOnDate(task, evaluationDate) {
  const dates = getDates(task, evaluationDate);
  if (!dates) return false;

  const { evalTime, startDate } = dates;
  const normalizedFreq = (task.frequency || 'One Time').toLowerCase();
  if (normalizedFreq === 'one time') return true;

  const completedDate = task.completedDate || null;
  const skippedDates = new Set(task.skippedDates || []);
  const candidateDate = new Date(evalTime);

  while (candidateDate >= startDate) {
    if (matchesSchedule(task, candidateDate, startDate)) {
      const candidateDateStr = formatLocalDate(candidateDate);
      if (completedDate && candidateDateStr <= completedDate) return false;
      if (!skippedDates.has(candidateDateStr)) return true;
    }
    candidateDate.setDate(candidateDate.getDate() - 1);
  }

  return false;
}

/**
 * Returns all unskipped, uncompleted scheduled dates (`YYYY-MM-DD`) up through `evaluationDate`.
 * Skipping these dates dismisses both today's and any rolled-over overdue occurrences.
 */
export function getPendingScheduledDates(task, evaluationDate) {
  const dates = getDates(task, evaluationDate);
  if (!dates) return [];

  const { evalTime, startDate } = dates;
  const normalizedFreq = (task.frequency || 'One Time').toLowerCase();
  if (normalizedFreq === 'one time') {
    return [formatLocalDate(evalTime)];
  }

  const completedDate = task.completedDate || null;
  const skippedDates = new Set(task.skippedDates || []);
  const pending = [];
  const candidateDate = new Date(evalTime);

  while (candidateDate >= startDate) {
    const candidateDateStr = formatLocalDate(candidateDate);
    if (completedDate && candidateDateStr <= completedDate) break;
    if (matchesSchedule(task, candidateDate, startDate) && !skippedDates.has(candidateDateStr)) {
      pending.push(candidateDateStr);
    }
    candidateDate.setDate(candidateDate.getDate() - 1);
  }

  return pending;
}

const isRecurring = (task) =>
  Boolean(task?.frequency) && task.frequency.toLowerCase() !== 'one time';

/**
 * First scheduled, unskipped date (`YYYY-MM-DD`) strictly after `afterDateStr`.
 * Looks ahead at most `maxDays` days; returns null when nothing is scheduled.
 */
export function getNextScheduledDate(task, afterDateStr, maxDays = 400) {
  const after = parseLocalDate(afterDateStr);
  if (!after || !isRecurring(task)) return null;
  const candidate = new Date(after);
  for (let i = 0; i < maxDays; i += 1) {
    candidate.setDate(candidate.getDate() + 1);
    if (isTaskScheduledOnDate(task, candidate)) return formatLocalDate(candidate);
  }
  return null;
}

/**
 * Where a repeating task's reminder should move once the occurrence on `doneOnDateStr`
 * is completed or skipped: same time of day, on the next scheduled date.
 * One-time tasks (and tasks with no reminder) return null; a reminder already set for a
 * later date is kept as it is.
 */
export function getNextReminderAt(task, doneOnDateStr) {
  if (!task?.reminderAt || !isRecurring(task)) return null;
  const [reminderDate, reminderTime] = String(task.reminderAt).split('T');
  if (!reminderTime) return null;
  if (reminderDate > doneOnDateStr) return task.reminderAt;
  const nextDate = getNextScheduledDate(task, doneOnDateStr);
  return nextDate ? `${nextDate}T${reminderTime}` : null;
}

/**
 * The most recent entry in `completedDates`, ignoring `excludeDateStr`.
 * Used when un-completing, so the task falls back to its previous completion.
 */
export function getPreviousCompletedDate(task, excludeDateStr) {
  const dates = (task?.completedDates || []).filter(
    (d) => typeof d === 'string' && d && d !== excludeDateStr
  );
  if (dates.length === 0) return null;
  return dates.reduce((latest, d) => (d > latest ? d : latest));
}
