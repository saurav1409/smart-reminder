import { isTaskScheduledOnDate } from '../recurrence';
import { formatLocalDate, parseLocalDate, shiftLocalDate } from './dateUtils';
import { getDosesForDate } from '../medicineUtils';
import { buildWorkBriefing, getStaleWorkTasks } from './taskReminderUtils';
import {
  getShowNotices,
  isArchivedWatchItem,
  normalizeMediaType,
  normalizeWatchStatus,
} from './watchlistUtils';

export const BRIEFING_SETTINGS_KEY = 'dayboard_briefing_settings_v1';

export const DEFAULT_BRIEFING_SETTINGS = {
  morningEnabled: true,
  morningTime: '08:00',
  workoutEnabled: false,
  workoutTime: '07:00',
  lastShownDate: '',
};

const isValidHHMM = (val) => typeof val === 'string' && /^\d{2}:\d{2}$/.test(val);

export const loadBriefingSettings = () => {
  try {
    const raw = localStorage.getItem(BRIEFING_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_BRIEFING_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      morningEnabled:
        typeof parsed?.morningEnabled === 'boolean'
          ? parsed.morningEnabled
          : DEFAULT_BRIEFING_SETTINGS.morningEnabled,
      morningTime: isValidHHMM(parsed?.morningTime)
        ? parsed.morningTime
        : DEFAULT_BRIEFING_SETTINGS.morningTime,
      workoutEnabled:
        typeof parsed?.workoutEnabled === 'boolean'
          ? parsed.workoutEnabled
          : DEFAULT_BRIEFING_SETTINGS.workoutEnabled,
      workoutTime: isValidHHMM(parsed?.workoutTime)
        ? parsed.workoutTime
        : DEFAULT_BRIEFING_SETTINGS.workoutTime,
      lastShownDate: typeof parsed?.lastShownDate === 'string' ? parsed.lastShownDate : '',
    };
  } catch {
    return { ...DEFAULT_BRIEFING_SETTINGS };
  }
};

export const saveBriefingSettings = (next) => {
  try {
    localStorage.setItem(BRIEFING_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Returns the next future epoch timestamp (today or tomorrow) for a daily HH:MM time.
 */
export const getNextDailyTriggerMs = (hhmm, nowMs = Date.now()) => {
  if (!isValidHHMM(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  const target = new Date(nowMs);
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= nowMs + 1000) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
};

const isCompletedOnDate = (task, dateKey) => {
  if (Array.isArray(task?.completedDates) && task.completedDates.includes(dateKey)) return true;
  return task?.completedDate === dateKey && task?.column === 'completed';
};

export const computeMorningBriefing = ({
  tasks = [],
  exercises = [],
  medicines = [],
  medicineLogs = [],
  watchlist = [],
  rewards = {},
  todayKey = formatLocalDate(new Date()),
  yesterdayKey = shiftLocalDate(todayKey, -1),
  financeSummary = null,
} = {}) => {
  const rootTasks = tasks.filter((t) => t && !t.parentId && !t.isDeleted);

  const todayTasks = rootTasks.filter((t) => {
    if (t.column !== 'today') return false;
    if (isCompletedOnDate(t, todayKey)) return false;
    if (!t.frequency || t.frequency === 'One Time') return true;
    return isTaskScheduledOnDate(t, todayKey);
  });

  const workTasks = rootTasks.filter((t) => t.column === 'work');
  const overdueWork = workTasks.filter((t) => t.dueDate && t.dueDate < todayKey);
  const dueTodayWork = workTasks.filter((t) => t.dueDate === todayKey);
  const staleWork = getStaleWorkTasks(workTasks, tasks, todayKey);
  const replyChecks = buildWorkBriefing(workTasks, todayKey).replies;

  const workoutTasks = rootTasks.filter(
    (t) => t.column === 'workout' && !isCompletedOnDate(t, todayKey)
  );
  const scheduledExercises = exercises.filter(
    (ex) => ex && isTaskScheduledOnDate(ex, todayKey)
  );

  const habitsPending = rootTasks.filter(
    (t) => t.column === 'habit' && !isCompletedOnDate(t, todayKey)
  );

  const dosesToday = getDosesForDate(medicines, medicineLogs, parseLocalDate(todayKey) || new Date());
  const pendingDoses = dosesToday.filter((d) => !d.status || d.status === 'pending');

  const activeWatch = watchlist.filter((w) => w && !isArchivedWatchItem(w));
  const watchingCount = activeWatch.filter(
    (w) => normalizeMediaType(w) !== 'Book' && normalizeWatchStatus(w) === 'Watching'
  ).length;
  const readingCount = activeWatch.filter(
    (w) => normalizeMediaType(w) === 'Book' && normalizeWatchStatus(w) === 'Watching'
  ).length;
  const toReadCount = activeWatch.filter(
    (w) => normalizeMediaType(w) === 'Book' && normalizeWatchStatus(w) === 'To Watch'
  ).length;
  const showNotices = getShowNotices(watchlist, todayKey);

  return {
    todayKey,
    yesterdayKey,
    todayTasks,
    workTasks,
    overdueWork,
    dueTodayWork,
    staleWork,
    replyChecks,
    workoutCount: scheduledExercises.length + workoutTasks.length,
    scheduledExercises,
    workoutTasks,
    habitsPending,
    dosesTotal: dosesToday.length,
    pendingDoses,
    watchingCount,
    readingCount,
    toReadCount,
    showNotices,
    streak: Number(rewards?.currentStreak || 0),
    dailyXp: Number(rewards?.dailyXp || 0),
    financeSummary,
  };
};

export const buildBriefingNotificationBody = (briefing) => {
  if (!briefing) return 'Tap to view your morning briefing in Dayboard.';
  const parts = [];
  if (briefing.todayTasks.length > 0) parts.push(`${briefing.todayTasks.length} Today`);
  if (briefing.workTasks.length > 0) {
    const urgent = briefing.overdueWork.length + briefing.dueTodayWork.length;
    parts.push(
      urgent > 0 ? `${briefing.workTasks.length} Work (${urgent} due)` : `${briefing.workTasks.length} Work`
    );
  }
  if (briefing.workoutCount > 0) parts.push(`${briefing.workoutCount} Workout`);
  if (briefing.pendingDoses.length > 0) parts.push(`${briefing.pendingDoses.length} Meds`);
  const topCur = briefing.financeSummary?.currencies?.[0];
  if (topCur && topCur.totalExpense > 0) {
    parts.push(`Spent ${topCur.symbol}${Math.round(topCur.totalExpense).toLocaleString()} yesterday`);
  }
  return parts.length > 0
    ? parts.join(' · ')
    : 'All clear today! Tap to open your Morning Briefing.';
};
