import { useEffect, useState } from 'react';
import { MINIMUM_WORKOUT_MINUTES, MINIMUM_WORKOUT_STEPS } from '../utils/workoutUtils';

const formatCountdown = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

function MinimumWorkoutModal({ onClose, onLog, saving }) {
  const [endsAt, setEndsAt] = useState(null);
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    if (!endsAt) return undefined;
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [endsAt]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const remainingMs = endsAt ? endsAt - nowMs : MINIMUM_WORKOUT_MINUTES * 60_000;
  const finished = Boolean(endsAt) && remainingMs <= 0;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-ink/40 p-3 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="minimum-workout-title"
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-line bg-paper p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="minimum-workout-title" className="font-display font-extrabold text-lg text-ink">
              ⚡ 10-minute minimum
            </h3>
            <p className="mt-0.5 text-xs text-ink-soft">
              Low-energy day? This still counts and keeps your streak going.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl px-2 py-1 text-sm font-bold text-ink-soft hover:text-ink transition active:scale-95"
          >
            ✕
          </button>
        </div>

        <ol className="mt-4 flex flex-col gap-1.5">
          {MINIMUM_WORKOUT_STEPS.map((step, i) => (
            <li
              key={step.label}
              className="flex items-center justify-between gap-3 rounded-xl bg-mist/70 px-3 py-2 text-xs"
            >
              <span className="text-ink">
                <span className="mr-1.5 font-mono text-ink-faint">{i + 1}.</span>
                {step.label}
              </span>
              <span className="flex-none font-mono font-semibold text-teal-dark">{step.detail}</span>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center justify-center">
          <span
            className={`font-mono text-3xl font-black tabular-nums ${finished ? 'text-green' : 'text-ink'}`}
            aria-live="polite"
          >
            {finished ? 'Done! 🎉' : formatCountdown(remainingMs)}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setNowMs(Date.now());
              setEndsAt(Date.now() + MINIMUM_WORKOUT_MINUTES * 60_000);
            }}
            className="flex-1 h-10 rounded-xl border border-teal/30 bg-teal-soft text-teal-dark text-xs font-bold transition hover:bg-teal hover:text-white active:scale-95"
          >
            {endsAt ? 'Restart timer' : 'Start 10:00 timer'}
          </button>
          <button
            type="button"
            onClick={onLog}
            disabled={saving}
            className="flex-1 h-10 rounded-xl bg-teal text-white text-xs font-bold transition hover:brightness-105 active:scale-95 disabled:opacity-50"
          >
            {saving ? 'Logging...' : 'I did it, log it'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Workout streak strip with a "10-min minimum" shortcut. Shown on the Today and Workout tabs.
 */
export default function WorkoutPushCard({ streak, onStartWorkout, onLogMinimum, compact = false }) {
  const [showMinimum, setShowMinimum] = useState(false);
  const [saving, setSaving] = useState(false);
  if (!streak) return null;

  const { current, loggedToday, atRisk, longest } = streak;

  let message;
  if (loggedToday) {
    message = current > 1 ? `${current}-day workout streak. Done for today ✓` : 'Workout done today ✓ Streak started';
  } else if (atRisk) {
    message = `${current}-day workout streak. Log a workout tonight to keep it`;
  } else {
    message = 'No workout streak yet. Start one tonight';
  }

  const tone = loggedToday
    ? 'border-green/30 bg-green-soft/70 text-ink'
    : atRisk
      ? 'border-amber/35 bg-amber-soft/80 text-ink'
      : 'border-line bg-mist/80 text-ink';

  const handleLog = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const ok = await onLogMinimum?.();
      if (ok !== false) setShowMinimum(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        className={`board-glass-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${tone}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-lg" aria-hidden="true">{loggedToday ? '🔥' : atRisk ? '⏳' : '🏋️'}</span>
          <div className="min-w-0">
            <p className="text-xs font-semibold leading-snug">{message}</p>
            {!compact && longest > 1 && (
              <p className="font-mono text-[10.5px] text-ink-soft">Best: {longest} days</p>
            )}
          </div>
        </div>
        {!loggedToday && (
          <div className="flex flex-none items-center gap-1.5">
            {onStartWorkout && (
              <button
                type="button"
                onClick={onStartWorkout}
                className="rounded-full border border-teal/30 bg-paper/80 px-3 py-1.5 text-[11px] font-bold text-teal-dark transition hover:bg-teal hover:text-white active:scale-95"
              >
                Start workout
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowMinimum(true)}
              className="rounded-full bg-teal px-3 py-1.5 text-[11px] font-bold text-white transition hover:brightness-105 active:scale-95"
            >
              ⚡ 10-min minimum
            </button>
          </div>
        )}
      </div>
      {showMinimum && (
        <MinimumWorkoutModal onClose={() => setShowMinimum(false)} onLog={handleLog} saving={saving} />
      )}
    </>
  );
}
