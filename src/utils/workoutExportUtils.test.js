import assert from 'node:assert/strict';
import test from 'node:test';
import { buildWorkoutExportText } from './workoutExportUtils.js';

const todayStr = '2026-12-21';
const exercises = [
  { id: 'e1', name: 'Bicep curl', type: 'weighted', targetMuscle: 'Biceps', frequency: 'In X Days', recurrenceData: '2' },
  { id: 'e2', name: 'Push-ups', type: 'bodyweight', frequency: 'Daily' },
];
const tasks = [
  {
    id: 't1', content: 'Bicep curl', exerciseId: 'e1', column: 'workout', frequency: 'In X Days', recurrenceData: '2',
    startDate: '2026-12-13', skippedDates: ['2026-12-17'],
    workoutLogs: [
      { date: '2026-12-15', durationMin: 9, setsData: [{ weight: '5', reps: '12', warmup: true }, { weight: '7.5', reps: '10' }, { weight: '', reps: '' }] },
      { date: '2026-12-13', setsData: [{ weight: '5', reps: '10' }] },
    ],
  },
  { id: 't2', content: 'Push-ups', column: 'completed', previousColumn: 'workout', frequency: 'Daily', startDate: '2026-12-20', completedDates: ['2026-12-20'], workoutLogs: [] },
  { id: 'gone', content: 'Trashed move', isDeleted: true, workoutLogs: [{ date: '2026-12-14', setsData: [{ reps: 5 }] }] },
  { id: 'work', content: 'Private work task', column: 'office', completedDates: ['2026-12-14'] },
];

test('export lists every logged set by date with a per-exercise summary', () => {
  const text = buildWorkoutExportText({ tasks, exercises, todayStr });
  assert.match(text, /Period: 2026-12-13 \(first workout\) to 2026-12-21 \(export date\), 9 days/);
  assert.match(text, /Days trained: 3, about 2\.3 per week/);
  assert.match(text, /Longest break between workouts: 4 rest days in a row/);
  assert.match(text, /Working sets: 2/);
  assert.match(text, /Bicep curl \(weighted, target: Biceps\)\. Schedule: every 2 days\./);
  assert.match(text, /First: 5kg x 10 on 2026-12-13/);
  assert.match(text, /Best set: 7\.5kg x 10 on 2026-12-15 \(estimated 1-rep max 10kg\)/);
  assert.match(text, /2026-12-15 Tue\n {2}Bicep curl: 5kg x 12 \(warm-up\), 7\.5kg x 10 \[9 min\]/);
  assert.match(text, /Push-ups: marked done, no sets recorded/);
});

test('missed days exclude skipped days and today', () => {
  const text = buildWorkoutExportText({ tasks, exercises, todayStr });
  assert.match(text, /Scheduled but not logged that day \(1\): 2026-12-19\n/);
  assert.match(text, /Skipped on purpose \(1\): 2026-12-17/);
});

test('leaves out trashed workouts, other tasks and body data unless asked', () => {
  const bodyDocs = [{ id: 'b', date: '2026-12-20', weightKg: 61 }];
  const text = buildWorkoutExportText({ tasks, exercises, bodyDocs, todayStr });
  assert.doesNotMatch(text, /Trashed move|Private work task|BODY MEASUREMENTS/);
  assert.match(buildWorkoutExportText({ tasks, exercises, bodyDocs, includeBody: true, todayStr }), /BODY MEASUREMENTS[\s\S]*61 kg/);
});

test('range limits the logs, and an empty range says so', () => {
  const recent = buildWorkoutExportText({ tasks, exercises, rangeDays: 7, todayStr });
  assert.match(recent, /2026-12-15 Tue/);
  assert.doesNotMatch(recent, /2026-12-13/);
  assert.match(buildWorkoutExportText({ todayStr }), /No workouts logged yet\./);
});
