import { useMemo, useState } from 'react';
import { formatLocalDate, parseLocalDate } from '../utils/dateUtils';
import { buildMonthCalendarCells, getWorkoutDaySummary } from '../utils/workoutUtils';

const WEEKDAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const formatSetsPreview = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return 'No sets recorded';
  return setsData
    .map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ''}${s.reps}r`)
    .join(' · ');
};

export default function WorkoutCalendar({
  tasks,
  currentDate,
  onEditTask,
  onEditWorkoutLog,
  onLogWorkoutForDate,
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
    let allCompletedDays = 0;
    let activeDays = 0;
    let totalSessions = 0;

    cells.forEach((cell) => {
      const summary = getWorkoutDaySummary(tasks, cell.dateStr);
      map.set(cell.dateStr, summary);
      if (cell.inCurrentMonth) {
        if (summary.status === 'all-completed') allCompletedDays += 1;
        if (summary.completedEntries.length > 0) {
          activeDays += 1;
          totalSessions += summary.completedEntries.length;
        }
      }
    });

    return {
      summaryByDate: map,
      monthStats: { allCompletedDays, activeDays, totalSessions },
    };
  }, [cells, tasks]);

  const selectedSummary = useMemo(
    () => summaryByDate.get(selectedDateStr) || getWorkoutDaySummary(tasks, selectedDateStr),
    [summaryByDate, selectedDateStr, tasks]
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

  const totalScheduled = selectedSummary.scheduledTasks.length;
  const completedCount = selectedSummary.completedEntries.length;

  return (
    <div className="board-glass w-full rounded-2xl border border-teal/25 p-3.5 shadow-xs">
      {/* Month navigation */}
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
            ⚡ {monthLabel}
          </h3>
          {!isViewingCurrentMonth && (
            <button
              type="button"
              onClick={jumpToToday}
              className="rounded-full bg-teal-soft px-2 py-0.5 text-[10px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition active:scale-95 flex-none"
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

      {/* Compact monthly summary + circle legend */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-line/60 font-mono text-[10px] text-ink-soft">
        <span>
          <strong className="text-emerald-600">{monthStats.allCompletedDays}</strong> full ·{' '}
          <strong className="text-teal-dark">{monthStats.activeDays}d</strong> active
        </span>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1" title="All scheduled workouts completed">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-emerald-300 inline-block" />
            All
          </span>
          <span className="inline-flex items-center gap-1" title="Worked out (partial or bonus)">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-teal bg-teal-soft/60 inline-block" />
            Part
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
          const status = summary?.status || 'rest';
          const isSelected = cell.dateStr === selectedDateStr;
          const isToday = cell.dateStr === todayStr;

          let circleClasses = 'text-ink-soft';
          if (status === 'all-completed') {
            circleClasses =
              'bg-gradient-to-br from-emerald-500 to-teal text-white font-bold ring-1.5 ring-emerald-200 shadow-2xs';
          } else if (status === 'worked-out') {
            circleClasses =
              'border-2 border-teal bg-teal-soft/60 text-teal-dark font-bold';
          } else if (isToday) {
            circleClasses = 'border border-violet/45 bg-violet-soft/40 text-violet font-bold';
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
                status === 'all-completed'
                  ? 'all scheduled workouts completed'
                  : status === 'worked-out'
                    ? 'workout logged'
                    : status === 'scheduled'
                      ? 'workouts scheduled'
                      : 'rest day'
              }`}
              className={`group flex flex-col items-center justify-center py-0.5 rounded-xl transition active:scale-95 ${
                isSelected
                  ? 'bg-teal-soft/65 ring-1.5 ring-teal'
                  : 'hover:bg-mist/80'
              } ${cell.inCurrentMonth ? '' : 'opacity-30'}`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-transform duration-150 group-hover:scale-105 ${circleClasses}`}
              >
                {cell.dayNumber}
              </span>
              <span className="h-1 mt-0.5 flex items-center justify-center">
                {status === 'scheduled' && <span className="w-1 h-1 rounded-full bg-teal/55" />}
                {status === 'worked-out' && <span className="w-1 h-1 rounded-full bg-amber-500" />}
                {status === 'all-completed' && <span className="w-1 h-1 rounded-full bg-emerald-500" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected-date workout details */}
      <div className="mt-3 pt-3 border-t border-line/70">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <h4 className="font-display font-bold text-xs text-ink m-0 truncate">
              {selectedDateLabel}
            </h4>
            {selectedDateStr === todayStr && (
              <span className="rounded-full bg-teal-soft px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-teal-dark flex-none">
                Today
              </span>
            )}
          </div>
          <span
            className={`text-[10px] font-mono font-semibold flex-none ${
              selectedSummary.status === 'all-completed'
                ? 'text-emerald-600'
                : selectedSummary.status === 'worked-out'
                  ? 'text-teal-dark'
                  : 'text-ink-faint'
            }`}
          >
            {selectedSummary.status === 'all-completed'
              ? `All ${totalScheduled} done ✓`
              : selectedSummary.status === 'worked-out'
                ? `${completedCount} logged`
                : selectedSummary.status === 'scheduled'
                  ? `${totalScheduled} scheduled`
                  : 'Rest day'}
          </span>
        </div>

        <div className="max-h-52 overflow-y-auto no-scrollbar flex flex-col gap-1.5">
          {completedCount === 0 && selectedSummary.pendingScheduledTasks.length === 0 ? (
            <p className="text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0">
              No workouts scheduled or logged.
            </p>
          ) : (
            <>
              {selectedSummary.completedEntries.map((entry) => (
                <div
                  key={`${entry.task.id}-log-${entry.logIndex}`}
                  onClick={() => onEditWorkoutLog?.(entry)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEditWorkoutLog?.(entry);
                    }
                  }}
                  className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 px-2.5 py-2 cursor-pointer hover:border-emerald-300 transition"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-ink truncate">
                      ✓ {entry.task.content}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTask?.(entry.task);
                      }}
                      className="text-[10px] font-semibold text-ink-soft hover:text-ink flex-none"
                      title="Edit workout task"
                    >
                      Task
                    </button>
                  </div>
                  <p className="text-[10px] font-mono text-teal-dark truncate mt-0.5 m-0">
                    {entry.log?.quick ? '⚡ 10-min minimum' : formatSetsPreview(entry.log?.setsData)}
                  </p>
                </div>
              ))}

              {selectedSummary.pendingScheduledTasks.map((task) => (
                <div
                  key={`sched-${task.id}`}
                  onClick={() => onEditTask?.(task)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onEditTask?.(task);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-paper px-2.5 py-2 cursor-pointer hover:border-teal/40 hover:bg-teal-soft/15 transition"
                >
                  <span className="text-xs font-semibold text-ink truncate">
                    ○ {task.content}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLogWorkoutForDate?.(task, selectedDateStr);
                    }}
                    className="rounded-lg bg-teal px-2 py-0.5 text-[10px] font-semibold text-white hover:opacity-90 flex-none active:scale-95 transition"
                  >
                    Log
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
