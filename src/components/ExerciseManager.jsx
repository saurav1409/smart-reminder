import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  BarChart2,
  Calendar,
  Dumbbell,
  History,
  Pencil,
  Plus,
  Scale,
  Search,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { db } from '../firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { formatLocalDate, getSelectedWeekdays, WEEKDAYS_MONDAY_FIRST as WEEKDAYS } from '../utils/dateUtils';
import { EXERCISES_TAB_KEY } from '../utils/bodyMetricsUtils';
import ModalShell from './ModalShell';
import ReorderModal from './ReorderModal';
import WorkoutExportModal from './WorkoutExportModal';
import { sortExercisesByTaskOrder } from '../utils/reorderUtils';
import { reorderExercisesInDb } from '../services/taskService';

const BodyView = lazy(() => import('./BodyView'));
const NutritionView = lazy(() => import('./NutritionView'));

const PAGE_TABS = [
  { key: 'exercises', label: 'Exercises', Icon: Dumbbell },
  { key: 'body', label: 'Body', Icon: Scale },
  { key: 'nutrition', label: 'Nutrition', Icon: Utensils },
];

const TYPE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'weighted', label: 'Weighted' },
  { key: 'bodyweight', label: 'Bodyweight' },
];

const readSavedTab = () => {
  try {
    const saved = localStorage.getItem(EXERCISES_TAB_KEY);
    if (saved === 'body' || saved === 'nutrition') return saved;
    return 'exercises';
  } catch {
    return 'exercises';
  }
};

const formatScheduleLabel = (ex) => {
  const freq = ex?.frequency || 'One Time';
  const rec = ex?.recurrenceData;
  if (freq === 'In X Days') {
    const days = parseInt(rec, 10);
    return Number.isFinite(days) && days > 1 ? `Every ${days} days` : 'Every day';
  }
  if (freq === 'Day of Week') {
    const days = Array.isArray(rec) ? rec : getSelectedWeekdays(rec);
    return days.length ? days.map((d) => String(d).slice(0, 3)).join(' · ') : 'Weekly';
  }
  if (freq === 'Day of Month') {
    return rec ? `Monthly (Day ${rec})` : 'Monthly';
  }
  return freq;
};

const inputBase =
  'w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-base sm:text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-teal/25 focus:border-teal transition';
const labelBase = 'block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5';
const btnBase =
  'font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center';

export default function ExerciseManager({
  user,
  tasks = [],
  exercises = [],
  bodyDocs = [],
  nutritionDocs = [],
  bodyCheckinDue = false,
  onBack,
  onOpenAnalysis,
}) {
  const [pageTab, setPageTab] = useState(readSavedTab);
  const selectPageTab = (key) => {
    setPageTab(key);
    try {
      localStorage.setItem(EXERCISES_TAB_KEY, key);
    } catch {
      // Storage blocked: the tab just isn't remembered.
    }
  };

  const [formOpen, setFormOpen] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseType, setExerciseType] = useState('bodyweight');
  const [targetMuscle, setTargetMuscle] = useState('');
  const [frequency, setFrequency] = useState('In X Days');
  const [recurrenceData, setRecurrenceData] = useState('2');
  const [startDate, setStartDate] = useState(() => formatLocalDate(new Date()));
  const [editingId, setEditingId] = useState(null);
  const [selectedExerciseForHistory, setSelectedExerciseForHistory] = useState(null);
  const [formError, setFormError] = useState('');
  const [reorderItems, setReorderItems] = useState(null);
  const [reorderError, setReorderError] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Same sequence as the Workout tab: both read the order saved on the workout tasks.
  const sortedExercises = useMemo(() => sortExercisesByTaskOrder(exercises, tasks), [exercises, tasks]);
  const reorderable = sortedExercises.filter((e) => e.taskIds.length > 0);

  const exerciseStats = useMemo(() => {
    let weighted = 0;
    let bodyweight = 0;
    exercises.forEach((ex) => {
      if (ex.type === 'weighted') weighted += 1;
      else bodyweight += 1;
    });
    return { total: exercises.length, weighted, bodyweight };
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedExercises.filter(({ exercise: ex }) => {
      if (typeFilter !== 'all' && (ex.type || 'bodyweight') !== typeFilter) return false;
      if (!q) return true;
      return (
        String(ex.name || '').toLowerCase().includes(q) ||
        String(ex.targetMuscle || '').toLowerCase().includes(q) ||
        formatScheduleLabel(ex).toLowerCase().includes(q)
      );
    });
  }, [sortedExercises, typeFilter, searchQuery]);

  const handleSaveExerciseOrder = async (orderedIds) => {
    setReorderItems(null);
    setReorderError('');
    const byId = new Map(reorderable.map((e) => [e.exercise.id, e]));
    try {
      await reorderExercisesInDb(orderedIds.map((id) => byId.get(id)).filter(Boolean));
    } catch (err) {
      console.error('Failed to reorder exercises:', err);
      setReorderError("Couldn't save the new exercise order. Please try again.");
    }
  };
  const recoveredIdsRef = useRef(new Set());

  // Automatically recover any legacy workout tasks that don't yet have an entry in `exercises`.
  useEffect(() => {
    if (!user || tasks.length === 0) return;

    const existingNames = new Set(exercises.map((ex) => (ex.name || '').toLowerCase()));
    const missingExercises = tasks.filter(
      (task) =>
        (task.column === 'workout' || task.previousColumn === 'workout') &&
        !task.isDeleted &&
        task.isMain !== false &&
        task.content &&
        !existingNames.has(task.content.toLowerCase()) &&
        !recoveredIdsRef.current.has(task.id)
    );
    if (missingExercises.length === 0) return;

    const batch = writeBatch(db);
    missingExercises.forEach((task) => {
      recoveredIdsRef.current.add(task.id);
      const exerciseRef = doc(collection(db, 'exercises'));
      batch.set(exerciseRef, {
        name: task.content,
        type: task.workoutType || 'bodyweight',
        targetMuscle: '',
        frequency: task.frequency || 'One Time',
        recurrenceData: task.recurrenceData || null,
        startDate: task.startDate || formatLocalDate(new Date()),
        userId: user.uid,
        createdAt: task.createdAt || Date.now(),
      });
      batch.update(doc(db, 'tasks', task.id), { exerciseId: exerciseRef.id });
    });
    batch.commit().catch((err) => console.error('Failed to recover missing exercises:', err));
  }, [user, tasks, exercises]);

  const exerciseHistoryLogs = useMemo(() => {
    if (!selectedExerciseForHistory) return [];
    const targetName = (selectedExerciseForHistory.name || '').toLowerCase();
    const matchedLogs = [];
    tasks.forEach((task) => {
      if (task.isDeleted || task.content?.toLowerCase() !== targetName) return;
      const logs = task.workoutLogs || (task.workoutMetrics ? [task.workoutMetrics] : []);
      logs.forEach((log) => matchedLogs.push({ id: task.id, ...log }));
    });
    return matchedLogs.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [selectedExerciseForHistory, tasks]);

  const resetForm = () => {
    setEditingId(null);
    setExerciseName('');
    setExerciseType('bodyweight');
    setTargetMuscle('');
    setFrequency('In X Days');
    setRecurrenceData('2');
    setStartDate(formatLocalDate(new Date()));
    setFormError('');
  };

  const openCreateModal = () => {
    resetForm();
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    resetForm();
  };

  const toggleWeekday = (day) => {
    setRecurrenceData((prev) => {
      const selected = getSelectedWeekdays(prev);
      return selected.includes(day)
        ? selected.filter((d) => d !== day)
        : [...selected, day];
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!exerciseName.trim()) {
      setFormError('Please enter an exercise name.');
      return;
    }

    const selectedWeekdays = frequency === 'Day of Week' ? getSelectedWeekdays(recurrenceData) : [];
    if (frequency === 'Day of Week' && selectedWeekdays.length === 0) {
      setFormError('Please select at least one day of the week.');
      return;
    }
    if (frequency === 'Day of Month') {
      const dayNum = parseInt(recurrenceData, 10);
      if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
        setFormError('Please enter a valid day of month (1 to 31).');
        return;
      }
    }
    if (frequency === 'In X Days') {
      const interval = parseInt(recurrenceData, 10);
      if (!Number.isInteger(interval) || interval < 1) {
        setFormError('Please enter a valid interval of at least 1 day.');
        return;
      }
    }

    const normalizedRecurrence =
      frequency === 'One Time' || frequency === 'Daily'
        ? null
        : frequency === 'Day of Week'
          ? selectedWeekdays
          : recurrenceData;
    const trimmedTarget = targetMuscle.trim();
    const autoRemarks = `Type: ${exerciseType}${trimmedTarget ? ` | Target: ${trimmedTarget}` : ''}`;
    const payload = {
      name: exerciseName.trim(),
      type: exerciseType,
      targetMuscle: trimmedTarget,
      frequency,
      recurrenceData: normalizedRecurrence,
      startDate,
      userId: user.uid,
    };

    try {
      if (editingId) {
        const existingEx = exercises.find((ex) => ex.id === editingId);
        const batch = writeBatch(db);
        batch.update(doc(db, 'exercises', editingId), payload);

        tasks.forEach((task) => {
          if (task.isDeleted) return;
          const isWorkoutTask = task.column === 'workout' || task.previousColumn === 'workout';
          const matchesExercise =
            task.exerciseId === editingId ||
            (isWorkoutTask && existingEx && task.content === existingEx.name);

          if (matchesExercise) {
            const existingRemarks = String(task.remarks || '').trim();
            const shouldUpdateRemarks = !existingRemarks || existingRemarks.startsWith('Type:');
            batch.update(doc(db, 'tasks', task.id), {
              content: exerciseName.trim(),
              workoutType: exerciseType,
              frequency,
              recurrenceData: normalizedRecurrence,
              startDate,
              ...(shouldUpdateRemarks ? { remarks: autoRemarks } : {}),
            });
          }
        });
        await batch.commit();
      } else {
        const batch = writeBatch(db);
        const exerciseRef = doc(collection(db, 'exercises'));
        const taskRef = doc(collection(db, 'tasks'));
        const now = Date.now();
        batch.set(exerciseRef, {
          ...payload,
          createdAt: now,
        });
        batch.set(taskRef, {
          content: exerciseName.trim(),
          column: 'workout',
          frequency,
          priority: 'Normal',
          workoutType: exerciseType,
          remarks: autoRemarks,
          recurrenceData: normalizedRecurrence,
          startDate,
          isMain: true,
          isDeleted: false,
          userId: user.uid,
          order: now,
          createdAt: now,
          exerciseId: exerciseRef.id,
        });
        await batch.commit();
      }
      closeFormModal();
    } catch (err) {
      console.error('Failed to save exercise:', err);
      setFormError('Could not save exercise. Please try again.');
    }
  };

  const handleEdit = (ex) => {
    setEditingId(ex.id);
    setExerciseName(ex.name);
    setExerciseType(ex.type || 'bodyweight');
    setTargetMuscle(ex.targetMuscle || '');
    const nextFreq = ex.frequency || 'In X Days';
    setFrequency(nextFreq);
    setRecurrenceData(
      nextFreq === 'Day of Week'
        ? getSelectedWeekdays(ex.recurrenceData)
        : Array.isArray(ex.recurrenceData)
          ? (ex.recurrenceData[0] || '')
          : (ex.recurrenceData || '')
    );
    setStartDate(ex.startDate || formatLocalDate(new Date()));
    setFormError('');
    setFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exercise and its workout tasks?')) return;

    const exToDelete = exercises.find((ex) => ex.id === id);
    if (!exToDelete) return;

    const batch = writeBatch(db);
    batch.delete(doc(db, 'exercises', id));

    // Only delete workout tasks linked to this exercise (never unrelated non-workout tasks with the same title).
    tasks.forEach((task) => {
      const matchesByExerciseId = task.exerciseId === id;
      const matchesByWorkoutTask =
        (task.column === 'workout' || task.previousColumn === 'workout') &&
        task.content === exToDelete.name;

      if (matchesByExerciseId || matchesByWorkoutTask) {
        batch.delete(doc(db, 'tasks', task.id));
      }
    });

    try {
      await batch.commit();
    } catch (err) {
      console.error('Failed to delete exercise:', err);
      window.alert('Could not delete exercise. Please try again.');
    }
  };

  const activeTabIdx = PAGE_TABS.findIndex((t) => t.key === pageTab);

  return (
    <div className="w-full max-w-[920px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-8 shadow-sm">
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-teal-soft border border-teal/20 flex items-center justify-center text-teal-dark flex-none">
              {pageTab === 'body' ? (
                <Scale className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.1} />
              ) : pageTab === 'nutrition' ? (
                <Utensils className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.1} />
              ) : (
                <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.1} />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-ink-faint mb-0.5">
                {pageTab === 'body'
                  ? 'Weight & Measurements'
                  : pageTab === 'nutrition'
                    ? 'Hydration & Macros'
                    : 'Library & Schedule'}
              </p>
              <h1 className="font-display font-extrabold text-xl sm:text-[26px] text-ink m-0 leading-tight tracking-tight">
                {pageTab === 'body'
                  ? 'Body Check-ins'
                  : pageTab === 'nutrition'
                    ? 'Food & Water Tracker'
                    : 'Training & Exercises'}
              </h1>
            </div>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex-none text-xs font-semibold px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95 cursor-pointer"
            >
              Back
            </button>
          )}
        </div>

        {/* Animated gliding pill switcher */}
        <div
          className="relative grid grid-cols-3 rounded-2xl bg-mist p-1 mb-6"
          role="tablist"
          aria-label="Exercises, Body, and Nutrition sections"
        >
          <div
            aria-hidden="true"
            className="absolute top-1 bottom-1 left-1 w-[calc(33.333%-3px)] rounded-xl bg-paper shadow-xs transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${Math.max(0, activeTabIdx) * 100}%)` }}
          />
          {PAGE_TABS.map(({ key, label, Icon }) => {
            const active = pageTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectPageTab(key)}
                className={`relative z-10 min-h-11 rounded-xl text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  active ? 'text-ink' : 'text-ink-faint hover:text-ink'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-teal-dark' : ''}`} strokeWidth={2.2} />
                <span>{label}</span>
                {key === 'body' && bodyCheckinDue && (
                  <span
                    className="w-2 h-2 rounded-full bg-amber ring-2 ring-paper"
                    role="img"
                    aria-label="Check-in due"
                  />
                )}
              </button>
            );
          })}
        </div>

        {pageTab === 'body' ? (
          <Suspense fallback={<div className="py-16 text-center text-sm text-ink-faint">Loading…</div>}>
            <BodyView user={user} bodyDocs={bodyDocs} tasks={tasks} embedded />
          </Suspense>
        ) : pageTab === 'nutrition' ? (
          <Suspense fallback={<div className="py-16 text-center text-sm text-ink-faint">Loading…</div>}>
            <NutritionView user={user} nutritionDocs={nutritionDocs} />
          </Suspense>
        ) : (
          <div>
            {/* Summary strip + primary actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl bg-mist/70 border border-line/70 px-3 py-2">
                  <Activity className="w-4 h-4 text-teal-dark" />
                  <span className="text-xs font-bold text-ink tabular-nums">{exerciseStats.total}</span>
                  <span className="text-[11px] text-ink-faint">Total</span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-violet-soft/60 border border-violet/15 px-3 py-2">
                  <span className="w-2 h-2 rounded-full bg-violet" />
                  <span className="text-xs font-bold text-ink tabular-nums">{exerciseStats.weighted}</span>
                  <span className="text-[11px] text-ink-soft">Weighted</span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-teal-soft/60 border border-teal/15 px-3 py-2">
                  <span className="w-2 h-2 rounded-full bg-teal" />
                  <span className="text-xs font-bold text-ink tabular-nums">{exerciseStats.bodyweight}</span>
                  <span className="text-[11px] text-ink-soft">Bodyweight</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-violet-soft text-violet hover:brightness-95 text-xs font-bold transition active:scale-95 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={2.1} />
                  Export for AI
                </button>
                {reorderable.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setReorderItems(reorderable.map((e) => ({ id: e.exercise.id, label: e.exercise.name })))
                    }
                    className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-line bg-paper text-ink-soft hover:text-ink text-xs font-bold transition active:scale-95 cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" strokeWidth={2.1} />
                    Reorder
                  </button>
                )}
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-teal text-white text-xs sm:text-sm font-bold shadow-xs hover:brightness-105 transition active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.4} />
                  Add Exercise
                </button>
              </div>
            </div>

            {reorderError && (
              <p
                className="mb-4 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs font-medium text-coral"
                role="alert"
              >
                {reorderError}
              </p>
            )}

            {/* Filter & Search Bar */}
            {exercises.length > 0 && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mb-5">
                <div className="inline-flex rounded-xl bg-mist p-1 self-start">
                  {TYPE_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setTypeFilter(f.key)}
                      className={`px-3 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                        typeFilter === f.key ? 'bg-paper text-ink shadow-2xs' : 'text-ink-faint hover:text-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-1 rounded-xl border border-line bg-mist/40 px-3 py-1.5">
                  <Search className="w-3.5 h-3.5 text-ink-faint flex-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search exercise, muscle, or schedule..."
                    aria-label="Search exercises"
                    className="min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-ink outline-none placeholder:text-ink-faint"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-[11px] font-semibold text-ink-soft hover:text-ink cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Exercise Cards */}
            {exercises.length === 0 ? (
              <div className="bg-mist/40 border border-dashed border-line rounded-2xl py-12 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-teal-soft text-teal-dark flex items-center justify-center mx-auto mb-3">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <p className="font-display font-bold text-base text-ink mb-1">No exercises configured yet</p>
                <p className="text-xs text-ink-faint mb-4 max-w-sm mx-auto">
                  Build your workout routine here and every exercise syncs automatically to your Workout board.
                </p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-teal text-white text-sm font-bold shadow-xs hover:brightness-105 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add First Exercise
                </button>
              </div>
            ) : filteredExercises.length === 0 ? (
              <div className="bg-mist/35 border border-line rounded-2xl py-10 px-6 text-center text-xs text-ink-faint">
                No exercises match your current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredExercises.map(({ exercise: ex }) => {
                  const isWeighted = ex.type === 'weighted';
                  return (
                    <div
                      key={ex.id}
                      className={`scroll-reveal hover-lift group relative rounded-2xl border border-line bg-paper p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-2xs hover:border-teal/40 transition border-l-4 ${
                        isWeighted ? 'border-l-violet' : 'border-l-teal'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-display font-bold text-[15.5px] text-ink m-0 leading-snug">
                            {ex.name}
                          </h3>
                          <span
                            className={`flex-none font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                              isWeighted
                                ? 'bg-violet-soft text-violet'
                                : 'bg-teal-soft text-teal-dark'
                            }`}
                          >
                            {isWeighted ? 'Weighted' : 'Bodyweight'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-ink-soft">
                          {ex.targetMuscle && (
                            <span className="inline-flex items-center rounded-lg bg-mist px-2 py-0.5 font-semibold text-ink-soft">
                              {ex.targetMuscle}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-lg bg-mist/70 px-2 py-0.5 font-mono text-[11px] text-ink-faint">
                            <Calendar className="w-3 h-3" />
                            {formatScheduleLabel(ex)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pt-2.5 border-t border-line/70 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedExerciseForHistory(ex)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-soft/70 text-violet font-semibold text-xs hover:bg-violet hover:text-white transition cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                          Logs
                        </button>
                        {onOpenAnalysis && (
                          <button
                            type="button"
                            onClick={() => onOpenAnalysis({ content: ex.name, exerciseId: ex.id })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-soft/70 text-teal-dark font-semibold text-xs hover:bg-teal hover:text-white transition cursor-pointer"
                            title="View workout analysis"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                            Analysis
                          </button>
                        )}
                        <div className="ml-auto flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(ex)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-mist text-ink-soft font-semibold text-xs hover:bg-line hover:text-ink transition cursor-pointer"
                            aria-label={`Edit ${ex.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ex.id)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-coral-soft/70 text-coral hover:bg-coral hover:text-white transition cursor-pointer"
                            aria-label={`Delete ${ex.name}`}
                            title="Delete exercise"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Exercise Modal */}
      <ModalShell
        isOpen={formOpen}
        onClose={closeFormModal}
        ariaLabel={editingId ? 'Edit exercise' : 'Add exercise'}
        maxWidthClass="max-w-lg"
        cardClassName="max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-line">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-teal-dark font-bold">
              {editingId ? 'Update Routine' : 'New Exercise'}
            </span>
            <h2 className="font-display font-bold text-xl text-ink m-0">
              {editingId ? 'Edit Exercise' : 'Add Exercise'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeFormModal}
            className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p
              className="rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs font-medium text-coral"
              role="alert"
            >
              {formError}
            </p>
          )}

          <div>
            <label className={labelBase}>Exercise Name *</label>
            <input
              type="text"
              autoFocus
              value={exerciseName}
              onChange={(e) => setExerciseName(e.target.value)}
              placeholder="e.g. Bulgarian Squats, Lateral raises, Push-ups"
              required
              className={inputBase}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelBase}>Workout Type *</label>
              <select
                value={exerciseType}
                onChange={(e) => setExerciseType(e.target.value)}
                className={inputBase}
              >
                <option value="bodyweight">Bodyweight (Reps only)</option>
                <option value="weighted">Additional Weights (Weight & Reps)</option>
              </select>
            </div>

            <div>
              <label className={labelBase}>Target Muscle / Group</label>
              <input
                type="text"
                value={targetMuscle}
                onChange={(e) => setTargetMuscle(e.target.value)}
                placeholder="e.g. Legs, Shoulders, Chest"
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelBase}>Frequency *</label>
              <select
                value={frequency}
                onChange={(e) => {
                  const next = e.target.value;
                  setFrequency(next);
                  if (next === 'In X Days') setRecurrenceData('2');
                  else if (next === 'Day of Month') setRecurrenceData('1');
                  else if (next === 'Day of Week') setRecurrenceData(getSelectedWeekdays(recurrenceData));
                  else setRecurrenceData('');
                }}
                className={inputBase}
              >
                <option value="One Time">One Time</option>
                <option value="Daily">Daily</option>
                <option value="Day of Week">Day of Week</option>
                <option value="Day of Month">Day of Month</option>
                <option value="In X Days">In X Days (Interval)</option>
              </select>
            </div>

            <div>
              <label className={labelBase}>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputBase}
              />
            </div>

            {frequency === 'Day of Month' && (
              <div className="sm:col-span-2">
                <label className={labelBase}>Day of Month (1 - 31)</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={recurrenceData}
                  onChange={(e) => setRecurrenceData(e.target.value)}
                  placeholder="e.g. 15"
                  required
                  className={inputBase}
                />
              </div>
            )}

            {frequency === 'In X Days' && (
              <div className="sm:col-span-2">
                <label className={labelBase}>Interval (Every X Days)</label>
                <input
                  type="number"
                  min="1"
                  value={recurrenceData}
                  onChange={(e) => setRecurrenceData(e.target.value)}
                  placeholder="e.g. 2"
                  required
                  className={inputBase}
                />
              </div>
            )}
          </div>

          {frequency === 'Day of Week' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={`${labelBase} mb-0`}>Repeat on</label>
                <span className="text-[11px] text-ink-faint">Select one or more</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" role="group" aria-label="Workout days of the week">
                {WEEKDAYS.map((day) => {
                  const isSelected = getSelectedWeekdays(recurrenceData).includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWeekday(day)}
                      aria-pressed={isSelected}
                      className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-bold transition active:scale-95 cursor-pointer ${
                        isSelected
                          ? 'border-teal bg-teal text-white shadow-xs'
                          : 'border-line bg-paper text-ink-soft hover:border-teal/50 hover:bg-teal-soft/40'
                      }`}
                    >
                      <span className="hidden sm:inline">{day.slice(0, 3)}</span>
                      <span className="sm:hidden">{day.slice(0, 2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeFormModal}
              className={`${btnBase} bg-mist text-ink-soft hover:bg-line`}
            >
              Cancel
            </button>
            <button type="submit" className={`${btnBase} flex-1 bg-teal text-white hover:brightness-105`}>
              {editingId ? 'Update Exercise & Schedule' : 'Add & Sync to Board'}
            </button>
          </div>
        </form>
      </ModalShell>

      {exportOpen && (
        <WorkoutExportModal
          tasks={tasks}
          exercises={exercises}
          bodyDocs={bodyDocs}
          onClose={() => setExportOpen(false)}
        />
      )}

      {reorderItems && (
        <ReorderModal
          title="Reorder exercises"
          note="The Workout tab follows this order."
          items={reorderItems}
          onSave={handleSaveExerciseOrder}
          onClose={() => setReorderItems(null)}
        />
      )}

      <ModalShell
        isOpen={Boolean(selectedExerciseForHistory)}
        onClose={() => setSelectedExerciseForHistory(null)}
        ariaLabel={selectedExerciseForHistory ? `${selectedExerciseForHistory.name} history` : 'Exercise history'}
        maxWidthClass="max-w-lg"
        cardClassName="max-h-[85vh] overflow-y-auto"
      >
        {selectedExerciseForHistory && (
          <>
            <div className="flex justify-between items-center pb-3 mb-4 border-b border-line">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-teal font-bold">
                  Performance Logs
                </span>
                <h3 className="font-display font-bold text-xl text-ink m-0">
                  {selectedExerciseForHistory.name} History
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExerciseForHistory(null)}
                className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold cursor-pointer"
                aria-label="Close exercise history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {exerciseHistoryLogs.length === 0 ? (
              <div className="py-12 text-center text-ink-faint text-sm">
                No completed history logs recorded for this exercise yet. Complete workouts from your board to populate logs!
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {exerciseHistoryLogs.map((log, idx) => (
                  <div
                    key={`${log.id}-${log.date}-${idx}`}
                    className="bg-mist/50 border border-line rounded-2xl p-4 font-mono text-xs"
                  >
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-line text-teal-dark font-bold">
                      <span>Date: {log.date}</span>
                    </div>
                    <div className="flex flex-col gap-1 text-ink">
                      {log.setsData?.map((set, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex justify-between bg-paper px-3 py-1.5 rounded-xl border border-line/60"
                        >
                          <span>Set {sIdx + 1}</span>
                          <span>
                            {set.weight ? `${set.weight} kg × ` : ''}
                            {set.reps} reps
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 mt-4 border-t border-line text-right">
              <button
                type="button"
                onClick={() => setSelectedExerciseForHistory(null)}
                className="px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </>
        )}
      </ModalShell>
    </div>
  );
}
