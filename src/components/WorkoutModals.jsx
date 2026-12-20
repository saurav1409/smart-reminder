import { useEffect, useMemo, useRef, useState } from 'react';
import CountUp from './CountUp';
import ModalShell from './ModalShell';
import {
  cancelNativeNotification,
  isAndroidWidgetAvailable,
  scheduleNativeNotification,
  setKeepScreenAwake,
  stopNativeVibration,
  triggerHaptic,
  triggerNativeVibration,
} from '../utils/androidWidgetBridge';
import {
  calculatePlateBreakdown,
  evaluateLiveSetProgress,
  formatDurationClock,
  getNextOverloadSuggestion,
  getSetDurationsSec,
} from '../utils/workoutUtils';

const REST_PRESETS_SEC = [60, 90, 120, 180];
const BAR_WEIGHT_OPTIONS_KG = [20, 15, 10, 0];
const REST_CUE_STORAGE_KEY = 'dayboard_rest_cue_prefs_v1';
const REST_NOTIF_ID = 'rest_timer';
const WORKOUT_DRAFT_PREFIX = 'dayboard_workout_draft_v1_';

export const getWorkoutDraftKey = (taskId, dateStr) =>
  `${WORKOUT_DRAFT_PREFIX}${taskId || 'unknown'}_${dateStr || 'today'}`;

export const loadWorkoutDraft = (taskId, dateStr) => {
  if (!taskId) return null;
  try {
    const raw = localStorage.getItem(getWorkoutDraftKey(taskId, dateStr));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.sets) || parsed.sets.length === 0) return null;
    return parsed.sets.map((s) => ({
      weight: s?.weight ?? '',
      reps: s?.reps ?? '',
      done: Boolean(s?.done),
      warmup: Boolean(s?.warmup),
      ...(s?.done && Number.isFinite(s?.doneAt) ? { doneAt: s.doneAt } : {}),
    }));
  } catch {
    return null;
  }
};

/** When the in-progress log for this exercise/day was first opened (ms), if a draft has it. */
export const getWorkoutDraftStartedAt = (taskId, dateStr) => {
  if (!taskId) return null;
  try {
    const raw = localStorage.getItem(getWorkoutDraftKey(taskId, dateStr));
    const startedAt = raw ? JSON.parse(raw)?.startedAt : null;
    return Number.isFinite(startedAt) && startedAt > 0 ? startedAt : null;
  } catch {
    return null;
  }
};

export const saveWorkoutDraft = (taskId, dateStr, sets, startedAt = null) => {
  if (!taskId || !Array.isArray(sets)) return;
  try {
    localStorage.setItem(
      getWorkoutDraftKey(taskId, dateStr),
      JSON.stringify({
        updatedAt: Date.now(),
        sets,
        ...(Number.isFinite(startedAt) && startedAt > 0 ? { startedAt } : {}),
      })
    );
  } catch {
    // Ignore storage write failures
  }
};

export const clearWorkoutDraft = (taskId, dateStr) => {
  if (!taskId) return;
  try {
    localStorage.removeItem(getWorkoutDraftKey(taskId, dateStr));
  } catch {
    // Ignore storage errors
  }
};
const SOUND_DURATION_OPTIONS = [
  { label: 'Off', sec: 0 },
  { label: '0.5s', sec: 0.5 },
  { label: '1.5s', sec: 1.5 },
  { label: '3s', sec: 3 },
  { label: '5s', sec: 5 },
];
const VIBRATION_DURATION_OPTIONS = [
  { label: 'Off', sec: 0 },
  { label: '0.5s', sec: 0.5 },
  { label: '1s', sec: 1 },
  { label: '2s', sec: 2 },
  { label: '3s', sec: 3 },
  { label: '5s', sec: 5 },
];

const DEFAULT_REST_CUE_PREFS = {
  soundDurationSec: 1.5,
  vibrationDurationSec: 1.5,
  autoStartRest: true,
  defaultRestSec: 90,
  keepScreenAwake: true,
};

const clampCueSeconds = (value, fallback) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(10, Math.round(num * 10) / 10));
};

const loadRestCuePrefs = () => {
  try {
    const raw = localStorage.getItem(REST_CUE_STORAGE_KEY);
    if (!raw) return DEFAULT_REST_CUE_PREFS;
    const parsed = JSON.parse(raw);
    const savedDefault = Number(parsed?.defaultRestSec);
    return {
      soundDurationSec: clampCueSeconds(parsed?.soundDurationSec, DEFAULT_REST_CUE_PREFS.soundDurationSec),
      vibrationDurationSec: clampCueSeconds(
        parsed?.vibrationDurationSec,
        DEFAULT_REST_CUE_PREFS.vibrationDurationSec
      ),
      autoStartRest:
        typeof parsed?.autoStartRest === 'boolean'
          ? parsed.autoStartRest
          : DEFAULT_REST_CUE_PREFS.autoStartRest,
      defaultRestSec:
        Number.isFinite(savedDefault) && savedDefault >= 15 && savedDefault <= 600
          ? Math.round(savedDefault)
          : DEFAULT_REST_CUE_PREFS.defaultRestSec,
      keepScreenAwake:
        typeof parsed?.keepScreenAwake === 'boolean'
          ? parsed.keepScreenAwake
          : DEFAULT_REST_CUE_PREFS.keepScreenAwake,
    };
  } catch {
    return DEFAULT_REST_CUE_PREFS;
  }
};

const saveRestCuePrefs = (prefs) => {
  try {
    localStorage.setItem(REST_CUE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage write failures
  }
};

const formatTimer = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const formatSetsSummary = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return '';
  return setsData
    .map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ''}${s.reps}r`)
    .join(' · ');
};

const buildWebVibrationPattern = (durationMs) => {
  const safeMs = Math.max(0, Math.round(durationMs));
  if (safeMs <= 0) return [];
  if (safeMs <= 500) return [safeMs];
  const pattern = [];
  let remaining = safeMs;
  while (remaining > 0) {
    const onMs = Math.min(320, remaining);
    pattern.push(onMs);
    remaining -= onMs;
    if (remaining > 0) {
      const offMs = Math.min(140, remaining);
      pattern.push(offMs);
      remaining -= offMs;
    }
  }
  return pattern;
};

let activeCueAudioCtx = null;
let activeCueCleanupTimer = null;

const unlockRestAudio = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!activeCueAudioCtx || activeCueAudioCtx.state === 'closed') {
      activeCueAudioCtx = new AudioCtx();
    }
    if (activeCueAudioCtx.state === 'suspended') {
      activeCueAudioCtx.resume().catch(() => {});
    }
  } catch {
    // AudioContext unsupported
  }
};

const stopRestCompleteCue = () => {
  if (activeCueCleanupTimer) {
    window.clearTimeout(activeCueCleanupTimer);
    activeCueCleanupTimer = null;
  }
  if (activeCueAudioCtx && activeCueAudioCtx.state !== 'closed') {
    activeCueAudioCtx.close().catch(() => {});
    activeCueAudioCtx = null;
  }
  stopNativeVibration();
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {
    // Vibration unavailable
  }
};

const playRestCompleteCue = (prefs = DEFAULT_REST_CUE_PREFS, onDone = null) => {
  stopRestCompleteCue();
  const soundSec = clampCueSeconds(prefs?.soundDurationSec, DEFAULT_REST_CUE_PREFS.soundDurationSec);
  const vibSec = clampCueSeconds(
    prefs?.vibrationDurationSec,
    DEFAULT_REST_CUE_PREFS.vibrationDurationSec
  );

  // Vibration (native Android Vibrator when in Capacitor APK, Web Vibration API in browsers)
  if (vibSec > 0) {
    const vibMs = Math.round(vibSec * 1000);
    if (isAndroidWidgetAvailable()) {
      triggerNativeVibration(vibMs);
    } else {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(buildWebVibrationPattern(vibMs));
        }
      } catch {
        // Vibration unavailable
      }
    }
  }

  // Sound (repeating clean two-tone chime filling the chosen duration)
  if (soundSec > 0) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        activeCueAudioCtx = ctx;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const scheduleTone = (startOffset, toneDur, freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
          gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + startOffset + 0.02);
          gain.gain.exponentialRampToValueAtTime(
            0.001,
            ctx.currentTime + startOffset + Math.max(0.08, toneDur)
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + startOffset);
          osc.stop(ctx.currentTime + startOffset + Math.max(0.1, toneDur + 0.02));
        };

        let cursor = 0;
        let step = 0;
        while (cursor < soundSec) {
          const remaining = soundSec - cursor;
          const noteDur = Math.min(0.22, remaining);
          const freq = step % 2 === 0 ? 660 : 880;
          scheduleTone(cursor, noteDur, freq);
          // Add brief pause between chime pairs so longer alarms sound pleasant and rhythmic
          cursor += step % 2 === 0 ? 0.24 : 0.42;
          step += 1;
        }
      }
    } catch {
      // AudioContext blocked or unsupported
    }
  }

  const totalWaitMs = Math.max(soundSec, vibSec) * 1000 + 250;
  activeCueCleanupTimer = window.setTimeout(() => {
    if (activeCueAudioCtx && activeCueAudioCtx.state !== 'closed') {
      activeCueAudioCtx.close().catch(() => {});
      activeCueAudioCtx = null;
    }
    activeCueCleanupTimer = null;
    if (typeof onDone === 'function') onDone();
  }, totalWaitMs);
};

const WorkoutMetricChart = ({ data, metric, title, unitLabel, tooltipSuffix, color }) => {
  const width = 600;
  const height = 250;
  const padding = { top: 20, right: 20, bottom: 40, left: 54 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...data.map((point) => point[metric] || 0), 1);
  const xStep = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth;
  const points = data.map((point, index) => {
    const x = data.length > 1 ? padding.left + index * xStep : padding.left + chartWidth / 2;
    const val = point[metric] || 0;
    const y = padding.top + chartHeight - (val / maxValue) * chartHeight;
    return { ...point, value: val, x, y };
  });
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`
      : '';
  const peakValue = data.length > 0 ? Math.max(...data.map((point) => point[metric] || 0)) : 0;
  const labelStride = points.length > 8 ? Math.ceil(points.length / 7) : 1;

  return (
    <div className="min-w-0 rounded-2xl border border-line bg-mist/30 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h4 className="font-display font-bold text-base text-ink m-0">{title}</h4>
          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-faint">Per day</span>
        </div>
        <div className="text-right">
          <span className="block font-display font-extrabold text-2xl sm:text-3xl leading-none" style={{ color }}>
            <CountUp value={Math.round(peakValue)} />
          </span>
          <span className="block text-[10.5px] font-mono text-ink-faint uppercase tracking-wide mt-1">
            {unitLabel}
          </span>
        </div>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-ink-faint">No logged data yet.</div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          role="img"
          aria-label={`${title} per day`}
        >
          <defs>
            <linearGradient id={`${metric}-area`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.25" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((ratio) => {
            const y = padding.top + chartHeight * ratio;
            return <line key={ratio} x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke="#E2E8F0" strokeWidth="1" />;
          })}
          {areaPath && <path d={areaPath} fill={`url(#${metric}-area)`} className="chart-area-fade" />}
          <path d={linePath} pathLength="1" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="chart-line-draw" />
          {points.map((point, idx) => {
            const showXLabel = idx === 0 || idx === points.length - 1 || idx % labelStride === 0;
            const labelText = `${point.value}${tooltipSuffix}`;
            const tipWidth = Math.max(48, labelText.length * 8.5 + 14);
            return (
              <g key={point.date} className="group cursor-pointer">
                <circle cx={point.x} cy={point.y} r="6" fill="#FFFFFF" stroke={color} strokeWidth="3" className="chart-point transition-transform duration-150 group-hover:scale-125" />
                {showXLabel && (
                  <text x={point.x} y={height - 12} textAnchor="middle" fill="#475569" fontSize="13" fontWeight="600">
                    {point.label}
                  </text>
                )}
                <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
                  <rect x={point.x - tipWidth / 2} y={Math.max(4, point.y - 34)} width={tipWidth} height="24" rx="7" fill={color} />
                  <text x={point.x} y={Math.max(20, point.y - 18)} textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700">
                    {labelText}
                  </text>
                </g>
              </g>
            );
          })}
          <text x={padding.left - 10} y={padding.top + 5} textAnchor="end" fill="#64748B" fontSize="12.5" fontWeight="600">
            {Math.round(maxValue)}
          </text>
          <text x={padding.left - 10} y={padding.top + chartHeight + 5} textAnchor="end" fill="#64748B" fontSize="12.5" fontWeight="600">
            0
          </text>
        </svg>
      )}
    </div>
  );
};

export function ExerciseHistoryModal({ exerciseName, logs, onClose }) {
  return (
    <ModalShell
      isOpen={Boolean(exerciseName)}
      onClose={onClose}
      ariaLabel={`${exerciseName} history`}
      maxWidthClass="max-w-lg"
      cardClassName="max-h-[85vh] overflow-y-auto"
    >
      <div className="flex justify-between items-center pb-3 mb-4 border-b border-line">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-teal font-bold">Performance Logs</span>
          <h3 className="font-display font-bold text-xl text-ink m-0">{exerciseName} History</h3>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold active:scale-95 transition"
          aria-label="Close history modal"
        >
          ✕
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="py-12 text-center text-ink-faint text-sm">
          No completed history logs recorded for this exercise yet.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {logs.map((log, idx) => (
            <div key={`${log.id || idx}-${log.date}-${idx}`} className="bg-mist/50 border border-line rounded-2xl p-4 font-mono text-xs">
              <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-line text-teal-dark font-bold">
                <span>📅 Date: {log.date}</span>
              </div>
              <div className="flex flex-col gap-1 text-ink">
                {log.setsData?.map((set, sIdx) => (
                  <div key={sIdx} className="flex justify-between bg-paper px-3 py-1.5 rounded-xl border border-line/60">
                    <span>Set {sIdx + 1}</span>
                    <span>{set.weight ? `${set.weight} kg × ` : ''}{set.reps} reps</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 mt-4 border-t border-line text-right">
        <button
          onClick={onClose}
          className="px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition active:scale-95"
        >
          Close
        </button>
      </div>
    </ModalShell>
  );
}

export function WorkoutAnalysisModal({ task, analysis, onClose }) {
  const dailyPoints = analysis?.dailyPoints || [];
  const hasWeighted = Boolean(analysis?.hasWeightedData);
  const prs = analysis?.prs || {};
  const latest = analysis?.latestSession || null;
  const previous = analysis?.previousSession || null;

  const progressBadge = useMemo(() => {
    if (!latest || !previous) return null;
    if (hasWeighted) {
      const volDiff = Math.round(latest.volume - previous.volume);
      if (volDiff === 0) return { text: 'Matched prev volume', tone: 'bg-mist text-ink-soft border-line' };
      return volDiff > 0
        ? { text: `+${volDiff.toLocaleString()} kg vol vs last`, tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
        : { text: `${volDiff.toLocaleString()} kg vol vs last`, tone: 'bg-amber-soft text-amber-dark border-amber/30' };
    }
    const repsDiff = latest.reps - previous.reps;
    if (repsDiff === 0) return { text: 'Matched prev reps', tone: 'bg-mist text-ink-soft border-line' };
    return repsDiff > 0
      ? { text: `+${repsDiff} reps vs last`, tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      : { text: `${repsDiff} reps vs last`, tone: 'bg-amber-soft text-amber-dark border-amber/30' };
  }, [latest, previous, hasWeighted]);

  return (
    <ModalShell
      isOpen={Boolean(task)}
      onClose={onClose}
      ariaLabel={task ? `${task.content} analysis` : 'Workout analysis'}
      maxWidthClass="max-w-5xl"
      cardClassName="sm:p-9 max-h-[90vh] overflow-y-auto"
    >
      {task && (
        <>
          <div className="flex justify-between items-start gap-4 pb-5 mb-5 border-b border-line">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs uppercase tracking-widest text-teal font-bold">
                  Workout Analysis
                </span>
                {progressBadge && (
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${progressBadge.tone}`}>
                    {progressBadge.text}
                  </span>
                )}
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-ink m-0 mt-0.5 truncate">
                {task.content}
              </h3>
              <p className="text-sm text-ink-soft mt-1">
                {analysis?.totalSessions || 0} logged {analysis?.totalSessions === 1 ? 'session' : 'sessions'} across{' '}
                {analysis?.totalDays || 0} {analysis?.totalDays === 1 ? 'day' : 'days'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-mist text-ink-faint hover:text-ink hover:bg-line flex items-center justify-center font-bold active:scale-90 transition-all flex-none"
              aria-label="Close workout analysis"
            >
              ✕
            </button>
          </div>

          {dailyPoints.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {hasWeighted ? (
                <>
                  <div className="rounded-2xl border border-teal/25 bg-teal-soft/35 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-teal-dark font-bold block">
                      🏆 Best Lift PR
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.bestWeight ? `${prs.bestWeight.value} kg` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.bestWeight?.date || 'No record'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-violet/25 bg-violet-soft/45 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-violet font-bold block">
                      ⚡ Est. 1RM PR
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.best1RM ? `${prs.best1RM.value} kg` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.best1RM?.date || 'Epley formula'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-amber/30 bg-amber-soft/50 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-dark font-bold block">
                      🔥 Best Day Volume
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.bestVolume ? `${Math.round(prs.bestVolume.value).toLocaleString()} kg` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.bestVolume?.date || 'Weight × reps'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold block">
                      💪 Best Day Reps
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.bestReps ? `${prs.bestReps.value}` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.bestReps?.date || 'Total reps'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-2xl border border-violet/25 bg-violet-soft/45 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-violet font-bold block">
                      🏆 Best Day Reps
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.bestReps ? `${prs.bestReps.value}` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.bestReps?.date || 'Total reps'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-teal/25 bg-teal-soft/35 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-teal-dark font-bold block">
                      ⚡ Best Single Set
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {prs.bestSetReps ? `${prs.bestSetReps.value} reps` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {prs.bestSetReps?.date || 'Max set'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-amber/30 bg-amber-soft/50 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-dark font-bold block">
                      📅 Latest Session
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {latest ? `${latest.reps} reps` : '—'}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      {latest?.date || '—'}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold block">
                      ✓ Total Sessions
                    </span>
                    <span className="font-display font-extrabold text-2xl text-ink block mt-1">
                      {analysis?.totalSessions || 0}
                    </span>
                    <span className="font-mono text-[10.5px] text-ink-faint">
                      Bodyweight exercise
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {hasWeighted ? (
              <>
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="weight"
                  title="Max weight"
                  unitLabel="kg peak"
                  tooltipSuffix="kg"
                  color="#14B8A6"
                />
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="est1RM"
                  title="Estimated 1RM"
                  unitLabel="kg est. 1RM"
                  tooltipSuffix="kg"
                  color="#8B5CF6"
                />
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="volume"
                  title="Total volume"
                  unitLabel="kg total vol"
                  tooltipSuffix="kg"
                  color="#F2A93B"
                />
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="reps"
                  title="Total reps"
                  unitLabel="reps peak"
                  tooltipSuffix="r"
                  color="#6C5CE7"
                />
              </>
            ) : (
              <>
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="reps"
                  title="Total reps"
                  unitLabel="reps peak"
                  tooltipSuffix="r"
                  color="#6C5CE7"
                />
                <WorkoutMetricChart
                  data={dailyPoints}
                  metric="bestSetReps"
                  title="Best single set"
                  unitLabel="max reps / set"
                  tooltipSuffix="r"
                  color="#14B8A6"
                />
              </>
            )}
          </div>

          <div className="flex justify-end pt-5 mt-5 border-t border-line">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-mist text-ink font-semibold text-sm rounded-xl hover:bg-line transition active:scale-95"
            >
              Close
            </button>
          </div>
        </>
      )}
    </ModalShell>
  );
}

export function WorkoutLogModal({
  task,
  logDate = null,
  isEditing = false,
  lastSessionLog = null,
  exerciseAnalysis = null,
  nextExerciseTask = null,
  draftRestored = false,
  workoutSets,
  setWorkoutSets,
  startedAt = null,
  onSubmit,
  onSaveAndNext = null,
  onDeleteLog,
  onClose,
}) {
  const isBodyweight = (task?.workoutType || 'bodyweight') === 'bodyweight';
  const hasAnyWeightValue = workoutSets.some((s) => String(s.weight ?? '').trim() !== '');
  const [showAddedWeight, setShowAddedWeight] = useState(!isBodyweight || hasAnyWeightValue);
  const [showPlateCalc, setShowPlateCalc] = useState(false);
  const [plateBarKg, setPlateBarKg] = useState(20);
  const [plateTargetInput, setPlateTargetInput] = useState('');

  // Built-in rest timer state
  const [restCuePrefs, setRestCuePrefs] = useState(loadRestCuePrefs);
  const [restDuration, setRestDuration] = useState(() => loadRestCuePrefs().defaultRestSec || 90);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [restCompleted, setRestCompleted] = useState(false);
  const [restEpoch, setRestEpoch] = useState(0);
  const [showCueSettings, setShowCueSettings] = useState(false);
  const [isTestingCue, setIsTestingCue] = useState(false);
  const timerRef = useRef(null);
  const endsAtMsRef = useRef(0);
  const restCuePrefsRef = useRef(restCuePrefs);
  restCuePrefsRef.current = restCuePrefs;

  const updateRestCuePrefs = (patch) => {
    setRestCuePrefs((prev) => {
      const next = { ...prev, ...patch };
      saveRestCuePrefs(next);
      return next;
    });
  };

  // Keep screen awake while logging a workout (Android FLAG_KEEP_SCREEN_ON + Web Wake Lock).
  useEffect(() => {
    const active = Boolean(task) && Boolean(restCuePrefs.keepScreenAwake);
    setKeepScreenAwake('workout', active);
    return () => setKeepScreenAwake('workout', false);
  }, [task, restCuePrefs.keepScreenAwake]);

  useEffect(() => {
    if (!task) {
      stopRestCompleteCue();
      cancelNativeNotification(REST_NOTIF_ID);
      setIsTestingCue(false);
      setRestRunning(false);
      setRestRemaining(0);
      setRestCompleted(false);
      return;
    }
    const bw = (task.workoutType || 'bodyweight') === 'bodyweight';
    const anyW = workoutSets.some((s) => String(s.weight ?? '').trim() !== '');
    setShowAddedWeight(!bw || anyW);
    // Reset only when switching task or opening modal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id, isEditing]);

  useEffect(
    () => () => {
      stopRestCompleteCue();
      cancelNativeNotification(REST_NOTIF_ID);
      setKeepScreenAwake('workout', false);
    },
    []
  );

  const restRemainingRef = useRef(restRemaining);
  restRemainingRef.current = restRemaining;

  const scheduleBackgroundRestAlarm = (targetEndsAtMs) => {
    if (!isAndroidWidgetAvailable() || targetEndsAtMs <= Date.now() + 500) return;
    const prefs = restCuePrefsRef.current;
    scheduleNativeNotification({
      id: REST_NOTIF_ID,
      title: '⏱ Rest complete!',
      body: task?.content ? `Time for your next set of ${task.content}` : 'Time for your next set',
      triggerAtMs: targetEndsAtMs + 250,
      channelId: 'dayboard_rest_timer',
      action: 'open',
      tab: 'workout',
      taskId: task?.id || '',
      vibrationMs: Math.round((prefs?.vibrationDurationSec || 0) * 1000),
      soundEnabled: (prefs?.soundDurationSec || 0) > 0,
    });
  };

  useEffect(() => {
    if (!restRunning) {
      window.clearInterval(timerRef.current);
      cancelNativeNotification(REST_NOTIF_ID);
      return;
    }
    // Wall-clock anchored so the rest timer stays accurate when the phone locks
    // or the tab is backgrounded (browsers throttle setInterval).
    const endsAtMs = Date.now() + restRemainingRef.current * 1000;
    endsAtMsRef.current = endsAtMs;
    scheduleBackgroundRestAlarm(endsAtMs);

    const tick = () => {
      const nowMs = Date.now();
      const left = Math.ceil((endsAtMsRef.current - nowMs) / 1000);
      if (left <= 0) {
        window.clearInterval(timerRef.current);
        cancelNativeNotification(REST_NOTIF_ID);
        setRestRemaining(0);
        setRestRunning(false);
        setRestCompleted(true);
        // If returning from background well after the native alarm already fired, avoid double-alerting.
        const alreadyFiredInBackground =
          isAndroidWidgetAvailable() && nowMs - endsAtMsRef.current > 2000;
        if (!alreadyFiredInBackground) {
          playRestCompleteCue(restCuePrefsRef.current);
        }
        return;
      }
      setRestRemaining(left);
    };
    timerRef.current = window.setInterval(tick, 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restRunning, restEpoch]);

  const startRestTimer = (seconds) => {
    stopRestCompleteCue();
    setIsTestingCue(false);
    unlockRestAudio();
    triggerHaptic('light');
    updateRestCuePrefs({ defaultRestSec: seconds });
    setRestDuration(seconds);
    setRestRemaining(seconds);
    restRemainingRef.current = seconds;
    setRestCompleted(false);
    setRestRunning(true);
    setRestEpoch((e) => e + 1);
  };

  const adjustRestTimer = (deltaSec) => {
    triggerHaptic('light');
    const baseRemaining = restRunning
      ? Math.max(0, Math.ceil((endsAtMsRef.current - Date.now()) / 1000))
      : restRemaining;
    const nextRemaining = Math.max(5, Math.min(600, baseRemaining + deltaSec));
    restRemainingRef.current = nextRemaining;
    setRestRemaining(nextRemaining);
    setRestDuration((prev) => Math.max(prev, nextRemaining));
    setRestCompleted(false);
    if (restRunning) {
      const nextEndsAt = Date.now() + nextRemaining * 1000;
      endsAtMsRef.current = nextEndsAt;
      scheduleBackgroundRestAlarm(nextEndsAt);
    }
  };

  const resetRestTimer = () => {
    stopRestCompleteCue();
    cancelNativeNotification(REST_NOTIF_ID);
    setIsTestingCue(false);
    setRestRunning(false);
    setRestRemaining(0);
    setRestCompleted(false);
  };

  const handleToggleTestCue = () => {
    if (isTestingCue) {
      stopRestCompleteCue();
      setIsTestingCue(false);
      return;
    }
    unlockRestAudio();
    setIsTestingCue(true);
    playRestCompleteCue(restCuePrefs, () => setIsTestingCue(false));
  };

  // Auto-save in-progress sets so accidental modal closes or app switches never lose mid-workout sets.
  useEffect(() => {
    if (!task || isEditing) return;
    const hasMeaningfulInput = workoutSets.some(
      (s) => s?.done || s?.warmup || String(s?.reps ?? '').trim() !== '' || String(s?.weight ?? '').trim() !== ''
    );
    if (hasMeaningfulInput) {
      saveWorkoutDraft(task.id, logDate, workoutSets, startedAt);
    }
  }, [task, logDate, isEditing, workoutSets, startedAt]);

  // Live "time since start" clock and per-set times for today's workout.
  const isTimed = !isEditing && Number.isFinite(startedAt) && startedAt > 0;
  const [clockMs, setClockMs] = useState(() => Date.now());
  useEffect(() => {
    if (!isTimed || !task) return undefined;
    setClockMs(Date.now());
    const id = window.setInterval(() => setClockMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isTimed, task]);
  const setDurations = useMemo(
    () => (isTimed ? getSetDurationsSec(workoutSets, startedAt) : []),
    [isTimed, workoutSets, startedAt]
  );

  const handleAddSet = () => {
    triggerHaptic('light');
    const prev = workoutSets[workoutSets.length - 1];
    setWorkoutSets((sets) => [
      ...sets,
      { weight: prev?.weight ?? '', reps: prev?.reps ?? '', done: false, warmup: false },
    ]);
  };

  const handleCopyLastSession = () => {
    if (!lastSessionLog?.setsData?.length) return;
    triggerHaptic('light');
    const copied = lastSessionLog.setsData.map((s) => ({
      weight: s.weight ?? '',
      reps: s.reps ?? '',
      done: false,
      warmup: Boolean(s.warmup),
    }));
    setWorkoutSets(copied);
    if (copied.some((s) => String(s.weight ?? '').trim() !== '')) {
      setShowAddedWeight(true);
    }
  };

  const handleClearSets = () => {
    triggerHaptic('light');
    if (task && !isEditing) {
      clearWorkoutDraft(task.id, logDate);
    }
    setWorkoutSets([{ weight: '', reps: '', done: false, warmup: false }]);
  };

  const handleStepReps = (sIdx, delta) => {
    triggerHaptic('light');
    setWorkoutSets((prev) =>
      prev.map((item, idx) => {
        if (idx !== sIdx) return item;
        const current = parseInt(item.reps, 10);
        const base = Number.isFinite(current) ? current : 0;
        const next = Math.max(1, base + delta);
        return { ...item, reps: String(next) };
      })
    );
  };

  const handleStepWeight = (sIdx, direction) => {
    triggerHaptic('light');
    setWorkoutSets((prev) =>
      prev.map((item, idx) => {
        if (idx !== sIdx) return item;
        const current = parseFloat(item.weight);
        const base = Number.isFinite(current) ? current : 0;
        const step = base >= 20 || (base === 0 && !isBodyweight) ? 2.5 : 1;
        const next = Math.max(0, Math.round((base + direction * step) * 10) / 10);
        return { ...item, weight: next === 0 ? '' : String(next) };
      })
    );
  };

  const handleToggleSetDone = (sIdx) => {
    const wasDone = Boolean(workoutSets[sIdx]?.done);
    const nextDone = !wasDone;
    triggerHaptic(nextDone ? 'success' : 'light');
    const tickedAt = Date.now();
    setWorkoutSets((prev) =>
      prev.map((item, idx) => {
        if (idx !== sIdx) return item;
        if (nextDone) return { ...item, done: true, doneAt: tickedAt };
        const { doneAt: _dropped, ...rest } = item;
        return { ...rest, done: false };
      })
    );
    if (nextDone && restCuePrefsRef.current.autoStartRest) {
      startRestTimer(restCuePrefsRef.current.defaultRestSec || 90);
    }
  };

  const handleToggleWarmup = (sIdx) => {
    triggerHaptic('light');
    setWorkoutSets((prev) =>
      prev.map((item, idx) => (idx === sIdx ? { ...item, warmup: !item.warmup } : item))
    );
  };

  const handleApplyPrevSet = (sIdx, prevSet) => {
    if (!prevSet) return;
    triggerHaptic('light');
    setWorkoutSets((prev) =>
      prev.map((item, idx) =>
        idx === sIdx
          ? { ...item, weight: prevSet.weight ?? '', reps: prevSet.reps ?? '' }
          : item
      )
    );
    if (String(prevSet.weight ?? '').trim() !== '') {
      setShowAddedWeight(true);
    }
  };

  const liveProgress = useMemo(
    () => evaluateLiveSetProgress(workoutSets, exerciseAnalysis, lastSessionLog),
    [workoutSets, exerciseAnalysis, lastSessionLog]
  );

  const overloadHint = useMemo(
    () => (!isEditing ? getNextOverloadSuggestion(lastSessionLog, isBodyweight) : ''),
    [isEditing, lastSessionLog, isBodyweight]
  );

  const effectivePlateTarget = useMemo(() => {
    const manual = parseFloat(plateTargetInput);
    if (Number.isFinite(manual) && manual > 0) return manual;
    if (liveProgress.maxWeight > 0) return liveProgress.maxWeight;
    return 60;
  }, [plateTargetInput, liveProgress.maxWeight]);

  const plateBreakdown = useMemo(
    () => calculatePlateBreakdown(effectivePlateTarget, plateBarKg),
    [effectivePlateTarget, plateBarKg]
  );

  const restProgressPct =
    restDuration > 0 && restRemaining > 0
      ? Math.min(100, Math.round(((restDuration - restRemaining) / restDuration) * 100))
      : restCompleted
        ? 100
        : 0;

  // Number working sets cleanly (1, 2, 3...) while warmups show "W"
  let workingCounter = 0;
  const setLabels = workoutSets.map((s) => {
    if (s?.warmup) return 'W';
    workingCounter += 1;
    return `Set ${workingCounter}`;
  });

  const hasLiveBadges =
    liveProgress.isNewWeightPR ||
    liveProgress.isNew1RMPR ||
    liveProgress.isNewRepsPR ||
    (liveProgress.volumeDelta !== null && liveProgress.volumeDelta !== 0) ||
    (liveProgress.repsDelta !== null && liveProgress.repsDelta !== 0);

  return (
    <ModalShell
      isOpen={Boolean(task)}
      onClose={onClose}
      ariaLabel={isEditing ? 'Edit workout log' : 'Log workout sets'}
      maxWidthClass="max-w-lg"
      cardClassName="max-h-[92vh] overflow-y-auto"
    >
      <div className="mb-3.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-teal font-bold block">
              {logDate ? `Workout · ${logDate}` : 'Workout'} · {isBodyweight ? 'Bodyweight' : 'Weighted'}
            </span>
            {draftRestored && !isEditing && (
              <span className="rounded-full bg-amber-soft border border-amber/30 px-2 py-0.5 text-[9.5px] font-mono font-bold text-amber-dark">
                Draft restored
              </span>
            )}
          </div>
          {isBodyweight && (
            <button
              type="button"
              onClick={() => setShowAddedWeight((prev) => !prev)}
              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold border transition ${
                showAddedWeight
                  ? 'bg-teal-soft text-teal-dark border-teal/30'
                  : 'bg-mist text-ink-soft border-line hover:text-ink'
              }`}
            >
              {showAddedWeight ? 'Hide added wt' : '+ Added weight'}
            </button>
          )}
        </div>
        <h3 className="font-display font-bold text-lg text-ink m-0 mt-0.5">
          {isEditing ? `Edit Log: ${task?.content || ''}` : `Log Sets: ${task?.content || ''}`}
        </h3>
        {overloadHint ? (
          <p className="text-[11.5px] text-teal-dark font-medium mt-1 m-0">
            🎯 {overloadHint}
          </p>
        ) : (
          <p className="text-xs text-ink-faint mt-1 m-0">
            Tap ✓ after each set to check it off and start your rest timer.
          </p>
        )}
      </div>

      {/* Live PR & Overload Delta Strip */}
      {!isEditing && hasLiveBadges && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {liveProgress.isNewWeightPR && (
            <span className="rounded-full bg-amber-soft border border-amber/40 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-amber-dark">
              🏆 New Weight PR ({liveProgress.maxWeight}kg)
            </span>
          )}
          {liveProgress.isNew1RMPR && (
            <span className="rounded-full bg-violet-soft border border-violet/30 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-violet">
              ⚡ New Est. 1RM ({liveProgress.bestEst1RM}kg)
            </span>
          )}
          {!liveProgress.isNewWeightPR && !liveProgress.isNew1RMPR && liveProgress.isNewRepsPR && (
            <span className="rounded-full bg-amber-soft border border-amber/40 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-amber-dark">
              🏆 New Reps PR ({liveProgress.totalReps}r)
            </span>
          )}
          {liveProgress.volumeDelta !== null && liveProgress.volumeDelta !== 0 ? (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${
                liveProgress.volumeDelta > 0
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-mist text-ink-soft border-line'
              }`}
            >
              {liveProgress.volumeDelta > 0 ? '🔥 +' : ''}
              {liveProgress.volumeDelta.toLocaleString()} kg vs last
            </span>
          ) : (
            liveProgress.repsDelta !== null &&
            liveProgress.repsDelta !== 0 && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${
                  liveProgress.repsDelta > 0
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-mist text-ink-soft border-line'
                }`}
              >
                {liveProgress.repsDelta > 0 ? '🔥 +' : ''}
                {liveProgress.repsDelta} reps vs last
              </span>
            )
          )}
        </div>
      )}

      {!isEditing && lastSessionLog && (
        <div className="mb-3.5 rounded-2xl border border-teal/25 bg-teal-soft/30 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono text-[10.5px] font-bold text-teal-dark uppercase tracking-wider">
              Last time · {lastSessionLog.date}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyLastSession}
                className="rounded-lg bg-paper border border-teal/25 px-2 py-0.5 text-[10.5px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition"
              >
                Copy last
              </button>
              <button
                type="button"
                onClick={handleClearSets}
                className="rounded-lg bg-paper border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft hover:text-ink transition"
              >
                Clear
              </button>
            </div>
          </div>
          <p className="text-xs font-mono text-ink-soft m-0 truncate">
            {formatSetsSummary(lastSessionLog.setsData)}
          </p>
        </div>
      )}

      {/* Built-in Rest Timer & Gym Tools */}
      <div className="mb-4 rounded-2xl border border-line bg-mist/45 px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-soft">
              ⏱ Rest
            </span>
            <button
              type="button"
              onClick={() => setShowCueSettings((prev) => !prev)}
              className={`rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${
                showCueSettings
                  ? 'bg-teal-soft text-teal-dark border-teal/35'
                  : 'bg-paper text-ink-soft border-line hover:text-ink'
              }`}
              title="Configure rest sound, vibration & auto-start"
            >
              🔔 {restCuePrefs.soundDurationSec === 0 ? 'Mute' : `${restCuePrefs.soundDurationSec}s`} · 📳{' '}
              {restCuePrefs.vibrationDurationSec === 0 ? 'Off' : `${restCuePrefs.vibrationDurationSec}s`}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                updateRestCuePrefs({ keepScreenAwake: !restCuePrefs.keepScreenAwake });
              }}
              className={`rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${
                restCuePrefs.keepScreenAwake
                  ? 'bg-amber-soft text-amber-dark border-amber/35'
                  : 'bg-paper text-ink-faint border-line hover:text-ink'
              }`}
              title="Keep phone screen awake while logging workout"
            >
              ☀ {restCuePrefs.keepScreenAwake ? 'Awake' : 'Sleep OK'}
            </button>
            {showAddedWeight && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowPlateCalc((prev) => !prev);
                }}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${
                  showPlateCalc
                    ? 'bg-violet-soft text-violet border-violet/35'
                    : 'bg-paper text-ink-soft border-line hover:text-ink'
                }`}
                title="Barbell plate loading calculator"
              >
                🏋️ Plates
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            {REST_PRESETS_SEC.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startRestTimer(sec)}
                className={`rounded-lg px-2 py-1 text-[11px] font-mono font-semibold border transition active:scale-95 ${
                  restRunning && restDuration === sec
                    ? 'bg-teal text-white border-teal'
                    : 'bg-paper text-ink-soft border-line hover:border-teal/40 hover:text-teal-dark'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        {showPlateCalc && showAddedWeight && (
          <div className="mt-2.5 pt-2.5 border-t border-line/70 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-ink-soft">Target kg</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  value={plateTargetInput}
                  placeholder={String(liveProgress.maxWeight || 60)}
                  onChange={(e) => setPlateTargetInput(e.target.value)}
                  className="w-20 rounded-lg border border-line bg-paper px-2 py-0.5 text-xs font-mono text-ink focus:outline-none focus:border-violet"
                />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10.5px] text-ink-faint">Bar:</span>
                {BAR_WEIGHT_OPTIONS_KG.map((barKg) => (
                  <button
                    key={barKg}
                    type="button"
                    onClick={() => setPlateBarKg(barKg)}
                    className={`rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${
                      plateBarKg === barKg
                        ? 'bg-violet text-white border-violet'
                        : 'bg-paper text-ink-soft border-line hover:border-violet/40'
                    }`}
                  >
                    {barKg === 0 ? 'None' : `${barKg}kg`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap bg-paper/80 rounded-xl border border-line/70 px-2.5 py-2">
              {plateBreakdown.isBarOnly ? (
                <span className="text-[11px] font-mono text-ink-soft">
                  {plateBarKg > 0 ? `Empty ${plateBarKg}kg bar (no plates needed)` : 'Enter target weight > 0'}
                </span>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10.5px] font-mono font-bold text-ink-faint uppercase">Per side:</span>
                  {plateBreakdown.perSide.map(({ plate, count }) => (
                    <span
                      key={plate}
                      className="rounded-lg bg-violet-soft/80 border border-violet/25 px-2 py-0.5 text-[11px] font-mono font-bold text-violet"
                    >
                      {plate}kg{count > 1 ? ` ×${count}` : ''}
                    </span>
                  ))}
                </div>
              )}
              <span className="text-[10.5px] font-mono text-ink-faint">
                Total: <strong className="text-ink">{plateBreakdown.loadedWeight}kg</strong>
                {plateBreakdown.remainder > 0 ? ` (-${plateBreakdown.remainder}kg)` : ''}
              </span>
            </div>
          </div>
        )}

        {showCueSettings && (
          <div className="mt-2.5 pt-2.5 border-t border-line/70 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-ink-soft">Sound duration</span>
              <div className="flex items-center gap-1 flex-wrap">
                {SOUND_DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.sec}
                    type="button"
                    onClick={() => updateRestCuePrefs({ soundDurationSec: opt.sec })}
                    className={`rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${
                      restCuePrefs.soundDurationSec === opt.sec
                        ? 'bg-teal text-white border-teal'
                        : 'bg-paper text-ink-soft border-line hover:border-teal/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-ink-soft">Vibration duration</span>
              <div className="flex items-center gap-1 flex-wrap">
                {VIBRATION_DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.sec}
                    type="button"
                    onClick={() => updateRestCuePrefs({ vibrationDurationSec: opt.sec })}
                    className={`rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${
                      restCuePrefs.vibrationDurationSec === opt.sec
                        ? 'bg-teal text-white border-teal'
                        : 'bg-paper text-ink-soft border-line hover:border-teal/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
              <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-ink-soft cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(restCuePrefs.autoStartRest)}
                  onChange={(e) => {
                    triggerHaptic('light');
                    updateRestCuePrefs({ autoStartRest: e.target.checked });
                  }}
                  className="rounded accent-teal"
                />
                Auto-start ({restCuePrefs.defaultRestSec}s) when ticking a set ✓
              </label>

              <button
                type="button"
                onClick={handleToggleTestCue}
                disabled={
                  !isTestingCue &&
                  restCuePrefs.soundDurationSec === 0 &&
                  restCuePrefs.vibrationDurationSec === 0
                }
                className="rounded-lg bg-paper border border-teal/35 px-2.5 py-1 text-[10.5px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition disabled:opacity-40"
              >
                {isTestingCue ? 'Stop preview' : 'Test alert'}
              </button>
            </div>
          </div>
        )}

        {(restRemaining > 0 || restCompleted) && (
          <div className="mt-2.5 pt-2 border-t border-line/70">
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <span
                className={`font-mono text-base font-extrabold ${
                  restCompleted ? 'text-emerald-600' : 'text-teal-dark'
                }`}
              >
                {restCompleted ? '✓ Rest complete!' : formatTimer(restRemaining)}
              </span>
              <div className="flex items-center gap-1">
                {!restCompleted && (
                  <>
                    <button
                      type="button"
                      onClick={() => adjustRestTimer(-15)}
                      className="rounded-lg bg-paper border border-line px-2 py-1 text-[11px] font-mono font-semibold text-ink-soft hover:text-ink active:scale-95 transition"
                      title="Subtract 15 seconds"
                    >
                      -15s
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustRestTimer(15)}
                      className="rounded-lg bg-paper border border-line px-2 py-1 text-[11px] font-mono font-semibold text-ink-soft hover:text-ink active:scale-95 transition"
                      title="Add 15 seconds"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setRestRunning((r) => !r);
                      }}
                      className="rounded-lg bg-paper border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-mist transition"
                    >
                      {restRunning ? 'Pause' : 'Resume'}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={resetRestTimer}
                  className="rounded-lg bg-paper border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition"
                >
                  Reset
                </button>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-line/70 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  restCompleted ? 'bg-emerald-500' : 'bg-teal'
                }`}
                style={{ width: `${restProgressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-2.5">
        {workoutSets.map((set, sIdx) => {
          const prevSet = !isEditing ? lastSessionLog?.setsData?.[sIdx] : null;
          const isDone = Boolean(set.done);
          const isWarmup = Boolean(set.warmup);

          return (
            <div
              key={sIdx}
              className={`rounded-2xl border p-2.5 transition-all ${
                isDone
                  ? 'border-emerald-300/80 bg-emerald-50/35'
                  : isWarmup
                    ? 'border-amber/35 bg-amber-soft/20'
                    : 'border-line/80 bg-mist/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleWarmup(sIdx)}
                    className={`rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-bold border transition active:scale-95 ${
                      isWarmup
                        ? 'bg-amber-soft text-amber-dark border-amber/40'
                        : isDone
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-paper text-ink-soft border-line hover:border-teal/40'
                    }`}
                    title="Tap to toggle Warmup (W) vs Working set"
                  >
                    {isWarmup ? 'W · Warmup' : setLabels[sIdx]}
                  </button>
                  {prevSet && (
                    <button
                      type="button"
                      onClick={() => handleApplyPrevSet(sIdx, prevSet)}
                      className="text-[10.5px] font-mono text-ink-faint hover:text-teal-dark truncate transition"
                      title="Tap to fill previous set values"
                    >
                      Prev: {prevSet.weight ? `${prevSet.weight}kg × ` : ''}{prevSet.reps}r
                    </button>
                  )}
                </div>
                {workoutSets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setWorkoutSets((prev) => prev.filter((_, i) => i !== sIdx));
                    }}
                    className="text-ink-faint hover:text-coral font-bold text-xs px-1.5 py-0.5 rounded-lg transition flex-none"
                    aria-label={`Remove set ${sIdx + 1}`}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 min-w-0">
                {showAddedWeight && (
                  <div className="flex items-center flex-1 min-w-0 rounded-xl border border-line bg-paper overflow-hidden focus-within:border-teal">
                    <button
                      type="button"
                      onClick={() => handleStepWeight(sIdx, -1)}
                      className="w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition"
                      aria-label={`Decrease weight for set ${sIdx + 1}`}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      placeholder="kg"
                      value={set.weight}
                      onChange={(e) => {
                        setWorkoutSets((prev) =>
                          prev.map((item, idx) => (idx === sIdx ? { ...item, weight: e.target.value } : item))
                        );
                      }}
                      className="w-full min-w-0 bg-transparent px-1 py-2 text-center font-mono font-semibold text-base sm:text-sm text-ink focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleStepWeight(sIdx, 1)}
                      className="w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition"
                      aria-label={`Increase weight for set ${sIdx + 1}`}
                    >
                      +
                    </button>
                  </div>
                )}

                <div className="flex items-center flex-1 min-w-0 rounded-xl border border-line bg-paper overflow-hidden focus-within:border-teal">
                  <button
                    type="button"
                    onClick={() => handleStepReps(sIdx, -1)}
                    className="w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition"
                    aria-label={`Decrease reps for set ${sIdx + 1}`}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    placeholder="Reps"
                    value={set.reps}
                    onChange={(e) => {
                      setWorkoutSets((prev) =>
                        prev.map((item, idx) => (idx === sIdx ? { ...item, reps: e.target.value } : item))
                      );
                    }}
                    className="w-full min-w-0 bg-transparent px-1 py-2 text-center font-mono font-semibold text-base sm:text-sm text-ink focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleStepReps(sIdx, 1)}
                    className="w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition"
                    aria-label={`Increase reps for set ${sIdx + 1}`}
                  >
                    +
                  </button>
                </div>

                {isTimed && isDone && setDurations[sIdx] != null && (
                  <span
                    className="flex-none font-mono text-[10.5px] font-semibold text-emerald-700"
                    title="Time for this set (since the previous set, including rest)"
                  >
                    ⏱ {formatDurationClock(setDurations[sIdx])}
                  </span>
                )}
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => handleToggleSetDone(sIdx)}
                    aria-pressed={isDone}
                    aria-label={isDone ? `Uncheck set ${sIdx + 1}` : `Complete set ${sIdx + 1} and start rest`}
                    title={isDone ? 'Set done' : 'Mark set done (starts rest timer)'}
                    className={`w-10 h-10 rounded-xl border font-bold text-base flex items-center justify-center flex-none transition active:scale-90 ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                        : 'bg-paper border-line text-ink-faint hover:border-teal hover:text-teal'
                    }`}
                  >
                    ✓
                  </button>
                )}
              </div>
            </div>
          );
        })}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleAddSet}
            className="text-xs font-semibold text-teal hover:underline py-1 text-left"
          >
            + Add another set
          </button>
          <span className="font-mono text-[11px] text-ink-faint">
            {isTimed ? `⏱ ${formatDurationClock((clockMs - startedAt) / 1000)} · ` : ''}
            {!isEditing && liveProgress.completedSetsCount > 0
              ? `${liveProgress.completedSetsCount}/${liveProgress.totalSetsCount} ✓ · `
              : ''}
            {liveProgress.workingSetsCount} {liveProgress.workingSetsCount === 1 ? 'set' : 'sets'} ·{' '}
            {liveProgress.totalReps} reps
            {liveProgress.totalVolume > 0 ? ` · ${liveProgress.totalVolume.toLocaleString()} kg` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-line mt-1 flex-wrap sm:flex-nowrap">
          {isEditing && onDeleteLog && (
            <button
              type="button"
              onClick={onDeleteLog}
              className="px-3.5 py-2.5 bg-coral-soft text-coral hover:bg-coral hover:text-white rounded-xl text-xs font-semibold active:scale-95 transition"
            >
              Delete log
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-mist text-ink-soft hover:text-ink rounded-xl text-sm font-semibold active:scale-95 transition"
          >
            Cancel
          </button>
          {!isEditing && nextExerciseTask && onSaveAndNext ? (
            <>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-teal-soft text-teal-dark border border-teal/30 hover:bg-teal/15 rounded-xl text-sm font-semibold active:scale-95 transition"
              >
                Save
              </button>
              <button
                type="button"
                onClick={(e) => onSaveAndNext(e, nextExerciseTask)}
                className="flex-[1.3] py-2.5 px-3 bg-teal text-white rounded-xl text-sm font-semibold active:scale-95 transition shadow-xs truncate"
                title={`Save and jump straight to ${nextExerciseTask.content}`}
              >
                Save &amp; Next →
              </button>
            </>
          ) : (
            <button
              type="submit"
              className="flex-1 py-2.5 bg-teal text-white rounded-xl text-sm font-semibold active:scale-95 transition"
            >
              {isEditing ? 'Save Changes' : 'Save Workout'}
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}

const QUICK_HOUR_PRESETS = [
  { label: '15m', hours: 0.25 },
  { label: '30m', hours: 0.5 },
  { label: '45m', hours: 0.75 },
  { label: '1h', hours: 1 },
  { label: '1.5h', hours: 1.5 },
  { label: '2h', hours: 2 },
];

export function HabitLogModal({
  task,
  logDate = '',
  setLogDate,
  loggedHours,
  setLoggedHours,
  markCompleteToday = true,
  setMarkCompleteToday,
  isEditing = false,
  todayStr = '',
  onSubmit,
  onDeleteLog,
  onClose,
}) {
  const [unit, setUnit] = useState('hours'); // 'hours' | 'minutes'
  const numericHours = parseFloat(loggedHours) || 0;
  const displayMinutes = numericHours > 0 ? Math.round(numericHours * 60) : '';

  useEffect(() => {
    if (!task) setUnit('hours');
  }, [task]);

  const handleMinutesChange = (rawVal) => {
    if (rawVal === '') {
      setLoggedHours('');
      return;
    }
    const mins = parseFloat(rawVal);
    if (!Number.isFinite(mins) || mins < 0) return;
    const hrs = Math.round((mins / 60) * 100) / 100;
    setLoggedHours(String(hrs));
  };

  const isLoggingToday = !todayStr || !logDate || logDate === todayStr;

  return (
    <ModalShell
      isOpen={Boolean(task)}
      onClose={onClose}
      ariaLabel={isEditing ? 'Edit skill session' : 'Log skill or habit session'}
      maxWidthClass="max-w-md"
    >
      <div className="flex justify-between items-start gap-3 pb-3.5 mb-4 border-b border-line">
        <div className="min-w-0">
          <span className="font-mono text-[10px] uppercase tracking-widest text-purple-600 font-bold block">
            {isEditing ? 'Edit Skill Session' : 'Skill / Habit Session'}
          </span>
          <h3 className="font-display font-bold text-lg text-ink m-0 truncate">
            {task?.content || 'Log Skill Hours'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none"
          aria-label="Close skill log modal"
        >
          ✕
        </button>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-xs text-ink-soft uppercase tracking-wider">
            Quick duration
          </span>
          <div className="inline-flex rounded-xl bg-mist p-0.5 border border-line/80 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setUnit('hours')}
              className={`px-2.5 py-1 rounded-lg transition ${
                unit === 'hours' ? 'bg-paper text-purple-700 shadow-2xs' : 'text-ink-soft'
              }`}
            >
              Hours
            </button>
            <button
              type="button"
              onClick={() => setUnit('minutes')}
              className={`px-2.5 py-1 rounded-lg transition ${
                unit === 'minutes' ? 'bg-paper text-purple-700 shadow-2xs' : 'text-ink-soft'
              }`}
            >
              Minutes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {QUICK_HOUR_PRESETS.map((preset) => {
            const active = Math.abs(numericHours - preset.hours) < 0.005;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setLoggedHours(String(preset.hours))}
                className={`rounded-xl border py-1.5 text-xs font-mono font-semibold transition active:scale-95 ${
                  active
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-mist/60 text-ink-soft border-line hover:border-purple-300 hover:text-purple-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
              {unit === 'hours' ? 'Duration (Hours)' : 'Duration (Minutes)'}
            </label>
            {unit === 'hours' ? (
              <input
                type="number"
                inputMode="decimal"
                step="0.05"
                min="0.05"
                placeholder="e.g. 0.25 or 1.5"
                value={loggedHours}
                onChange={(e) => setLoggedHours(e.target.value)}
                className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper"
                required
              />
            ) : (
              <input
                type="number"
                inputMode="numeric"
                step="1"
                min="1"
                placeholder="e.g. 25"
                value={displayMinutes}
                onChange={(e) => handleMinutesChange(e.target.value)}
                className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper"
                required
              />
            )}
            {numericHours > 0 && (
              <span className="mt-1 block font-mono text-[10.5px] text-ink-faint">
                = {numericHours}h ({Math.round(numericHours * 60)} min · +{Math.round(numericHours * 25)} XP)
              </span>
            )}
          </div>

          {setLogDate && (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Session Date
              </label>
              <input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper"
                required
              />
            </div>
          )}
        </div>

        {!isEditing && isLoggingToday && setMarkCompleteToday && (
          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-xs text-ink-soft cursor-pointer">
            <input
              type="checkbox"
              checked={markCompleteToday}
              onChange={(e) => setMarkCompleteToday(e.target.checked)}
              className="h-4 w-4 accent-purple-600 rounded"
            />
            <span>
              Mark skill completed for today{' '}
              <span className="text-ink-faint">(uncheck to log multiple sessions today)</span>
            </span>
          </label>
        )}

        <div className="flex items-center gap-2 pt-3 border-t border-line">
          {isEditing && onDeleteLog && (
            <button
              type="button"
              onClick={onDeleteLog}
              className="px-3.5 py-2.5 bg-coral-soft text-coral hover:bg-coral hover:text-white rounded-xl text-xs font-semibold active:scale-95 transition"
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold active:scale-95 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 active:scale-95 transition"
          >
            {isEditing ? 'Save Changes' : 'Save Session'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function HabitHistoryModal({
  task,
  onEditLog,
  onDeleteLog,
  onAddPastLog,
  onClose,
}) {
  const logs = useMemo(() => {
    if (!task) return [];
    return (task.habitLogs || [])
      .map((entry, originalIndex) => ({ ...entry, originalIndex }))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.originalIndex - a.originalIndex);
  }, [task]);

  const totalHours = logs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
  const targetHours = parseFloat(task?.targetHours) || 0;

  return (
    <ModalShell
      isOpen={Boolean(task)}
      onClose={onClose}
      ariaLabel={task ? `${task.content} session history` : 'Skill history'}
      maxWidthClass="max-w-lg"
      cardClassName="max-h-[85vh] overflow-y-auto"
    >
      {task && (
        <>
          <div className="flex justify-between items-start gap-3 pb-3.5 mb-4 border-b border-line">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-purple-600 font-bold block">
                Skill Practice History
              </span>
              <h3 className="font-display font-bold text-xl text-ink m-0 truncate">{task.content}</h3>
              <p className="text-xs font-mono text-ink-faint mt-0.5 m-0">
                {Math.round(totalHours * 100) / 100}h logged across {logs.length}{' '}
                {logs.length === 1 ? 'session' : 'sessions'}
                {targetHours > 0 ? ` · Target ${targetHours}h` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none"
              aria-label="Close skill history"
            >
              ✕
            </button>
          </div>

          {onAddPastLog && (
            <button
              type="button"
              onClick={() => onAddPastLog(task)}
              className="w-full mb-4 py-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 font-semibold text-xs hover:bg-purple-600 hover:text-white transition active:scale-95"
            >
              + Log / Backfill a Session
            </button>
          )}

          {logs.length === 0 ? (
            <div className="py-12 text-center text-ink-faint text-sm">
              No sessions logged for this skill yet.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {logs.map((entry) => {
                const hrs = Number(entry.hours) || 0;
                const mins = Math.round(hrs * 60);
                return (
                  <div
                    key={`${entry.date}-${entry.originalIndex}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-mist/40 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-ink block">
                        📅 {entry.date || 'Undated'}
                      </span>
                      <span className="font-mono text-[11px] text-purple-700 font-semibold">
                        {hrs}h ({mins} min)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-none">
                      <button
                        type="button"
                        onClick={() => onEditLog?.(task, entry, entry.originalIndex)}
                        className="px-2.5 py-1.5 rounded-xl bg-paper border border-line text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLog?.(task, entry.originalIndex)}
                        className="px-2.5 py-1.5 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white text-xs font-semibold transition active:scale-95"
                        aria-label={`Delete session on ${entry.date}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 mt-4 border-t border-line text-right">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition active:scale-95"
            >
              Close
            </button>
          </div>
        </>
      )}
    </ModalShell>
  );
}
