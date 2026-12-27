import assert from 'node:assert/strict';
import test from 'node:test';
import { formatLocalDate, getSmartDefaultTab, parseLocalDate, shiftLocalDate } from './dateUtils.js';
import {
  buildActivitySeries,
  computeLevelFromXp,
  computeStreakUpdate,
  getEffectiveDailyChallenge,
  getEffectiveDailyXp,
  hasTaskBeenAwardedToday,
  MAX_STREAK_FREEZES,
} from './rewardsUtils.js';
import { EXCEL_JSON_FIELDS, fromExcelRow, remapImportedCollections, toExcelRow } from './excelSerialization.js';
import {
  appendDatedRemark,
  buildFollowUpReminderAt,
  buildProgressNote,
  buildSnoozeDateTime,
  formatReminderLabel,
  getDaysSinceLastAction,
  getDueDateStatus,
  getStaleWorkTasks,
  isTaskReminderDue,
  MAX_PROGRESS_NOTE_LENGTH,
  MAX_REMARKS_LENGTH,
  normalizeProgressNotes,
  normalizeTags,
  sortWorkTasks,
  WORK_SORT_OPTIONS,
} from './taskReminderUtils.js';
import {
  getNextReminderAt,
  getNextScheduledDate,
  getPendingScheduledDates,
  getPreviousCompletedDate,
  isTaskActiveOnDate,
  isTaskScheduledOnDate,
} from '../recurrence.js';
import {
  buildMonthCalendarCells,
  calculatePlateBreakdown,
  computeWorkoutAnalysis,
  estimateOneRepMax,
  evaluateLiveSetProgress,
  formatCompactWorkoutPreview,
  getDaysSinceExerciseLastLogged,
  getDaysSinceLastWorkout,
  getLastExerciseLog,
  getNextOverloadSuggestion,
  getWorkoutDaySummary,
} from './workoutUtils.js';
import { getHomeCalendarDaySummary } from './calendarUtils.js';
import { formatAuthError, validateEmailPasswordInput } from './authUtils.js';
import { getDefaultCityForTimeZone, getResponsiveSkyArc, getSkyArcPoint, getSolarSkyState, SKY_ARC } from './skyUtils.js';
import {
  buildAparReportData,
  formatAparExcelRows,
  formatAparMarkdown,
  getAparPeriodPresets,
} from './aparReportUtils.js';
import { parseQuickAddInput, parseTimeToken } from './quickAddParser.js';
import { filterTasksBySearch, getNormalizedTaskCategory } from './taskSearchUtils.js';
import {
  ATTACHMENT_KINDS,
  buildTaskAttachmentRecord,
  formatPdfFileSize,
  hasPdfHeader,
  MAX_WORK_PDF_BYTES,
  normalizeTaskAttachments,
  partitionTaskAttachments,
  safePdfFileName,
  validatePdfFileMeta,
} from './pdfAttachmentUtils.js';
import {
  buildSwReminderPayload,
  parseNotificationActionFromSearch,
} from './swReminderBridge.js';
import {
  ACCENT_THEMES,
  clampCelestialGlow,
  clampColumnOpacity,
  clampSkyBrightness,
  getAmbientGreeting,
  getBoardGlassVars,
  getSkyVisualParams,
  MAX_CELESTIAL_GLOW,
  MAX_COLUMN_OPACITY,
  MAX_SKY_BRIGHTNESS,
  MIN_CELESTIAL_GLOW,
  MIN_COLUMN_OPACITY,
  MIN_SKY_BRIGHTNESS,
  normalizeAccentTheme,
  normalizeMotionMode,
  normalizeThemeMode,
  resolveDarkMode,
} from './appearanceUtils.js';
import {
  clampWatchRating,
  filterWatchlistItems,
  getDistinctPlatforms,
  normalizeWatchlistUrl,
  pickRandomToWatch,
  sortWatchlistItems,
  WATCHLIST_SORT_OPTIONS,
  formatEpisodeProgress,
  getEpisodeProgress,
  getNextEpisodeProgress,
  getNextSeasonProgress,
  parseEpisodeProgress,
  splitArchivedWatchItems,
  buildTasteProfile,
  predictTasteMatch,
  sortByTasteMatch,
  getUserRating10,
  getUserStars,
  ratingFieldsFromStars,
  getNewSeasonNumber,
  getSeasonAlerts,
  getSeasonAlertKey,
  isSeasonCheckDue,
  planSeasonUpdate,
  findExistingWatchItem,
  normalizeTitleKey,
  getReleaseInfo,
  needsReleaseDateLookup,
  getShowNotices,
  buildGeminiWatchlistExport,
  clampProgressToSeasonEpisodes,
  extractSharePayload,
  getSeasonMaxEpisodes,
  getWatchStatusLabel,
  isInstagramUrl,
  normalizeMediaType,
  normalizeSeasonEpisodes,
} from './watchlistUtils.js';
import {
  extractImdbId,
  fetchOmdbMetadata,
  normalizeOmdbPayload,
  parseImdbRating,
  sanitizePosterUrl,
  parseTotalSeasons,
  parseOmdbReleased,
  fetchOmdbSeasonPremiere,
  countAiredEpisodesInSeason,
  fetchOmdbSeasonEpisodeCounts,
} from './omdbUtils.js';
import { fetchTmdbShowByImdbId, normalizeTmdbShow } from './tmdbUtils.js';

test('formatLocalDate and shiftLocalDate stay in local calendar days across month boundaries', () => {
  const d = parseLocalDate('2026-01-31');
  assert.equal(formatLocalDate(d), '2026-01-31');
  assert.equal(shiftLocalDate('2026-01-31', 1), '2026-02-01');
  assert.equal(shiftLocalDate('2026-03-01', -1), '2026-02-28');
});

test('computeLevelFromXp scales every 1000 XP and guards invalid values', () => {
  assert.equal(computeLevelFromXp(0), 1);
  assert.equal(computeLevelFromXp(999), 1);
  assert.equal(computeLevelFromXp(1000), 2);
  assert.equal(computeLevelFromXp(2550), 3);
  assert.equal(computeLevelFromXp(-50), 1);
});

test('daily challenge and daily XP reset cleanly on a new local date', () => {
  const staleChallenge = { date: '2026-12-05', completedCount: 3, target: 3, claimed: true };
  assert.deepEqual(getEffectiveDailyChallenge(staleChallenge, '2026-12-06'), {
    date: '2026-12-06',
    completedCount: 0,
    target: 3,
    claimed: false,
  });
  assert.equal(getEffectiveDailyChallenge(staleChallenge, '2026-12-05').completedCount, 3);

  assert.equal(getEffectiveDailyXp({ dailyXp: 80, dailyXpDate: '2026-12-05' }, '2026-12-06'), 0);
  assert.equal(getEffectiveDailyXp({ dailyXp: 80, dailyXpDate: '2026-12-06' }, '2026-12-06'), 80);
});

test('Excel serialization round-trips JSON fields and remaps parentId, exerciseId, and medicineId', () => {
  const originalTask = {
    id: 'old-parent',
    content: 'Push-ups',
    recurrenceData: ['Monday', 'Thursday'],
    exerciseId: 'old-ex',
  };
  const serialized = toExcelRow(originalTask, EXCEL_JSON_FIELDS.tasks);
  assert.equal(typeof serialized.recurrenceData, 'string');
  const deserialized = fromExcelRow(serialized, EXCEL_JSON_FIELDS.tasks);
  assert.deepEqual(deserialized.recurrenceData, ['Monday', 'Thursday']);

  let seq = 0;
  const allocateId = (col) => `${col}-new-${++seq}`;
  const remapped = remapImportedCollections(
    {
      exercises: [{ id: 'old-ex', name: 'Push-ups' }],
      tasks: [
        deserialized,
        { id: 'old-child', content: 'Warmup', parentId: 'old-parent' },
      ],
      medicines: [{ id: 'old-med', name: 'Vitamin D', times: ['08:00'] }],
      medicineLogs: [{ id: 'old-med_2026-12-06_0800', medicineId: 'old-med', date: '2026-12-06', scheduledTime: '08:00', status: 'taken' }],
    },
    allocateId,
    'user-123'
  );

  const newExId = remapped.exercises[0].id;
  const newParentId = remapped.tasks[0].id;
  const newMedId = remapped.medicines[0].id;

  assert.equal(remapped.tasks[0].data.exerciseId, newExId);
  assert.equal(remapped.tasks[1].data.parentId, newParentId);
  assert.equal(remapped.medicine_logs[0].data.medicineId, newMedId);
  assert.equal(remapped.medicine_logs[0].id, `${newMedId}_2026-12-06_0800`);
});

test('getDaysSinceLastAction uses lastActionAt, falls back to subtasks/createdAt, and counts local calendar days', () => {
  const now = new Date(2026, 11, 6, 14, 0, 0); // Dec 6, 2026 2:00 PM
  const threeDaysAgo = new Date(2026, 11, 3, 23, 30, 0).getTime(); // Dec 3 11:30 PM
  const yesterday = new Date(2026, 11, 5, 10, 0, 0).getTime();

  assert.equal(getDaysSinceLastAction({ createdAt: threeDaysAgo }, [], now), 3);
  assert.equal(
    getDaysSinceLastAction({ createdAt: threeDaysAgo }, [{ lastActionAt: yesterday }], now),
    1
  );
  assert.equal(
    getDaysSinceLastAction({ createdAt: threeDaysAgo, lastActionAt: now.getTime() }, [], now),
    0
  );
});

test('sortWorkTasks supports default order and most days since last action with subtask awareness and tie-breaking', () => {
  const now = new Date(2026, 11, 8, 15, 0, 0); // Dec 8, 2026
  const daysAgo = (n) => new Date(2026, 11, 8 - n, 10, 0, 0).getTime();

  const workTasks = [
    { id: 't-today', order: 1, lastActionAt: daysAgo(0) },
    { id: 't-tie-first', order: 2, lastActionAt: daysAgo(3) },
    { id: 't-subtask-recent', order: 3, createdAt: daysAgo(7) },
    { id: 't-oldest', order: 4, lastActionAt: daysAgo(5) },
    { id: 't-tie-second', order: 5, lastActionAt: daysAgo(3) },
    { id: 't-missing-ts', order: 6 },
  ];

  const allTasks = [
    ...workTasks,
    // Active subtask updates t-subtask-recent to 1 day ago
    { id: 'sub-1', parentId: 't-subtask-recent', isDeleted: false, lastActionAt: daysAgo(1) },
    // Deleted subtask should be ignored (must not affect t-oldest)
    { id: 'sub-deleted', parentId: 't-oldest', isDeleted: true, lastActionAt: daysAgo(0) },
  ];

  const defaultSorted = sortWorkTasks(workTasks, allTasks, WORK_SORT_OPTIONS.DEFAULT, now);
  assert.deepEqual(
    defaultSorted.map((t) => t.id),
    ['t-today', 't-tie-first', 't-subtask-recent', 't-oldest', 't-tie-second', 't-missing-ts']
  );

  const byMostDays = sortWorkTasks(
    workTasks,
    allTasks,
    WORK_SORT_OPTIONS.MOST_DAYS_SINCE_ACTION,
    now
  );
  assert.deepEqual(
    byMostDays.map((t) => t.id),
    ['t-oldest', 't-tie-first', 't-tie-second', 't-subtask-recent', 't-today', 't-missing-ts']
  );

  // Does not mutate original array
  assert.equal(workTasks[0].id, 't-today');
});

test('task reminder due check, label formatting, and snooze helper behave accurately', () => {
  const now = new Date(2026, 11, 6, 14, 30, 0); // Dec 6, 2026 2:30 PM

  assert.equal(
    isTaskReminderDue({ column: 'work', isDeleted: false, reminderAt: '2026-12-06T14:30' }, now),
    true
  );
  assert.equal(
    isTaskReminderDue({ column: 'work', isDeleted: false, reminderAt: '2026-12-06T14:31' }, now),
    false
  );
  assert.equal(
    isTaskReminderDue({ column: 'completed', isDeleted: false, reminderAt: '2026-12-06T12:00' }, now),
    false
  );

  assert.match(formatReminderLabel('2026-12-06T16:00', now), /^Today,/);
  assert.match(formatReminderLabel('2026-12-07T09:00', now), /^Tomorrow,/);
  assert.equal(buildSnoozeDateTime(60, now), '2026-12-06T15:30');
});

test('getSmartDefaultTab uses local time by default and respects optional timeZone override', () => {
  // Dec 5, 2026 is Saturday; Dec 6 is Sunday; Dec 7 is Monday (local calendar dates)
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 5, 12, 0)), 'today');
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 6, 20, 0)), 'today');

  assert.equal(getSmartDefaultTab(new Date(2026, 11, 7, 9, 59)), 'workout');
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 7, 10, 0)), 'work');
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 7, 17, 59)), 'work');
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 7, 18, 0)), 'workout');
  assert.equal(getSmartDefaultTab(new Date(2026, 11, 7, 0, 15)), 'workout');

  // Explicit timezone check: 2026-12-07T15:30Z is 10:30 AM in New York (work) and 9:00 PM in Kolkata (workout)
  const utcInstant = new Date('2026-12-07T15:30:00Z');
  assert.equal(getSmartDefaultTab(utcInstant, 'America/New_York'), 'work');
  assert.equal(getSmartDefaultTab(utcInstant, 'Asia/Kolkata'), 'workout');
});

test('getDaysSinceLastWorkout and getDaysSinceExerciseLastLogged compute local calendar days accurately', () => {
  const now = new Date(2026, 11, 6, 15, 0, 0); // Dec 6, 2026
  assert.equal(getDaysSinceLastWorkout([], now), null);

  const tasks = [
    {
      id: 'w1',
      content: 'Push-ups',
      isDeleted: false,
      workoutLogs: [{ date: '2026-12-02', setsData: [] }],
    },
    {
      id: 'w2',
      content: 'Squats',
      isDeleted: false,
      workoutMetrics: { date: '2026-12-04', setsData: [] },
    },
    {
      id: 'w3',
      content: 'Deleted workout',
      isDeleted: true,
      workoutLogs: [{ date: '2026-12-06', setsData: [] }],
    },
  ];

  assert.equal(getDaysSinceLastWorkout(tasks, now), 2);
  assert.equal(getDaysSinceExerciseLastLogged('Push-ups', tasks, now), 4);
  assert.equal(getDaysSinceExerciseLastLogged('Squats', tasks, now), 2);
  assert.equal(getDaysSinceExerciseLastLogged('Pull-ups', tasks, now), null);
});

test('getWorkoutDaySummary distinguishes all-completed, worked-out (partial), scheduled, and rest days', () => {
  const tasks = [
    {
      id: 'w1',
      content: 'Push-ups',
      column: 'workout',
      frequency: 'Daily',
      startDate: '2026-12-01',
      isDeleted: false,
      workoutLogs: [
        { date: '2026-12-04', setsData: [{ weight: '', reps: '20' }] },
        { date: '2026-12-05', setsData: [{ weight: '', reps: '25' }] },
      ],
    },
    {
      id: 'w2',
      content: 'Squats',
      column: 'workout',
      frequency: 'Daily',
      startDate: '2026-12-01',
      isDeleted: false,
      workoutLogs: [{ date: '2026-12-05', setsData: [{ weight: '40', reps: '10' }] }],
    },
    {
      id: 'w3',
      content: 'One-off stretch',
      column: 'workout',
      frequency: 'One Time',
      startDate: '2026-12-06',
      isDeleted: false,
    },
  ];

  // Dec 5: both daily workouts logged -> all-completed
  const dec5 = getWorkoutDaySummary(tasks, '2026-12-05');
  assert.equal(dec5.status, 'all-completed');
  assert.equal(dec5.completedEntries.length, 2);
  assert.equal(dec5.pendingScheduledTasks.length, 0);

  // Dec 4: only 1 of 2 daily workouts logged -> worked-out (partial)
  const dec4 = getWorkoutDaySummary(tasks, '2026-12-04');
  assert.equal(dec4.status, 'worked-out');
  assert.equal(dec4.completedEntries.length, 1);
  assert.equal(dec4.pendingScheduledTasks.length, 1);

  // Dec 6: 2 daily + 1 one-time scheduled, none logged -> scheduled
  const dec6 = getWorkoutDaySummary(tasks, '2026-12-06');
  assert.equal(dec6.status, 'scheduled');
  assert.equal(dec6.scheduledTasks.length, 3);

  // Dec 7: one-time task from Dec 6 should NOT appear on Dec 7
  const dec7 = getWorkoutDaySummary(tasks, '2026-12-07');
  assert.equal(dec7.scheduledTasks.length, 2);

  // Nov 30 (before startDate): rest
  const nov30 = getWorkoutDaySummary(tasks, '2026-11-30');
  assert.equal(nov30.status, 'rest');

  // Month grid is always a complete Monday-first multiple of 7
  const decCells = buildMonthCalendarCells(2026, 11);
  assert.equal(decCells.length % 7, 0);
  assert.equal(decCells[0].dateStr, '2026-11-30'); // Dec 1, 2026 is Tuesday -> Monday Nov 30 leads
});

test('getHomeCalendarDaySummary shows only scheduled recurring tasks in future, and completed tasks/workouts on today and past', () => {
  const todayStr = '2026-12-06';
  const tasks = [
    {
      id: 'one-time-future',
      content: 'One-time dentist',
      column: 'today',
      frequency: 'One Time',
      startDate: '2026-12-08',
      isDeleted: false,
    },
    {
      id: 'recurring-daily',
      content: 'Take vitamins',
      column: 'completed',
      previousColumn: 'today',
      frequency: 'Daily',
      startDate: '2026-12-01',
      completedDate: '2026-12-06',
      completedDates: ['2026-12-05', '2026-12-06'],
      isDeleted: false,
    },
    {
      id: 'recurring-weekly',
      content: 'Weekly review',
      column: 'work',
      frequency: 'Day of Week',
      recurrenceData: ['Tuesday'],
      startDate: '2026-12-01',
      isDeleted: false,
    },
    {
      id: 'workout-1',
      content: 'Push-ups',
      column: 'workout',
      frequency: 'Daily',
      startDate: '2026-12-01',
      completedDate: '2026-12-05',
      workoutLogs: [{ date: '2026-12-05', setsData: [{ weight: '', reps: '20' }] }],
      isDeleted: false,
    },
    {
      id: 'habit-1',
      content: 'Read book',
      column: 'habit',
      frequency: 'Daily',
      startDate: '2026-12-01',
      habitLogs: [{ date: '2026-12-06', hours: 1 }],
      isDeleted: false,
    },
  ];

  // Future (Tue Dec 8): includes recurring daily/weekly/workout/habit, excludes one-time task
  const dec8 = getHomeCalendarDaySummary(tasks, '2026-12-08', todayStr);
  assert.equal(dec8.isFuture, true);
  assert.equal(dec8.recurringTasks.some((t) => t.id === 'one-time-future'), false);
  assert.equal(dec8.recurringTasks.some((t) => t.id === 'recurring-weekly'), true);
  assert.equal(dec8.recurringTasks.some((t) => t.id === 'recurring-daily'), true);
  assert.equal(dec8.completedTasks.length, 0);

  // Past (Dec 5): shows completed recurring task (via completedDates) + workout log, no duplicate
  const dec5 = getHomeCalendarDaySummary(tasks, '2026-12-05', todayStr);
  assert.equal(dec5.isFuture, false);
  assert.equal(dec5.completedTasks.map((t) => t.id).includes('recurring-daily'), true);
  assert.equal(dec5.completedWorkouts.length, 1);
  assert.equal(dec5.completedTasks.some((t) => t.id === 'workout-1'), false);

  // Today (Dec 6): shows completed task + habit log
  const dec6 = getHomeCalendarDaySummary(tasks, '2026-12-06', todayStr);
  assert.equal(dec6.isFuture, false);
  assert.equal(dec6.completedTasks.map((t) => t.id).includes('recurring-daily'), true);
  assert.equal(dec6.completedHabits.length, 1);
  assert.equal(dec6.totalCount, 2);
});

test('validateEmailPasswordInput and formatAuthError handle email/password validation and Firebase error codes', () => {
  assert.equal(
    validateEmailPasswordInput({ email: 'bad-email', password: 'secret', isSignUp: false }),
    'Please enter a valid email address.'
  );
  assert.equal(
    validateEmailPasswordInput({ email: 'friend@example.com', password: '', isSignUp: false }),
    'Please enter your password.'
  );
  assert.equal(
    validateEmailPasswordInput({ email: 'friend@example.com', password: '123', isSignUp: true }),
    'Password must be at least 6 characters long.'
  );
  assert.equal(
    validateEmailPasswordInput({ email: 'friend@example.com', password: '123', isSignUp: false }),
    ''
  );
  assert.equal(
    validateEmailPasswordInput({ email: 'friend@example.com', password: 'password123', isSignUp: true }),
    ''
  );

  assert.match(formatAuthError({ code: 'auth/email-already-in-use' }), /already exists/i);
  assert.match(formatAuthError({ code: 'auth/invalid-credential' }), /Incorrect email or password/i);
  assert.match(formatAuthError({ code: 'auth/operation-not-allowed' }), /not enabled/i);
  assert.equal(formatAuthError({ code: 'auth/popup-closed-by-user' }), '');
});

test('APAR report builder filters work tasks, attaches subtasks/remarks, respects FY presets, and formats outputs', () => {
  // Dec 2026 -> current FY is FY 2026–27 (2026-04-01 to 2027-03-31)
  const decPresets = getAparPeriodPresets(new Date(2026, 11, 8));
  const currentFy = decPresets.find((p) => p.id === 'current_fy');
  assert.equal(currentFy.label, 'FY 2026–27');
  assert.equal(currentFy.fromDate, '2026-04-01');
  assert.equal(currentFy.toDate, '2027-03-31');

  // Feb 2027 -> still FY 2026–27
  const febPresets = getAparPeriodPresets(new Date(2027, 1, 15));
  assert.equal(febPresets.find((p) => p.id === 'current_fy').label, 'FY 2026–27');

  const tasks = [
    {
      id: 'w-done',
      content: 'Delivered Q3 audit dashboard',
      column: 'completed',
      previousColumn: 'work',
      priority: 'High',
      remarks: 'Cut report turnaround time by 40%.',
      completedDate: '2026-10-15',
      createdAt: new Date(2026, 8, 1).getTime(),
      isDeleted: false,
    },
    {
      id: 'w-done-sub',
      parentId: 'w-done',
      content: 'Sign-off from finance team',
      column: 'completed',
      order: 1,
      isDeleted: false,
    },
    {
      id: 'w-active',
      content: 'Automate monthly compliance checklist',
      column: 'work',
      priority: 'Normal',
      remarks: 'Drafting script with ops.',
      createdAt: new Date(2026, 10, 10).getTime(),
      lastActionAt: new Date(2026, 11, 5).getTime(),
      isDeleted: false,
    },
    {
      id: 'w-old-fy',
      content: 'Legacy migration',
      column: 'completed',
      previousColumn: 'work',
      remarks: 'Completed in previous FY',
      completedDate: '2026-02-20',
      createdAt: new Date(2026, 0, 10).getTime(),
      lastActionAt: new Date(2026, 1, 20).getTime(),
      isDeleted: false,
    },
    {
      id: 'w-deleted',
      content: 'Trashed work item',
      column: 'work',
      remarks: 'Should never appear',
      isDeleted: true,
    },
    {
      id: 'non-work',
      content: 'Buy groceries',
      column: 'today',
      remarks: 'Personal task',
      isDeleted: false,
    },
  ];

  // All Time includes active + both completed work tasks, excludes deleted & non-work
  const allReport = buildAparReportData(tasks);
  assert.equal(allReport.stats.total, 3);
  assert.equal(allReport.stats.completed, 2);
  assert.equal(allReport.stats.inProgress, 1);
  assert.equal(allReport.items[0].id, 'w-done');
  assert.equal(allReport.items[0].subtasks.length, 1);

  // FY 2026-27 excludes w-old-fy (Feb 2026)
  const fyReport = buildAparReportData(tasks, {
    fromDate: currentFy.fromDate,
    toDate: currentFy.toDate,
  });
  assert.deepEqual(
    fyReport.items.map((i) => i.id),
    ['w-done', 'w-active']
  );

  // Completed-only filter
  const completedOnly = buildAparReportData(tasks, {
    fromDate: currentFy.fromDate,
    toDate: currentFy.toDate,
    statusFilter: 'completed',
  });
  assert.deepEqual(
    completedOnly.items.map((i) => i.id),
    ['w-done']
  );

  // Excel rows and Markdown formatting include remarks & subtasks
  const excelRows = formatAparExcelRows(fyReport.items);
  assert.equal(excelRows[0].Task, 'Delivered Q3 audit dashboard');
  assert.equal(excelRows[0].Remarks, 'Cut report turnaround time by 40%.');
  assert.match(excelRows[0].Subtasks, /\[Done\] Sign-off from finance team/);

  const md = formatAparMarkdown(fyReport, { periodLabel: 'FY 2026–27', generatedDate: '2026-12-08' });
  assert.match(md, /# APAR Report — Work Tasks & Remarks/);
  assert.match(md, /Cut report turnaround time by 40%\./);
  assert.match(md, /Automate monthly compliance checklist/);
});

test('Day of Month clamps to last day of shorter months and getPendingScheduledDates captures overdue skips', () => {
  const monthEndTask = {
    frequency: 'Day of Month',
    recurrenceData: '31',
    startDate: '2026-01-01',
  };

  // Non-leap Feb 2026 -> clamps to Feb 28
  assert.equal(isTaskScheduledOnDate(monthEndTask, new Date(2026, 1, 28)), true);
  assert.equal(isTaskScheduledOnDate(monthEndTask, new Date(2026, 1, 27)), false);
  // April 2026 -> clamps to Apr 30
  assert.equal(isTaskScheduledOnDate(monthEndTask, new Date(2026, 3, 30)), true);
  // Leap Feb 2028 -> clamps to Feb 29
  assert.equal(isTaskScheduledOnDate(monthEndTask, new Date(2028, 1, 29)), true);
  assert.equal(isTaskScheduledOnDate(monthEndTask, new Date(2028, 1, 28)), false);

  // Overdue recurring task scheduled on Mon Dec 7 & Wed Dec 9 evaluated on Thu Dec 10
  const overdueWeekly = {
    frequency: 'Day of Week',
    recurrenceData: ['Monday', 'Wednesday'],
    startDate: '2026-12-01',
    completedDate: '2026-12-02',
    skippedDates: [],
  };
  const evalThu = new Date(2026, 11, 10);
  const pending = getPendingScheduledDates(overdueWeekly, evalThu);
  assert.deepEqual(pending, ['2026-12-09', '2026-12-07']);

  // Once all pending dates are added to skippedDates, task is no longer active on Thu Dec 10
  assert.equal(isTaskActiveOnDate({ ...overdueWeekly, skippedDates: pending }, evalThu), false);
});

test('appendDatedRemark formats dated entries, preserves existing notes, and enforces Firestore max length', () => {
  const first = appendDatedRemark('', 'Sent draft to review', '2026-12-08');
  assert.equal(first.ok, true);
  assert.equal(first.value, '[2026-12-08] Sent draft to review');

  const second = appendDatedRemark(first.value, 'Received approval', '2026-12-09');
  assert.equal(second.ok, true);
  assert.equal(second.value, '[2026-12-08] Sent draft to review\n[2026-12-09] Received approval');

  const empty = appendDatedRemark(first.value, '   ', '2026-12-09');
  assert.equal(empty.ok, false);

  const tooLong = appendDatedRemark('a'.repeat(MAX_REMARKS_LENGTH - 5), 'Exceeds limit', '2026-12-09');
  assert.equal(tooLong.ok, false);
});

test('un-completing a repeating task falls back to its previous completion so it shows again today', () => {
  const task = {
    frequency: 'Daily',
    startDate: '2026-12-01',
    completedDate: '2026-12-08',
    completedDates: ['2026-12-06', '2026-12-07', '2026-12-08'],
  };
  const previous = getPreviousCompletedDate(task, '2026-12-08');
  assert.equal(previous, '2026-12-07');
  const restored = { ...task, completedDate: previous, completedDates: ['2026-12-06', '2026-12-07'] };
  assert.equal(isTaskActiveOnDate(restored, new Date(2026, 11, 8)), true);
  assert.equal(getPreviousCompletedDate({ completedDates: ['2026-12-08'] }, '2026-12-08'), null);
});

test('getNextScheduledDate finds the next occurrence and honours skipped dates', () => {
  const weekly = { frequency: 'Day of Week', recurrenceData: ['Monday', 'Thursday'], startDate: '2026-12-01' };
  assert.equal(getNextScheduledDate(weekly, '2026-12-08'), '2026-12-10');
  assert.equal(getNextScheduledDate({ ...weekly, skippedDates: ['2026-12-10'] }, '2026-12-08'), '2026-12-14');
  assert.equal(getNextScheduledDate({ frequency: 'One Time', startDate: '2026-12-01' }, '2026-12-08'), null);
});

test('getNextReminderAt moves a repeating reminder to the next occurrence at the same time', () => {
  const daily = { frequency: 'Daily', startDate: '2026-12-01', reminderAt: '2026-12-08T09:30' };
  assert.equal(getNextReminderAt(daily, '2026-12-08'), '2026-12-09T09:30');
  // Overdue reminder from an earlier day still lands after the completion day.
  assert.equal(getNextReminderAt({ ...daily, reminderAt: '2026-12-05T09:30' }, '2026-12-08'), '2026-12-09T09:30');
  // A reminder already set for later is kept.
  assert.equal(getNextReminderAt({ ...daily, reminderAt: '2026-12-20T09:30' }, '2026-12-08'), '2026-12-20T09:30');
  const monthly = { frequency: 'Day of Month', recurrenceData: '31', startDate: '2026-01-01', reminderAt: '2027-01-31T08:00' };
  assert.equal(getNextReminderAt(monthly, '2027-01-31'), '2027-02-28T08:00');
  assert.equal(getNextReminderAt({ frequency: 'One Time', startDate: '2026-12-01', reminderAt: '2026-12-08T09:30' }, '2026-12-08'), null);
  assert.equal(getNextReminderAt({ ...daily, reminderAt: null }, '2026-12-08'), null);
});

test('getSolarSkyState computes sunrise/solarNoon/sunset via suncalc, peaks at solar noon, and switches to moon/stars at night', () => {
  const delhi = { lat: 28.61, lon: 77.21 };
  // Midday in New Delhi (Dec 8, 2026 12:15 PM IST)
  const noonSample = getSolarSkyState(new Date('2026-12-08T12:15:00+05:30'), delhi);
  assert.equal(noonSample.isDaytime, true);
  assert.equal(noonSample.showStars, false);
  assert.equal(noonSample.phase, 'midday');
  assert.ok(noonSample.sunrise < noonSample.solarNoon);
  assert.ok(noonSample.solarNoon < noonSample.sunset);

  // At exact solarNoon, progress is 0.5 and sun sits at the apex of the arc
  const atExactNoon = getSolarSkyState(noonSample.solarNoon, delhi);
  assert.equal(atExactNoon.progress, 0.5);
  assert.deepEqual(atExactNoon.point, getSkyArcPoint(0.5));
  assert.ok(atExactNoon.point.y < getSkyArcPoint(0).y);
  assert.ok(atExactNoon.point.y < getSkyArcPoint(1).y);

  // Late evening in New Delhi (Dec 8, 2026 10:30 PM IST) -> night with moon & stars
  const nightSample = getSolarSkyState(new Date('2026-12-08T22:30:00+05:30'), delhi);
  assert.equal(nightSample.isDaytime, false);
  assert.equal(nightSample.showStars, true);
  assert.equal(nightSample.phase, 'night');
  assert.ok(nightSample.progress > 0 && nightSample.progress < 1);

  // Timezone city default maps cleanly
  assert.equal(getDefaultCityForTimeZone('Asia/Kolkata').id, 'new_delhi');
  assert.equal(getDefaultCityForTimeZone('America/New_York').id, 'new_york');
});

test('getResponsiveSkyArc keeps the whole sun arc inside the visible part of the sky on narrow screens', () => {
  // Wide desktop: full-width arc is unchanged
  assert.deepEqual(getResponsiveSkyArc(1600, 480), SKY_ARC);
  // Phone (390px wide, 420px tall): only the middle ~408 viewBox units are visible
  const phoneArc = getResponsiveSkyArc(390, 420);
  const scale = Math.max(390 / 1440, 420 / 440);
  const visibleLeft = 720 - 390 / scale / 2;
  const visibleRight = 720 + 390 / scale / 2;
  assert.ok(phoneArc.x0 > visibleLeft && phoneArc.x1 < visibleRight);
  assert.ok(getSkyArcPoint(0, phoneArc).x > visibleLeft);
  assert.ok(getSkyArcPoint(1, phoneArc).x < visibleRight);
  assert.deepEqual(getSkyArcPoint(0.5, phoneArc), getSkyArcPoint(0.5));
  // Unknown size falls back to the desktop arc
  assert.deepEqual(getResponsiveSkyArc(0, 0), SKY_ARC);
});

test('parseQuickAddInput extracts priority, category, date/time reminders, and daily recurrence', () => {
  const now = new Date(2026, 11, 11, 15, 0, 0); // Dec 11, 2026 3:00 PM

  const parsed1 = parseQuickAddInput('Submit APAR draft !high #work @tmrw 9am', {
    defaultCategory: 'today',
    now,
  });
  assert.equal(parsed1.title, 'Submit APAR draft');
  assert.equal(parsed1.priority, 'High');
  assert.equal(parsed1.category, 'work');
  assert.equal(parsed1.explicitCategory, true);
  assert.equal(parsed1.startDate, '2026-12-12');
  assert.equal(parsed1.reminderAt, '2026-12-12T09:00');
  assert.equal(parsed1.frequency, 'One Time');

  // Relative snooze + daily recurrence
  const parsed2 = parseQuickAddInput('Drink water @+30m @daily', {
    defaultCategory: 'today',
    now,
  });
  assert.equal(parsed2.title, 'Drink water');
  assert.equal(parsed2.reminderAt, '2026-12-11T15:30');
  assert.equal(parsed2.frequency, 'Daily');

  // Time-only token in the past rolls over to tomorrow; future stays today
  const pastTime = parseQuickAddInput('Standup @9am', { defaultCategory: 'work', now });
  assert.equal(pastTime.reminderAt, '2026-12-12T09:00');

  const futureTime = parseQuickAddInput('Evening wrap-up @6:30pm', { defaultCategory: 'work', now });
  assert.equal(futureTime.reminderAt, '2026-12-11T18:30');

  // Custom #tags and due: tokens are extracted, while emails & bare numbers stay in the title
  const withTagsAndDue = parseQuickAddInput('Email alice@example.com about 2026 plan #audit due:tmrw', {
    defaultCategory: 'today',
    now,
  });
  assert.equal(withTagsAndDue.title, 'Email alice@example.com about 2026 plan');
  assert.equal(withTagsAndDue.category, 'today');
  assert.equal(withTagsAndDue.reminderAt, null);
  assert.equal(withTagsAndDue.dueDate, '2026-12-12');
  assert.deepEqual(withTagsAndDue.tags, ['audit']);

  assert.equal(parseTimeToken('2026'), null);
  assert.deepEqual(parseTimeToken('12am'), { hours: 0, minutes: 0, hhmm: '00:00' });
  assert.deepEqual(parseTimeToken('12:15pm'), { hours: 12, minutes: 15, hhmm: '12:15' });
});

test('filterTasksBySearch matches subtasks, ignores deleted subtasks, and filters categories', () => {
  const roots = [
    { id: 't1', content: 'Prepare tender', remarks: 'Q4 budget', column: 'work' },
    { id: 't2', content: 'Home errands', remarks: '', column: 'weekend' },
    { id: 't3', content: 'Leg day', remarks: '', column: 'completed', previousColumn: 'workout' },
  ];
  const allTasks = [
    ...roots,
    { id: 's1', parentId: 't1', content: 'Get finance approval', isDeleted: false },
    { id: 's2', parentId: 't2', content: 'Deleted milk note', isDeleted: true },
  ];

  // Matches subtask title and tracks parent id for auto-expansion
  const subSearch = filterTasksBySearch(roots, allTasks, 'finance');
  assert.deepEqual(subSearch.tasks.map((t) => t.id), ['t1']);
  assert.equal(subSearch.matchedSubtaskParentIds.has('t1'), true);

  // Ignores deleted subtasks
  const deletedSearch = filterTasksBySearch(roots, allTasks, 'milk');
  assert.equal(deletedSearch.tasks.length, 0);

  // Category normalization handles weekend -> today and completed.previousColumn -> workout
  assert.equal(getNormalizedTaskCategory(roots[1]), 'today');
  assert.equal(getNormalizedTaskCategory(roots[2]), 'workout');

  const workoutOnly = filterTasksBySearch(roots, allTasks, '', 'workout');
  assert.deepEqual(workoutOnly.tasks.map((t) => t.id), ['t3']);

  // Completed (ticked) tasks appear after open tasks in search results, preserving relative order
  const mixedRoots = [
    { id: 'c1', content: 'Visa approval - Ayush', column: 'completed', previousColumn: 'work' },
    { id: 'o1', content: 'Visa approval - Shivji', column: 'work' },
    { id: 'c2', content: 'Visa approval - Swapnil', column: 'completed', previousColumn: 'work' },
    { id: 'o2', content: 'Visa approval - Amit', column: 'today' },
  ];
  const mixedSearch = filterTasksBySearch(mixedRoots, mixedRoots, 'visa');
  assert.deepEqual(mixedSearch.tasks.map((t) => t.id), ['o1', 'o2', 'c1', 'c2']);
});

test('SW reminder payload and deep-link notification parser handle valid and invalid inputs', () => {
  const now = new Date(2026, 11, 11, 10, 0, 0);
  const payload = buildSwReminderPayload(
    [
      { id: 'a', content: 'Active reminder', column: 'work', isDeleted: false, reminderAt: '2026-12-11T11:00', remarks: 'Call vendor' },
      { id: 'b', content: 'Completed task', column: 'completed', isDeleted: false, reminderAt: '2026-12-11T11:00' },
      { id: 'c', content: 'Deleted task', column: 'today', isDeleted: true, reminderAt: '2026-12-11T11:00' },
    ],
    [
      { id: 'm1_2026-12-11_0800', date: '2026-12-11', time: '08:00', medicine: { name: 'Vitamin D', dosage: '1 tab' }, log: null },
      { id: 'm2_2026-12-11_0900', date: '2026-12-11', time: '09:00', medicine: { name: 'Zinc' }, log: { status: 'taken' } },
    ],
    now
  );

  assert.equal(payload.tasks.length, 1);
  assert.equal(payload.tasks[0].id, 'a');
  assert.equal(payload.doses.length, 1);
  assert.equal(payload.doses[0].id, 'm1_2026-12-11_0800');

  assert.deepEqual(
    parseNotificationActionFromSearch('?notifAction=snooze_60&kind=task&taskId=abc'),
    { action: 'snooze_60', data: { kind: 'task', taskId: 'abc', doseId: '' } }
  );
  assert.equal(parseNotificationActionFromSearch('?notifAction=invalid_action'), null);
  assert.equal(parseNotificationActionFromSearch(''), null);
});

test('estimateOneRepMax, getLastExerciseLog, and computeWorkoutAnalysis calculate PRs, volume, 1RM, and prefill cleanly', () => {
  assert.equal(estimateOneRepMax(100, 1), 100);
  assert.equal(estimateOneRepMax(60, 10), 80); // 60 * (1 + 10/30) = 80
  assert.equal(estimateOneRepMax(0, 15), 0);
  assert.equal(estimateOneRepMax('', 10), 0);

  const tasks = [
    {
      id: 'w1',
      content: 'Bench Press',
      exerciseId: 'ex-bench',
      isDeleted: false,
      workoutLogs: [
        {
          date: '2026-12-01',
          setsData: [
            { weight: '60', reps: '10' },
            { weight: '60', reps: '8' },
          ],
        },
        {
          date: '2026-12-05',
          setsData: [
            { weight: '65', reps: '8' },
            { weight: '65', reps: '8' },
          ],
        },
      ],
    },
    {
      id: 'w-deleted',
      content: 'Bench Press',
      isDeleted: true,
      workoutLogs: [{ date: '2026-12-09', setsData: [{ weight: '200', reps: '5' }] }],
    },
    {
      id: 'bw1',
      content: 'Push-ups',
      isDeleted: false,
      workoutLogs: [
        { date: '2026-12-02', setsData: [{ weight: '', reps: '20' }, { weight: '', reps: '18' }] },
        { date: '2026-12-06', setsData: [{ weight: '', reps: '25' }, { weight: '', reps: '20' }] },
      ],
    },
  ];

  // Prefill picks latest log overall and respects beforeDate for historical backfills
  const latestBench = getLastExerciseLog('bench press', tasks);
  assert.equal(latestBench.date, '2026-12-05');
  assert.equal(latestBench.setsData[0].weight, '65');

  const priorBench = getLastExerciseLog('Bench Press', tasks, { beforeDate: '2026-12-03' });
  assert.equal(priorBench.date, '2026-12-01');

  // Weighted analysis: volume, Epley 1RM, PRs, and deleted task exclusion
  const benchAnalysis = computeWorkoutAnalysis('Bench Press', tasks, 'ex-bench');
  assert.equal(benchAnalysis.hasWeightedData, true);
  assert.equal(benchAnalysis.totalSessions, 2);
  assert.deepEqual(benchAnalysis.prs.bestWeight, { value: 65, date: '2026-12-05' });
  assert.deepEqual(benchAnalysis.prs.best1RM, { value: 82.3, date: '2026-12-05' });
  assert.deepEqual(benchAnalysis.prs.bestVolume, { value: 1080, date: '2026-12-01' }); // 60*18=1080 vs 65*16=1040
  assert.deepEqual(benchAnalysis.prs.bestReps, { value: 18, date: '2026-12-01' });

  // Bodyweight analysis tracks total reps and best single set without fake weighted stats
  const pushupAnalysis = computeWorkoutAnalysis('Push-ups', tasks);
  assert.equal(pushupAnalysis.hasWeightedData, false);
  assert.deepEqual(pushupAnalysis.prs.bestReps, { value: 45, date: '2026-12-06' });
  assert.deepEqual(pushupAnalysis.prs.bestSetReps, { value: 25, date: '2026-12-06' });
  assert.equal(pushupAnalysis.previousSession.reps, 38);
  assert.equal(pushupAnalysis.latestSession.reps, 45);
});

test('Work due dates, tags, priority sorting, and APAR officer/tag grouping work accurately', () => {
  assert.deepEqual(normalizeTags(' #Procurement, Audit, procurement,  LPC '), [
    'Procurement',
    'Audit',
    'LPC',
  ]);

  assert.equal(getDueDateStatus('2026-12-09', '2026-12-11').state, 'overdue');
  assert.equal(getDueDateStatus('2026-12-09', '2026-12-11').label, 'Overdue 2d');
  assert.equal(getDueDateStatus('2026-12-11', '2026-12-11').state, 'today');
  assert.equal(getDueDateStatus('2026-12-12', '2026-12-11').label, 'Due tomorrow');

  const workTasks = [
    { id: 'w1', order: 1, priority: 'Normal', dueDate: '2026-12-20' },
    { id: 'w2', order: 2, priority: 'High', dueDate: null },
    { id: 'w3', order: 3, priority: 'Low', dueDate: '2026-12-10' },
    { id: 'w4', order: 4, priority: 'High', dueDate: '2026-12-15' },
  ];

  assert.deepEqual(
    sortWorkTasks(workTasks, workTasks, WORK_SORT_OPTIONS.DUE_SOONEST).map((t) => t.id),
    ['w3', 'w4', 'w1', 'w2']
  );
  assert.deepEqual(
    sortWorkTasks(workTasks, workTasks, WORK_SORT_OPTIONS.PRIORITY).map((t) => t.id),
    ['w4', 'w2', 'w1', 'w3']
  );

  const aparTasks = [
    {
      id: 'a1',
      content: 'Issue pay fixation order',
      column: 'completed',
      previousColumn: 'work',
      completedDate: '2026-12-10',
      priority: 'High',
      tags: ['PayFixation'],
      officerId: 101,
      officerName: 'Mr Amit Sharma',
      officerFileNo: 'Q/PA-II/6614/12/2026',
    },
    {
      id: 'a2',
      content: 'Audit annual ledger',
      column: 'work',
      priority: 'Normal',
      tags: ['Audit'],
      dueDate: '2026-12-18',
    },
  ];

  const filteredByOfficer = buildAparReportData(aparTasks, { officerFilter: '101' });
  assert.equal(filteredByOfficer.items.length, 1);
  assert.equal(filteredByOfficer.items[0].officerName, 'Mr Amit Sharma');

  const allReport = buildAparReportData(aparTasks);
  const mdByOfficer = formatAparMarkdown(allReport, { groupBy: 'officer' });
  assert.match(mdByOfficer, /## Mr Amit Sharma \(Q\/PA-II\/6614\/12\/2026\)/);
  assert.match(mdByOfficer, /## General \/ Unlinked/);

  const mdByTag = formatAparMarkdown(allReport, { groupBy: 'tag' });
  assert.match(mdByTag, /## #Audit/);
  assert.match(mdByTag, /## #PayFixation/);

  const excelRows = formatAparExcelRows(allReport.items);
  assert.equal(excelRows[0].Officer, 'Mr Amit Sharma');
  assert.equal(excelRows[0]['File No.'], 'Q/PA-II/6614/12/2026');
  assert.equal(excelRows[0].Tags, 'PayFixation');
});

test('computeStreakUpdate manages streak increments, Streak Freeze earning (every 7 days, capped), and 1-day gap protection', () => {
  // Same day -> no change
  const sameDay = computeStreakUpdate(
    { currentStreak: 4, longestStreak: 4, lastActivityDate: '2026-12-10', streakFreezes: 1 },
    '2026-12-10'
  );
  assert.equal(sameDay.changed, false);

  // Consecutive day hitting day 7 earns 1 Streak Freeze
  const hitSeven = computeStreakUpdate(
    {
      currentStreak: 6,
      longestStreak: 6,
      lastActivityDate: '2026-12-09',
      streakFreezes: 0,
      lastFreezeEarnedStreak: 0,
    },
    '2026-12-10'
  );
  assert.equal(hitSeven.changed, true);
  assert.equal(hitSeven.patch.currentStreak, 7);
  assert.equal(hitSeven.patch.longestStreak, 7);
  assert.equal(hitSeven.patch.streakFreezes, 1);
  assert.equal(hitSeven.freezeEarned, true);
  assert.equal(hitSeven.freezeConsumed, false);

  // 1-day missed gap (2 days since lastActivityDate) with a freeze available preserves & increments streak
  const protectedGap = computeStreakUpdate(
    {
      currentStreak: 7,
      longestStreak: 7,
      lastActivityDate: '2026-12-10',
      streakFreezes: 1,
      lastFreezeEarnedStreak: 7,
    },
    '2026-12-12'
  );
  assert.equal(protectedGap.changed, true);
  assert.equal(protectedGap.freezeConsumed, true);
  assert.equal(protectedGap.patch.currentStreak, 8);
  assert.equal(protectedGap.patch.streakFreezes, 0);
  assert.equal(protectedGap.patch.lastFreezeUsedDate, '2026-12-12');

  // 1-day missed gap with 0 freezes resets streak to 1
  const missedNoFreeze = computeStreakUpdate(
    {
      currentStreak: 8,
      longestStreak: 8,
      lastActivityDate: '2026-12-12',
      streakFreezes: 0,
      lastFreezeEarnedStreak: 7,
    },
    '2026-12-14'
  );
  assert.equal(missedNoFreeze.patch.currentStreak, 1);
  assert.equal(missedNoFreeze.patch.longestStreak, 8);
  assert.equal(missedNoFreeze.freezeConsumed, false);

  // Earning freezes respects MAX_STREAK_FREEZES cap
  const capped = computeStreakUpdate(
    {
      currentStreak: 27,
      longestStreak: 27,
      lastActivityDate: '2026-12-09',
      streakFreezes: MAX_STREAK_FREEZES,
      lastFreezeEarnedStreak: 21,
    },
    '2026-12-10'
  );
  assert.equal(capped.patch.streakFreezes, MAX_STREAK_FREEZES);
  assert.equal(capped.freezeEarned, false);
});

test('hasTaskBeenAwardedToday prevents same-day XP/challenge farming while resetting on a new day', () => {
  const rewards = {
    awardedTaskIds: ['task-a', 'task-b'],
    awardedTaskIdsDate: '2026-12-11',
  };
  assert.equal(hasTaskBeenAwardedToday(rewards, 'task-a', '2026-12-11'), true);
  assert.equal(hasTaskBeenAwardedToday(rewards, 'task-c', '2026-12-11'), false);
  assert.equal(hasTaskBeenAwardedToday(rewards, 'task-a', '2026-12-12'), false);
  assert.equal(hasTaskBeenAwardedToday(null, 'task-a', '2026-12-11'), false);
});

test('buildActivitySeries builds 7d and 30d daily activity/XP series from reward events and task logs', () => {
  const todayStr = '2026-12-11';
  const tasks = [
    {
      id: 't1',
      column: 'completed',
      completedDate: '2026-12-11',
      isDeleted: false,
    },
    {
      id: 'h1',
      column: 'habit',
      habitLogs: [{ date: '2026-12-10', hours: 1.5 }],
      isDeleted: false,
    },
    {
      id: 'w1',
      column: 'workout',
      workoutLogs: [{ date: '2026-12-09', setsData: [{ weight: '20', reps: '10' }] }],
      isDeleted: false,
    },
  ];
  const rewardEvents = [
    { date: '2026-12-11', type: 'task_complete', xp: 10 },
    { date: '2026-12-11', type: 'daily_challenge_bonus', xp: 50 },
    { date: '2026-12-10', type: 'focus_hours', xp: 38 },
  ];

  const series7 = buildActivitySeries(tasks, rewardEvents, todayStr, 7);
  assert.equal(series7.points.length, 7);
  assert.equal(series7.points[0].date, '2026-12-05');
  assert.equal(series7.points[6].date, '2026-12-11');
  assert.equal(series7.points[6].xp, 60);
  assert.equal(series7.points[6].tasksCount, 1);
  assert.equal(series7.activeDays, 3);

  const dec10 = series7.points.find((d) => d.date === '2026-12-10');
  assert.equal(dec10.xp, 38);
  assert.equal(dec10.focusHours, 1.5);

  const dec09 = series7.points.find((d) => d.date === '2026-12-09');
  assert.equal(dec09.workoutsCount, 1);
  assert.equal(dec09.xp, 30); // estimated fallback XP when no reward_event exists

  const series30 = buildActivitySeries(tasks, rewardEvents, todayStr, 30);
  assert.equal(series30.points.length, 30);
});

test('appearanceUtils clamps column opacity, resolves dark/accent themes, greetings, and glass CSS variables', () => {
  assert.equal(clampColumnOpacity(10), MIN_COLUMN_OPACITY);
  assert.equal(clampColumnOpacity(150), MAX_COLUMN_OPACITY);
  assert.equal(clampColumnOpacity(78.4), 78);
  assert.equal(normalizeMotionMode('calm'), 'calm');
  assert.equal(normalizeMotionMode('off'), 'off');
  assert.equal(normalizeMotionMode('unknown'), 'lively');
  assert.equal(normalizeThemeMode('dark'), 'dark');
  assert.equal(normalizeThemeMode('invalid'), 'auto');
  assert.equal(normalizeAccentTheme('ocean'), 'ocean');
  assert.equal(normalizeAccentTheme('nope'), 'violet');

  assert.equal(resolveDarkMode('dark', 'midday', true), true);
  assert.equal(resolveDarkMode('light', 'night', true), false);
  assert.equal(resolveDarkMode('auto', 'night', true), true);
  assert.equal(resolveDarkMode('auto', 'night', false), false);
  assert.equal(resolveDarkMode('auto', 'morning', true), false);

  assert.equal(getAmbientGreeting(new Date(2026, 11, 11, 9, 0)), 'Good morning');
  assert.equal(getAmbientGreeting(new Date(2026, 11, 11, 14, 0)), 'Good afternoon');
  assert.equal(getAmbientGreeting(new Date(2026, 11, 11, 19, 0)), 'Good evening');
  assert.equal(getAmbientGreeting(new Date(2026, 11, 11, 22, 30)), 'Good night');

  const solid = getBoardGlassVars(100);
  assert.equal(solid['--board-surface-rgb'], '255, 255, 255');
  assert.equal(solid['--board-surface-alpha'], '1');
  assert.equal(solid['--board-card-alpha'], '1');
  assert.equal(solid['--board-blur'], '0px');
  assert.equal(solid['--board-highlight-alpha'], '0');

  const darkFrosted = getBoardGlassVars(55, { isDark: true, accentTheme: 'ocean' });
  assert.equal(darkFrosted['--board-surface-rgb'], '15, 23, 42');
  assert.equal(darkFrosted['--board-surface-alpha'], '0.55');
  assert.equal(darkFrosted['--color-violet'], ACCENT_THEMES.ocean.primary);
  assert.equal(Number(darkFrosted['--board-card-alpha']) > 0.55, true);
  assert.equal(parseFloat(darkFrosted['--board-blur']) > 10, true);

  assert.equal(clampSkyBrightness(10), MIN_SKY_BRIGHTNESS);
  assert.equal(clampSkyBrightness(300), MAX_SKY_BRIGHTNESS);
  assert.equal(clampCelestialGlow(5), MIN_CELESTIAL_GLOW);
  assert.equal(clampCelestialGlow(500), MAX_CELESTIAL_GLOW);

  const darkerSky = getSkyVisualParams(60, 50, false);
  assert.equal(darkerSky.darkenAlpha > 0.3, true);
  assert.equal(darkerSky.lightenAlpha, 0);
  assert.equal(darkerSky.bloomOpacity, 0);

  const radiantSky = getSkyVisualParams(140, 180, true);
  assert.equal(radiantSky.darkenAlpha, 0);
  assert.equal(radiantSky.lightenAlpha > 0.15, true);
  assert.equal(radiantSky.bloomOpacity > 0.4, true);
  assert.equal(radiantSky.auraScale > 1.3, true);
});

test('buildProgressNote validates text and returns a dated entry', () => {
  const ok = buildProgressNote('  Sent draft to review ', '2026-12-08', 123);
  assert.deepEqual(ok, { ok: true, value: { date: '2026-12-08', text: 'Sent draft to review', at: 123 } });
  assert.equal(buildProgressNote('   ', '2026-12-08').ok, false);
  assert.equal(buildProgressNote('a'.repeat(MAX_PROGRESS_NOTE_LENGTH + 1), '2026-12-08').ok, false);
  // Notes no longer count against the remarks cap.
  assert.equal(buildProgressNote('note', '2026-12-08', 1, [{ date: '2026-12-01', text: 'x'.repeat(5000), at: 0 }]).ok, true);
});

test('normalizeProgressNotes drops invalid entries and sorts oldest first', () => {
  const notes = normalizeProgressNotes([
    { date: '2026-12-09', text: 'second', at: 5 },
    { date: 'bad', text: 'nope', at: 1 },
    null,
    { date: '2026-12-08', text: 'first', at: 9 },
    { date: '2026-12-09', text: ' ', at: 2 },
  ]);
  assert.deepEqual(notes.map((n) => n.text), ['first', 'second']);
  assert.deepEqual(normalizeProgressNotes(undefined), []);
});

test('APAR report includes progress notes within the selected period', () => {
  const tasks = [
    {
      id: 'w1',
      content: 'File work',
      column: 'work',
      createdAt: '2025-01-01',
      progressNotes: [
        { date: '2025-02-01', text: 'old note', at: 1 },
        { date: '2026-12-08', text: 'recent note', at: 2 },
      ],
    },
  ];
  const all = buildAparReportData(tasks);
  assert.equal(all.items[0].progressNotes.length, 2);
  const ranged = buildAparReportData(tasks, { fromDate: '2026-12-01', toDate: '2026-12-31' });
  assert.equal(ranged.items.length, 1);
  assert.deepEqual(ranged.items[0].progressNotes.map((n) => n.text), ['recent note']);
  const md = formatAparMarkdown(ranged);
  assert.match(md, /2026-12-08: recent note/);
  assert.doesNotMatch(md, /old note/);
  const rows = formatAparExcelRows(ranged.items);
  assert.equal(rows[0]['Progress Notes'], '[2026-12-08] recent note');
});

test('watchlist helpers normalize URLs, clamp ratings, sort Watching -> To Watch -> Watched, filter, and remap Excel imports', () => {
  assert.equal(normalizeWatchlistUrl('imdb.com/title/tt15239678'), 'https://imdb.com/title/tt15239678');
  assert.equal(normalizeWatchlistUrl('https://netflix.com/watch/123'), 'https://netflix.com/watch/123');
  assert.equal(normalizeWatchlistUrl('javascript:alert(1)'), '');
  assert.equal(normalizeWatchlistUrl('data:text/html,hi'), '');
  assert.equal(normalizeWatchlistUrl('   '), '');

  assert.equal(clampWatchRating(null), 0);
  assert.equal(clampWatchRating(''), 0);
  assert.equal(clampWatchRating(0), 0);
  assert.equal(clampWatchRating(4), 4);
  assert.equal(clampWatchRating(9), 5);
  assert.equal(clampWatchRating(-2), 0);

  const items = [
    { id: 'w1', title: 'Dune: Part Two', mediaType: 'Movie', status: 'Watched', platform: 'Prime Video', createdAt: 100, watchedAt: 300 },
    { id: 'w2', title: 'Severance', mediaType: 'Show', status: 'To Watch', platform: 'Apple TV+', notes: 'Rec by Rahul', createdAt: 200 },
    { id: 'w3', title: 'Shogun', mediaType: 'Show', status: 'Watching', platform: 'JioHotstar', progress: 'S1 E6', createdAt: 150 },
    { id: 'w4', title: 'Interstellar', mediaType: 'Movie', status: 'To Watch', platform: 'Netflix', createdAt: 250 },
  ];

  const sorted = sortWatchlistItems(items);
  assert.deepEqual(sorted.map((i) => i.id), ['w3', 'w4', 'w2', 'w1']);

  assert.deepEqual(getDistinctPlatforms(items), ['Apple TV+', 'JioHotstar', 'Netflix', 'Prime Video']);

  assert.deepEqual(
    filterWatchlistItems(items, { query: 'rahul' }).map((i) => i.id),
    ['w2']
  );
  assert.deepEqual(
    filterWatchlistItems(items, { statusFilter: 'To Watch', platformFilter: 'netflix' }).map((i) => i.id),
    ['w4']
  );

  // Random picker ignores Watched items and avoids immediate repeat when alternatives exist
  const picked = pickRandomToWatch(items, 'w3', () => 0);
  assert.notEqual(picked.id, 'w1');
  assert.notEqual(picked.id, 'w3');

  let seq = 0;
  const remapped = remapImportedCollections(
    { watchlist: [{ id: 'old-w1', title: 'Severance', mediaType: 'Show', status: 'To Watch' }] },
    (col) => `${col}-${++seq}`,
    'uid-42'
  );
  assert.equal(remapped.watchlist.length, 1);
  assert.equal(remapped.watchlist[0].id, 'watchlist-1');
  assert.equal(remapped.watchlist[0].data.userId, 'uid-42');
  assert.equal(remapped.watchlist[0].data.title, 'Severance');
});

test('OMDb helpers extract IMDb IDs, normalize ratings/posters/N-A values, fall back to search, and sort by highest IMDb rating', async () => {
  assert.equal(extractImdbId('https://www.imdb.com/title/tt3896198/?ref_=nv'), 'tt3896198');
  assert.equal(extractImdbId('TT15239678'), 'tt15239678');
  assert.equal(extractImdbId('Dune Part Two'), '');

  assert.equal(parseImdbRating('8.7'), 8.7);
  assert.equal(parseImdbRating('N/A'), null);
  assert.equal(parseImdbRating(''), null);

  assert.equal(sanitizePosterUrl('http://m.media-amazon.com/poster.jpg'), 'https://m.media-amazon.com/poster.jpg');
  assert.equal(sanitizePosterUrl('N/A'), '');
  assert.equal(sanitizePosterUrl('javascript:alert(1)'), '');

  const normalized = normalizeOmdbPayload({
    Response: 'True',
    Title: 'Guardians of the Galaxy: Vol. 2',
    Year: '2017',
    Genre: 'Action, Adventure, Comedy',
    Plot: 'The Guardians struggle to keep together as a team.',
    Poster: 'https://m.media-amazon.com/g2.jpg',
    imdbRating: '7.6',
    imdbID: 'tt3896198',
    Type: 'movie',
  });
  assert.equal(normalized.imdbId, 'tt3896198');
  assert.equal(normalized.imdbRating, 7.6);
  assert.equal(normalized.mediaType, 'Movie');
  assert.equal(normalized.genre, 'Action, Adventure, Comedy');

  // Search fallback when exact ?t= returns False
  const fakeFetch = async (reqUrl) => {
    const u = new URL(reqUrl);
    if (u.searchParams.get('t')) {
      return { ok: true, json: async () => ({ Response: 'False', Error: 'Movie not found!' }) };
    }
    if (u.searchParams.get('s')) {
      return {
        ok: true,
        json: async () => ({
          Response: 'True',
          Search: [{ Title: 'Dune: Part Two', Year: '2024', imdbID: 'tt15239678', Type: 'movie', Poster: 'N/A' }],
        }),
      };
    }
    if (u.searchParams.get('i') === 'tt15239678') {
      return {
        ok: true,
        json: async () => ({
          Response: 'True',
          Title: 'Dune: Part Two',
          Year: '2024',
          Genre: 'Action, Adventure, Drama',
          Plot: 'Paul Atreides unites with the Fremen.',
          Poster: 'N/A',
          imdbRating: '8.5',
          imdbID: 'tt15239678',
          Type: 'movie',
        }),
      };
    }
    return { ok: false };
  };

  const fallbackResult = await fetchOmdbMetadata({
    title: 'Dune 2',
    mediaType: 'Movie',
    apiKey: 'test-key',
    fetchFn: fakeFetch,
  });
  assert.equal(fallbackResult.matchedTitle, 'Dune: Part Two');
  assert.equal(fallbackResult.imdbRating, 8.5);
  assert.equal(fallbackResult.posterUrl, '');

  const ranked = sortWatchlistItems(
    [
      { id: 'a', title: 'Low', status: 'To Watch', imdbRating: 6.8, createdAt: 300 },
      { id: 'b', title: 'Unrated', status: 'To Watch', imdbRating: null, createdAt: 400 },
      { id: 'c', title: 'Top', status: 'To Watch', imdbRating: 8.9, createdAt: 100 },
    ],
    WATCHLIST_SORT_OPTIONS.IMDB_HIGH
  );
  assert.deepEqual(ranked.map((i) => i.id), ['c', 'a', 'b']);
});

test('watchlist history split and season/episode progress helpers', () => {
  const { active, archived } = splitArchivedWatchItems([
    { id: 'a' },
    { id: 'b', archived: true },
    { id: 'c', archived: false },
  ]);
  assert.deepEqual(active.map((i) => i.id), ['a', 'c']);
  assert.deepEqual(archived.map((i) => i.id), ['b']);

  assert.deepEqual(parseEpisodeProgress('S2 E4'), { season: 2, episode: 4 });
  assert.deepEqual(parseEpisodeProgress('s02e05'), { season: 2, episode: 5 });
  assert.deepEqual(parseEpisodeProgress('Season 3 Ep 7'), { season: 3, episode: 7 });
  assert.deepEqual(parseEpisodeProgress('S3'), { season: 3, episode: 0 });
  assert.equal(parseEpisodeProgress('45m in'), null);
  assert.equal(parseEpisodeProgress(''), null);

  // Real fields win over old free text
  assert.deepEqual(getEpisodeProgress({ season: 4, episode: 2, progress: 'S1 E1' }), { season: 4, episode: 2 });
  assert.deepEqual(getEpisodeProgress({ progress: 'S1 E9' }), { season: 1, episode: 9 });
  assert.equal(getEpisodeProgress({}), null);

  assert.deepEqual(getNextEpisodeProgress({}), { season: 1, episode: 1 });
  assert.deepEqual(getNextEpisodeProgress({ season: 2, episode: 4 }), { season: 2, episode: 5 });
  assert.deepEqual(getNextSeasonProgress({ season: 2, episode: 8 }), { season: 3, episode: 0 });
  assert.deepEqual(getNextSeasonProgress({ season: '', episode: '' }), { season: 1, episode: 0 });

  assert.equal(formatEpisodeProgress({ season: 2, episode: 5 }), 'S2 E5');
  assert.equal(formatEpisodeProgress({ season: 3, episode: 0 }), 'S3');
  assert.equal(formatEpisodeProgress(null), '');
});

test('watchlist ratings are saved out of 10 and old 1-5 star ratings still count', () => {
  assert.deepEqual(ratingFieldsFromStars(4), { rating: 4, userRating: 8 });
  assert.deepEqual(ratingFieldsFromStars(0), { rating: 0, userRating: 0 });
  assert.equal(getUserRating10({ userRating: 7 }), 7);
  assert.equal(getUserRating10({ rating: 3 }), 6); // legacy stars
  assert.equal(getUserRating10({ userRating: 0, rating: 0 }), 0);
  assert.equal(getUserStars({ userRating: 8 }), 4);
});

test('watchlist prediction = 0.5 x your genre average + 0.5 x IMDb rating', () => {
  const items = [
    { id: 'r1', userRating: 10, genre: 'Crime, Drama', status: 'Watched', archived: true },
    { id: 'r2', userRating: 8, genre: 'Crime, Thriller', status: 'Watched' },
    { id: 'r3', rating: 2, genre: 'Comedy', status: 'Watched' }, // legacy 2 stars = 4/10
    { id: 'u1', genre: 'Comedy', imdbRating: 8, status: 'To Watch', createdAt: 2 },
    { id: 'u2', genre: 'Crime, Drama', imdbRating: 7, status: 'To Watch', createdAt: 1 },
    { id: 'u3', genre: 'Horror', imdbRating: 6, status: 'To Watch', createdAt: 3 },
    { id: 'u4', genre: 'Crime', status: 'To Watch', createdAt: 4 },
  ];
  assert.equal(buildTasteProfile([]).ready, false);

  const profile = buildTasteProfile(items);
  assert.equal(profile.ready, true);
  assert.equal(profile.ratedCount, 3);
  assert.equal(profile.genres.crime.average, 9);
  assert.equal(profile.genres.comedy.average, 4);
  assert.equal(profile.topGenres[0], 'Drama');

  // Crime 9, Drama 10 -> genre 9.5; 0.5*9.5 + 0.5*7 = 8.25
  const crimeDrama = predictTasteMatch(items[4], profile);
  assert.equal(crimeDrama.genreScore, 9.5);
  assert.equal(crimeDrama.predicted, 8.3);
  // Comedy 4: 0.5*4 + 0.5*8 = 6
  assert.equal(predictTasteMatch(items[3], profile).predicted, 6);
  // Unrated genre falls back to overall average (10+8+4)/3
  const horror = predictTasteMatch(items[5], profile);
  assert.equal(horror.usedOverallAverage, true);
  assert.equal(horror.predicted, 6.7); // 0.5*7.33 + 0.5*6
  // No IMDb rating -> genre part only
  assert.equal(predictTasteMatch(items[6], profile).predicted, 9);

  const unwatchedOrder = sortByTasteMatch(items, profile)
    .filter((i) => i.status === 'To Watch')
    .map((i) => i.id);
  assert.deepEqual(unwatchedOrder, ['u4', 'u2', 'u3', 'u1']);
});

test('new-season check: first check records seasons, later checks alert and move live seasons to To Watch', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const now = 100 * DAY;
  const show = { id: 's1', mediaType: 'Show', status: 'Watched', imdbId: 'tt0903747', archived: true };

  assert.equal(isSeasonCheckDue(show, now), true);
  assert.equal(isSeasonCheckDue({ ...show, seasonCheckedAt: now - DAY / 2 }, now), false);
  assert.equal(isSeasonCheckDue({ ...show, status: 'To Watch' }, now), false);
  assert.equal(isSeasonCheckDue({ ...show, status: 'To Watch', upcomingSeason: 4 }, now), true);
  assert.equal(isSeasonCheckDue({ ...show, mediaType: 'Movie' }, now), false);
  assert.equal(isSeasonCheckDue({ ...show, imdbId: '' }, now), false);

  // First check only records the count, even if seasons exist we never knew about.
  assert.equal(getNewSeasonNumber(show, 3), null);
  assert.deepEqual(planSeasonUpdate(show, { totalSeasons: 3 }, { now, today: '2026-12-13' }), {
    seasonCheckedAt: now,
    knownSeasons: 3,
    upcomingSeason: null,
    upcomingSeasonDate: null,
  });

  const known = { ...show, knownSeasons: 3 };
  assert.equal(getNewSeasonNumber(known, 4), 4);

  // Announced, airs later -> upcoming banner, status untouched
  const upcoming = planSeasonUpdate(known, { totalSeasons: 4, premiereDate: '2027-02-01' }, { now, today: '2026-12-13' });
  assert.deepEqual(upcoming, { seasonCheckedAt: now, knownSeasons: 3, upcomingSeason: 4, upcomingSeasonDate: '2027-02-01' });
  assert.equal(planSeasonUpdate(known, { totalSeasons: 4 }, { now, today: '2026-12-13' }).upcomingSeasonDate, null);

  // Aired -> back to To Watch at the new season, out of History
  const live = planSeasonUpdate(known, { totalSeasons: 4, premiereDate: '2026-12-13' }, { now, today: '2026-12-13' });
  assert.equal(live.status, 'To Watch');
  assert.equal(live.archived, false);
  assert.equal(live.season, 4);
  assert.equal(live.episode, 0);
  assert.equal(live.knownSeasons, 4);
  assert.equal(live.newSeasonAt, now);

  // OMDb unreachable / no data -> only the check time is saved
  assert.deepEqual(planSeasonUpdate(known, {}, { now }), { seasonCheckedAt: now });

  const liveItem = { ...known, ...live };
  const upcomingItem = { ...show, id: 's2', ...upcoming };
  const alerts = getSeasonAlerts([liveItem, upcomingItem, { id: 'm', mediaType: 'Movie' }], now + DAY);
  assert.deepEqual(alerts.live.map((i) => i.id), ['s1']);
  assert.deepEqual(alerts.upcoming.map((i) => i.id), ['s2']);
  assert.equal(getSeasonAlerts([liveItem], now + 15 * DAY).live.length, 0); // banner fades after 14 days
  const dismissed = new Set([getSeasonAlertKey(liveItem, 'live')]);
  assert.equal(getSeasonAlerts([liveItem], now + DAY, dismissed).live.length, 0);
});

test('OMDb season helpers read totalSeasons and the earliest episode date', async () => {
  assert.equal(parseTotalSeasons('5'), 5);
  assert.equal(parseTotalSeasons('N/A'), null);
  const fakeFetch = async () => ({
    ok: true,
    json: async () => ({
      Response: 'True',
      Episodes: [{ Released: '2027-01-09' }, { Released: 'N/A' }, { Released: '2027-01-02' }],
    }),
  });
  assert.equal(await fetchOmdbSeasonPremiere('tt0903747', 6, { apiKey: 'k', fetchFn: fakeFetch }), '2027-01-02');
  const emptyFetch = async () => ({ ok: true, json: async () => ({ Response: 'False' }) });
  assert.equal(await fetchOmdbSeasonPremiere('tt0903747', 6, { apiKey: 'k', fetchFn: emptyFetch }), '');
});

test('TMDB show details give aired seasons, announced seasons and premiere dates', async () => {
  const details = {
    number_of_seasons: 5,
    last_episode_to_air: { season_number: 4, episode_number: 10, air_date: '2025-06-01' },
    next_episode_to_air: { season_number: 5, episode_number: 1, air_date: '2027-03-14' },
    seasons: [
      { season_number: 0, air_date: '2019-01-01' },
      { season_number: 4, air_date: '2025-04-01' },
      { season_number: 5, air_date: null },
    ],
  };
  const info = normalizeTmdbShow(details);
  assert.deepEqual(info, {
    airedSeasons: 4,
    totalSeasons: 5,
    seasonDates: { 4: '2025-04-01', 5: '2027-03-14' },
    nextEpisode: { date: '2027-03-14', season: 5, episode: 1 },
  });
  assert.equal(normalizeTmdbShow({}), null);

  // First check with TMDB: baseline = aired seasons, so the announced season 5 shows as upcoming
  const show = { id: 's', mediaType: 'Show', status: 'Watched', imdbId: 'tt1234567' };
  assert.equal(getNewSeasonNumber(show, info.totalSeasons, info.airedSeasons), 5);
  const plan = planSeasonUpdate(
    show,
    { totalSeasons: 5, airedSeasons: 4, premiereDate: info.seasonDates[5] },
    { now: 1, today: '2026-12-13' }
  );
  assert.deepEqual(plan, { seasonCheckedAt: 1, knownSeasons: 4, upcomingSeason: 5, upcomingSeasonDate: '2027-03-14' });

  // Season 5 has aired (TMDB says so) even without a date -> live, back to To Watch
  const aired = planSeasonUpdate({ ...show, knownSeasons: 4 }, { totalSeasons: 5, airedSeasons: 5 }, { now: 2, today: '2027-04-01' });
  assert.equal(aired.status, 'To Watch');
  assert.equal(aired.season, 5);

  const calls = [];
  const fakeFetch = async (url) => {
    calls.push(url);
    const body = url.includes('/find/') ? { tv_results: [{ id: 99 }] } : details;
    return { ok: true, json: async () => body };
  };
  const fetched = await fetchTmdbShowByImdbId('tt1234567', { apiKey: 'k', fetchFn: fakeFetch });
  assert.equal(fetched.totalSeasons, 5);
  assert.ok(calls[0].includes('/find/tt1234567') && calls[0].includes('external_source=imdb_id'));
  assert.ok(calls[1].includes('/tv/99'));
  assert.equal(await fetchTmdbShowByImdbId('tt1234567', { apiKey: '', fetchFn: fakeFetch }), null);
});

test('adding a saved title finds the existing entry by IMDb id or title (History included)', () => {
  const items = [
    { id: 'a', title: 'The Lord of the Rings: The Rings of Power', mediaType: 'Show', imdbId: 'tt7631058', status: 'Watched', archived: true },
    { id: 'b', title: 'Pokémon', mediaType: 'Movie', status: 'To Watch' },
  ];
  assert.equal(normalizeTitleKey('Fast & Furious!'), 'fastandfurious');
  assert.equal(findExistingWatchItem(items, { title: 'Rings of Power', imdbId: 'TT7631058', mediaType: 'Show' }).id, 'a');
  assert.equal(findExistingWatchItem(items, { title: 'the lord of the rings - the rings of power', mediaType: 'Show' }).id, 'a');
  assert.equal(findExistingWatchItem(items, { title: 'Pokemon', mediaType: 'Movie' }).id, 'b');
  assert.equal(findExistingWatchItem(items, { title: 'Pokemon', mediaType: 'Show' }), null);
  assert.equal(findExistingWatchItem(items, { title: 'Dune' }), null);
});

test('unreleased titles are marked and never picked for tonight', () => {
  const today = '2026-12-13';
  assert.equal(parseOmdbReleased('25 Dec 2026'), '2026-12-25');
  assert.equal(parseOmdbReleased('N/A'), '');
  assert.equal(normalizeOmdbPayload({ Response: 'True', Title: 'X', Released: 'N/A', Year: '2026–' }).releaseDate, 'TBA');

  assert.deepEqual(getReleaseInfo({ releaseDate: '2027-01-10' }, today), { unreleased: true, date: '2027-01-10' });
  assert.equal(getReleaseInfo({ releaseDate: '2026-12-13' }, today).unreleased, false);
  assert.equal(getReleaseInfo({ releaseYear: '2027' }, today).unreleased, true);
  assert.equal(getReleaseInfo({ releaseYear: '2026–', releaseDate: 'TBA' }, today).unreleased, true);
  assert.equal(getReleaseInfo({ releaseYear: '1999', releaseDate: 'TBA' }, today).unreleased, false);
  assert.equal(getReleaseInfo({ releaseYear: '2026–' }, today).unreleased, false); // unknown until looked up

  assert.equal(needsReleaseDateLookup({ imdbId: 'tt1', releaseYear: '2026–' }, today), true);
  assert.equal(needsReleaseDateLookup({ imdbId: 'tt1', releaseYear: '2010' }, today), false);
  assert.equal(needsReleaseDateLookup({ imdbId: 'tt1', releaseYear: '2026', releaseDate: 'TBA' }, today), false);
  assert.equal(needsReleaseDateLookup({ imdbId: 'tt1', releaseYear: '2026', status: 'Watched' }, today), false);

  const items = [
    { id: 'hp', status: 'To Watch', releaseYear: '2026–', releaseDate: 'TBA' },
    { id: 'old', status: 'To Watch', releaseYear: '2001', releaseDate: '2001-11-16' },
  ];
  for (let i = 0; i < 5; i += 1) {
    assert.equal(pickRandomToWatch(items, null, () => i / 5, today).id, 'old');
  }
  assert.equal(pickRandomToWatch([items[0]], null, Math.random, today), null);
});

test('shows you are still watching keep their status when a new season is found; next episode is saved', () => {
  const watching = { id: 'w', mediaType: 'Show', status: 'Watching', imdbId: 'tt1', knownSeasons: 2, season: 2, episode: 4 };
  const plan = planSeasonUpdate(
    watching,
    { totalSeasons: 3, airedSeasons: 3, nextEpisode: { date: '2026-12-14', season: 3, episode: 2 } },
    { now: 1, today: '2026-12-13' }
  );
  assert.equal(plan.status, undefined);
  assert.equal(plan.season, undefined);
  assert.equal(plan.knownSeasons, 3);
  assert.equal(plan.nextEpisodeDate, '2026-12-14');
  assert.equal(plan.nextEpisodeSeason, 3);
  assert.equal(plan.nextEpisodeNumber, 2);
  // No next episode from TMDB clears it; OMDb (undefined) leaves it alone
  assert.equal(planSeasonUpdate(watching, { totalSeasons: 2, nextEpisode: null }, { now: 1 }).nextEpisodeDate, null);
  assert.equal('nextEpisodeDate' in planSeasonUpdate(watching, { totalSeasons: 2 }, { now: 1 }), false);
});

test('heads-up notices: 7 days before a returning season, 1 day before each episode', () => {
  const today = '2026-12-13';
  const show = (extra) => ({ id: 'x', title: 'Severance', mediaType: 'Show', status: 'Watched', ...extra });
  const keysFor = (item) => getShowNotices([item], today).map((n) => n.key);

  assert.deepEqual(keysFor(show({ upcomingSeason: 3, upcomingSeasonDate: '2026-12-20' })), ['x:premiere:S3']);
  assert.deepEqual(keysFor(show({ upcomingSeason: 3, upcomingSeasonDate: '2026-12-21' })), []); // 8 days out
  assert.deepEqual(keysFor(show({ upcomingSeason: 3, upcomingSeasonDate: '2026-12-13' })), []); // today: it's live
  assert.equal(getShowNotices([show({ upcomingSeason: 3, upcomingSeasonDate: '2026-12-14' })], today)[0].message, 'Severance: Season 3 starts tomorrow');

  const ep = { nextEpisodeDate: '2026-12-14', nextEpisodeSeason: 3, nextEpisodeNumber: 4 };
  assert.deepEqual(keysFor(show({ status: 'Watching', ...ep })), ['x:ep:S3E4']);
  assert.deepEqual(keysFor(show({ status: 'Watching', ...ep, nextEpisodeDate: '2026-12-15' })), []);
  assert.deepEqual(keysFor(show({ archived: true, ...ep })), []); // in History, nothing coming
  assert.deepEqual(keysFor({ ...show(ep), mediaType: 'Movie' }), []);
  assert.equal(getShowNotices([show({ status: 'Watching', ...ep })], today)[0].message, 'Severance: S3 E4 airs tomorrow');
});

test('season episode counts cap +Ep per season, roll over to the next season, stop at the finale, and ignore unaired placeholders', async () => {
  const today = '2026-12-14';

  // Rings of Power S1: 8 aired episodes; S4: 1900-01-01 placeholder; Harry Potter S1: N/A unrated placeholder
  assert.equal(
    countAiredEpisodesInSeason(
      {
        Response: 'True',
        Episodes: Array.from({ length: 8 }, (_, i) => ({
          Episode: String(i + 1),
          Released: `2022-09-0${Math.min(9, i + 1)}`,
          imdbRating: '7.5',
        })),
      },
      today
    ),
    8
  );
  assert.equal(
    countAiredEpisodesInSeason(
      { Response: 'True', Episodes: [{ Episode: '1', Released: '1900-01-01', imdbRating: 'N/A' }] },
      today
    ),
    0
  );
  assert.equal(
    countAiredEpisodesInSeason(
      { Response: 'True', Episodes: [{ Episode: '1', Released: 'N/A', imdbRating: 'N/A' }] },
      today
    ),
    0
  );
  // Partially aired season: 3 aired + 2 future -> 3 watchable
  assert.equal(
    countAiredEpisodesInSeason(
      {
        Response: 'True',
        Episodes: [
          { Episode: '1', Released: '2026-12-01', imdbRating: '8.0' },
          { Episode: '2', Released: '2026-12-07', imdbRating: '8.1' },
          { Episode: '3', Released: '2026-12-14', imdbRating: '8.2' },
          { Episode: '4', Released: '2026-12-21', imdbRating: 'N/A' },
          { Episode: '5', Released: '2026-12-28', imdbRating: 'N/A' },
        ],
      },
      today
    ),
    3
  );

  const fakeSeasonFetch = async (url) => {
    const s = Number(new URL(url).searchParams.get('Season'));
    if (s === 1 || s === 2) {
      return {
        ok: true,
        json: async () => ({
          Response: 'True',
          totalSeasons: '3',
          Episodes: Array.from({ length: 8 }, (_, i) => ({
            Episode: String(i + 1),
            Released: '2024-09-01',
            imdbRating: '7.6',
          })),
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        Response: 'True',
        totalSeasons: '3',
        Episodes: [{ Episode: '1', Released: '1900-01-01', imdbRating: 'N/A' }],
      }),
    };
  };
  const counts = await fetchOmdbSeasonEpisodeCounts('tt7631058', {
    apiKey: 'k',
    fetchFn: fakeSeasonFetch,
    todayKey: today,
  });
  assert.deepEqual(counts, [8, 8]);

  // Mid-season increments normally
  assert.deepEqual(getNextEpisodeProgress({ season: 1, episode: 7, seasonEpisodes: [8, 8] }), {
    season: 1,
    episode: 8,
  });
  // End of S1 rolls over to S2 E1 instead of S1 E9
  assert.deepEqual(getNextEpisodeProgress({ season: 1, episode: 8, seasonEpisodes: [8, 8] }), {
    season: 2,
    episode: 1,
  });
  // Previously over-counted S1 E20 clamps to S1 E8 and rolls over to S2 E1 on +Ep
  assert.deepEqual(getEpisodeProgress({ season: 1, episode: 20, seasonEpisodes: [8, 8] }), {
    season: 1,
    episode: 8,
  });
  assert.deepEqual(getNextEpisodeProgress({ season: 1, episode: 20, seasonEpisodes: [8, 8] }), {
    season: 2,
    episode: 1,
  });
  // Final aired episode S2 E8 stops (returns null) instead of incrementing to S2 E9
  assert.equal(getNextEpisodeProgress({ season: 2, episode: 8, seasonEpisodes: [8, 8] }), null);
  // Unreleased show or 0 aired episodes returns null
  assert.equal(getNextEpisodeProgress({ seasonEpisodes: [] }), null);
  assert.equal(getNextEpisodeProgress({ releaseDate: '2099-01-01', seasonEpisodes: [8] }), null);

  assert.deepEqual(clampProgressToSeasonEpisodes({ season: 5, episode: 20 }, [8, 8]), {
    season: 2,
    episode: 8,
  });
  assert.equal(getSeasonMaxEpisodes({ seasonEpisodes: [8, 10] }, 2), 10);
  assert.deepEqual(normalizeSeasonEpisodes([8, 8, 0, 0]), [8, 8]);
  assert.equal(formatEpisodeProgress({ season: 1, episode: 4 }, 8), 'S1 E4/8');

  // Excel backup round-trips seasonEpisodes JSON array
  const excelRow = toExcelRow({ id: 's1', title: 'RoP', seasonEpisodes: [8, 8] }, EXCEL_JSON_FIELDS.watchlist);
  assert.equal(excelRow.seasonEpisodes, '[8,8]');
  assert.deepEqual(fromExcelRow(excelRow, EXCEL_JSON_FIELDS.watchlist).seasonEpisodes, [8, 8]);
});

test('Excel backup round-trips Work tasks, Officer links, progressNotes, tags, and Watchlist items cleanly', () => {
  const workTaskWithOfficer = {
    id: 'w-off',
    content: 'Process TA bill',
    column: 'work',
    officerId: 105,
    officerName: 'Shri R. Kumar',
    officerFileNo: 'PA-II/105/2026',
    tags: ['ta-bill', 'urgent'],
    progressNotes: [{ date: '2026-12-14', text: 'Submitted to IFD', at: 1000 }],
  };
  const workTaskUnassigned = {
    id: 'w-plain',
    content: 'General section review',
    column: 'work',
  };
  const watchItem = {
    id: 'wl-1',
    title: 'Better Call Saul',
    mediaType: 'Show',
    status: 'Watched',
    rating: 5,
    userRating: 10,
    imdbId: 'tt3032476',
    imdbRating: 9.0,
    genre: 'Crime, Drama',
    seasonEpisodes: [10, 10, 10, 10, 10, 13],
  };

  // Simulate SheetJS json_to_sheet -> sheet_to_json({ defval: '' }) where sparse columns become ''
  const exportedTasks = [workTaskWithOfficer, workTaskUnassigned].map((r) =>
    toExcelRow(r, EXCEL_JSON_FIELDS.tasks)
  );
  const simulatedExcelTaskRows = [
    exportedTasks[0],
    {
      ...exportedTasks[1],
      officerId: '',
      officerName: '',
      officerFileNo: '',
      tags: '',
      progressNotes: '',
      parentId: '',
      exerciseId: '',
    },
  ].map((r) => fromExcelRow(r, EXCEL_JSON_FIELDS.tasks));

  const exportedWatch = toExcelRow(watchItem, EXCEL_JSON_FIELDS.watchlist);
  const importedWatch = fromExcelRow(exportedWatch, EXCEL_JSON_FIELDS.watchlist);

  let seq = 0;
  const remapped = remapImportedCollections(
    {
      tasks: simulatedExcelTaskRows,
      watchlist: [importedWatch],
    },
    (col) => `${col}-${++seq}`,
    'uid-99'
  );

  assert.equal(remapped.tasks[0].data.officerId, 105);
  assert.equal(remapped.tasks[0].data.officerName, 'Shri R. Kumar');
  assert.equal(remapped.tasks[0].data.officerFileNo, 'PA-II/105/2026');
  assert.deepEqual(remapped.tasks[0].data.tags, ['ta-bill', 'urgent']);
  assert.equal(remapped.tasks[0].data.progressNotes[0].text, 'Submitted to IFD');

  // Unassigned task's blank Excel officerId stays null (never coerced to 0)
  assert.equal(remapped.tasks[1].data.officerId, null);
  assert.equal(remapped.tasks[1].data.parentId, null);

  const apar = buildAparReportData(remapped.tasks.map((t) => ({ id: t.id, ...t.data })), {
    officerFilter: '__unlinked__',
  });
  assert.equal(apar.items.length, 1);
  assert.equal(apar.items[0].title, 'General section review');

  assert.equal(remapped.watchlist[0].data.title, 'Better Call Saul');
  assert.equal(remapped.watchlist[0].data.userRating, 10);
  assert.deepEqual(remapped.watchlist[0].data.seasonEpisodes, [10, 10, 10, 10, 10, 13]);
});

test('mid-workout helpers compute barbell plate breakdowns, compact previews, live PRs, and overload targets', () => {
  // 85kg on a 20kg Olympic bar => 32.5kg per side => 25 + 5 + 2.5
  const plates85 = calculatePlateBreakdown(85, 20);
  assert.equal(plates85.isBarOnly, false);
  assert.equal(plates85.loadedWeight, 85);
  assert.equal(plates85.remainder, 0);
  assert.deepEqual(plates85.perSide, [
    { plate: 25, count: 1 },
    { plate: 5, count: 1 },
    { plate: 2.5, count: 1 },
  ]);

  // Empty bar only (or lighter than bar)
  const barOnly = calculatePlateBreakdown(20, 20);
  assert.equal(barOnly.isBarOnly, true);
  assert.deepEqual(barOnly.perSide, []);
  const tooLight = calculatePlateBreakdown(15, 20);
  assert.equal(tooLight.isBarOnly, true);
  assert.equal(tooLight.loadedWeight, 20);

  // Compact preview skips warmup sets and summarizes uniform sets cleanly
  assert.equal(
    formatCompactWorkoutPreview({
      date: '2026-12-10',
      setsData: [
        { weight: '20', reps: '12', warmup: true },
        { weight: '60', reps: '10' },
        { weight: '60', reps: '10' },
        { weight: '60', reps: '10' },
      ],
    }),
    '3 × 10 @ 60kg'
  );
  assert.equal(
    formatCompactWorkoutPreview({
      date: '2026-12-10',
      setsData: [
        { weight: '', reps: '20' },
        { weight: '', reps: '18' },
      ],
    }),
    '2 sets · 38 reps'
  );
  assert.equal(formatCompactWorkoutPreview(null), '');

  // Live PR and progressive overload detection against historical analysis & last session
  const lastBench = {
    date: '2026-12-05',
    setsData: [
      { weight: '65', reps: '8' },
      { weight: '65', reps: '8' },
    ],
  };
  const benchAnalysis = {
    totalSessions: 2,
    hasWeightedData: true,
    prs: {
      bestWeight: { value: 65, date: '2026-12-05' },
      best1RM: { value: 82.3, date: '2026-12-05' },
      bestVolume: { value: 1080, date: '2026-12-01' },
      bestSetReps: { value: 10, date: '2026-12-01' },
      bestReps: { value: 18, date: '2026-12-01' },
    },
  };
  const livePR = evaluateLiveSetProgress(
    [
      { weight: '40', reps: '10', warmup: true },
      { weight: '67.5', reps: '8', done: true },
      { weight: '67.5', reps: '8', done: true },
    ],
    benchAnalysis,
    lastBench
  );
  assert.equal(livePR.isNewWeightPR, true);
  assert.equal(livePR.isNew1RMPR, true);
  assert.equal(livePR.completedSetsCount, 2);
  assert.equal(livePR.volumeDelta, 40); // 67.5*16 = 1080 vs 65*16 = 1040

  // Progressive overload suggestion
  const weightedHint = getNextOverloadSuggestion(lastBench, false);
  assert.match(weightedHint, /67\.5kg|× 9/);
  const bwHint = getNextOverloadSuggestion(
    { date: '2026-12-06', setsData: [{ weight: '', reps: '20' }, { weight: '', reps: '18' }] },
    true
  );
  assert.match(bwHint, /40\+/);
});

test('pdfAttachmentUtils validates PDFs, formats sizes/names, and checks %PDF- headers', () => {
  assert.equal(formatPdfFileSize(0), '0 B');
  assert.equal(formatPdfFileSize(512), '512 B');
  assert.equal(formatPdfFileSize(2048), '2.0 KB');
  assert.equal(formatPdfFileSize(2 * 1024 * 1024), '2.00 MB');

  assert.equal(safePdfFileName('Order / Memo #1'), 'Order_Memo_1.pdf');
  assert.equal(safePdfFileName(''), 'Work_Document.pdf');
  assert.equal(safePdfFileName('report.PDF'), 'report.PDF');

  const validHeader = new TextEncoder().encode('%PDF-1.7\n1 0 obj');
  const invalidHeader = new TextEncoder().encode('<html>not a pdf</html>');
  assert.equal(hasPdfHeader(validHeader), true);
  assert.equal(hasPdfHeader(invalidHeader), false);
  assert.equal(hasPdfHeader(new Uint8Array(2)), false);

  assert.doesNotThrow(() =>
    validatePdfFileMeta({ name: 'init.pdf', size: 1024, type: 'application/pdf' })
  );
  assert.doesNotThrow(() =>
    validatePdfFileMeta({ name: 'progress.PDF', size: 1024, type: '' })
  );
  assert.throws(() => validatePdfFileMeta(null), /No file/);
  assert.throws(() => validatePdfFileMeta({ name: 'empty.pdf', size: 0, type: 'application/pdf' }), /empty/);
  assert.throws(
    () => validatePdfFileMeta({ name: 'huge.pdf', size: MAX_WORK_PDF_BYTES + 1, type: 'application/pdf' }),
    /25 MB/
  );
  assert.throws(
    () => validatePdfFileMeta({ name: 'notes.txt', size: 100, type: 'text/plain' }),
    /not a PDF/
  );
});

test('buildTaskAttachmentRecord, normalizeTaskAttachments, and partitionTaskAttachments handle initiating & progress PDFs', () => {
  assert.throws(() => buildTaskAttachmentRecord({ fileName: '', driveFileId: 'abc' }), /fileName/);
  assert.throws(() => buildTaskAttachmentRecord({ fileName: 'a.pdf', driveFileId: '' }), /driveFileId/);

  const progress1 = buildTaskAttachmentRecord({
    id: 'p1',
    kind: ATTACHMENT_KINDS.PROGRESS,
    label: '  Ministry   reply  ',
    fileName: 'reply.pdf',
    driveFileId: 'drv_p1',
    driveFolderId: 'fld_1',
    sizeBytes: 4096,
    date: '2026-12-10',
    uploadedAt: 2000,
  });
  const init1 = buildTaskAttachmentRecord({
    id: 'i1',
    kind: ATTACHMENT_KINDS.INITIATING,
    label: 'Initiating Order',
    fileName: 'order.pdf',
    driveFileId: 'drv_i1',
    driveWebViewLink: 'https://drive.google.com/file/d/drv_i1/view',
    sizeBytes: 8192,
    date: '2026-12-08',
    uploadedAt: 3000,
  });
  const progress2 = buildTaskAttachmentRecord({
    id: 'p2',
    kind: 'unknown-falls-back-to-progress',
    fileName: 'followup.pdf',
    driveFileId: 'drv_p2',
    driveWebViewLink: 'javascript:alert(1)',
    sizeBytes: 1024,
    date: '2026-12-11',
    uploadedAt: 4000,
  });

  // Unsafe non-https webViewLink should be sanitized to standard Drive view URL
  assert.equal(progress2.kind, ATTACHMENT_KINDS.PROGRESS);
  assert.equal(progress2.driveWebViewLink, 'https://drive.google.com/file/d/drv_p2/view');

  const normalized = normalizeTaskAttachments([
    progress2,
    null,
    { id: 'bad', fileName: 'missing-drive.pdf' },
    progress1,
    init1,
    init1, // duplicate id should be deduped
  ]);

  // Initiating PDFs sort first, then chronological progress PDFs
  assert.deepEqual(
    normalized.map((a) => a.id),
    ['i1', 'p1', 'p2']
  );

  const { initiating, progress } = partitionTaskAttachments(normalized);
  assert.equal(initiating.length, 1);
  assert.equal(initiating[0].id, 'i1');
  assert.equal(progress.length, 2);
  assert.deepEqual(progress.map((p) => p.id), ['p1', 'p2']);
});

test('Excel backup round-trips Work task attachments cleanly', () => {
  const original = {
    id: 'task-1',
    userId: 'u1',
    content: 'Process transfer order',
    column: 'work',
    attachments: [
      {
        id: 'i1',
        kind: 'initiating',
        label: 'Transfer Order',
        fileName: 'order.pdf',
        driveFileId: 'drv_123',
        driveWebViewLink: 'https://drive.google.com/file/d/drv_123/view',
        sizeBytes: 12345,
        date: '2026-12-10',
        uploadedAt: 1700000000000,
      },
    ],
  };

  const row = toExcelRow(original, EXCEL_JSON_FIELDS.tasks);
  assert.equal(typeof row.attachments, 'string');
  const restored = fromExcelRow(row, EXCEL_JSON_FIELDS.tasks);
  assert.deepEqual(restored.attachments, original.attachments);
});

test('Book watchlist helpers and Gemini taste export format completed items with ratings', () => {
  assert.equal(normalizeMediaType({ mediaType: 'Book' }), 'Book');
  assert.equal(getWatchStatusLabel('To Watch', 'Book'), 'To Read');
  assert.equal(getWatchStatusLabel('Watching', 'Book'), 'Reading');
  assert.equal(getWatchStatusLabel('Watched', 'Book'), 'Read');

  const md = buildGeminiWatchlistExport([
    { title: 'Atomic Habits', author: 'James Clear', mediaType: 'Book', status: 'Watched', rating: 5, genre: 'Self-Help' },
    { title: 'Dune', author: 'Frank Herbert', mediaType: 'Book', status: 'To Watch' },
    { title: 'Inception', mediaType: 'Movie', status: 'Watched', rating: 5, releaseYear: '2010' },
    { title: 'Severance', mediaType: 'Show', status: 'Watched', rating: 4 },
  ]);

  assert.match(md, /## Completed Books \(1\)/);
  assert.match(md, /Atomic Habits by James Clear — My Rating: 5\/5★ \(10\/10\)/);
  assert.match(md, /## Completed Movies \(1\)/);
  assert.match(md, /Inception \(2010\) — My Rating: 5\/5★ \(10\/10\)/);
  assert.match(md, /## Completed TV Shows \(1\)/);
  assert.match(md, /## Already on My Bookshelf/);
  assert.match(md, /- Dune by Frank Herbert/);
});

test('buildFollowUpReminderAt schedules N days out and preserves or defaults time', () => {
  const now = new Date(2026, 11, 18, 14, 30, 0); // Dec 18, 2026
  assert.equal(buildFollowUpReminderAt(3, now), '2026-12-21T10:00');
  assert.equal(buildFollowUpReminderAt(7, now, '15:45'), '2026-12-25T15:45');
  assert.equal(buildFollowUpReminderAt(0, now, 'bad'), '2026-12-19T10:00');
});

test('getStaleWorkTasks flags stale High-priority or due-soon Work tasks', () => {
  const todayKey = '2026-12-18';
  const tenDaysAgoMs = new Date(2026, 11, 8, 9, 0, 0).getTime();
  const twoDaysAgoMs = new Date(2026, 11, 16, 9, 0, 0).getTime();

  const tasks = [
    {
      id: 'w1',
      column: 'work',
      content: 'High priority stale file',
      priority: 'High',
      lastActionAt: tenDaysAgoMs,
    },
    {
      id: 'w2',
      column: 'work',
      content: 'Due soon stale file',
      priority: 'Normal',
      dueDate: '2026-12-20',
      lastActionAt: tenDaysAgoMs,
    },
    {
      id: 'w3',
      column: 'work',
      content: 'High priority recent file',
      priority: 'High',
      lastActionAt: twoDaysAgoMs,
    },
    {
      id: 'w4',
      column: 'work',
      content: 'Normal no-due-date old file',
      priority: 'Normal',
      lastActionAt: tenDaysAgoMs,
    },
    {
      id: 'w5',
      column: 'work',
      content: 'High priority with recent subtask action',
      priority: 'High',
      lastActionAt: tenDaysAgoMs,
    },
    {
      id: 'sub1',
      parentId: 'w5',
      column: 'work',
      content: 'Subtask touched recently',
      lastActionAt: twoDaysAgoMs,
    },
  ];

  const stale = getStaleWorkTasks(
    tasks.filter((t) => !t.parentId && t.column === 'work'),
    tasks,
    todayKey
  );
  assert.deepEqual(
    stale.map((item) => item.task.id),
    ['w2', 'w1']
  );
  assert.equal(stale[0].daysSinceAction, 10);
});




// ---------------------------------------------------------------------------
// Work urgency, waiting on reply, workout streak + evening nudges
// ---------------------------------------------------------------------------
import {
  arrangeWorkTasks,
  getTaskReminderText,
  getWorkUrgency,
  isWaitingCheckDue,
  normalizeWaitingOn,
} from './taskReminderUtils.js';
import {
  buildMinimumWorkoutLog,
  buildWorkoutNudges,
  getWorkoutStreak,
} from './workoutUtils.js';

test('getWorkUrgency flags overdue, due today and due within 3 days only', () => {
  const today = '2026-12-19';
  assert.equal(getWorkUrgency({ column: 'work', dueDate: '2026-12-17' }, today), 'overdue');
  assert.equal(getWorkUrgency({ column: 'work', dueDate: '2026-12-19' }, today), 'today');
  assert.equal(getWorkUrgency({ column: 'work', dueDate: '2026-12-22' }, today), 'soon');
  assert.equal(getWorkUrgency({ column: 'work', dueDate: '2026-12-23' }, today), null);
  assert.equal(getWorkUrgency({ column: 'work' }, today), null);
  assert.equal(getWorkUrgency({ column: 'completed', dueDate: '2026-12-17' }, today), null);
});

test('arrangeWorkTasks puts reply checks first, then urgent by due date, then the rest, then waiting', () => {
  const now = new Date(2026, 11, 19, 12, 0);
  const today = '2026-12-19';
  const tasks = [
    { id: 'plain1', column: 'work' },
    { id: 'soon', column: 'work', dueDate: '2026-12-21' },
    { id: 'waitLater', column: 'work', waitingOn: 'HR', reminderAt: '2026-12-22T10:00' },
    { id: 'overdue', column: 'work', dueDate: '2026-12-10' },
    { id: 'waitDue', column: 'work', waitingOn: 'Accounts', reminderAt: '2026-12-19T10:00' },
    { id: 'today', column: 'work', dueDate: '2026-12-19' },
    { id: 'waitOverdue', column: 'work', waitingOn: 'IT', reminderAt: '2026-12-25T10:00', dueDate: '2026-12-18' },
    { id: 'plain2', column: 'work' },
  ];
  const { check, urgent, normal, waiting } = arrangeWorkTasks(tasks, today, now);
  assert.deepEqual(check.map((t) => t.id), ['waitDue']);
  assert.deepEqual(urgent.map((t) => t.id), ['overdue', 'waitOverdue', 'today', 'soon']);
  assert.deepEqual(normal.map((t) => t.id), ['plain1', 'plain2']);
  assert.deepEqual(waiting.map((t) => t.id), ['waitLater']);
});

test('waiting helpers: trimming, due check and "check your email" reminder text', () => {
  assert.equal(normalizeWaitingOn('  Accounts   team '), 'Accounts team');
  assert.equal(normalizeWaitingOn('x'.repeat(300)).length, 200);
  const task = { column: 'work', content: 'Budget file', waitingOn: 'Accounts', reminderAt: '2026-12-21T10:00' };
  assert.equal(isWaitingCheckDue(task, new Date(2026, 11, 21, 9, 59)), false);
  assert.equal(isWaitingCheckDue(task, new Date(2026, 11, 21, 10, 0)), true);
  const text = getTaskReminderText(task);
  assert.match(text.title, /Check your email: reply from Accounts/);
  assert.equal(text.body, 'Budget file');
  assert.equal(getTaskReminderText({ content: 'Call bank', remarks: 'ask re: card' }).title, 'Reminder: Call bank');
});

test('getWorkoutStreak counts consecutive logged days and keeps yesterday\'s streak alive until tonight', () => {
  const tasks = [
    { id: 'a', column: 'completed', workoutLogs: [{ date: '2026-12-16' }, { date: '2026-12-17' }] },
    { id: 'b', column: 'workout', workoutLogs: [{ date: '2026-12-18' }, { date: '2026-12-10' }, { date: '2026-12-11' }] },
    { id: 'gone', isDeleted: true, workoutLogs: [{ date: '2026-12-15' }] },
  ];
  const before = getWorkoutStreak(tasks, '2026-12-19');
  assert.deepEqual(before, { current: 3, loggedToday: false, atRisk: true, longest: 3 });

  const withToday = [...tasks, { id: 'm', workoutLogs: [buildMinimumWorkoutLog('2026-12-19')] }];
  const after = getWorkoutStreak(withToday, '2026-12-19');
  assert.equal(after.current, 4);
  assert.equal(after.loggedToday, true);
  assert.equal(after.atRisk, false);

  const broken = getWorkoutStreak(tasks, '2026-12-21');
  assert.equal(broken.current, 0);
  assert.equal(broken.atRisk, false);
  assert.equal(broken.longest, 3);
});

test('buildWorkoutNudges schedules 7:50 PM and 8:00 PM, skipping today once a workout is logged', () => {
  const now = new Date(2026, 11, 19, 12, 0);
  const none = buildWorkoutNudges([], now, 2);
  assert.deepEqual(none.map((n) => n.id), [
    'workout_nudge_2026-12-19_1950',
    'workout_nudge_2026-12-19_2000',
    'workout_nudge_2026-12-20_1950',
    'workout_nudge_2026-12-20_2000',
  ]);
  assert.equal(new Date(none[0].triggerAtMs).getHours(), 19);
  assert.equal(new Date(none[0].triggerAtMs).getMinutes(), 50);
  assert.equal(new Date(none[1].triggerAtMs).getHours(), 20);

  const logged = buildWorkoutNudges([{ id: 'w', workoutLogs: [{ date: '2026-12-19' }] }], now, 2);
  assert.deepEqual(logged.map((n) => n.dateStr), ['2026-12-20', '2026-12-20']);

  const afterFirst = buildWorkoutNudges([], new Date(2026, 11, 19, 19, 55), 1);
  assert.deepEqual(afterFirst.map((n) => n.time), ['20:00']);

  const streaky = buildWorkoutNudges([{ id: 'w', workoutLogs: [{ date: '2026-12-18' }] }], now, 1);
  assert.match(streaky[0].body, /1-day streak/);
});

test('buildSwReminderPayload includes today\'s workout nudges and waiting-reply titles', () => {
  const now = new Date(2026, 11, 19, 12, 0);
  const payload = buildSwReminderPayload(
    [{ id: 't1', column: 'work', content: 'Budget file', waitingOn: 'Accounts', reminderAt: '2026-12-21T10:00' }],
    [],
    now
  );
  assert.match(payload.tasks[0].title, /Check your email/);
  assert.equal(payload.workoutNudges[0].date, '2026-12-19');
  assert.equal(payload.workoutNudges[0].time, '19:50');
});

// ---------------------------------------------------------------------------
// Morning work briefing + Sunday workout recap
// ---------------------------------------------------------------------------
import { buildWorkBriefing } from './taskReminderUtils.js';
import { buildWeeklyWorkoutRecap, getWeekStartMonday, isRecapDay } from './workoutUtils.js';

test('buildWorkBriefing lists due today, replies to check and overdue without duplicates', () => {
  const today = '2026-12-21';
  const tasks = [
    { id: 'old', column: 'work', dueDate: '2026-12-15' },
    { id: 'late', column: 'work', dueDate: '2026-12-20' },
    { id: 'due', column: 'work', dueDate: '2026-12-21' },
    { id: 'soon', column: 'work', dueDate: '2026-12-23' },
    { id: 'later', column: 'work', dueDate: '2026-12-30' },
    { id: 'reply', column: 'work', waitingOn: 'Accounts', reminderAt: '2026-12-21T10:00', dueDate: '2026-12-10' },
    { id: 'replyOld', column: 'work', waitingOn: 'HR', reminderAt: '2026-12-19T10:00' },
    { id: 'replyLater', column: 'work', waitingOn: 'IT', reminderAt: '2026-12-23T10:00', dueDate: '2026-12-21' },
    { id: 'done', column: 'completed', dueDate: '2026-12-15' },
    { id: 'gone', column: 'work', dueDate: '2026-12-15', isDeleted: true },
    { id: 'sub', column: 'work', dueDate: '2026-12-15', parentId: 'old' },
    { id: 'home', column: 'today', dueDate: '2026-12-15' },
  ];
  const b = buildWorkBriefing(tasks, today);
  assert.deepEqual(b.overdue.map((t) => t.id), ['old', 'late']);
  assert.deepEqual(b.dueToday.map((t) => t.id), ['due']);
  assert.deepEqual(b.replies.map((t) => t.id), ['replyOld', 'reply']);
  assert.equal(b.soonCount, 1);
  assert.equal(b.total, 5);
  assert.equal(buildWorkBriefing([], today).total, 0);
});

test('getWeekStartMonday and isRecapDay use a Monday–Sunday week, recap on Sunday', () => {
  assert.equal(getWeekStartMonday('2026-12-20'), '2026-12-14'); // Sunday
  assert.equal(getWeekStartMonday('2026-12-14'), '2026-12-14'); // Monday
  assert.equal(getWeekStartMonday('2026-12-17'), '2026-12-14');
  assert.equal(isRecapDay('2026-12-20'), true);
  assert.equal(isRecapDay('2026-12-21'), false);
  assert.equal(getWeekStartMonday('bad'), null);
});

test('buildWeeklyWorkoutRecap counts worked/missed days, minutes, sets and last week', () => {
  const tasks = [
    {
      id: 'squats',
      column: 'workout',
      workoutLogs: [
        { date: '2026-12-08', setsData: [{ reps: 10 }] }, // last week
        { date: '2026-12-10', setsData: [{ reps: 10 }] }, // last week
        { date: '2026-12-14', setsData: [{ reps: 10 }, { reps: 8 }, { reps: 5, warmup: true }] },
        { date: '2026-12-16', setsData: [{ reps: 12 }] },
      ],
    },
    {
      id: 'pushups',
      column: 'completed',
      previousColumn: 'workout',
      workoutLogs: [{ date: '2026-12-16', setsData: [{ reps: 8 }, { reps: 0 }] }],
    },
    {
      id: 'minimum',
      column: 'completed',
      previousColumn: 'workout',
      workoutLogs: [
        { date: '2026-12-17', setsData: [], quick: true, durationMin: 10 },
        { date: '2026-12-19', setsData: [], quick: true, durationMin: 10 },
      ],
    },
    { id: 'deleted', isDeleted: true, workoutLogs: [{ date: '2026-12-15', setsData: [{ reps: 5 }] }] },
  ];
  const recap = buildWeeklyWorkoutRecap(tasks, '2026-12-20');
  assert.equal(recap.weekStart, '2026-12-14');
  assert.equal(recap.weekEnd, '2026-12-20');
  assert.deepEqual(recap.days.map((d) => d.label), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.equal(recap.workedDays, 4);
  assert.deepEqual(recap.missedDays, ['Tue', 'Fri']); // Sunday (today) is never "missed"
  assert.equal(recap.loggedToday, false);
  assert.equal(recap.minutes, 20);
  assert.equal(recap.untimedDays, 2); // Mon + Wed full sessions
  assert.equal(recap.sets, 4); // warm-ups and 0-rep sets ignored
  assert.equal(recap.lastWeekDays, 2);
  assert.equal(recap.streak.current, 1); // Sat only; Fri missed
  assert.equal(recap.days[6].isToday, true);
});

test('buildWeeklyWorkoutRecap ignores future logs and counts a workout done today', () => {
  const tasks = [
    {
      id: 'w',
      column: 'workout',
      workoutLogs: [
        { date: '2026-12-16', setsData: [], quick: true, durationMin: 10 },
        { date: '2026-12-17', setsData: [{ reps: 10 }] },
      ],
    },
  ];
  const midweek = buildWeeklyWorkoutRecap(tasks, '2026-12-16');
  assert.equal(midweek.workedDays, 1);
  assert.equal(midweek.loggedToday, true);
  assert.deepEqual(midweek.missedDays, ['Mon', 'Tue']);
  assert.equal(midweek.sets, 0);
  assert.equal(midweek.days[3].isFuture, true);
  assert.equal(buildWeeklyWorkoutRecap(tasks, 'bad'), null);
});

// ---------------------------------------------------------------------------
// Automatic workout timing
// ---------------------------------------------------------------------------
import {
  buildTimedWorkoutLog,
  formatDurationClock,
  getSetDurationsSec,
  keepLogTiming,
  MAX_TIMED_WORKOUT_MINUTES,
} from './workoutUtils.js';

test('getSetDurationsSec times sets in tick order from the start', () => {
  const start = 1_000_000;
  const sets = [
    { reps: '10', done: true, doneAt: start + 60_000 },
    { reps: '10', done: true, doneAt: start + 210_000 },
    { reps: '10', done: false },
    { reps: '10', done: true, doneAt: start + 150_000 }, // ticked before set 2
  ];
  assert.deepEqual(getSetDurationsSec(sets, start), [60, 60, null, 90]);
  // Without a start, the first ticked set has no time
  assert.deepEqual(getSetDurationsSec(sets, null), [null, 60, null, 90]);
});

test('buildTimedWorkoutLog stores start, finish, minutes and per-set times', () => {
  const start = 5_000_000;
  const log = buildTimedWorkoutLog(
    '2026-12-20',
    [
      { weight: '', reps: '12', warmup: true, done: true, doneAt: start + 45_000 },
      { weight: '5', reps: '10', done: true, doneAt: start + 165_000 },
      { weight: '5', reps: '8', done: false },
    ],
    { startedAt: start, finishedAt: start + 10 * 60_000 + 20_000 }
  );
  assert.equal(log.date, '2026-12-20');
  assert.equal(log.startedAt, start);
  assert.equal(log.finishedAt, start + 620_000);
  assert.equal(log.durationMin, 10);
  assert.deepEqual(log.setsData, [
    { weight: '', reps: '12', warmup: true, doneAt: start + 45_000, durationSec: 45 },
    { weight: '5', reps: '10', doneAt: start + 165_000, durationSec: 120 },
    { weight: '5', reps: '8' },
  ]);
  assert.equal('done' in log.setsData[0], false);
});

test('buildTimedWorkoutLog skips timing for back-dated logs and sessions left open too long', () => {
  const untimed = buildTimedWorkoutLog('2026-12-18', [{ reps: '10', done: false }]);
  assert.deepEqual(untimed, { date: '2026-12-18', setsData: [{ weight: '', reps: '10' }] });

  const start = 1_000;
  const tooLong = buildTimedWorkoutLog('2026-12-20', [{ reps: '10' }], {
    startedAt: start,
    finishedAt: start + (MAX_TIMED_WORKOUT_MINUTES + 30) * 60_000,
  });
  assert.equal(tooLong.durationMin, undefined);
  assert.equal(tooLong.startedAt, start);

  const quick = buildTimedWorkoutLog('2026-12-20', [{ reps: '10' }], { startedAt: start, finishedAt: start + 20_000 });
  assert.equal(quick.durationMin, 1);
});

test('keepLogTiming preserves timing when an old log is edited', () => {
  const old = {
    date: '2026-12-20',
    startedAt: 1,
    finishedAt: 600_001,
    durationMin: 10,
    setsData: [{ reps: '10', doneAt: 60_001, durationSec: 60 }],
  };
  const edited = keepLogTiming(old, { date: '2026-12-20', setsData: [{ weight: '', reps: '12' }, { weight: '', reps: '8' }] });
  assert.equal(edited.durationMin, 10);
  assert.equal(edited.startedAt, 1);
  assert.deepEqual(edited.setsData, [
    { weight: '', reps: '12', doneAt: 60_001, durationSec: 60 },
    { weight: '', reps: '8' },
  ]);
});

test('formatDurationClock formats m:ss and h:mm:ss', () => {
  assert.equal(formatDurationClock(45), '0:45');
  assert.equal(formatDurationClock(725), '12:05');
  assert.equal(formatDurationClock(3750), '1:02:30');
  assert.equal(formatDurationClock(-1), '');
});

test('weekly recap adds up timed sessions and counts untimed days separately', () => {
  const tasks = [
    {
      id: 'a',
      column: 'workout',
      workoutLogs: [
        { date: '2026-12-15', setsData: [{ reps: '10' }], startedAt: 1, finishedAt: 2, durationMin: 25 },
        { date: '2026-12-16', setsData: [{ reps: '10' }] },
        { date: '2026-12-17', setsData: [], quick: true, durationMin: 10 },
      ],
    },
  ];
  const recap = buildWeeklyWorkoutRecap(tasks, '2026-12-20');
  assert.equal(recap.minutes, 35);
  assert.equal(recap.untimedDays, 1);
});

test('extractSharePayload parses Instagram reel share text and cleans tracking params', () => {
  const parsed = extractSharePayload({
    sharedText: 'Watch this reel on Instagram https://www.instagram.com/reel/C8abcXYZ/?igsh=MzRlODBiNWFlZA==&utm_source=ig_web_copy_link',
  });
  assert.equal(parsed.isInstagram, true);
  assert.equal(parsed.url, 'https://www.instagram.com/reel/C8abcXYZ/');
  assert.equal(parsed.suggestedPlatform, 'Instagram');
  assert.equal(parsed.suggestedTitle, '');

  const withCaption = extractSharePayload({
    sharedText: 'Dune Part Two review https://instagram.com/p/XYZ123/?igsh=abc',
  });
  assert.equal(withCaption.isInstagram, true);
  assert.equal(withCaption.suggestedTitle, 'Dune Part Two review');
  assert.equal(isInstagramUrl('https://www.instagram.com/reel/C8abcXYZ/'), true);
  assert.equal(isInstagramUrl('https://www.imdb.com/title/tt12345/'), false);
});
