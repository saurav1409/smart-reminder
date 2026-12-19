import { useMemo, useState } from 'react';
import { formatLocalDate, parseLocalDate } from '../utils/dateUtils';
import { buildMonthCalendarCells } from '../utils/workoutUtils';
import { getHomeCalendarDaySummary, getTaskCategoryLabel } from '../utils/calendarUtils';

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const CATEGORY_BADGE_STYLES = {
  Today: 'bg-violet-soft text-violet',
  Work: 'bg-amber-soft text-amber-dark',
  Workout: 'bg-teal-soft text-teal-dark',
  Skills: 'bg-purple-100 text-purple-700',
};

const formatSetsPreview = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return 'No sets recorded';
  return setsData
    .map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ''}${s.reps}r`)
    .join(' · ');
};

const formatFrequencyLabel = (task) => {
  const freq = task?.frequency || '';
  if (freq === 'In X Days' && task.recurrenceData) return `Every ${task.recurrenceData}d`;
  if (freq === 'Day of Month' && task.recurrenceData) return `Day ${task.recurrenceData}`;
  if (freq === 'Day of Week') return 'Weekly';
  return freq;
};

export default function HomeCalendar({
  tasks,
  currentDate,
  onEditTask,
  onEditWorkoutLog,
}) {
  const todayStr = currentDate || formatLocalDate(new Date());
  const todayDate = parseLocalDate(todayStr) || new Date();

  const [viewMonth, setViewMonth] = useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  }));
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const cells = useMemo(
    () => buildMonthCalendarCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );

  const { summaryByDate, monthStats } = useMemo(() => {
    const map = new Map();
    let activeDays = 0;
    let completedTasksCount = 0;
    let completedWorkoutsCount = 0;

    cells.forEach((cell) => {
      const summary = getHomeCalendarDaySummary(tasks, cell.dateStr, todayStr);
      map.set(cell.dateStr, summary);
      if (cell.inCurrentMonth && !summary.isFuture && summary.totalCount > 0) {
        activeDays += 1;
        completedTasksCount += summary.completedTasks.length + summary.completedHabits.length;
        completedWorkoutsCount += summary.completedWorkouts.length;
      }
    });

    return {
      summaryByDate: map,
      monthStats: { activeDays, completedTasksCount, completedWorkoutsCount },
    };
  }, [cells, tasks, todayStr]);

  const selectedSummary = useMemo(
    () => summaryByDate.get(selectedDateStr) || getHomeCalendarDaySummary(tasks, selectedDateStr, todayStr),
    [summaryByDate, selectedDateStr, tasks, todayStr]
  );

  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  const isViewingCurrentMonth =
    viewMonth.year === todayDate.getFullYear() && viewMonth.month === todayDate.getMonth();

  const goPrevMonth = () => {
    setViewMonth(({ year, month }) =>
      month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }
    );
  };

  const goNextMonth = () => {
    setViewMonth(({ year, month }) =>
      month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }
    );
  };

  const jumpToToday = () => {
    setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setSelectedDateStr(todayStr);
  };

  const handleSelectCell = (cell) => {
    setSelectedDateStr(cell.dateStr);
    if (!cell.inCurrentMonth) {
      const parsed = parseLocalDate(cell.dateStr);
      if (parsed) {
        setViewMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
      }
    }
  };

  const selectedDateObj = parseLocalDate(selectedDateStr);
  const selectedDateLabel = selectedDateObj
    ? selectedDateObj.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
    : selectedDateStr;

  return (
    <div className="board-glass w-full rounded-2xl border border-line/80 p-3.5 shadow-xs">
      {/* Header + Month navigation */}
      <div className="flex items-center justify-between gap-1.5 mb-2">
        <button
          type="button"
          onClick={goPrevMonth}
          className="w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95"
          aria-label="Previous month"
        >
          ‹
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <h3 className="font-display font-extrabold text-sm text-ink m-0 truncate">
            {monthLabel}
          </h3>
          {!isViewingCurrentMonth && (
            <button
              type="button"
              onClick={jumpToToday}
              className="rounded-full bg-violet-soft px-2 py-0.5 text-[10px] font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 flex-none"
            >
              Today
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={goNextMonth}
          className="w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Compact monthly stats + legend */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-line/60 font-mono text-[10px] text-ink-soft">
        <span>
          <strong className="text-violet">{monthStats.activeDays}d</strong> ·{' '}
          <strong className="text-ink">{monthStats.completedTasksCount}</strong>t ·{' '}
          <strong className="text-teal-dark">{monthStats.completedWorkoutsCount}</strong>w
        </span>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1" title="Completed tasks/workouts">
            <span className="w-2.5 h-2.5 rounded-full bg-violet inline-block" />
            Done
          </span>
          <span className="inline-flex items-center gap-1" title="Future recurring tasks">
            <span className="w-2.5 h-2.5 rounded-full border border-dashed border-violet/70 bg-violet-soft/50 inline-block" />
            Plan
          </span>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-1 text-center">
        {WEEKDAY_HEADERS.map((day, idx) => (
          <span
            key={idx}
            className={`font-mono text-[10px] font-bold uppercase ${
              idx === 6 ? 'text-coral/80' : 'text-ink-faint'
            }`}
          >
            {day}
          </span>
        ))}
      </div>

      {/* Calendar days grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((cell) => {
          const summary = summaryByDate.get(cell.dateStr);
          const isFuture = summary?.isFuture;
          const hasCompleted = !isFuture && (summary?.totalCount || 0) > 0;
          const hasWorkout = !isFuture && (summary?.completedWorkouts?.length || 0) > 0;
          const hasRecurringFuture = isFuture && (summary?.recurringTasks?.length || 0) > 0;
          const isSelected = cell.dateStr === selectedDateStr;
          const isToday = cell.dateStr === todayStr;

          let circleClasses = 'text-ink-soft';
          if (hasCompleted) {
            circleClasses =
              'bg-gradient-to-br from-violet to-purple-500 text-white font-bold shadow-2xs';
          } else if (hasRecurringFuture) {
            circleClasses =
              'border border-dashed border-violet/55 bg-violet-soft/40 text-violet font-semibold';
          } else if (isToday) {
            circleClasses = 'border border-violet/50 bg-violet-soft/45 text-violet font-bold';
          } else if (cell.isSunday && cell.inCurrentMonth) {
            circleClasses = 'text-coral/80 font-medium';
          } else if (cell.inCurrentMonth) {
            circleClasses = 'text-ink font-medium';
          }

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => handleSelectCell(cell)}
              aria-pressed={isSelected}
              aria-label={`${cell.dateStr}, ${
                isFuture
                  ? `${summary?.recurringTasks?.length || 0} recurring tasks scheduled`
                  : `${summary?.totalCount || 0} completed items`
              }`}
              className={`group flex flex-col items-center justify-center py-0.5 rounded-xl transition active:scale-95 ${
                isSelected
                  ? 'bg-violet-soft/70 ring-1.5 ring-violet'
                  : 'hover:bg-mist/80'
              } ${cell.inCurrentMonth ? '' : 'opacity-30'}`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-transform duration-150 group-hover:scale-105 ${circleClasses}`}
              >
                {cell.dayNumber}
              </span>
              <span className="h-1 mt-0.5 flex items-center justify-center">
                {hasWorkout && <span className="w-1 h-1 rounded-full bg-teal" />}
                {hasCompleted && !hasWorkout && <span className="w-1 h-1 rounded-full bg-violet/55" />}
                {hasRecurringFuture && <span className="w-1 h-1 rounded-full bg-violet/45" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected-date details */}
      <div className="mt-3 pt-3 border-t border-line/70">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h4 className="font-display font-bold text-xs text-ink m-0 truncate">
              {selectedDateLabel}
            </h4>
            {selectedDateStr === todayStr && (
              <span className="rounded-full bg-violet-soft px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-violet flex-none">
                Today
              </span>
            )}
          </div>
          <span className="text-[10px] font-mono font-semibold text-ink-faint flex-none">
            {selectedSummary.isFuture
              ? `${selectedSummary.recurringTasks.length} recurring`
              : `${selectedSummary.totalCount} done`}
          </span>
        </div>

        <div className="max-h-52 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
          {selectedSummary.isFuture ? (
            selectedSummary.recurringTasks.length === 0 ? (
              <p className="text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0">
                No recurring tasks scheduled.
              </p>
            ) : (
              selectedSummary.recurringTasks.map((task) => {
                const categoryLabel = getTaskCategoryLabel(task);
                return (
                  <button
                    key={`future-${task.id}`}
                    type="button"
                    onClick={() => onEditTask?.(task)}
                    className="w-full text-left flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-paper px-2.5 py-2 hover:border-violet/40 hover:bg-violet-soft/20 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink truncate m-0">
                        <span className="text-violet mr-1">↻</span>
                        {task.content}
                      </p>
                      <span className="text-[10px] font-mono text-ink-faint">
                        {formatFrequencyLabel(task)}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-mono font-semibold flex-none ${
                        CATEGORY_BADGE_STYLES[categoryLabel] || 'bg-mist text-ink-soft'
                      }`}
                    >
                      {categoryLabel}
                    </span>
                  </button>
                );
              })
            )
          ) : selectedSummary.totalCount === 0 ? (
            <p className="text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0">
              Nothing completed on this day.
            </p>
          ) : (
            <>
              {selectedSummary.completedWorkouts.map((entry) => (
                <button
                  key={`done-workout-${entry.task.id}-${entry.logIndex}`}
                  type="button"
                  onClick={() => onEditWorkoutLog?.(entry)}
                  className="w-full text-left rounded-xl border border-teal/25 bg-teal-soft/25 px-2.5 py-2 hover:border-teal/50 transition"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-ink truncate">
                      ⚡ {entry.task.content}
                    </span>
                    <span className="text-[9px] font-mono font-semibold text-teal-dark flex-none">
                      Edit
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-teal-dark truncate mt-0.5 m-0">
                    {entry.log?.quick ? '⚡ 10-min minimum' : formatSetsPreview(entry.log?.setsData)}
                  </p>
                </button>
              ))}

              {selectedSummary.completedHabits.map((entry) => (
                <button
                  key={`done-habit-${entry.task.id}-${entry.logIndex}`}
                  type="button"
                  onClick={() => onEditTask?.(entry.task)}
                  className="w-full text-left flex items-center justify-between gap-2 rounded-xl border border-purple-200/80 bg-purple-50/40 px-2.5 py-2 hover:border-purple-300 transition"
                >
                  <span className="text-xs font-semibold text-ink truncate">
                    ✓ {entry.task.content}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-purple-700 flex-none">
                    {entry.log?.hours || 0}h
                  </span>
                </button>
              ))}

              {selectedSummary.completedTasks.map((task) => {
                const categoryLabel = getTaskCategoryLabel(task);
                return (
                  <button
                    key={`done-task-${task.id}`}
                    type="button"
                    onClick={() => onEditTask?.(task)}
                    className="w-full text-left flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/35 px-2.5 py-2 hover:border-emerald-300 transition"
                  >
                    <span className="text-xs font-semibold text-ink truncate">
                      ✓ {task.content}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-mono font-semibold flex-none ${
                        CATEGORY_BADGE_STYLES[categoryLabel] || 'bg-mist text-ink-soft'
                      }`}
                    >
                      {categoryLabel}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
