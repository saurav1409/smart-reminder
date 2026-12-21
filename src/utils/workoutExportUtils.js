import { isTaskScheduledOnDate } from '../recurrence.js';
import { buildBodySummaryText, splitBodyDocs } from './bodyMetricsUtils.js';
import { formatLocalDate, localDayDiff, parseLocalDate, shiftLocalDate } from './dateUtils.js';
import { estimateOneRepMax, getWorkoutLogDates, getWorkoutLogs, getWorkoutStreak } from './workoutUtils.js';

export const WORKOUT_EXPORT_RANGES = [
  { value: '28', label: 'Last 4 weeks', days: 28 },
  { value: '90', label: 'Last 3 months', days: 90 },
  { value: 'all', label: 'All time', days: null },
];

export const WORKOUT_REVIEW_PROMPT = `Please review my workout routine using the data below, which is exported from my own workout tracker.

1. Summarise how consistent I have been.
2. Tell me which muscle groups or movements are covered well, and which are missing or undertrained.
3. Judge my progress on each exercise: improving, flat or declining.
4. Check whether my sets, reps, weights and rest days make sense, and flag any injury or overtraining risk.
5. Suggest an improved weekly plan with exact exercises, sets, reps and how to progress.

Before suggesting the plan, ask me about anything important that is missing, such as my goal, age, injuries, equipment and time available.`;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const dayLabel = (dateStr) => `${dateStr} ${DAY_NAMES[parseLocalDate(dateStr).getDay()]}`;
const oneLine = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const positive = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const formatSchedule = (source) => {
  const data = Array.isArray(source?.recurrenceData) ? source.recurrenceData.join(', ') : source?.recurrenceData;
  const freq = source?.frequency || 'One Time';
  if (freq === 'In X Days') return `every ${plural(Number(data) || 1, 'day')}`;
  if (freq === 'Day of Month') return `day ${data} of each month`;
  if (freq === 'Day of Week') return `every ${data}`;
  return freq.toLowerCase();
};

const getRepSets = (log) => (Array.isArray(log?.setsData) ? log.setsData : []).filter((s) => positive(s?.reps));

const formatSet = (s) => {
  const weight = positive(s.weight);
  return `${weight ? `${weight}kg x ` : ''}${positive(s.reps)}${weight ? '' : ' reps'}${s.warmup ? ' (warm-up)' : ''}`;
};

const formatLog = (log) => {
  const sets = getRepSets(log);
  const text = log.quick
    ? 'short minimum workout, no sets recorded'
    : sets.length
      ? sets.map(formatSet).join(', ')
      : 'marked done, no sets recorded';
  return `${text}${positive(log.durationMin) ? ` [${log.durationMin} min]` : ''}`;
};

/** Best working set: highest estimated 1-rep max when weighted, otherwise most reps. */
const getBestSet = (logs) => {
  let best = null;
  logs.forEach((log) => {
    getRepSets(log).filter((s) => !s.warmup).forEach((s) => {
      const candidate = { set: s, date: log.date, oneRepMax: estimateOneRepMax(s.weight, s.reps), reps: positive(s.reps) };
      if (
        !best ||
        candidate.oneRepMax > best.oneRepMax ||
        (candidate.oneRepMax === best.oneRepMax && candidate.reps > best.reps)
      ) {
        best = candidate;
      }
    });
  });
  return best;
};

/** Groups workout tasks by exercise, each with its logs (oldest first), within [fromStr, todayStr]. */
function collectExercises(tasks, exercises, fromStr, todayStr) {
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));
  const byName = new Map(exercises.map((ex) => [oneLine(ex.name).toLowerCase(), ex]));
  const inRange = (d) => typeof d === 'string' && DATE_RE.test(d) && d <= todayStr && (!fromStr || d >= fromStr);
  const groups = new Map();

  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId) return;
    const allLogs = getWorkoutLogs(task);
    const isWorkout = task.column === 'workout' || task.previousColumn === 'workout';
    if (!isWorkout && allLogs.length === 0) return;

    const nameKey = oneLine(task.content).toLowerCase();
    const exercise = byId.get(task.exerciseId) || byName.get(nameKey) || null;
    const key = exercise ? `id:${exercise.id}` : `name:${nameKey}`;
    if (!groups.has(key)) {
      groups.set(key, { name: oneLine(exercise?.name || task.content), exercise, tasks: [], logs: [] });
    }
    const group = groups.get(key);
    group.tasks.push(task);

    const loggedDates = new Set(allLogs.map((l) => l?.date));
    allLogs.forEach((log) => {
      if (inRange(log?.date)) group.logs.push(log);
    });
    // Ticked off from the phone widget: done, but without any sets.
    new Set(task.completedDates || []).forEach((date) => {
      if (inRange(date) && !loggedDates.has(date)) group.logs.push({ date, setsData: [] });
    });
  });

  const result = [...groups.values()];
  result.forEach((g) => g.logs.sort((a, b) => a.date.localeCompare(b.date)));
  return result;
}

/** Past scheduled dates without a log that day, and dates skipped on purpose. */
function getMissedAndSkipped(group, fromStr, todayStr) {
  const done = new Set(group.logs.map((l) => l.date));
  const missed = new Set();
  const skipped = new Set();
  group.tasks.forEach((task) => {
    (task.skippedDates || []).forEach((d) => {
      if (DATE_RE.test(d) && d <= todayStr && (!fromStr || d >= fromStr) && !done.has(d)) skipped.add(d);
    });
    if (!DATE_RE.test(task.startDate || '') || (task.frequency || 'One Time') === 'One Time') return;
    let cursor = fromStr && fromStr > task.startDate ? fromStr : task.startDate;
    while (cursor < todayStr) {
      if (!done.has(cursor) && isTaskScheduledOnDate(task, parseLocalDate(cursor))) missed.add(cursor);
      cursor = shiftLocalDate(cursor, 1);
    }
  });
  return { missed: [...missed].sort(), skipped: [...skipped].sort() };
}

/**
 * Plain-text workout export to paste into any AI chat: review request, overview, one summary per
 * exercise, then every logged session by date. Body measurements are only added when asked for.
 */
export function buildWorkoutExportText({
  tasks = [],
  exercises = [],
  bodyDocs = [],
  rangeDays = null,
  includeBody = false,
  todayStr = formatLocalDate(new Date()),
} = {}) {
  const fromStr = rangeDays ? shiftLocalDate(todayStr, -(rangeDays - 1)) : null;
  const groups = collectExercises(tasks, exercises, fromStr, todayStr);
  const logged = groups.filter((g) => g.logs.length > 0);

  const byDate = new Map();
  logged.forEach((g) => {
    g.logs.forEach((log) => {
      if (!byDate.has(log.date)) byDate.set(log.date, []);
      byDate.get(log.date).push({ name: g.name, log });
    });
  });
  const dates = [...byDate.keys()].sort();

  const lines = [WORKOUT_REVIEW_PROMPT, '', '=== OVERVIEW ==='];
  if (dates.length === 0) {
    lines.push(`No workouts logged ${fromStr ? `from ${fromStr} to ${todayStr}` : 'yet'}.`);
  } else {
    // Before the first log there is nothing to measure, so the span never starts earlier than that.
    const spanDays = localDayDiff(parseLocalDate(dates[0]).getTime(), parseLocalDate(todayStr)) + 1;
    const allLogs = logged.flatMap((g) => g.logs);
    const workingSets = allLogs.reduce((n, l) => n + getRepSets(l).filter((s) => !s.warmup).length, 0);
    const timed = allLogs.filter((l) => positive(l.durationMin));
    const streak = getWorkoutStreak(tasks, todayStr);
    let longestGap = 0;
    dates.forEach((d, i) => {
      if (i === 0) return;
      const gap = localDayDiff(parseLocalDate(dates[i - 1]).getTime(), parseLocalDate(d)) - 1;
      longestGap = Math.max(longestGap, gap);
    });

    lines.push(`Period: ${dates[0]} (first workout) to ${todayStr} (export date), ${plural(spanDays, 'day')}`);
    lines.push(
      `Days trained: ${dates.length}${spanDays >= 7 ? `, about ${Math.round((dates.length / spanDays) * 70) / 10} per week` : ''}`
    );
    lines.push(`Longest break between workouts: ${plural(longestGap, 'rest day')} in a row`);
    lines.push(`Daily streak: ${streak.current} now, ${streak.longest} best ever`);
    lines.push(`Working sets: ${workingSets}`);
    if (timed.length) {
      const minutes = timed.reduce((n, l) => n + positive(l.durationMin), 0);
      lines.push(`Recorded time: ${minutes} min across ${timed.length} of ${allLogs.length} exercise logs (the others were not timed)`);
    }
  }

  lines.push('', '=== EXERCISES ===');
  const configured = groups.filter((g) => g.logs.length > 0 || g.exercise);
  if (configured.length === 0) lines.push('None set up.');
  configured.forEach((g) => {
    const source = g.exercise || g.tasks[0];
    const type = g.exercise?.type || g.tasks[0].workoutType || 'bodyweight';
    const target = oneLine(g.exercise?.targetMuscle);
    lines.push(`- ${g.name} (${type}${target ? `, target: ${target}` : ''}). Schedule: ${formatSchedule(source)}.`);
    lines.push(`  Logged ${plural(g.logs.length, 'time')}.`);
    const withSets = g.logs.filter((l) => getRepSets(l).length > 0);
    if (withSets.length) {
      const first = withSets[0];
      const last = withSets[withSets.length - 1];
      lines.push(`  First: ${formatLog(first)} on ${first.date}`);
      if (last !== first) lines.push(`  Latest: ${formatLog(last)} on ${last.date}`);
      const best = getBestSet(withSets);
      if (best) {
        lines.push(
          `  Best set: ${formatSet(best.set)} on ${best.date}${best.oneRepMax ? ` (estimated 1-rep max ${best.oneRepMax}kg)` : ''}`
        );
      }
    }
    const { missed, skipped } = getMissedAndSkipped(g, fromStr, todayStr);
    if (missed.length) lines.push(`  Scheduled but not logged that day (${missed.length}): ${missed.join(', ')}`);
    if (skipped.length) lines.push(`  Skipped on purpose (${skipped.length}): ${skipped.join(', ')}`);
  });

  if (dates.length) {
    lines.push('', '=== WORKOUT LOG (oldest first) ===');
    dates.forEach((date) => {
      lines.push(dayLabel(date));
      byDate.get(date).forEach(({ name, log }) => lines.push(`  ${name}: ${formatLog(log)}`));
    });
  }

  if (includeBody) {
    const { entries, settings } = splitBodyDocs(bodyDocs);
    if (entries.length) {
      lines.push('', '=== BODY MEASUREMENTS ===', buildBodySummaryText(entries, settings, getWorkoutLogDates(tasks), todayStr));
    }
  }

  lines.push(
    '',
    '=== HOW TO READ THIS ===',
    '- Sets are listed in order as "weight x reps". Plain reps mean no added weight.',
    '- Minutes in brackets are for that one exercise, including rest between sets.',
    '- "Scheduled but not logged" uses my current schedule, so a workout done a day late or a schedule I changed later can show up there.'
  );
  return lines.join('\n');
}
