import { formatLocalDate, parseLocalDate, shiftLocalDate } from './dateUtils.js';

// Body check-ins: one Firestore doc per day in `body_metrics` (id `${uid}_${date}`), plus one
// settings doc (id `${uid}_settings`, kind 'settings'). Values are always stored in kg / cm / %.

export const BODY_METRICS = [
  { key: 'weightKg', label: 'Weight', short: 'Weight', unitType: 'weight', emoji: '⚖️', good: 0, min: 20, max: 300,
    tip: 'Morning, after the bathroom, before eating. Same scale each time.' },
  { key: 'bodyFatPct', label: 'Body fat', short: 'Fat %', unitType: 'percent', emoji: '💧', good: -1, min: 2, max: 70,
    tip: 'From a smart scale or the gym. Use the same device every time.' },
  { key: 'waistCm', label: 'Waist', short: 'Waist', unitType: 'length', emoji: '〰️', good: -1, min: 30, max: 250,
    tip: 'At the navel, tape level, belly relaxed. Breathe out normally.' },
  { key: 'chestCm', label: 'Chest', short: 'Chest', unitType: 'length', emoji: '🫁', good: 0, min: 30, max: 250,
    tip: 'Around the fullest part, under the armpits, arms down.' },
  { key: 'hipsCm', label: 'Hips', short: 'Hips', unitType: 'length', emoji: '🍑', good: -1, min: 30, max: 250,
    tip: 'Around the widest part of the bottom, feet together.' },
  { key: 'bicepsCm', label: 'Biceps', short: 'Biceps', unitType: 'length', emoji: '💪', good: 1, min: 10, max: 100,
    tip: 'Same arm each time, at the thickest point, arm flexed.' },
  { key: 'thighCm', label: 'Thigh', short: 'Thigh', unitType: 'length', emoji: '🦵', good: 0, min: 20, max: 150,
    tip: 'Same leg each time, the widest part just below the bottom.' },
  { key: 'neckCm', label: 'Neck', short: 'Neck', unitType: 'length', emoji: '🧣', good: 0, min: 15, max: 80,
    tip: 'Just below the Adam\u2019s apple / larynx, looking straight ahead.' },
];

export const BODY_METRIC_KEYS = BODY_METRICS.map((m) => m.key);
export const getMetricDef = (key) => BODY_METRICS.find((m) => m.key === key) || null;

export const CHECKIN_CADENCES = [
  { value: 'weekly', label: 'Every week', days: 7 },
  { value: 'biweekly', label: 'Every 2 weeks', days: 14 },
  { value: 'monthly', label: 'Every month', days: 30 },
];

export const DEFAULT_BODY_SETTINGS = {
  cadence: 'weekly',
  weekday: 0, // Sunday (JS getDay)
  weightUnit: 'kg',
  lengthUnit: 'cm',
  goals: {},
};

export const CHART_RANGES = [
  { value: '1m', label: '1M', days: 30 },
  { value: '3m', label: '3M', days: 91 },
  { value: '6m', label: '6M', days: 182 },
  { value: '1y', label: '1Y', days: 365 },
  { value: 'all', label: 'All', days: null },
];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;

export const round = (n, dp = 1) => {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
};

const toNumber = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export const bodyEntryDocId = (uid, date) => `${uid}_${date}`;
export const bodySettingsDocId = (uid) => `${uid}_settings`;

export function normalizeBodySettings(raw) {
  const s = { ...DEFAULT_BODY_SETTINGS, ...(raw || {}) };
  if (!CHECKIN_CADENCES.some((c) => c.value === s.cadence)) s.cadence = DEFAULT_BODY_SETTINGS.cadence;
  const wd = Number(s.weekday);
  s.weekday = Number.isInteger(wd) && wd >= 0 && wd <= 6 ? wd : DEFAULT_BODY_SETTINGS.weekday;
  s.weightUnit = s.weightUnit === 'lb' ? 'lb' : 'kg';
  s.lengthUnit = s.lengthUnit === 'in' ? 'in' : 'cm';
  const goals = {};
  Object.entries(s.goals && typeof s.goals === 'object' ? s.goals : {}).forEach(([k, v]) => {
    const n = toNumber(v);
    if (BODY_METRIC_KEYS.includes(k) && n !== null && n > 0) goals[k] = n;
  });
  s.goals = goals;
  return s;
}

/** Splits the raw `body_metrics` docs into sorted (oldest first) entries + settings. */
export function splitBodyDocs(docs = []) {
  let settings = null;
  const byDate = new Map();
  docs.forEach((d) => {
    if (!d) return;
    if (d.kind === 'settings') {
      settings = d;
      return;
    }
    if (typeof d.date !== 'string' || !DATE_RE.test(d.date)) return;
    const values = {};
    BODY_METRIC_KEYS.forEach((k) => {
      const n = toNumber(d[k]);
      if (n !== null) values[k] = n;
    });
    if (Object.keys(values).length === 0) return;
    byDate.set(d.date, { id: d.id, date: d.date, note: d.note || '', createdAt: d.createdAt ?? null, ...values });
  });
  const entries = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return { entries, settings: normalizeBodySettings(settings) };
}

export function getMetricSeries(entries = [], key) {
  return entries
    .filter((e) => Number.isFinite(e?.[key]))
    .map((e) => ({ date: e.date, value: e[key] }));
}

/** Latest value, the previous one, and the change between them. */
export function getLatestChange(entries = [], key) {
  const series = getMetricSeries(entries, key);
  if (series.length === 0) return null;
  const last = series[series.length - 1];
  const prev = series.length > 1 ? series[series.length - 2] : null;
  return {
    value: last.value,
    date: last.date,
    prevValue: prev ? prev.value : null,
    prevDate: prev ? prev.date : null,
    delta: prev ? round(last.value - prev.value, 2) : null,
    first: series[0],
    totalDelta: series.length > 1 ? round(last.value - series[0].value, 2) : null,
  };
}

export function filterSeriesByRange(series = [], range = 'all', todayStr = formatLocalDate(new Date())) {
  const def = CHART_RANGES.find((r) => r.value === range);
  if (!def || !def.days) return series;
  const from = shiftLocalDate(todayStr, -def.days);
  return series.filter((p) => p.date >= from);
}

/** Rolling average over the previous `windowDays` days (by date, not by entry count). */
export function rollingAverage(series = [], windowDays = 7) {
  return series.map((p, i) => {
    const from = shiftLocalDate(p.date, -(windowDays - 1));
    let sum = 0;
    let n = 0;
    for (let j = i; j >= 0 && series[j].date >= from; j -= 1) {
      sum += series[j].value;
      n += 1;
    }
    return { date: p.date, value: round(sum / n, 2) };
  });
}

export function getSeriesStats(series = []) {
  if (series.length === 0) return null;
  let min = series[0];
  let max = series[0];
  series.forEach((p) => {
    if (p.value < min.value) min = p;
    if (p.value > max.value) max = p;
  });
  const first = series[0];
  const last = series[series.length - 1];
  return { min, max, first, last, change: round(last.value - first.value, 2), count: series.length };
}

// ---------- units ----------

export function toDisplayValue(value, unitType, settings = DEFAULT_BODY_SETTINGS) {
  if (!Number.isFinite(value)) return null;
  if (unitType === 'weight' && settings.weightUnit === 'lb') return round(value / KG_PER_LB, 1);
  if (unitType === 'length' && settings.lengthUnit === 'in') return round(value / CM_PER_IN, 1);
  return round(value, 1);
}

export function fromDisplayValue(value, unitType, settings = DEFAULT_BODY_SETTINGS) {
  const n = toNumber(value);
  if (n === null) return null;
  if (unitType === 'weight' && settings.weightUnit === 'lb') return round(n * KG_PER_LB, 2);
  if (unitType === 'length' && settings.lengthUnit === 'in') return round(n * CM_PER_IN, 2);
  return round(n, 2);
}

export function getUnitLabel(unitType, settings = DEFAULT_BODY_SETTINGS) {
  if (unitType === 'weight') return settings.weightUnit === 'lb' ? 'lb' : 'kg';
  if (unitType === 'length') return settings.lengthUnit === 'in' ? 'in' : 'cm';
  return '%';
}

export function getStepSize(unitType, settings = DEFAULT_BODY_SETTINGS) {
  if (unitType === 'length') return settings.lengthUnit === 'in' ? 0.25 : 0.5;
  if (unitType === 'weight') return settings.weightUnit === 'lb' ? 0.2 : 0.1;
  return 0.1;
}

export function formatSigned(delta, dp = 1) {
  if (!Number.isFinite(delta)) return '';
  const r = round(delta, dp);
  if (r === 0) return '±0';
  return `${r > 0 ? '+' : '−'}${Math.abs(r).toFixed(dp).replace(/\.0+$/, '')}`;
}

/**
 * Is a change good, bad or neutral? A goal wins (moving towards it is good);
 * otherwise the metric's default direction (waist down = good, biceps up = good).
 */
export function getChangeTone(key, delta, currentValue, goal) {
  if (!Number.isFinite(delta) || delta === 0) return 'neutral';
  if (Number.isFinite(goal) && Number.isFinite(currentValue)) {
    const before = currentValue - delta;
    return Math.abs(goal - currentValue) < Math.abs(goal - before) ? 'good' : 'bad';
  }
  const def = getMetricDef(key);
  if (!def || def.good === 0) return 'neutral';
  return Math.sign(delta) === def.good ? 'good' : 'bad';
}

/** 0–100: how far from the starting value to the goal you've come. */
export function getGoalProgress(startValue, currentValue, goal) {
  if (![startValue, currentValue, goal].every(Number.isFinite)) return null;
  const total = goal - startValue;
  if (total === 0) return 100;
  const pct = ((currentValue - startValue) / total) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

// ---------- check-in schedule ----------

/** First date strictly after `afterStr` that falls on `weekday` and is at least `minGap` days later. */
const nextWeekdayAfter = (afterStr, weekday, minGap) => {
  let cursor = shiftLocalDate(afterStr, minGap);
  for (let i = 0; i < 7; i += 1) {
    const d = parseLocalDate(cursor);
    if (d && d.getDay() === weekday) return cursor;
    cursor = shiftLocalDate(cursor, 1);
  }
  return cursor;
};

export function getNextCheckinDate(lastDate, settings = DEFAULT_BODY_SETTINGS) {
  const s = normalizeBodySettings(settings);
  if (!lastDate) return null;
  if (s.cadence === 'monthly') return shiftLocalDate(lastDate, 30);
  if (s.cadence === 'biweekly') return nextWeekdayAfter(lastDate, s.weekday, 10);
  return nextWeekdayAfter(lastDate, s.weekday, 4);
}

/**
 * Check-in status for the reminder: due when there's no entry yet or the next date has arrived.
 * `loggedToday` — today already has an entry (never due then).
 */
export function getCheckinStatus(entries = [], settings = DEFAULT_BODY_SETTINGS, todayStr = formatLocalDate(new Date())) {
  const last = entries.length ? entries[entries.length - 1].date : null;
  const loggedToday = entries.some((e) => e.date === todayStr);
  if (!last) return { due: true, firstTime: true, lastDate: null, nextDate: null, daysSince: null, loggedToday: false, overdueDays: 0 };
  const nextDate = getNextCheckinDate(last, settings);
  const daysSince = Math.round((parseLocalDate(todayStr) - parseLocalDate(last)) / 86_400_000);
  const due = !loggedToday && nextDate <= todayStr;
  const overdueDays = due ? Math.round((parseLocalDate(todayStr) - parseLocalDate(nextDate)) / 86_400_000) : 0;
  return { due, firstTime: false, lastDate: last, nextDate, daysSince, loggedToday, overdueDays };
}

// ---------- saving ----------

/**
 * Validates form values (already in kg / cm / %) and builds the Firestore doc.
 * Returns { data, errors } — errors maps metric key → message.
 */
export function buildBodyEntryDoc(uid, date, values = {}, { note = '', createdAt = null, now = Date.now() } = {}) {
  const errors = {};
  if (typeof date !== 'string' || !DATE_RE.test(date)) errors.date = 'Pick a date';
  const data = { userId: uid, kind: 'entry', date };
  let count = 0;
  BODY_METRICS.forEach((m) => {
    const n = toNumber(values[m.key]);
    if (n === null) return;
    if (n < m.min || n > m.max) {
      errors[m.key] = `${m.label} looks off (${m.min}–${m.max} ${m.unitType === 'weight' ? 'kg' : m.unitType === 'length' ? 'cm' : '%'})`;
      return;
    }
    data[m.key] = round(n, 2);
    count += 1;
  });
  if (count === 0 && !errors.date && Object.keys(errors).length === 0) errors.form = 'Enter at least one measurement';
  const trimmedNote = String(note || '').trim().slice(0, 500);
  if (trimmedNote) data.note = trimmedNote;
  data.createdAt = Number.isFinite(createdAt) ? createdAt : now;
  data.updatedAt = now;
  return { data, errors };
}

// ---------- chart ----------

/**
 * Turns a series into SVG coordinates. Dates map to x by real time, so gaps between check-ins show.
 * Extra values (goal, trend) can be included in the y-range via `includeValues`.
 */
export function buildChartGeometry(series = [], { width = 600, height = 220, padX = 36, padTop = 16, padBottom = 28, includeValues = [] } = {}) {
  if (series.length === 0) return null;
  const times = series.map((p) => parseLocalDate(p.date).getTime());
  const values = [...series.map((p) => p.value), ...includeValues.filter(Number.isFinite)];
  let minV = Math.min(...values);
  let maxV = Math.max(...values);
  if (maxV - minV < 1) {
    const mid = (maxV + minV) / 2;
    minV = mid - 0.5;
    maxV = mid + 0.5;
  }
  const padV = (maxV - minV) * 0.12;
  minV -= padV;
  maxV += padV;
  const minT = times[0];
  const maxT = times[times.length - 1];
  const spanT = maxT - minT || 1;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;
  const x = (t) => (series.length === 1 ? width / 2 : padX + ((t - minT) / spanT) * innerW);
  const y = (v) => padTop + (1 - (v - minV) / (maxV - minV)) * innerH;
  const points = series.map((p, i) => ({ ...p, x: round(x(times[i]), 2), y: round(y(p.value), 2) }));
  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const linePath = toPath(points);
  const baseY = padTop + innerH;
  const areaPath = points.length > 1
    ? `${linePath} L${points[points.length - 1].x},${baseY} L${points[0].x},${baseY} Z`
    : '';
  const yTicks = [0, 1, 2, 3].map((i) => {
    const v = minV + ((maxV - minV) * i) / 3;
    return { value: round(v, 1), y: round(y(v), 2) };
  });
  return {
    points,
    linePath,
    areaPath,
    yTicks,
    xForDate: (dateStr) => round(x(parseLocalDate(dateStr).getTime()), 2),
    yForValue: (v) => round(y(v), 2),
    pathFor: (s) => toPath(s.map((p) => ({ x: round(x(parseLocalDate(p.date).getTime()), 2), y: round(y(p.value), 2) }))),
    width,
    height,
    padX,
    baseY,
  };
}

export function findNearestPointIndex(points = [], x) {
  if (points.length === 0) return -1;
  let best = 0;
  points.forEach((p, i) => {
    if (Math.abs(p.x - x) < Math.abs(points[best].x - x)) best = i;
  });
  return best;
}

export function sparklinePath(series = [], width = 80, height = 24) {
  if (series.length < 2) return '';
  const g = buildChartGeometry(series, { width, height, padX: 2, padTop: 2, padBottom: 2 });
  return g ? g.linePath : '';
}

// ---------- workouts + AI ----------

/** Workouts logged after `fromDate` up to and including `toDate`. */
export function countWorkoutsBetween(workoutDates, fromDate, toDate) {
  if (!workoutDates || !toDate) return 0;
  let n = 0;
  workoutDates.forEach((d) => {
    if ((!fromDate || d > fromDate) && d <= toDate) n += 1;
  });
  return n;
}

const fmtValue = (key, v, settings) => {
  const def = getMetricDef(key);
  return `${toDisplayValue(v, def.unitType, settings)} ${getUnitLabel(def.unitType, settings)}`;
};

/**
 * Plain-text summary to paste into an AI chat (or feed a future in-app planner):
 * latest values, 30/90-day changes, goals, and workout frequency.
 */
export function buildBodySummaryText(entries = [], settings = DEFAULT_BODY_SETTINGS, workoutDates = new Set(), todayStr = formatLocalDate(new Date())) {
  const s = normalizeBodySettings(settings);
  const lines = [`Body check-ins (${entries.length} entries${entries.length ? `, ${entries[0].date} to ${entries[entries.length - 1].date}` : ''}):`];
  BODY_METRICS.forEach((m) => {
    const series = getMetricSeries(entries, m.key);
    if (series.length === 0) return;
    const last = series[series.length - 1];
    const parts = [`${m.label}: ${fmtValue(m.key, last.value, s)} (${last.date})`];
    let usedBase = null;
    [30, 90].forEach((days) => {
      const from = shiftLocalDate(todayStr, -days);
      const base = series.find((p) => p.date >= from);
      if (base && base.date !== last.date && base !== usedBase) {
        usedBase = base;
        const d = toDisplayValue(last.value, m.unitType, s) - toDisplayValue(base.value, m.unitType, s);
        parts.push(`${formatSigned(d)} ${getUnitLabel(m.unitType, s)} over ${days}d`);
      }
    });
    if (s.goals[m.key]) parts.push(`goal ${fmtValue(m.key, s.goals[m.key], s)}`);
    lines.push(`- ${parts.join(', ')}`);
  });
  const recent = countWorkoutsBetween(workoutDates, shiftLocalDate(todayStr, -28), todayStr);
  lines.push(`Workouts logged in the last 4 weeks: ${recent} (about ${round(recent / 4, 1)} per week).`);
  return lines.join('\n');
}

export function buildBodyCsv(entries = [], settings = DEFAULT_BODY_SETTINGS) {
  const s = normalizeBodySettings(settings);
  const header = ['Date', ...BODY_METRICS.map((m) => `${m.label} (${getUnitLabel(m.unitType, s)})`), 'Note'];
  const esc = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const rows = entries.map((e) => [
    e.date,
    ...BODY_METRICS.map((m) => (Number.isFinite(e[m.key]) ? toDisplayValue(e[m.key], m.unitType, s) : '')),
    e.note || '',
  ].map(esc).join(','));
  return [header.map(esc).join(','), ...rows].join('\n');
}

// ---------- streaks, milestones, compare ----------

/** Remembers which half of the Exercises page was open last ('exercises' | 'body'). */
export const EXERCISES_TAB_KEY = 'dayboard_exercises_tab';

const daysBetween = (fromStr, toStr) => Math.round((parseLocalDate(toStr) - parseLocalDate(fromStr)) / 86_400_000);

// Entries closer together than this belong to the same check-in (e.g. weight on Sunday, waist on Monday).
const STREAK_MIN_GAP = { weekly: 4, biweekly: 10, monthly: 25 };
const STREAK_GRACE_DAYS = 1;

/** Current run of check-ins that were each logged by their due date (one day of grace). */
export function getCheckinStreak(entries = [], settings = DEFAULT_BODY_SETTINGS) {
  if (entries.length === 0) return 0;
  const s = normalizeBodySettings(settings);
  let streak = 1;
  let lastCounted = entries[0].date;
  for (let i = 1; i < entries.length; i += 1) {
    const { date } = entries[i];
    const deadline = shiftLocalDate(getNextCheckinDate(entries[i - 1].date, s), STREAK_GRACE_DAYS);
    if (date > deadline) {
      streak = 1;
      lastCounted = date;
    } else if (daysBetween(lastCounted, date) >= STREAK_MIN_GAP[s.cadence]) {
      streak += 1;
      lastCounted = date;
    }
  }
  return streak;
}

const RECORD_DIRECTION = { weightKg: -1, bodyFatPct: -1, waistCm: -1, bicepsCm: 1 };

/**
 * What a save achieved, comparing sorted entries before and after it:
 * [{ type: 'goal' | 'lowest' | 'highest' | 'streak', key?, value?, text }].
 * Only a metric's newest reading counts, so filling in or fixing an old date stays quiet. Values are
 * compared as displayed, so lb/in rounding can't create a fake record.
 */
export function detectBodyMilestones(entriesBefore = [], entriesAfter = [], settings = DEFAULT_BODY_SETTINGS) {
  const s = normalizeBodySettings(settings);
  const milestones = [];

  BODY_METRICS.forEach((m) => {
    const before = getMetricSeries(entriesBefore, m.key);
    const after = getMetricSeries(entriesAfter, m.key);
    if (before.length === 0 || after.length === 0) return;
    const latest = after[after.length - 1];
    const prev = before[before.length - 1];
    if (latest.date < prev.date) return;
    const show = (v) => toDisplayValue(v, m.unitType, s);
    const value = show(latest.value);
    if (latest.date === prev.date && value === show(prev.value)) return;
    const shown = `${value} ${getUnitLabel(m.unitType, s)}`;

    const goalRaw = s.goals[m.key];
    if (Number.isFinite(goalRaw)) {
      const goal = show(goalRaw);
      const dir = Math.sign(goal - show(before[0].value));
      const reached = (v) => (v - goal) * dir >= 0;
      if (dir !== 0 && reached(value) && !reached(show(prev.value))) {
        milestones.push({ type: 'goal', key: m.key, value: latest.value, text: `${m.label} goal reached: ${shown}` });
      }
    }

    const dir = RECORD_DIRECTION[m.key];
    if (!dir) return;
    const bestRaw = dir < 0 ? Math.min(...before.map((p) => p.value)) : Math.max(...before.map((p) => p.value));
    if ((value - show(bestRaw)) * dir <= 0) return;
    // Moving away from a goal (e.g. losing weight when the goal is to gain) is not a win.
    if (getChangeTone(m.key, latest.value - bestRaw, latest.value, goalRaw) === 'bad') return;
    milestones.push({
      type: dir < 0 ? 'lowest' : 'highest',
      key: m.key,
      value: latest.value,
      text: `New ${dir < 0 ? 'lowest' : 'highest'} ${m.label.toLowerCase()}: ${shown}`,
    });
  });

  const lastBefore = entriesBefore[entriesBefore.length - 1]?.date;
  const lastAfter = entriesAfter[entriesAfter.length - 1]?.date;
  if (lastBefore && lastAfter > lastBefore) {
    const streak = getCheckinStreak(entriesAfter, s);
    if (streak >= 3 && streak > getCheckinStreak(entriesBefore, s)) {
      milestones.push({ type: 'streak', value: streak, text: `${streak} check-ins in a row, on time` });
    }
  }
  return milestones;
}

/**
 * Every metric as it stood on two dates. A check-in often has only some metrics, so each side uses the
 * newest reading up to that date and says when it was taken. No delta when both sides are the same reading.
 */
export function buildBodyComparison(entries = [], fromDate, toDate) {
  const asOf = (key, date) => {
    const series = getMetricSeries(entries, key).filter((p) => p.date <= date);
    return series.length ? series[series.length - 1] : null;
  };
  return BODY_METRICS.map((m) => {
    const from = asOf(m.key, fromDate);
    const to = asOf(m.key, toDate);
    const delta = from && to && from.date !== to.date ? round(to.value - from.value, 2) : null;
    return { key: m.key, from, to, delta };
  });
}
