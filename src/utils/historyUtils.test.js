import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHistoryEntries,
  formatHistoryAgo,
  formatHistoryDate,
  getHistoryYears,
  getTaskCompletionDates,
  groupHistoryByMonth,
  searchHistory,
  summarizeHistory,
} from './historyUtils.js';

const tasks = [
  {
    id: 'rec',
    content: 'Check inbox for DoT reply',
    column: 'work',
    frequency: 'Daily',
    completedDate: '2026-12-19',
    completedDates: ['2026-12-17', '2026-12-18', '2026-12-19'],
  },
  {
    id: 'file',
    content: 'Send file to accounts',
    column: 'completed',
    previousColumn: 'work',
    officerName: 'R. Sharma',
    officerFileNo: 'F-12/2026',
    completedDate: '2026-11-03',
    progressNotes: [{ date: '2026-10-30', text: 'Draft noting ready', at: 1 }],
  },
  {
    id: 'squats',
    content: 'Squats',
    column: 'workout',
    frequency: 'Daily',
    completedDate: '2026-12-18',
    completedDates: ['2026-12-16', '2026-12-18'],
    workoutLogs: [
      { date: '2026-12-16', setsData: [{ weight: '20', reps: '10' }, { weight: '20', reps: '10' }], durationMin: 12 },
      { date: '2026-12-18', setsData: [{ weight: '', reps: '15' }] },
    ],
  },
  { id: 'sub', parentId: 'file', content: 'Get signature', column: 'completed', completedDate: '2026-11-02' },
  { id: 'gone', content: 'Deleted thing', isDeleted: true, completedDate: '2026-12-01' },
  { id: 'open', content: 'Never done', column: 'today' },
  { id: 'old', content: 'Old year task', column: 'completed', previousColumn: 'today', completedDate: '2025-05-04' },
  { id: 'guitar', content: 'Guitar', column: 'habit', habitLogs: [{ date: '2026-12-10', hours: 0.5 }], completedDates: ['2026-12-10'] },
];

test('getTaskCompletionDates merges completedDates and completedDate, sorted and deduped', () => {
  assert.deepEqual(getTaskCompletionDates(tasks[0]), ['2026-12-17', '2026-12-18', '2026-12-19']);
  assert.deepEqual(getTaskCompletionDates({ completedDate: '2026-01-02', completedDates: ['2026-01-01', 'junk', null] }), [
    '2026-01-01',
    '2026-01-02',
  ]);
  assert.deepEqual(getTaskCompletionDates({}), []);
  assert.deepEqual(getTaskCompletionDates(null), []);
});

test('buildHistoryEntries lists every recurring completion, notes, workouts and subtasks, newest first', () => {
  const entries = buildHistoryEntries(tasks);
  const recurring = entries.filter((e) => e.taskId === 'rec');
  assert.deepEqual(recurring.map((e) => e.date), ['2026-12-19', '2026-12-18', '2026-12-17']);
  assert.ok(recurring.every((e) => e.kind === 'completed' && e.category === 'work'));

  // Workout days show as workout rows, not duplicated as "completed".
  const squats = entries.filter((e) => e.taskId === 'squats');
  assert.deepEqual(squats.map((e) => `${e.kind}:${e.date}`), ['workout:2026-12-18', 'workout:2026-12-16']);
  assert.equal(squats[1].detail, '2 × 10 @ 20kg · 12 min');
  assert.equal(squats[1].durationMin, 12);

  const note = entries.find((e) => e.kind === 'note');
  assert.equal(note.detail, 'Draft noting ready');
  assert.equal(note.date, '2026-10-30');

  const sub = entries.find((e) => e.taskId === 'sub');
  assert.equal(sub.parentTitle, 'Send file to accounts');
  assert.equal(sub.category, 'work');

  const skill = entries.find((e) => e.taskId === 'guitar');
  assert.equal(skill.kind, 'skill');
  assert.equal(skill.detail, '30 min');
  assert.equal(entries.filter((e) => e.taskId === 'guitar').length, 1);

  assert.ok(!entries.some((e) => e.taskId === 'gone' || e.taskId === 'open'));
  for (let i = 1; i < entries.length; i += 1) {
    assert.ok(entries[i - 1].date >= entries[i].date);
  }
});

test('searchHistory matches every word across title, officer, file no., notes and parent task', () => {
  const entries = buildHistoryEntries(tasks);
  const sharma = searchHistory(entries, { query: 'Sharma file' });
  assert.deepEqual(
    sharma.map((e) => `${e.taskId}:${e.kind}`),
    ['file:completed', 'sub:completed', 'file:note']
  );
  assert.equal(searchHistory(entries, { query: 'F-12' }).length, 3);
  assert.equal(searchHistory(entries, { query: 'noting' }).length, 1);
  assert.equal(searchHistory(entries, { query: 'squats' }).length, 2);
  assert.equal(searchHistory(entries, { query: 'squats sharma' }).length, 0);
  assert.equal(searchHistory(entries, { kind: 'workout' }).length, 2);
  assert.equal(searchHistory(entries, { category: 'work', kind: 'completed' }).length, 5);
  assert.equal(searchHistory(entries, { year: '2025' }).length, 1);
  assert.equal(searchHistory(entries, { query: '  ' }).length, entries.length);
});

test('summarizeHistory counts times and days per task with first and last date', () => {
  const summary = summarizeHistory(searchHistory(buildHistoryEntries(tasks), { query: 'squats' }));
  assert.equal(summary.length, 1);
  assert.equal(summary[0].count, 2);
  assert.equal(summary[0].days, 2);
  assert.equal(summary[0].firstDate, '2026-12-16');
  assert.equal(summary[0].lastDate, '2026-12-18');
  assert.equal(summary[0].totalMinutes, 12);
  assert.deepEqual(summary[0].kinds, ['workout']);
});

test('history years, month groups and date labels', () => {
  const entries = buildHistoryEntries(tasks);
  assert.deepEqual(getHistoryYears(entries), ['2026', '2025']);
  const groups = groupHistoryByMonth(entries);
  assert.deepEqual(groups.map((g) => g.key), ['2026-12', '2026-11', '2026-10', '2025-05']);
  assert.equal(groups[0].entries.length, 6);

  const today = new Date(2026, 11, 20);
  assert.equal(formatHistoryAgo('2026-12-20', today), 'today');
  assert.equal(formatHistoryAgo('2026-12-19', today), 'yesterday');
  assert.equal(formatHistoryAgo('2026-12-15', today), '5 days ago');
  assert.equal(formatHistoryAgo('2026-11-20', today), '4 weeks ago');
  assert.equal(formatHistoryAgo('2026-06-20', today), '6 months ago');
  assert.equal(formatHistoryAgo('2025-05-04', today), '1 year ago');
  assert.equal(formatHistoryAgo('bad', today), '');
  assert.match(formatHistoryDate('2026-12-19', today), /19/);
  assert.doesNotMatch(formatHistoryDate('2026-12-19', today), /2026/);
  assert.match(formatHistoryDate('2025-05-04', today), /2025/);
});
