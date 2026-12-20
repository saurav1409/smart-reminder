import { isTaskScheduledOnDate } from '../recurrence.js';
import { formatLocalDate, localDayDiff, parseLocalDate } from './dateUtils.js';

export const getWorkoutLogs = (task) =>
  task?.workoutLogs || (task?.workoutMetrics ? [task.workoutMetrics] : []);

export const isWorkoutTask = (task) =>
  Boolean(
    task &&
    !task.isDeleted &&
    !task.parentId &&
    (task.column === 'workout' || task.previousColumn === 'workout')
  );

/**
 * Checks whether a workout task is specifically scheduled on `date` for calendar display.
 * Unlike `isTaskActiveOnDate`, One Time tasks only appear on their exact `startDate`.
 */
export function isWorkoutScheduledOnDate(task, date) {
  if (!isWorkoutTask(task) || !task.startDate) return false;
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const dateStr = formatLocalDate(day);
  if (task.skippedDates?.includes(dateStr)) return false;

  const normalizedFreq = (task.frequency || 'One Time').toLowerCase();
  if (normalizedFreq === 'one time') {
    return task.startDate === dateStr;
  }

  return isTaskScheduledOnDate(task, day);
}

/**
 * Builds the workout summary for a single local date (`YYYY-MM-DD`):
 * - `scheduledTasks`: workout tasks scheduled for that date
 * - `completedEntries`: logged workout entries on that date (`{ task, log, logIndex }`)
 * - `pendingScheduledTasks`: scheduled workout tasks without a log on that date
 * - `status`: 'all-completed' | 'worked-out' | 'scheduled' | 'rest'
 */
export function getWorkoutDaySummary(tasks = [], dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) {
    return {
      dateStr,
      scheduledTasks: [],
      completedEntries: [],
      pendingScheduledTasks: [],
      status: 'rest',
    };
  }

  const scheduledTasks = tasks.filter((task) => isWorkoutScheduledOnDate(task, date));
  const completedEntries = [];
  const completedTaskIds = new Set();

  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId) return;
    const logs = getWorkoutLogs(task);
    logs.forEach((log, logIndex) => {
      if (log?.date === dateStr) {
        completedEntries.push({ task, log, logIndex });
        completedTaskIds.add(task.id);
      }
    });
  });

  const pendingScheduledTasks = scheduledTasks.filter((task) => !completedTaskIds.has(task.id));

  let status = 'rest';
  if (completedEntries.length > 0) {
    status = scheduledTasks.length > 0 && pendingScheduledTasks.length === 0
      ? 'all-completed'
      : 'worked-out';
  } else if (scheduledTasks.length > 0) {
    status = 'scheduled';
  }

  return {
    dateStr,
    scheduledTasks,
    completedEntries,
    pendingScheduledTasks,
    status,
  };
}

/**
 * Builds a Monday-first calendar grid of cells for a given year and 0-indexed month.
 */
export function buildMonthCalendarCells(year, month) {
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Convert JS Sun=0..Sat=6 to Mon=0..Sun=6
  const leadingEmpty = (firstOfMonth.getDay() + 6) % 7;

  const cells = [];
  for (let i = leadingEmpty - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: d.getDate(), inCurrentMonth: false, isSunday: d.getDay() === 0 });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: day, inCurrentMonth: true, isSunday: d.getDay() === 0 });
  }
  const trailingCount = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= trailingCount; day++) {
    const d = new Date(year, month + 1, day);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: day, inCurrentMonth: false, isSunday: d.getDay() === 0 });
  }

  return cells;
}

/**
 * Returns the latest workout log date (`YYYY-MM-DD`) across all non-deleted tasks,
 * or `null` if no workout has ever been logged.
 */
export function getLastWorkoutDate(tasks = []) {
  let latest = null;
  tasks.forEach((task) => {
    if (!task || task.isDeleted) return;
    getWorkoutLogs(task).forEach((log) => {
      if (typeof log?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(log.date)) {
        if (!latest || log.date > latest) latest = log.date;
      }
    });
  });
  return latest;
}

/**
 * Number of local calendar days since the most recent logged workout across all exercises.
 * Returns `null` if no workout has ever been logged, `0` if a workout was logged today.
 */
export function getDaysSinceLastWorkout(tasks = [], now = new Date()) {
  const lastDateStr = getLastWorkoutDate(tasks);
  if (!lastDateStr) return null;
  const parsed = parseLocalDate(lastDateStr);
  if (!parsed) return null;
  return localDayDiff(parsed.getTime(), now);
}

/**
 * Number of local calendar days since a specific exercise (matched by name) was last logged.
 */
export function getDaysSinceExerciseLastLogged(exerciseName, tasks = [], now = new Date()) {
  const target = (exerciseName || '').trim().toLowerCase();
  if (!target) return null;
  const matchingTasks = tasks.filter(
    (t) => t && !t.isDeleted && (t.content || '').trim().toLowerCase() === target
  );
  return getDaysSinceLastWorkout(matchingTasks, now);
}

/**
 * Estimates 1-Rep Max using the Epley formula: `weight * (1 + reps / 30)`.
 * Returns 0 for bodyweight/invalid inputs and exact `weight` for 1-rep sets.
 */
export function estimateOneRepMax(weight, reps) {
  const w = parseFloat(weight);
  const r = parseFloat(reps);
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) return 0;
  if (r <= 1) return Math.round(w * 10) / 10;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}

const matchesExerciseTask = (task, targetName, exerciseId = null) => {
  if (!task || task.isDeleted) return false;
  if (exerciseId && task.exerciseId === exerciseId) return true;
  if (!targetName) return false;
  return (task.content || '').trim().toLowerCase() === targetName;
};

/**
 * Returns the most recent logged session (`{ date, setsData }`) for an exercise,
 * optionally preferring logs on or before `beforeDate`.
 */
export function getLastExerciseLog(
  exerciseName,
  tasks = [],
  { beforeDate = null, exerciseId = null } = {}
) {
  const targetName = (exerciseName || '').trim().toLowerCase();
  if (!targetName && !exerciseId) return null;

  const allLogs = [];
  tasks.forEach((task) => {
    if (!matchesExerciseTask(task, targetName, exerciseId)) return;
    getWorkoutLogs(task).forEach((log, idx) => {
      if (!log || !Array.isArray(log.setsData) || log.setsData.length === 0) return;
      allLogs.push({
        date: log.date || '',
        order: idx,
        setsData: log.setsData.map((s) => ({
          weight: s.weight ?? '',
          reps: s.reps ?? '',
        })),
      });
    });
  });

  if (allLogs.length === 0) return null;

  const sortLatestFirst = (a, b) =>
    (b.date || '').localeCompare(a.date || '') || b.order - a.order;

  if (beforeDate) {
    const prior = allLogs.filter((l) => l.date && l.date <= beforeDate).sort(sortLatestFirst);
    if (prior.length > 0) {
      return { date: prior[0].date, setsData: prior[0].setsData };
    }
  }

  allLogs.sort(sortLatestFirst);
  return { date: allLogs[0].date, setsData: allLogs[0].setsData };
}

/**
 * Computes daily workout progression (max weight, total reps, total volume, estimated 1RM,
 * best single-set reps) and all-time Personal Records for an exercise.
 */
export function computeWorkoutAnalysis(exerciseName, tasks = [], exerciseId = null) {
  const targetName = (exerciseName || '').trim().toLowerCase();
  const dailyMap = new Map();
  let totalSessions = 0;

  tasks.forEach((task) => {
    if (!matchesExerciseTask(task, targetName, exerciseId)) return;
    getWorkoutLogs(task).forEach((metrics) => {
      if (!metrics?.date) return;
      totalSessions += 1;
      const day = dailyMap.get(metrics.date) || {
        date: metrics.date,
        weight: 0,
        reps: 0,
        volume: 0,
        est1RM: 0,
        bestSetReps: 0,
        setsCount: 0,
      };

      (metrics.setsData || []).forEach((set) => {
        const w = parseFloat(set.weight) || 0;
        const r = parseFloat(set.reps) || 0;
        day.setsCount += 1;
        if (w > day.weight) day.weight = w;
        if (r > 0) {
          day.reps += r;
          if (r > day.bestSetReps) day.bestSetReps = r;
        }
        if (w > 0 && r > 0) {
          day.volume += w * r;
          const e1rm = estimateOneRepMax(w, r);
          if (e1rm > day.est1RM) day.est1RM = e1rm;
        }
      });

      day.volume = Math.round(day.volume * 10) / 10;
      dailyMap.set(metrics.date, day);
    });
  });

  const dailyPoints = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({ ...day, label: day.date.slice(5) }));

  const pickBest = (key) => {
    let best = null;
    dailyPoints.forEach((p) => {
      if (p[key] > 0 && (!best || p[key] > best.value)) {
        best = { value: p[key], date: p.date };
      }
    });
    return best;
  };

  const hasWeightedData = dailyPoints.some((p) => p.weight > 0);
  const latestSession = dailyPoints.length > 0 ? dailyPoints[dailyPoints.length - 1] : null;
  const previousSession = dailyPoints.length > 1 ? dailyPoints[dailyPoints.length - 2] : null;

  return {
    dailyPoints,
    hasWeightedData,
    totalSessions,
    totalDays: dailyPoints.length,
    latestSession,
    previousSession,
    prs: {
      bestWeight: pickBest('weight'),
      best1RM: pickBest('est1RM'),
      bestVolume: pickBest('volume'),
      bestReps: pickBest('reps'),
      bestSetReps: pickBest('bestSetReps'),
    },
  };
}

export const STANDARD_PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];

/**
 * Calculates the barbell plates needed per side to reach `targetWeightKg`
 * given a bar weight (`20`, `15`, `10`, or `0` for total-only).
 */
export function calculatePlateBreakdown(
  targetWeightKg,
  barWeightKg = 20,
  availablePlates = STANDARD_PLATES_KG
) {
  const target = Number(targetWeightKg);
  const bar = Math.max(0, Number(barWeightKg) || 0);
  if (!Number.isFinite(target) || target <= 0) {
    return { perSide: [], loadedWeight: bar, remainder: 0, isBarOnly: true };
  }
  if (target <= bar) {
    return { perSide: [], loadedWeight: bar, remainder: 0, isBarOnly: true };
  }

  let remainingPerSide = (target - bar) / 2;
  const perSide = [];
  const sortedPlates = [...availablePlates].filter((p) => p > 0).sort((a, b) => b - a);

  for (const plate of sortedPlates) {
    if (remainingPerSide + 1e-6 >= plate) {
      const count = Math.floor((remainingPerSide + 1e-6) / plate);
      if (count > 0) {
        perSide.push({ plate, count });
        remainingPerSide = Math.max(0, Math.round((remainingPerSide - count * plate) * 1000) / 1000);
      }
    }
  }

  const platesPerSideTotal = perSide.reduce((sum, item) => sum + item.plate * item.count, 0);
  const loadedWeight = Math.round((bar + platesPerSideTotal * 2) * 100) / 100;
  const remainder = Math.round(Math.max(0, target - loadedWeight) * 100) / 100;

  return {
    perSide,
    loadedWeight,
    remainder,
    isBarOnly: perSide.length === 0,
  };
}

/**
 * Summarizes a logged workout session (`{ setsData }`) into a compact 1-line
 * card preview like `"3 × 10 @ 20kg"` or `"3 sets · 42 reps"`.
 */
export function formatCompactWorkoutPreview(lastLog) {
  const sets = Array.isArray(lastLog?.setsData) ? lastLog.setsData : [];
  if (sets.length === 0) return '';

  const workingSets = sets.filter((s) => !s?.warmup);
  const active = workingSets.length > 0 ? workingSets : sets;

  const parsed = active
    .map((s) => ({
      w: parseFloat(s?.weight) || 0,
      r: parseFloat(s?.reps) || 0,
    }))
    .filter((s) => s.r > 0 || s.w > 0);

  if (parsed.length === 0) return '';

  const allSameReps = parsed.every((s) => s.r === parsed[0].r);
  const allSameWeight = parsed.every((s) => s.w === parsed[0].w);
  const maxWeight = Math.max(...parsed.map((s) => s.w));
  const totalReps = parsed.reduce((sum, s) => sum + s.r, 0);

  if (allSameReps && allSameWeight) {
    if (maxWeight > 0) {
      return `${parsed.length} × ${parsed[0].r} @ ${maxWeight}kg`;
    }
    return `${parsed.length} × ${parsed[0].r} reps`;
  }

  if (maxWeight > 0) {
    return `${parsed.length} sets · ${maxWeight}kg max · ${totalReps}r`;
  }
  return `${parsed.length} sets · ${totalReps} reps`;
}

/**
 * Evaluates live sets inside WorkoutLogModal against historical PRs and the
 * previous session to show real-time overload deltas and PR badges.
 */
export function evaluateLiveSetProgress(setsData = [], analysis = null, lastSessionLog = null) {
  const safeSets = Array.isArray(setsData) ? setsData : [];
  const nonWarmup = safeSets.filter((s) => !s?.warmup);
  const working = nonWarmup.length > 0 ? nonWarmup : safeSets;

  let totalReps = 0;
  let totalVolume = 0;
  let maxWeight = 0;
  let bestEst1RM = 0;
  let bestSetReps = 0;
  let completedSetsCount = 0;

  safeSets.forEach((s) => {
    if (s?.done) completedSetsCount += 1;
  });

  working.forEach((s) => {
    const w = parseFloat(s?.weight) || 0;
    const r = parseFloat(s?.reps) || 0;
    if (r > 0) {
      totalReps += r;
      if (r > bestSetReps) bestSetReps = r;
    }
    if (w > maxWeight) maxWeight = w;
    if (w > 0 && r > 0) {
      totalVolume += w * r;
      const e1rm = estimateOneRepMax(w, r);
      if (e1rm > bestEst1RM) bestEst1RM = e1rm;
    }
  });

  totalVolume = Math.round(totalVolume * 10) / 10;

  let prevReps = 0;
  let prevVolume = 0;
  let prevMaxWeight = 0;
  const prevSets = Array.isArray(lastSessionLog?.setsData) ? lastSessionLog.setsData : [];
  const prevWorking = prevSets.filter((s) => !s?.warmup);
  const prevActive = prevWorking.length > 0 ? prevWorking : prevSets;
  prevActive.forEach((s) => {
    const w = parseFloat(s?.weight) || 0;
    const r = parseFloat(s?.reps) || 0;
    if (r > 0) prevReps += r;
    if (w > prevMaxWeight) prevMaxWeight = w;
    if (w > 0 && r > 0) prevVolume += w * r;
  });
  prevVolume = Math.round(prevVolume * 10) / 10;

  const hasHistory = Boolean(analysis && analysis.totalSessions > 0);
  const prs = analysis?.prs || {};
  const isNewWeightPR = Boolean(hasHistory && maxWeight > 0 && prs.bestWeight?.value > 0 && maxWeight > prs.bestWeight.value);
  const isNew1RMPR = Boolean(hasHistory && bestEst1RM > 0 && prs.best1RM?.value > 0 && bestEst1RM > prs.best1RM.value);
  const isNewVolumePR = Boolean(hasHistory && totalVolume > 0 && prs.bestVolume?.value > 0 && totalVolume > prs.bestVolume.value);
  const isNewRepsPR = Boolean(hasHistory && totalReps > 0 && prs.bestReps?.value > 0 && totalReps > prs.bestReps.value);

  return {
    totalSetsCount: safeSets.length,
    workingSetsCount: working.length,
    completedSetsCount,
    totalReps,
    totalVolume,
    maxWeight,
    bestEst1RM,
    bestSetReps,
    volumeDelta: prevVolume > 0 && totalVolume > 0 ? Math.round((totalVolume - prevVolume) * 10) / 10 : null,
    repsDelta: prevReps > 0 && totalReps > 0 ? totalReps - prevReps : null,
    isNewWeightPR,
    isNew1RMPR,
    isNewVolumePR,
    isNewRepsPR,
  };
}

/**
 * Generates a concise progressive-overload target hint from the previous session.
 */
export function getNextOverloadSuggestion(lastSessionLog, isBodyweight = true) {
  const prevSets = Array.isArray(lastSessionLog?.setsData) ? lastSessionLog.setsData : [];
  const working = prevSets.filter((s) => !s?.warmup);
  const active = working.length > 0 ? working : prevSets;
  if (active.length === 0) return '';

  const parsed = active
    .map((s) => ({ w: parseFloat(s?.weight) || 0, r: parseFloat(s?.reps) || 0 }))
    .filter((s) => s.r > 0);
  if (parsed.length === 0) return '';

  const maxWeight = Math.max(...parsed.map((s) => s.w));
  const totalReps = parsed.reduce((sum, s) => sum + s.r, 0);

  if (!isBodyweight || maxWeight > 0) {
    const topSet = parsed.reduce((best, s) => (s.w > best.w || (s.w === best.w && s.r > best.r) ? s : best), parsed[0]);
    const step = topSet.w >= 20 ? 2.5 : 1;
    const nextWeight = Math.round((topSet.w + step) * 10) / 10;
    return `Target: beat ${topSet.w}kg × ${topSet.r} (try ${topSet.w}kg × ${topSet.r + 1} or ${nextWeight}kg × ${topSet.r})`;
  }

  const targetReps = totalReps + Math.max(1, parsed.length);
  return `Target: beat last time's ${totalReps} total reps (aim for ${targetReps}+)`;
}


// ---------------------------------------------------------------------------
// Daily workout push: streak, evening nudges, 10-minute minimum
// ---------------------------------------------------------------------------

export const WORKOUT_NUDGE_TIMES = ['19:50', '20:00'];
export const WORKOUT_NUDGE_PREFIX = 'workout_nudge_';
export const MINIMUM_WORKOUT_TITLE = '10-min minimum workout';
export const MINIMUM_WORKOUT_MINUTES = 10;
export const MINIMUM_WORKOUT_STEPS = [
  { label: 'Warm-up: march on the spot or jumping jacks', detail: '2 min' },
  { label: 'Squats', detail: '10 reps' },
  { label: 'Push-ups (knees are fine)', detail: '8 reps' },
  { label: 'Glute bridges', detail: '10 reps' },
  { label: 'Plank', detail: '20 sec' },
  { label: 'Repeat the 4 moves above', detail: '3 rounds in total' },
  { label: 'Stretch it out', detail: '1 min' },
];

/** Set of `YYYY-MM-DD` dates with at least one logged workout (any exercise, incl. the minimum). */
export function getWorkoutLogDates(tasks = []) {
  const dates = new Set();
  tasks.forEach((task) => {
    if (!task || task.isDeleted) return;
    getWorkoutLogs(task).forEach((log) => {
      if (typeof log?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(log.date)) dates.add(log.date);
    });
  });
  return dates;
}

export const hasWorkoutLoggedOn = (tasks = [], dateStr) => getWorkoutLogDates(tasks).has(dateStr);

/**
 * Consecutive days with a logged workout.
 * - current: streak ending today (if logged today) or yesterday (still alive until tonight)
 * - loggedToday: whether today already counts
 * - atRisk: a streak exists but today isn't logged yet
 * - longest: best run ever
 */
export function getWorkoutStreak(tasks = [], todayStr = formatLocalDate(new Date())) {
  const dates = getWorkoutLogDates(tasks);
  const today = parseLocalDate(todayStr);
  if (!today) return { current: 0, loggedToday: false, atRisk: false, longest: 0 };

  const loggedToday = dates.has(todayStr);
  const cursor = new Date(today);
  if (!loggedToday) cursor.setDate(cursor.getDate() - 1);
  let current = 0;
  while (dates.has(formatLocalDate(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  let longest = 0;
  let run = 0;
  let prev = null;
  [...dates].sort().forEach((dateStr) => {
    const d = parseLocalDate(dateStr);
    if (prev && localDayDiff(prev.getTime(), d) === 1) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
    prev = d;
  });

  return { current, loggedToday, atRisk: !loggedToday && current > 0, longest: Math.max(longest, current) };
}

/**
 * Evening workout nudges (7:50 PM and 8:00 PM local) for today and the next `days - 1` days.
 * Today's nudges are dropped once a workout is logged today or once their time has passed.
 */
export function buildWorkoutNudges(tasks = [], now = new Date(), days = 7) {
  const todayStr = formatLocalDate(now);
  const streak = getWorkoutStreak(tasks, todayStr);
  const nudges = [];
  for (let offset = 0; offset < days; offset += 1) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() + offset);
    const dateStr = formatLocalDate(day);
    if (offset === 0 && streak.loggedToday) continue;

    WORKOUT_NUDGE_TIMES.forEach((time, index) => {
      const [hh, mm] = time.split(':').map(Number);
      const at = new Date(day);
      at.setHours(hh, mm, 0, 0);
      if (at.getTime() <= now.getTime()) return;

      let title;
      let body;
      if (index === 0) {
        title = '🏋️ Workout time';
        if (offset === 0 && streak.current > 0) {
          body = `Keep your ${streak.current}-day streak alive. Even the 10-min minimum counts.`;
        } else if (offset === 0) {
          body = 'Start a new streak tonight. Even the 10-min minimum counts.';
        } else {
          body = 'Time for your evening workout. Even the 10-min minimum counts.';
        }
      } else {
        title = '⏰ Still time to work out';
        body = 'No workout logged yet today. Do the 10-min minimum now.';
      }
      nudges.push({
        id: `${WORKOUT_NUDGE_PREFIX}${dateStr}_${time.replace(':', '')}`,
        dateStr,
        time,
        triggerAtMs: at.getTime(),
        title,
        body,
      });
    });
  }
  return nudges;
}

/** A quick "10-min minimum" log entry; it counts as a workout for streaks and the calendar. */
export const buildMinimumWorkoutLog = (dateStr) => ({
  date: dateStr,
  setsData: [],
  quick: true,
  durationMin: MINIMUM_WORKOUT_MINUTES,
});

// ---------------------------------------------------------------------------
// Weekly workout recap (shown on Sundays)
// ---------------------------------------------------------------------------

export const WORKOUT_RECAP_DISMISS_KEY = 'dayboard_workout_recap_dismissed_v1';
const RECAP_DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Monday (`YYYY-MM-DD`) of the Monday–Sunday week containing `dateStr`. */
export function getWeekStartMonday(dateStr) {
  const d = parseLocalDate(dateStr);
  if (!d) return null;
  const offset = (d.getDay() + 6) % 7; // Mon=0 … Sun=6
  d.setDate(d.getDate() - offset);
  return formatLocalDate(d);
}

export const isRecapDay = (dateStr) => parseLocalDate(dateStr)?.getDay() === 0;

/**
 * Recap of the Monday–Sunday week containing `todayStr`:
 * - days: one entry per weekday with logged / isToday / isFuture
 * - workedDays / missedDays: past days (before today) without a log count as missed;
 *   today is never "missed" because the evening workout may still happen
 * - minutes: sum of durationMin (timed sessions and the 10-min minimum); days with
 *   logs that have no duration (older or back-dated logs) are counted in `untimedDays`
 * - streak: current/longest from getWorkoutStreak; lastWeekDays for comparison
 */
export function buildWeeklyWorkoutRecap(tasks = [], todayStr = formatLocalDate(new Date())) {
  const weekStart = getWeekStartMonday(todayStr);
  if (!weekStart) return null;
  const weekDates = RECAP_DAY_LABELS.map((_, i) => shiftLocalDateKey(weekStart, i));
  const inWeek = new Set(weekDates);
  const logDates = getWorkoutLogDates(tasks);

  let minutes = 0;
  let sets = 0;
  const untimedDates = new Set();
  tasks.forEach((task) => {
    if (!task || task.isDeleted) return;
    getWorkoutLogs(task).forEach((log) => {
      if (!log || !inWeek.has(log.date) || log.date > todayStr) return;
      const duration = Number(log.durationMin);
      if (Number.isFinite(duration) && duration > 0) {
        minutes += duration;
      } else {
        untimedDates.add(log.date);
      }
      (Array.isArray(log.setsData) ? log.setsData : []).forEach((s) => {
        if (!s?.warmup && Number(s?.reps) > 0) sets += 1;
      });
    });
  });

  const days = weekDates.map((dateStr, i) => ({
    dateStr,
    label: RECAP_DAY_LABELS[i],
    logged: logDates.has(dateStr),
    isToday: dateStr === todayStr,
    isFuture: dateStr > todayStr,
  }));
  const workedDays = days.filter((d) => d.logged && !d.isFuture).length;
  const missedDays = days.filter((d) => !d.logged && d.dateStr < todayStr).map((d) => d.label);
  const lastWeekDays = RECAP_DAY_LABELS.reduce(
    (n, _, i) => n + (logDates.has(shiftLocalDateKey(weekStart, i - 7)) ? 1 : 0),
    0
  );
  const streak = getWorkoutStreak(tasks, todayStr);

  return {
    weekStart,
    weekEnd: weekDates[6],
    days,
    workedDays,
    missedDays,
    loggedToday: logDates.has(todayStr),
    minutes,
    untimedDays: untimedDates.size,
    sets,
    lastWeekDays,
    streak,
  };
}

function shiftLocalDateKey(dateStr, delta) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + delta);
  return formatLocalDate(d);
}

// ---------------------------------------------------------------------------
// Automatic workout timing: start (log opened) → each set ticked → finish (saved)
// ---------------------------------------------------------------------------

/** Timed sessions longer than this were almost certainly left open, so no duration is stored. */
export const MAX_TIMED_WORKOUT_MINUTES = 180;

const isTimestamp = (v) => Number.isFinite(v) && v > 0;

/**
 * Seconds each ticked set took, by set index (null when unknown).
 * Sets are timed in the order they were ticked: the first from `startedAt`,
 * each later one from the previous tick, so rest before a set counts toward it.
 */
export function getSetDurationsSec(sets = [], startedAt = null) {
  const result = sets.map(() => null);
  const ticked = sets
    .map((s, index) => ({ index, doneAt: s?.done !== false ? s?.doneAt : null }))
    .filter((s) => isTimestamp(s.doneAt))
    .sort((a, b) => a.doneAt - b.doneAt);
  let prev = isTimestamp(startedAt) ? startedAt : null;
  ticked.forEach(({ index, doneAt }) => {
    if (prev !== null && doneAt >= prev) result[index] = Math.round((doneAt - prev) / 1000);
    prev = doneAt;
  });
  return result;
}

/** "0:45", "12:05", "1:02:30" */
export function formatDurationClock(totalSec) {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '';
  const sec = Math.round(totalSec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/**
 * Builds the saved log entry. Sets keep weight/reps/warmup plus doneAt/durationSec when ticked.
 * With a valid start and finish, the log also gets startedAt, finishedAt and durationMin
 * (at least 1, dropped when over MAX_TIMED_WORKOUT_MINUTES).
 */
export function buildTimedWorkoutLog(dateStr, sets = [], { startedAt = null, finishedAt = null } = {}) {
  const limited = (sets || []).slice(0, 50);
  const durations = getSetDurationsSec(limited, startedAt);
  const setsData = limited.map((s, i) => ({
    weight: s?.weight ?? '',
    reps: s?.reps ?? '',
    ...(s?.warmup ? { warmup: true } : {}),
    ...(isTimestamp(s?.doneAt) && s?.done !== false ? { doneAt: s.doneAt } : {}),
    ...(durations[i] !== null
      ? { durationSec: durations[i] }
      : Number.isFinite(s?.durationSec) && s?.done !== false
        ? { durationSec: s.durationSec }
        : {}),
  }));
  const log = { date: dateStr, setsData };
  if (isTimestamp(startedAt) && isTimestamp(finishedAt) && finishedAt >= startedAt) {
    log.startedAt = startedAt;
    log.finishedAt = finishedAt;
    const minutes = Math.max(1, Math.round((finishedAt - startedAt) / 60000));
    if (minutes <= MAX_TIMED_WORKOUT_MINUTES) log.durationMin = minutes;
  }
  return log;
}

/** Keeps the timing of a log that is being edited (sets matched by position). */
export function keepLogTiming(previousLog, nextLog) {
  if (!previousLog || !nextLog) return nextLog;
  const merged = { ...nextLog };
  ['startedAt', 'finishedAt', 'durationMin', 'quick'].forEach((key) => {
    if (previousLog[key] !== undefined && merged[key] === undefined) merged[key] = previousLog[key];
  });
  const prevSets = Array.isArray(previousLog.setsData) ? previousLog.setsData : [];
  merged.setsData = (nextLog.setsData || []).map((s, i) => {
    const old = prevSets[i];
    if (!old) return s;
    return {
      ...s,
      ...(isTimestamp(old.doneAt) && s.doneAt === undefined ? { doneAt: old.doneAt } : {}),
      ...(Number.isFinite(old.durationSec) && s.durationSec === undefined ? { durationSec: old.durationSec } : {}),
    };
  });
  return merged;
}
