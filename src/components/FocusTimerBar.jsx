import { useEffect, useRef, useState } from 'react';

const POMODORO_PRESETS = [15, 25, 50];

const formatClock = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const playFocusCompleteCue = () => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
  } catch {
    // Ignore vibration errors
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = [523.25, 659.25, 783.99][i];
      gain.gain.setValueAtTime(0.001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.24);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 950);
  } catch {
    // Audio unavailable
  }
};

export default function FocusTimerBar({ task, onFinishAndLog, onCancel }) {
  const [mode, setMode] = useState('pomodoro'); // 'pomodoro' | 'stopwatch'
  const [targetMinutes, setTargetMinutes] = useState(25);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef(null);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSeconds;

  // Reset cleanly when switching to a different skill task
  useEffect(() => {
    setElapsedSeconds(0);
    setIsRunning(true);
    setIsCompleted(false);
  }, [task?.id]);

  useEffect(() => {
    if (!task || !isRunning) {
      window.clearInterval(intervalRef.current);
      return;
    }

    // Anchor to wall-clock time so the timer stays accurate even when the tab is
    // backgrounded or the phone screen locks (browsers throttle setInterval).
    const anchorMs = Date.now() - elapsedRef.current * 1000;
    const tick = () => {
      const next = Math.floor((Date.now() - anchorMs) / 1000);
      if (mode === 'pomodoro' && next >= targetMinutes * 60) {
        window.clearInterval(intervalRef.current);
        setElapsedSeconds(targetMinutes * 60);
        setIsRunning(false);
        setIsCompleted(true);
        playFocusCompleteCue();
        return;
      }
      setElapsedSeconds(next);
    };

    intervalRef.current = window.setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', tick);

    return () => {
      window.clearInterval(intervalRef.current);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', tick);
    };
  }, [task, isRunning, mode, targetMinutes]);

  if (!task) return null;

  const targetSeconds = targetMinutes * 60;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const displayTime = mode === 'pomodoro' ? formatClock(remainingSeconds) : formatClock(elapsedSeconds);
  const progressPct =
    mode === 'pomodoro' && targetSeconds > 0
      ? Math.min(100, Math.round((elapsedSeconds / targetSeconds) * 100))
      : 0;

  const handleFinish = () => {
    const minutes = Math.max(1, Math.round(elapsedSeconds / 60));
    onFinishAndLog(task, minutes);
  };

  return (
    <div className="mb-5 rounded-2xl border border-purple-300 bg-gradient-to-r from-purple-50 via-paper to-violet-50/70 p-4 shadow-sm animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-600 px-2.5 py-0.5 text-[10.5px] font-mono font-bold uppercase text-white">
              <span className={`w-1.5 h-1.5 rounded-full bg-white ${isRunning ? 'animate-pulse' : ''}`} />
              {isCompleted ? 'Session Complete' : mode === 'pomodoro' ? 'Pomodoro' : 'Stopwatch'}
            </span>
            <span className="font-display font-bold text-sm text-ink truncate">
              {task.content}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-mono font-extrabold text-2xl text-purple-700 leading-none">
              {displayTime}
            </span>
            <div className="inline-flex rounded-xl bg-mist p-0.5 border border-line/80 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('pomodoro');
                  setIsCompleted(false);
                }}
                className={`px-2 py-0.5 rounded-lg transition ${
                  mode === 'pomodoro' ? 'bg-paper text-purple-700 shadow-2xs' : 'text-ink-soft'
                }`}
              >
                Pomodoro
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('stopwatch');
                  setIsCompleted(false);
                }}
                className={`px-2 py-0.5 rounded-lg transition ${
                  mode === 'stopwatch' ? 'bg-paper text-purple-700 shadow-2xs' : 'text-ink-soft'
                }`}
              >
                Stopwatch
              </button>
            </div>

            {mode === 'pomodoro' && (
              <div className="flex items-center gap-1">
                {POMODORO_PRESETS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => {
                      setTargetMinutes(min);
                      setElapsedSeconds(0);
                      setIsCompleted(false);
                      setIsRunning(true);
                    }}
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-mono font-semibold border transition ${
                      targetMinutes === min
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-paper text-ink-soft border-line hover:border-purple-300'
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 justify-end flex-none">
          {!isCompleted && (
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="px-3 py-2 rounded-xl bg-paper border border-line text-ink font-semibold text-xs hover:bg-mist transition active:scale-95"
            >
              {isRunning ? 'Pause' : 'Resume'}
            </button>
          )}
          <button
            type="button"
            onClick={handleFinish}
            className="px-3.5 py-2 rounded-xl bg-purple-600 text-white font-semibold text-xs hover:bg-purple-700 transition active:scale-95 shadow-2xs"
          >
            Finish &amp; Log
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-2.5 py-2 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition active:scale-95"
            aria-label="Discard focus session"
            title="Discard session"
          >
            ✕
          </button>
        </div>
      </div>

      {mode === 'pomodoro' && (
        <div className="mt-3 h-1.5 w-full rounded-full bg-purple-200/70 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isCompleted ? 'bg-emerald-500' : 'bg-purple-600'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
