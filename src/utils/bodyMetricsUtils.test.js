import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBodyComparison,
  buildBodyCsv,
  buildBodyEntryDoc,
  buildBodySummaryText,
  buildChartGeometry,
  countWorkoutsBetween,
  filterSeriesByRange,
  detectBodyMilestones,
  findNearestPointIndex,
  formatSigned,
  fromDisplayValue,
  getChangeTone,
  getCheckinStatus,
  getCheckinStreak,
  getGoalProgress,
  getLatestChange,
  getMetricSeries,
  getNextCheckinDate,
  getSeriesStats,
  normalizeBodySettings,
  rollingAverage,
  splitBodyDocs,
  toDisplayValue,
} from './bodyMetricsUtils.js';

const docs = [
  { id: 'u_2026-12-06', kind: 'entry', date: '2026-12-06', weightKg: 70, waistCm: 82 },
  { id: 'u_settings', kind: 'settings', cadence: 'biweekly', weekday: 3, weightUnit: 'lb', goals: { weightKg: 65, bogus: 4 } },
  { id: 'u_2026-12-13', kind: 'entry', date: '2026-12-13', weightKg: 69.4, bicepsCm: '29.5' },
  { id: 'u_2026-11-29', date: '2026-11-29', weightKg: 70.6, waistCm: 83 },
  { id: 'bad', date: 'nope', weightKg: 60 },
  { id: 'empty', date: '2026-12-01' },
];

test('splitBodyDocs sorts entries, parses numbers and separates settings', () => {
  const { entries, settings } = splitBodyDocs(docs);
  assert.deepEqual(entries.map((e) => e.date), ['2026-11-29', '2026-12-06', '2026-12-13']);
  assert.equal(entries[2].bicepsCm, 29.5);
  assert.equal(settings.cadence, 'biweekly');
  assert.equal(settings.weekday, 3);
  assert.equal(settings.weightUnit, 'lb');
  assert.deepEqual(settings.goals, { weightKg: 65 });
});

test('normalizeBodySettings falls back to defaults for junk', () => {
  const s = normalizeBodySettings({ cadence: 'daily', weekday: 9, lengthUnit: 'mm' });
  assert.equal(s.cadence, 'weekly');
  assert.equal(s.weekday, 0);
  assert.equal(s.lengthUnit, 'cm');
});

test('getLatestChange gives delta vs previous and since first', () => {
  const { entries } = splitBodyDocs(docs);
  const w = getLatestChange(entries, 'weightKg');
  assert.equal(w.value, 69.4);
  assert.equal(w.prevValue, 70);
  assert.equal(w.delta, -0.6);
  assert.equal(w.totalDelta, -1.2);
  const waist = getLatestChange(entries, 'waistCm');
  assert.equal(waist.date, '2026-12-06');
  assert.equal(getLatestChange(entries, 'neckCm'), null);
  assert.equal(getLatestChange(entries, 'bicepsCm').delta, null);
});

test('filterSeriesByRange and rollingAverage', () => {
  const series = [
    { date: '2026-01-01', value: 72 },
    { date: '2026-12-10', value: 70 },
    { date: '2026-12-12', value: 69 },
    { date: '2026-12-20', value: 68 },
  ];
  assert.equal(filterSeriesByRange(series, '1m', '2026-12-20').length, 3);
  assert.equal(filterSeriesByRange(series, 'all', '2026-12-20').length, 4);
  const avg = rollingAverage(series, 7);
  assert.equal(avg[2].value, 69.5);
  assert.equal(avg[3].value, 68);
  const stats = getSeriesStats(series);
  assert.equal(stats.min.value, 68);
  assert.equal(stats.max.date, '2026-01-01');
  assert.equal(stats.change, -4);
});

test('unit conversion round-trips', () => {
  const lb = { weightUnit: 'lb', lengthUnit: 'in' };
  assert.equal(toDisplayValue(70, 'weight', lb), 154.3);
  assert.equal(fromDisplayValue('154.3', 'weight', lb), 69.99);
  assert.equal(toDisplayValue(81.28, 'length', lb), 32);
  assert.equal(fromDisplayValue('32', 'length', lb), 81.28);
  assert.equal(toDisplayValue(22.04, 'percent', lb), 22);
  assert.equal(fromDisplayValue('', 'weight', lb), null);
  assert.equal(fromDisplayValue('70,5', 'weight', {}), 70.5);
});

test('formatSigned uses a real minus and trims zeros', () => {
  assert.equal(formatSigned(-0.6), '−0.6');
  assert.equal(formatSigned(2), '+2');
  assert.equal(formatSigned(0.01), '±0');
});

test('getChangeTone: goal wins, else default direction', () => {
  assert.equal(getChangeTone('weightKg', -1, 69, 65), 'good');
  assert.equal(getChangeTone('weightKg', 1, 71, 65), 'bad');
  assert.equal(getChangeTone('weightKg', -1, 69, undefined), 'neutral');
  assert.equal(getChangeTone('waistCm', -1, 80, undefined), 'good');
  assert.equal(getChangeTone('bicepsCm', -0.5, 29, undefined), 'bad');
  assert.equal(getChangeTone('bicepsCm', 0, 29, undefined), 'neutral');
});

test('getGoalProgress clamps between 0 and 100', () => {
  assert.equal(getGoalProgress(70, 67.5, 65), 50);
  assert.equal(getGoalProgress(70, 72, 65), 0);
  assert.equal(getGoalProgress(70, 64, 65), 100);
  assert.equal(getGoalProgress(28, 29, 30), 50);
  assert.equal(getGoalProgress(null, 29, 30), null);
});

test('getNextCheckinDate lands on the chosen weekday with a minimum gap', () => {
  // 2026-12-20 is a Sunday
  assert.equal(getNextCheckinDate('2026-12-20', { cadence: 'weekly', weekday: 0 }), '2026-12-27');
  // logged on Saturday: don't nag the next day, wait for the Sunday after
  assert.equal(getNextCheckinDate('2026-12-19', { cadence: 'weekly', weekday: 0 }), '2026-12-27');
  assert.equal(getNextCheckinDate('2026-12-16', { cadence: 'weekly', weekday: 0 }), '2026-12-20');
  assert.equal(getNextCheckinDate('2026-12-20', { cadence: 'biweekly', weekday: 0 }), '2027-01-03');
  assert.equal(getNextCheckinDate('2026-12-20', { cadence: 'monthly' }), '2027-01-19');
});

test('getCheckinStatus: due first time, due on the day, not due once logged', () => {
  assert.equal(getCheckinStatus([], {}, '2026-12-20').due, true);
  const entries = [{ date: '2026-12-13', weightKg: 70 }];
  const s = getCheckinStatus(entries, { cadence: 'weekly', weekday: 0 }, '2026-12-20');
  assert.equal(s.due, true);
  assert.equal(s.nextDate, '2026-12-20');
  assert.equal(s.daysSince, 7);
  assert.equal(getCheckinStatus(entries, { weekday: 0 }, '2026-12-22').overdueDays, 2);
  assert.equal(getCheckinStatus(entries, { weekday: 0 }, '2026-12-18').due, false);
  const logged = getCheckinStatus([...entries, { date: '2026-12-20', weightKg: 69 }], { weekday: 0 }, '2026-12-20');
  assert.equal(logged.due, false);
  assert.equal(logged.loggedToday, true);
});

test('buildBodyEntryDoc validates ranges and keeps only filled values', () => {
  const ok = buildBodyEntryDoc('u1', '2026-12-20', { weightKg: '69.456', waistCm: '', neckCm: null }, { note: ' after holiday ', now: 5, createdAt: 2 });
  assert.deepEqual(ok.errors, {});
  assert.deepEqual(ok.data, { userId: 'u1', kind: 'entry', date: '2026-12-20', weightKg: 69.46, note: 'after holiday', createdAt: 2, updatedAt: 5 });
  const bad = buildBodyEntryDoc('u1', '2026-12-20', { weightKg: 700 });
  assert.ok(bad.errors.weightKg);
  assert.equal(bad.data.weightKg, undefined);
  assert.ok(buildBodyEntryDoc('u1', '2026-12-20', {}).errors.form);
  assert.ok(buildBodyEntryDoc('u1', '20-12-2026', { weightKg: 70 }).errors.date);
});

test('buildChartGeometry spaces points by date and inverts y', () => {
  const series = [
    { date: '2026-12-01', value: 70 },
    { date: '2026-12-02', value: 69 },
    { date: '2026-12-11', value: 68 },
  ];
  const g = buildChartGeometry(series, { width: 200, height: 100, padX: 10, padTop: 10, padBottom: 10 });
  assert.equal(g.points[0].x, 10);
  assert.equal(g.points[2].x, 190);
  assert.equal(g.points[1].x, 28);
  assert.ok(g.points[0].y < g.points[2].y, 'higher value is drawn higher');
  assert.match(g.linePath, /^M10,/);
  assert.ok(g.areaPath.endsWith('Z'));
  assert.equal(findNearestPointIndex(g.points, 30), 1);
  const single = buildChartGeometry([{ date: '2026-12-01', value: 70 }], { width: 200 });
  assert.equal(single.points[0].x, 100);
  assert.equal(buildChartGeometry([]), null);
});

test('workout counts, AI summary and CSV', () => {
  const workouts = new Set(['2026-12-01', '2026-12-05', '2026-12-13', '2026-12-19']);
  assert.equal(countWorkoutsBetween(workouts, '2026-12-05', '2026-12-13'), 1);
  assert.equal(countWorkoutsBetween(workouts, null, '2026-12-13'), 3);
  const { entries, settings } = splitBodyDocs(docs);
  const text = buildBodySummaryText(entries, { ...settings, weightUnit: 'kg' }, workouts, '2026-12-20');
  assert.match(text, /Weight: 69.4 kg \(2026-12-13\), −1.2 kg over 30d, goal 65 kg/);
  assert.match(text, /Workouts logged in the last 4 weeks: 4/);
  const csv = buildBodyCsv([{ date: '2026-12-13', weightKg: 69.4, note: 'tired, late' }], {});
  const [head, row] = csv.split('\n');
  assert.match(head, /^Date,Weight \(kg\),Body fat \(%\),Waist \(cm\)/);
  assert.equal(row, '2026-12-13,69.4,,,,,,,,"tired, late"');
  assert.equal(getMetricSeries(entries, 'waistCm').length, 2);
});

const types = (list) => list.map((m) => (m.key ? `${m.type}:${m.key}` : m.type));

test('detectBodyMilestones: new lowest waist/weight and highest biceps', () => {
  const before = [
    { date: '2026-10-01', weightKg: 70, waistCm: 82, bicepsCm: 28, chestCm: 90 },
    { date: '2026-11-15', weightKg: 69, waistCm: 83, bicepsCm: 29, chestCm: 90 },
  ];
  const after = [...before, { date: '2026-12-20', weightKg: 68.5, waistCm: 81.5, bicepsCm: 29.5, chestCm: 80 }];
  const found = detectBodyMilestones(before, after, {});
  assert.deepEqual(types(found), ['lowest:weightKg', 'lowest:waistCm', 'highest:bicepsCm']);
  assert.equal(found[0].text, 'New lowest weight: 68.5 kg');
  const none = [...before, { date: '2026-12-20', weightKg: 69, waistCm: 82, bicepsCm: 28.5 }];
  assert.deepEqual(detectBodyMilestones(before, none, {}), []);
});

test('detectBodyMilestones: quiet for first readings, back-dated entries, deletions and re-saves', () => {
  const before = [{ date: '2026-11-15', weightKg: 69 }];
  assert.deepEqual(detectBodyMilestones([], before, {}), []);
  assert.deepEqual(detectBodyMilestones(before, [], {}), []);
  assert.deepEqual(detectBodyMilestones(before, [...before, { date: '2026-12-20', waistCm: 80 }], {}), []);
  assert.deepEqual(detectBodyMilestones(before, [{ date: '2026-09-01', weightKg: 60 }, ...before], {}), []);
  // 70 kg shows as 154.3 lb, which converts back to 69.99 kg: not a record
  assert.deepEqual(
    detectBodyMilestones([{ date: '2026-12-20', weightKg: 70 }], [{ date: '2026-12-20', weightKg: 69.99 }], { weightUnit: 'lb' }),
    []
  );
});

test('detectBodyMilestones: goal fires once, in the right direction', () => {
  const lose = { goals: { weightKg: 65 } };
  const before = [{ date: '2026-09-01', weightKg: 70 }, { date: '2026-11-01', weightKg: 66 }];
  const hit = [...before, { date: '2026-12-01', weightKg: 65 }];
  assert.deepEqual(types(detectBodyMilestones(before, hit, lose)), ['goal:weightKg', 'lowest:weightKg']);
  const past = [...hit, { date: '2026-12-20', weightKg: 64.8 }];
  assert.ok(!types(detectBodyMilestones(hit, past, lose)).includes('goal:weightKg'));
  // drifting back up onto the goal from below is not reaching it
  const back = [...past, { date: '2026-12-28', weightKg: 65 }];
  assert.ok(!types(detectBodyMilestones(past, back, lose)).includes('goal:weightKg'));
  // the goal is to gain: a new low is not celebrated
  const gainBefore = [{ date: '2026-11-01', weightKg: 50 }];
  assert.deepEqual(detectBodyMilestones(gainBefore, [...gainBefore, { date: '2026-12-20', weightKg: 49 }], { goals: { weightKg: 55 } }), []);
});

test('check-in streak counts on-time check-ins and celebrates from three', () => {
  const at = (...dates) => dates.map((date) => ({ date, neckCm: 33 }));
  const weekly = { cadence: 'weekly', weekday: 0 };
  assert.equal(getCheckinStreak([], weekly), 0);
  assert.equal(getCheckinStreak(at('2026-12-06', '2026-12-13', '2026-12-20'), weekly), 3);
  // Monday is within the day of grace; an extra log the next day doesn't count twice
  assert.equal(getCheckinStreak(at('2026-12-06', '2026-12-14', '2026-12-15'), weekly), 2);
  // a missed week starts over
  assert.equal(getCheckinStreak(at('2026-11-22', '2026-11-29', '2026-12-20'), weekly), 1);
  const before = at('2026-12-06', '2026-12-13');
  const found = detectBodyMilestones(before, at('2026-12-06', '2026-12-13', '2026-12-20'), weekly);
  assert.deepEqual(types(found), ['streak']);
  assert.equal(found[0].value, 3);
  assert.deepEqual(detectBodyMilestones(before.slice(0, 1), before, weekly), []);
});

test('buildBodyComparison uses the newest reading up to each date', () => {
  const entries = [
    { date: '2026-10-01', weightKg: 70, waistCm: 83 },
    { date: '2026-11-01', weightKg: 69 },
    { date: '2026-12-01', weightKg: 68, bicepsCm: 29 },
  ];
  const rows = Object.fromEntries(buildBodyComparison(entries, '2026-10-01', '2026-12-01').map((r) => [r.key, r]));
  assert.equal(Object.keys(rows).length, 8);
  assert.equal(rows.weightKg.delta, -2);
  assert.equal(rows.waistCm.to.date, '2026-10-01');
  assert.equal(rows.waistCm.delta, null);
  assert.equal(rows.bicepsCm.from, null);
  assert.equal(rows.bicepsCm.delta, null);
});
