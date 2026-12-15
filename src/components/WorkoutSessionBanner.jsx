import { useEffect, useMemo, useState } from 'react';
import { getWorkoutLogs } from '../utils/workoutUtils';
import { triggerHaptic } from '../utils/androidWidgetBridge';

const SESSION_STORAGE_KEY = 'dayboard_workout_session_v1';

const formatDuration = (totalSec) => {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const loadSessionState = (dateStr) => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
    const parsed = JSON.parse(raw);
    if (parsed?.date !== dateStr) {
      return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
    }
    return {
      date: dateStr,
      running: Boolean(parsed.running),
      startedAtMs: Number.isFinite(parsed.startedAtMs) ? parsed.startedAtMs : null,
      accumulatedSec: Number.isFinite(parsed.accumulatedSec) ? Math.max(0, parsed.accumulatedSec) : 0,
    };
  } catch {
    return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
  }
};

const saveSessionState = (state) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
};

const computeElapsedSeconds = (state, nowMs = Date.now()) => {
  if (!state) return 0;
  if (state.running && Number.isFinite(state.startedAtMs)) {
    return state.accumulatedSec + Math.max(0, Math.floor((nowMs - state.startedAtMs) / 1000));
  }
  return state.accumulatedSec || 0;
};

export default function WorkoutSessionBanner({
  currentDate,
  pendingWorkouts = [],
  completedWorkoutsToday = [],
  onStartExercise,
}) {
  const [session, setSession] = useState(() => loadSessionState(currentDate));
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Reset cleanly on date rollover
  useEffect(() => {
    setSession((prev) => (prev.date === currentDate ? prev : loadSessionState(currentDate)));
  }, [currentDate]);

  useEffect(() => {
    if (!session.running) return;
    const tick = () => setNowMs(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [session.running]);

  const updateSession = (updater) => {
    setSession((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveSessionState(next);
      return next;
    });
  };

  const startSessionClock = () => {
    setNowMs(Date.now());
    updateSession((prev) => {
      if (prev.running) return prev;
      return {
        ...prev,
        date: currentDate,
        running: true,
        startedAtMs: Date.now(),
      };
    });
  };

  const toggleSessionClock = () => {
    triggerHaptic('light');
    const now = Date.now();
    setNowMs(now);
    updateSession((prev) => {
      if (prev.running) {
        const elapsed = computeElapsedSeconds(prev, now);
        return { date: currentDate, running: false, startedAtMs: null, accumulatedSec: elapsed };
      }
      return { ...prev, date: currentDate, running: true, startedAtMs: now };
    });
  };

  const resetSessionClock = () => {
    triggerHaptic('light');
    updateSession({ date: currentDate, running: false, startedAtMs: null, accumulatedSec: 0 });
  };

  const todayStats = useMemo(() => {
    let sets = 0;
    let reps = 0;
    let volume = 0;
    completedWorkoutsToday.forEach((task) => {
      const logsToday = getWorkoutLogs(task).filter((l) => l?.date === currentDate);
      logsToday.forEach((log) => {
        (log.setsData || []).forEach((s) => {
          const r = parseFloat(s?.reps) || 0;
          const w = parseFloat(s?.weight) || 0;
          sets += 1;
          reps += r;
          if (w > 0 && r > 0) volume += w * r;
        });
      });
    });
    return {
      sets,
      reps,
      volume: Math.round(volume),
    };
  }, [completedWorkoutsToday, currentDate]);

  const totalExercises = pendingWorkouts.length + completedWorkoutsToday.length;
  const completedCount = completedWorkoutsToday.length;
  const progressPct = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0;
  const allDone = totalExercises > 0 && pendingWorkouts.length === 0;
  const nextExercise = pendingWorkouts[0] || null;
  const elapsedSec = computeElapsedSeconds(session, nowMs);

  // Auto-pause session clock once the very last scheduled exercise is completed
  useEffect(() => {
    if (allDone && session.running) {
      const now = Date.now();
      updateSession((prev) =>
        prev.running
          ? {
              date: currentDate,
              running: false,
              startedAtMs: null,
              accumulatedSec: computeElapsedSeconds(prev, now),
            }
          : prev
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone]);

  if (totalExercises === 0 && elapsedSec === 0) return null;

  const handleLaunchNext = () => {
    if (!nextExercise) return;
    triggerHaptic('light');
    if (!session.running && elapsedSec === 0) {
      startSessionClock();
    }
    onStartExercise?.(nextExercise);
  };

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 transition-all ${
        allDone
          ? 'border-emerald-300/80 bg-emerald-50/45'
          : 'border-teal/30 bg-teal-soft/25'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${
                allDone
                  ? 'bg-emerald-600 text-white'
                  : session.running
                    ? 'bg-teal text-white'
                    : 'bg-paper border border-teal/30 text-teal-dark'
              }`}
            >
              {session.running && !allDone && (
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
              {allDone ? 'Workout Complete' : session.running ? 'Live Session' : 'Today’s Workout'}
            </span>

            <span className="font-mono text-xs font-extrabold text-ink">
              {completedCount}/{totalExercises} done
            </span>

            {elapsedSec > 0 || session.running ? (
              <span className="font-mono text-xs font-bold text-teal-dark">
                · ⏱ {formatDuration(elapsedSec)}
              </span>
            ) : null}
          </div>

          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-paper/80 border border-line/60 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  allDone ? 'bg-emerald-500' : 'bg-teal'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-[10.5px] font-bold text-ink-soft flex-none">
              {progressPct}%
            </span>
          </div>

          {todayStats.sets > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-ink-soft">
              <span>{todayStats.sets} sets</span>
              <span>· {todayStats.reps} reps</span>
              {todayStats.volume > 0 && (
                <span>· {todayStats.volume.toLocaleString()} kg lifted</span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap flex-none">
          <button
            type="button"
            onClick={toggleSessionClock}
            className="h-9 px-3 rounded-xl bg-paper border border-line text-ink font-semibold text-xs hover:bg-mist transition active:scale-95 whitespace-nowrap"
            title={session.running ? 'Pause workout timer' : 'Start workout timer'}
          >
            {session.running ? '⏸ Pause' : elapsedSec > 0 ? '▶ Resume' : '⏱ Start Clock'}
          </button>

          {elapsedSec > 0 && !session.running && (
            <button
              type="button"
              onClick={resetSessionClock}
              className="h-9 px-2.5 rounded-xl bg-paper border border-line text-ink-soft hover:text-ink font-semibold text-xs transition active:scale-95"
              title="Reset workout timer"
            >
              Reset
            </button>
          )}

          {nextExercise && (
            <button
              type="button"
              onClick={handleLaunchNext}
              className="h-9 px-3.5 rounded-xl bg-teal text-white font-semibold text-xs hover:opacity-95 shadow-2xs transition active:scale-95 inline-flex items-center gap-1.5 max-w-[200px]"
              title={`Log ${nextExercise.content}`}
            >
              <span className="flex-none">{completedCount === 0 ? '▶ Start:' : '▶ Next:'}</span>
              <span className="truncate">{nextExercise.content}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
