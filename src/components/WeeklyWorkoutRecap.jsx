/**
 * Sunday recap of the Monday–Sunday workout week: streak, days done/missed, minutes and sets.
 */
export default function WeeklyWorkoutRecap({ recap, onDismiss }) {
  if (!recap) return null;
  const { days, workedDays, missedDays, loggedToday, minutes, untimedDays, sets, lastWeekDays, streak } = recap;

  const comparison =
    workedDays > lastWeekDays
      ? `Up from ${lastWeekDays} last week 💪`
      : workedDays < lastWeekDays
        ? `Down from ${lastWeekDays} last week`
        : `Same as last week (${lastWeekDays})`;

  const headline =
    missedDays.length === 0
      ? 'No missed days this week. Brilliant!'
      : `Missed: ${missedDays.join(', ')}`;

  const minutesText = [
    minutes > 0 && `⏱ ${minutes} min`,
    sets > 0 && `${sets} sets`,
    untimedDays > 0 && `${untimedDays} day${untimedDays === 1 ? '' : 's'} not timed`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="board-glass-card rounded-2xl border border-violet/30 bg-violet-soft/70 px-3.5 py-3 text-ink">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold leading-snug">📊 Your workout week</p>
          <p className="text-xs text-ink-soft">
            {workedDays} of 7 days · {comparison}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="flex-none rounded-full bg-violet px-3 py-1 text-[11px] font-bold text-white transition hover:brightness-105 active:scale-95"
        >
          Got it
        </button>
      </div>

      <div className="mt-2.5 flex gap-1.5" role="list" aria-label="Workout days this week">
        {days.map((d) => (
          <div
            key={d.dateStr}
            role="listitem"
            title={d.logged ? `${d.label}: worked out` : d.isToday ? `${d.label}: today` : `${d.label}: missed`}
            className={`flex flex-1 flex-col items-center rounded-xl border py-1.5 text-[10.5px] font-bold ${
              d.logged
                ? 'border-green/40 bg-green-soft text-green'
                : d.isToday
                  ? 'border-amber/40 bg-amber-soft text-amber-dark'
                  : 'border-coral/30 bg-coral-soft/70 text-coral'
            }`}
          >
            <span>{d.label}</span>
            <span aria-hidden="true">{d.logged ? '✓' : d.isToday ? '•' : '✕'}</span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex flex-col gap-0.5 text-xs">
        <p className="m-0 font-semibold">{headline}</p>
        <p className="m-0 text-ink-soft">
          🔥 Streak: {streak.current} day{streak.current === 1 ? '' : 's'}
          {streak.longest > 1 ? ` · Best: ${streak.longest}` : ''}
          {minutesText ? ` · ${minutesText}` : ''}
        </p>
        {!loggedToday && (
          <p className="m-0 font-semibold text-amber-dark">
            Today still counts. Log a workout tonight to finish the week strong.
          </p>
        )}
      </div>
    </div>
  );
}
