import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Download,
  Dumbbell,
  Pencil,
  Plus,
  Scale,
  Settings2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import ModalShell from './ModalShell';
import BodyCompare from './BodyCompare';
import BodyFigure from './BodyFigure';
import BodyQuickLog from './BodyQuickLog';
import { DeltaPill, TONE_CLASS, fmtDate, fmtShort } from './bodyShared';
import { formatLocalDate } from '../utils/dateUtils';
import { getWorkoutLogDates } from '../utils/workoutUtils';
import {
  BODY_METRICS,
  CHART_RANGES,
  CHECKIN_CADENCES,
  bodyEntryDocId,
  bodySettingsDocId,
  buildBodyCsv,
  buildBodyEntryDoc,
  buildBodySummaryText,
  buildChartGeometry,
  countWorkoutsBetween,
  detectBodyMilestones,
  filterSeriesByRange,
  findNearestPointIndex,
  formatSigned,
  fromDisplayValue,
  getChangeTone,
  getCheckinStatus,
  getGoalProgress,
  getLatestChange,
  getMetricDef,
  getMetricSeries,
  getSeriesStats,
  getStepSize,
  getUnitLabel,
  rollingAverage,
  round,
  sparklinePath,
  splitBodyDocs,
  toDisplayValue,
} from '../utils/bodyMetricsUtils';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const QUICK_KEYS = ['weightKg', 'waistCm'];

const CHART_CSS = `
.body-chart-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: body-chart-draw 900ms ease-out forwards; }
.body-chart-fade { opacity: 0; animation: body-chart-fade 700ms 250ms ease-out forwards; }
@keyframes body-chart-draw { to { stroke-dashoffset: 0; } }
@keyframes body-chart-fade { to { opacity: 1; } }
[data-motion='off'] .body-confetti { display: none; }
@media (prefers-reduced-motion: reduce) { .body-chart-draw, .body-chart-fade { animation: none; stroke-dashoffset: 0; opacity: 1; } }
`;

const CONFETTI = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const reach = 70 + (i % 4) * 28;
  return {
    '--tx': `${Math.round(Math.cos(angle) * reach * 1.6)}px`,
    '--ty': `${Math.round(Math.sin(angle) * reach * 0.6)}px`,
    '--rot': `${(i % 2 ? 1 : -1) * (120 + i * 12)}deg`,
    backgroundColor: `var(--color-${['teal', 'amber', 'coral', 'violet'][i % 4]})`,
    animationDelay: `${(i % 5) * 40}ms`,
  };
});
const MILESTONE_EMOJI = { goal: '🎯', lowest: '🏅', highest: '💪', streak: '🔥' };

// The page card is a containing block for `position: fixed` (transform + backdrop filter), so overlays
// have to render outside it. `.dayboard-root` keeps the light/dark theme colours.
const inOverlay = (node) =>
  createPortal(<div className="font-body text-ink antialiased">{node}</div>, document.querySelector('.dayboard-root') || document.body);

function MilestoneBanner({ milestones, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <div ref={ref} role="status" className="scroll-my-20 relative overflow-hidden rounded-2xl border border-teal/40 bg-teal-soft pl-4 pr-11 py-3.5">
      <div className="body-confetti pointer-events-none absolute inset-0" aria-hidden="true">
        {CONFETTI.map((style, i) => <span key={i} className="confetti-piece" style={style} />)}
      </div>
      <p className="font-display text-base font-extrabold text-ink">Nice work!</p>
      <ul className="mt-0.5 space-y-0.5">
        {milestones.map((m) => (
          <li key={`${m.type}-${m.key || ''}`} className="text-sm font-semibold text-teal-dark">{MILESTONE_EMOJI[m.type]} {m.text}</li>
        ))}
      </ul>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="absolute right-2 top-2 w-8 h-8 rounded-full text-teal-dark hover:bg-paper/60 cursor-pointer">✕</button>
    </div>
  );
}

function MetricCard({ def, entries, settings, selected, onSelect }) {
  const latest = getLatestChange(entries, def.key);
  const series = getMetricSeries(entries, def.key).slice(-12);
  const unit = getUnitLabel(def.unitType, settings);
  const goal = settings.goals[def.key];
  const progress = latest && goal ? getGoalProgress(latest.first.value, latest.value, goal) : null;

  if (!latest) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className="text-left rounded-2xl border border-dashed border-line p-3.5 hover:border-teal hover:bg-teal-soft/40 transition cursor-pointer min-h-[112px] flex flex-col justify-between"
      >
        <span className="text-xs font-semibold text-ink-faint">{def.emoji} {def.label}</span>
        <span className="text-xs font-semibold text-teal-dark">+ Add first</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`text-left rounded-2xl border p-3.5 transition cursor-pointer min-h-[112px] flex flex-col gap-1.5 active:scale-[0.98] ${
        selected ? 'border-teal bg-teal-soft/50 shadow-sm ring-2 ring-teal/25' : 'border-line bg-paper hover:border-teal/60 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-soft truncate">{def.emoji} {def.label}</span>
        {series.length > 1 && (
          <svg width="40" height="20" viewBox="0 0 40 20" className="flex-none overflow-visible" aria-hidden="true">
            <path d={sparklinePath(series, 40, 20)} fill="none" stroke="var(--color-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-2xl font-extrabold text-ink tabular-nums">{toDisplayValue(latest.value, def.unitType, settings)}</span>
        <span className="text-xs font-semibold text-ink-faint">{unit}</span>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {Number.isFinite(latest.delta) ? (
          <DeltaPill metricKey={def.key} delta={latest.delta} value={latest.value} goal={goal} settings={settings} />
        ) : (
          <span className="text-[11px] text-ink-faint">first entry</span>
        )}
        <span className="text-[10px] text-ink-faint">{fmtShort(latest.date)}</span>
      </div>
      {progress !== null && (
        <div className="mt-0.5" title={`Goal ${toDisplayValue(goal, def.unitType, settings)} ${unit}`}>
          <div className="h-1.5 rounded-full bg-mist overflow-hidden">
            <div className="h-full rounded-full bg-teal transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-[10px] text-ink-faint">{progress}% to goal</span>
        </div>
      )}
    </button>
  );
}

function TrendChart({ metricKey, entries, settings, range, todayStr, workoutDates }) {
  const def = getMetricDef(metricKey);
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [hoverIdx, setHoverIdx] = useState(-1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = width < 420 ? 200 : 240;
  const fullSeries = getMetricSeries(entries, metricKey);
  const series = filterSeriesByRange(fullSeries, range, todayStr).map((p) => ({
    ...p,
    value: toDisplayValue(p.value, def.unitType, settings),
  }));
  const goalRaw = settings.goals[metricKey];
  const goal = Number.isFinite(goalRaw) ? toDisplayValue(goalRaw, def.unitType, settings) : null;
  const trend = metricKey === 'weightKg' && series.length >= 4 ? rollingAverage(series, 7) : null;
  const geo = buildChartGeometry(series, { width, height, padX: 38, includeValues: goal !== null ? [goal] : [] });
  const stats = getSeriesStats(series);
  const unit = getUnitLabel(def.unitType, settings);

  useEffect(() => setHoverIdx(-1), [metricKey, range]);

  if (!geo) {
    return (
      <div ref={wrapRef} className="h-[200px] flex flex-col items-center justify-center text-center text-sm text-ink-faint rounded-2xl bg-mist/60">
        <span className="text-3xl mb-2">{def.emoji}</span>
        No {def.label.toLowerCase()} entries in this range yet.
      </div>
    );
  }

  const active = hoverIdx >= 0 ? geo.points[hoverIdx] : geo.points[geo.points.length - 1];
  const activeIdx = hoverIdx >= 0 ? hoverIdx : geo.points.length - 1;
  const prev = activeIdx > 0 ? geo.points[activeIdx - 1] : null;
  const workoutsBefore = prev ? countWorkoutsBetween(workoutDates, prev.date, active.date) : null;

  const pickFromEvent = (clientX) => {
    const svg = wrapRef.current?.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * geo.width;
    setHoverIdx(findNearestPointIndex(geo.points, x));
  };

  const tipLeft = Math.min(Math.max(active.x, 80), geo.width - 80);
  const gradId = `body-grad-${metricKey}`;

  return (
    <div ref={wrapRef} className="relative select-none">
      <div
        className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl bg-ink text-paper px-3 py-2 shadow-lg text-xs whitespace-nowrap transition-[left] duration-150"
        style={{ left: tipLeft, top: 0 }}
      >
        <div className="font-bold text-sm tabular-nums">{active.value} {unit}</div>
        <div className="opacity-80">{fmtDate(active.date)}</div>
        {prev && (
          <div className="opacity-80">
            {formatSigned(active.value - prev.value)} {unit} since {fmtShort(prev.date)}
            {workoutDates && ` · ${workoutsBefore} workout${workoutsBefore === 1 ? '' : 's'}`}
          </div>
        )}
      </div>
      <svg
        viewBox={`0 0 ${geo.width} ${geo.height}`}
        width="100%"
        height={geo.height}
        className="mt-16 touch-none overflow-visible"
        role="img"
        aria-label={`${def.label} trend`}
        onPointerMove={(e) => pickFromEvent(e.clientX)}
        onPointerDown={(e) => pickFromEvent(e.clientX)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHoverIdx(-1);
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-teal)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-teal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {geo.yTicks.map((t) => (
          <g key={t.y}>
            <line x1={geo.padX} x2={geo.width - geo.padX} y1={t.y} y2={t.y} stroke="var(--color-line)" strokeDasharray="3 4" />
            <text x={geo.padX - 6} y={t.y + 3.5} textAnchor="end" fontSize="10" fill="var(--color-ink-faint)">{t.value}</text>
          </g>
        ))}
        {goal !== null && (
          <g>
            <line x1={geo.padX} x2={geo.width - geo.padX} y1={geo.yForValue(goal)} y2={geo.yForValue(goal)} stroke="var(--color-amber)" strokeWidth="1.5" strokeDasharray="6 5" />
            <text x={geo.width - geo.padX} y={geo.yForValue(goal) - 5} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--color-amber-dark)">Goal {goal}</text>
          </g>
        )}
        {geo.areaPath && <path d={geo.areaPath} fill={`url(#${gradId})`} className="body-chart-fade" />}
        {trend && (
          <path d={geo.pathFor(trend)} fill="none" stroke="var(--color-violet)" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
        )}
        <path
          key={`${metricKey}-${range}`}
          d={geo.linePath}
          fill="none"
          stroke="var(--color-teal)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          className="body-chart-draw"
        />
        <line x1={active.x} x2={active.x} y1={12} y2={geo.baseY} stroke="var(--color-ink-faint)" strokeOpacity="0.5" strokeDasharray="2 3" />
        {geo.points.map((p, i) => (
          <circle
            key={p.date}
            cx={p.x}
            cy={p.y}
            r={i === activeIdx ? 6 : geo.points.length > 40 ? 0 : 3.2}
            fill={i === activeIdx ? 'var(--color-teal)' : 'var(--color-paper)'}
            stroke="var(--color-teal)"
            strokeWidth="2"
            style={{ transition: 'r 120ms ease' }}
          />
        ))}
        <text x={geo.padX} y={geo.height - 6} fontSize="10" fill="var(--color-ink-faint)">{fmtShort(series[0].date)}</text>
        {series.length > 1 && (
          <text x={geo.width - geo.padX} y={geo.height - 6} textAnchor="end" fontSize="10" fill="var(--color-ink-faint)">{fmtShort(series[series.length - 1].date)}</text>
        )}
      </svg>
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          {[
            ['Change', stats.count > 1 ? `${formatSigned(stats.change)} ${unit}` : '—'],
            ['Lowest', `${stats.min.value} ${unit}`, fmtShort(stats.min.date)],
            ['Highest', `${stats.max.value} ${unit}`, fmtShort(stats.max.date)],
            ['Check-ins', String(stats.count)],
          ].map(([label, value, sub]) => (
            <div key={label} className="rounded-xl bg-mist/70 px-3 py-2">
              <div className="text-[10px] uppercase tracking-wide font-bold text-ink-faint">{label}</div>
              <div className="text-sm font-bold text-ink tabular-nums">{value}</div>
              {sub && <div className="text-[10px] text-ink-faint">{sub}</div>}
            </div>
          ))}
        </div>
      )}
      {trend && (
        <p className="mt-2 text-[11px] text-ink-faint">
          <span className="inline-block w-4 border-t-2 border-dashed border-violet/60 align-middle mr-1" /> 7-day average smooths out day-to-day water weight.
        </p>
      )}
    </div>
  );
}

function Stepper({ def, value, onChange, settings, lastValue, error }) {
  const unit = getUnitLabel(def.unitType, settings);
  const step = getStepSize(def.unitType, settings);
  const last = Number.isFinite(lastValue) ? toDisplayValue(lastValue, def.unitType, settings) : null;
  const num = value === '' ? null : parseFloat(String(value).replace(',', '.'));
  const bump = (dir) => {
    const base = Number.isFinite(num) ? num : last ?? 0;
    onChange(String(round(Math.max(0, base + dir * step), 2)));
  };
  const diff = Number.isFinite(num) && last !== null ? round(num - last, 2) : null;
  const tone = diff !== null ? getChangeTone(def.key, diff, num, settings.goals[def.key] ? toDisplayValue(settings.goals[def.key], def.unitType, settings) : undefined) : 'neutral';

  return (
    <div className={`rounded-2xl border p-3 transition ${error ? 'border-coral bg-coral-soft/40' : Number.isFinite(num) ? 'border-teal/60 bg-teal-soft/30' : 'border-line'}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <label htmlFor={`body-${def.key}`} className="text-sm font-semibold text-ink">{def.emoji} {def.label}</label>
        {last !== null && (
          <span className="text-[11px] text-ink-faint">last {last} {unit}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => bump(-1)} aria-label={`Decrease ${def.label}`} className="w-10 h-10 flex-none rounded-xl bg-mist text-ink text-lg font-bold hover:bg-line active:scale-90 transition cursor-pointer">−</button>
        <div className="relative flex-1">
          <input
            id={`body-${def.key}`}
            type="text"
            inputMode="decimal"
            value={value}
            placeholder={last !== null ? String(last) : '—'}
            onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ''))}
            className="w-full h-10 rounded-xl border border-line bg-paper text-center text-lg font-bold tabular-nums text-ink placeholder:text-ink-faint/60 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-teal/40"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-faint pointer-events-none">{unit}</span>
        </div>
        <button type="button" onClick={() => bump(1)} aria-label={`Increase ${def.label}`} className="w-10 h-10 flex-none rounded-xl bg-mist text-ink text-lg font-bold hover:bg-line active:scale-90 transition cursor-pointer">+</button>
      </div>
      <div className="flex items-center justify-between gap-2 mt-1.5 min-h-[18px]">
        <span className="text-[11px] text-ink-faint leading-snug">{error || def.tip}</span>
        {diff !== null && diff !== 0 && (
          <span className={`text-[11px] font-bold px-1.5 rounded-full flex-none ${TONE_CLASS[tone]}`}>{formatSigned(diff)} {unit}</span>
        )}
      </div>
    </div>
  );
}

function EntryModal({ user, entries, settings, initialDate, onClose, onSaved }) {
  const todayStr = formatLocalDate(new Date());
  const [date, setDate] = useState(initialDate || todayStr);
  const [mode, setMode] = useState(initialDate ? 'all' : 'quick');
  const [values, setValues] = useState({});
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const originalDate = useRef(initialDate || null);

  const existing = entries.find((e) => e.date === date) || null;
  // Fill the form whenever the chosen date already has an entry (edit), else start blank.
  useEffect(() => {
    const next = {};
    if (existing) {
      BODY_METRICS.forEach((m) => {
        if (Number.isFinite(existing[m.key])) next[m.key] = String(toDisplayValue(existing[m.key], m.unitType, settings));
      });
      if (Object.keys(next).some((k) => !QUICK_KEYS.includes(k))) setMode('all');
    }
    setValues(next);
    setNote(existing?.note || '');
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, existing?.id]);

  const before = entries.filter((e) => e.date < date);
  const lastValueFor = (key) => {
    for (let i = before.length - 1; i >= 0; i -= 1) if (Number.isFinite(before[i][key])) return before[i][key];
    return null;
  };

  const shown = mode === 'quick' ? BODY_METRICS.filter((m) => QUICK_KEYS.includes(m.key)) : BODY_METRICS;
  const filledCount = BODY_METRICS.filter((m) => String(values[m.key] ?? '').trim() !== '').length;

  const handleSave = async (e) => {
    e.preventDefault();
    const kgCm = {};
    BODY_METRICS.forEach((m) => {
      kgCm[m.key] = fromDisplayValue(values[m.key], m.unitType, settings);
    });
    const { data, errors: errs } = buildBodyEntryDoc(user.uid, date, kgCm, {
      note,
      createdAt: existing?.createdAt ?? null,
    });
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    try {
      await setDoc(doc(db, 'body_metrics', bodyEntryDocId(user.uid, date)), data);
      if (originalDate.current && originalDate.current !== date) {
        await deleteDoc(doc(db, 'body_metrics', bodyEntryDocId(user.uid, originalDate.current)));
      }
      // `onSaved` comes from the render that started this save, so it still sees the entries from before it.
      onSaved?.(data, originalDate.current !== date ? originalDate.current : null);
      onClose();
    } catch (err) {
      console.error('body metrics save:', err);
      setErrors({ form: 'Could not save. Check your connection and try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell onClose={onClose} ariaLabel="Log body check-in" maxWidthClass="max-w-xl" cardClassName="p-4! sm:p-6!">
      <form onSubmit={handleSave}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-xl font-extrabold text-ink">{existing ? 'Edit check-in' : 'Body check-in'}</h3>
            <p className="text-xs text-ink-faint mt-0.5">Tap − / + to nudge from your last value. Leave anything blank you didn't measure.</p>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full bg-mist text-ink-soft hover:bg-line cursor-pointer flex-none" aria-label="Close">✕</button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <input
            type="date"
            value={date}
            max={todayStr}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="h-9 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink"
            aria-label="Check-in date"
          />
          <div className="inline-flex rounded-xl bg-mist p-1 ml-auto">
            {[['quick', 'Quick'], ['all', 'All measurements']].map(([v, label]) => (
              <button
                key={v}
                type="button"
                onClick={() => setMode(v)}
                className={`px-3 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${mode === v ? 'bg-paper text-ink shadow-xs' : 'text-ink-faint hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {errors.date && <p className="text-xs text-coral mb-2">{errors.date}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto pr-0.5">
          {shown.map((m) => (
            <Stepper
              key={m.key}
              def={m}
              value={values[m.key] ?? ''}
              onChange={(v) => setValues((prev) => ({ ...prev, [m.key]: v }))}
              settings={settings}
              lastValue={lastValueFor(m.key)}
              error={errors[m.key]}
            />
          ))}
        </div>

        <input
          type="text"
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional): e.g. after Diwali week, new diet, period week"
          className="mt-3 w-full h-10 rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-faint"
        />

        {errors.form && <p className="text-xs text-coral mt-2">{errors.form}</p>}

        <div className="flex items-center justify-between gap-3 mt-4">
          <span className="text-xs text-ink-faint">{filledCount} of {BODY_METRICS.length} filled</span>
          <button
            type="submit"
            disabled={saving}
            className="h-11 px-6 rounded-2xl bg-teal text-white font-bold shadow-sm hover:brightness-105 active:scale-95 transition disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving…' : existing ? 'Save changes' : 'Save check-in'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function SettingsModal({ user, settings, rawSettings, entries, onClose }) {
  const [draft, setDraft] = useState(() => ({
    ...settings,
    goalInputs: Object.fromEntries(
      BODY_METRICS.map((m) => [m.key, settings.goals[m.key] ? String(toDisplayValue(settings.goals[m.key], m.unitType, settings)) : ''])
    ),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setError('');
    const goals = {};
    BODY_METRICS.forEach((m) => {
      const v = fromDisplayValue(draft.goalInputs[m.key], m.unitType, settings);
      if (Number.isFinite(v) && v >= m.min && v <= m.max) goals[m.key] = v;
    });
    // Units in the goal inputs were typed in the old units; convert with old settings above, then save new units.
    try {
      await setDoc(doc(db, 'body_metrics', bodySettingsDocId(user.uid)), {
        userId: user.uid,
        kind: 'settings',
        cadence: draft.cadence,
        weekday: Number(draft.weekday),
        weightUnit: draft.weightUnit,
        lengthUnit: draft.lengthUnit,
        goals,
        createdAt: rawSettings?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      });
      onClose();
    } catch (err) {
      console.error('body settings save:', err);
      setError('Could not save settings.');
      setSaving(false);
    }
  };

  const used = BODY_METRICS.filter((m) => getMetricSeries(entries, m.key).length > 0 || settings.goals[m.key]);
  const goalMetrics = used.length ? used : BODY_METRICS.filter((m) => QUICK_KEYS.includes(m.key));
  const seg = (field, options) => (
    <div className="inline-flex rounded-xl bg-mist p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => setDraft((d) => ({ ...d, [field]: v }))}
          className={`px-3 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${String(draft[field]) === String(v) ? 'bg-paper text-ink shadow-xs' : 'text-ink-faint hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <ModalShell onClose={onClose} ariaLabel="Body tracking settings" maxWidthClass="max-w-md" cardClassName="p-5! sm:p-6!">
      <h3 className="font-display text-xl font-extrabold text-ink mb-4">Check-in settings</h3>

      <div className="space-y-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-ink-faint mb-1.5">Remind me</div>
          <select
            value={draft.cadence}
            onChange={(e) => setDraft((d) => ({ ...d, cadence: e.target.value }))}
            className="h-9 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink mr-2"
          >
            {CHECKIN_CADENCES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          {draft.cadence !== 'monthly' && (
            <select
              value={draft.weekday}
              onChange={(e) => setDraft((d) => ({ ...d, weekday: Number(e.target.value) }))}
              className="h-9 rounded-xl border border-line bg-paper px-3 text-sm font-semibold text-ink"
            >
              {WEEKDAY_NAMES.map((n, i) => <option key={n} value={i}>on {n}</option>)}
            </select>
          )}
          <p className="text-[11px] text-ink-faint mt-1">You'll see a reminder in the app on check-in day until you log.</p>
        </div>

        <div className="flex flex-wrap gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-ink-faint mb-1.5">Weight</div>
            {seg('weightUnit', [['kg', 'kg'], ['lb', 'lb']])}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-ink-faint mb-1.5">Body sizes</div>
            {seg('lengthUnit', [['cm', 'cm'], ['in', 'inches']])}
          </div>
        </div>

        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-ink-faint mb-1.5">Goals (optional)</div>
          <div className="grid grid-cols-2 gap-2">
            {goalMetrics.map((m) => (
              <label key={m.key} className="flex items-center gap-2 rounded-xl border border-line px-2.5 h-10">
                <span className="text-xs font-semibold text-ink-soft flex-1 truncate">{m.emoji} {m.short}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={draft.goalInputs[m.key]}
                  onChange={(e) => setDraft((d) => ({ ...d, goalInputs: { ...d.goalInputs, [m.key]: e.target.value.replace(/[^0-9.,]/g, '') } }))}
                  placeholder="—"
                  className="w-14 bg-transparent text-right text-sm font-bold tabular-nums text-ink focus:outline-none"
                />
                <span className="text-[10px] text-ink-faint w-5">{getUnitLabel(m.unitType, settings)}</span>
              </label>
            ))}
          </div>
          <p className="text-[11px] text-ink-faint mt-1">Goals colour your changes green when you move towards them.</p>
        </div>
      </div>

      {error && <p className="text-xs text-coral mt-3">{error}</p>}
      <div className="flex justify-end gap-2 mt-5">
        <button type="button" onClick={onClose} className="h-10 px-4 rounded-xl text-sm font-semibold text-ink-soft hover:bg-mist cursor-pointer">Cancel</button>
        <button type="button" onClick={handleSave} disabled={saving} className="h-10 px-5 rounded-xl bg-teal text-white text-sm font-bold disabled:opacity-60 cursor-pointer">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </ModalShell>
  );
}

/** `embedded`: sits inside another page's card (the Exercises page), without its own card and header. */
export default function BodyView({ user, bodyDocs = [], tasks = [], embedded = false }) {
  const todayStr = formatLocalDate(new Date());
  const { entries, settings } = useMemo(() => splitBodyDocs(bodyDocs), [bodyDocs]);
  const rawSettings = useMemo(() => bodyDocs.find((d) => d?.kind === 'settings') || null, [bodyDocs]);
  const workoutDates = useMemo(() => getWorkoutLogDates(tasks), [tasks]);
  const status = getCheckinStatus(entries, settings, todayStr);

  const firstTracked = BODY_METRICS.find((m) => getMetricSeries(entries, m.key).length > 0)?.key || 'weightKg';
  const [selected, setSelected] = useState(null);
  const metricKey = selected && getMetricSeries(entries, selected).length ? selected : firstTracked;
  const [range, setRange] = useState('3m');
  const [entryModal, setEntryModal] = useState(null); // { date } | null
  const [showSettings, setShowSettings] = useState(false);
  const [flash, setFlash] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [quickKey, setQuickKey] = useState(null); // metric open in the inline quick log
  const [milestones, setMilestones] = useState(null); // { id, items } | null
  const [comparing, setComparing] = useState(false);

  const flashTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(flashTimer.current), []);
  const say = (msg) => {
    setFlash(msg);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(''), 3500);
  };

  const pickMetric = (key) => {
    setSelected(key);
    setMilestones(null);
    setQuickKey((open) => (open === key ? null : key));
  };

  // Compares the entries this render knows about with the same entries after the save.
  const celebrate = (data, replacedDate = null) => {
    const others = bodyDocs.filter((d) => d && d.kind !== 'settings' && d.date !== data.date && d.date !== replacedDate);
    const items = detectBodyMilestones(entries, splitBodyDocs([...others, data]).entries, settings);
    setMilestones(items.length ? { id: data.updatedAt, items } : null);
  };

  const handleQuickSave = async (key, value) => {
    const date = formatLocalDate(new Date());
    const existing = entries.find((e) => e.date === date) || null;
    const { data, errors } = buildBodyEntryDoc(user.uid, date, { ...existing, [key]: value }, {
      note: existing?.note,
      createdAt: existing?.createdAt ?? null,
    });
    const problem = Object.values(errors)[0];
    if (problem) return problem;
    try {
      const write = setDoc(doc(db, 'body_metrics', bodyEntryDocId(user.uid, date)), data);
      if (navigator.onLine === false) {
        // Offline, Firestore queues the write and only resolves once it syncs, so don't wait for it.
        write.catch((err) => {
          console.error('body quick save:', err);
          say('Could not save. Please log it again.');
        });
      } else {
        await write;
      }
    } catch (err) {
      console.error('body quick save:', err);
      return 'Could not save. Check your connection and try again.';
    }
    const def = getMetricDef(key);
    setQuickKey((open) => (open === key ? null : open));
    celebrate(data);
    say(`${def.label} saved: ${toDisplayValue(value, def.unitType, settings)} ${getUnitLabel(def.unitType, settings)}`);
    return '';
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete the check-in from ${fmtDate(entry.date)}?`)) return;
    try {
      await deleteDoc(doc(db, 'body_metrics', entry.id));
      say('Check-in deleted');
    } catch (err) {
      console.error('body metrics delete:', err);
      say('Could not delete');
    }
  };

  const copySummary = async () => {
    const text = buildBodySummaryText(entries, settings, workoutDates, todayStr);
    try {
      await navigator.clipboard.writeText(text);
      say('Summary copied: paste it into any AI chat to plan workouts');
    } catch {
      window.prompt('Copy this summary:', text);
    }
  };

  const downloadCsv = () => {
    const blob = new Blob([buildBodyCsv(entries, settings)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dayboard-body-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const history = [...entries].reverse();
  const visibleHistory = showAllHistory ? history : history.slice(0, 8);
  const rangeFrom = CHART_RANGES.find((r) => r.value === range);

  const showCompare = comparing && entries.length > 1;

  let statusText;
  if (status.firstTime) statusText = 'Log your first check-in to start your trend lines.';
  else if (status.loggedToday) statusText = `Logged today. Next check-in ${fmtDate(status.nextDate, { weekday: 'short', day: 'numeric', month: 'short' })}.`;
  else if (status.due) statusText = status.overdueDays > 0 ? `Check-in is ${status.overdueDays} day${status.overdueDays === 1 ? '' : 's'} overdue.` : 'Check-in day today!';
  else statusText = `Next check-in ${fmtDate(status.nextDate, { weekday: 'short', day: 'numeric', month: 'short' })} · last one ${status.daysSince} day${status.daysSince === 1 ? '' : 's'} ago.`;

  const actions = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setShowSettings(true)}
        className="h-10 w-10 rounded-xl bg-mist text-ink-soft hover:bg-line hover:text-ink transition cursor-pointer flex items-center justify-center"
        title="Check-in settings, units and goals"
        aria-label="Settings"
      >
        <Settings2 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => setEntryModal({ date: null })}
        className="h-10 px-4 rounded-xl bg-teal text-white text-sm font-bold shadow-xs hover:brightness-105 active:scale-95 transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
      >
        <Plus className="w-4 h-4" strokeWidth={2.4} />
        Log check-in
      </button>
    </div>
  );

  const spotlightMetrics = ['weightKg', 'waistCm', 'bodyFatPct'];

  return (
    <div className={embedded ? 'w-full' : 'w-full max-w-[920px] mx-auto'}>
      <style>{CHART_CSS}</style>
      <div className={embedded ? '' : 'board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-8 shadow-sm'}>
        {!embedded && (
          <div className="flex flex-wrap items-center gap-3.5 pb-5 mb-5 border-b border-line">
            <div className="w-11 h-11 rounded-2xl bg-teal-soft border border-teal/20 flex items-center justify-center text-teal-dark">
              <Scale className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-[180px]">
              <h2 className="font-display text-2xl font-extrabold text-ink">Body</h2>
              <p className="text-sm text-ink-faint">Weight and measurements over time</p>
            </div>
            {actions}
          </div>
        )}

        {/* Check-in status */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 mb-4">
          <div
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 grow basis-full sm:basis-0 border ${
              status.due
                ? 'bg-amber-soft/75 text-amber-dark border-amber/30'
                : status.loggedToday
                  ? 'bg-teal-soft/50 text-teal-dark border-teal/25'
                  : 'bg-mist/60 text-ink-soft border-line/70'
            }`}
          >
            {status.due ? (
              <Clock className="w-5 h-5 flex-none" />
            ) : status.loggedToday ? (
              <CheckCircle2 className="w-5 h-5 flex-none" />
            ) : (
              <CalendarCheck2 className="w-5 h-5 flex-none" />
            )}
            <span className="text-xs sm:text-sm font-semibold flex-1">{statusText}</span>
          </div>
          {embedded && actions}
        </div>

        {/* 3-Metric Spotlight Strip */}
        {entries.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 mb-5">
            {spotlightMetrics.map((key) => {
              const def = getMetricDef(key);
              const latest = getLatestChange(entries, key);
              const unit = getUnitLabel(def.unitType, settings);
              const goal = settings.goals[key];
              const progress = latest && goal ? getGoalProgress(latest.first.value, latest.value, goal) : null;
              const isSelected = metricKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => pickMetric(key)}
                  className={`text-left rounded-2xl border p-3 transition cursor-pointer active:scale-[0.98] ${
                    isSelected
                      ? 'border-teal bg-teal-soft/35 shadow-2xs'
                      : 'border-line bg-paper hover:border-teal/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[11px] font-semibold text-ink-faint truncate">{def.short}</span>
                    {latest && Number.isFinite(latest.delta) && latest.delta !== 0 && (
                      <DeltaPill
                        metricKey={key}
                        delta={latest.delta}
                        value={latest.value}
                        goal={goal}
                        settings={settings}
                        compact
                      />
                    )}
                  </div>
                  <div className="font-display text-base sm:text-lg font-extrabold text-ink tabular-nums leading-tight">
                    {latest ? (
                      <>
                        {toDisplayValue(latest.value, def.unitType, settings)}
                        <span className="text-[11px] font-semibold text-ink-faint ml-0.5">{unit}</span>
                      </>
                    ) : (
                      <span className="text-xs font-semibold text-teal-dark">+ Add</span>
                    )}
                  </div>
                  {progress !== null && (
                    <div className="h-1 w-full rounded-full bg-mist overflow-hidden mt-2">
                      <div className="h-full rounded-full bg-teal" style={{ width: `${progress}%` }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <p className="text-xs text-ink-faint mb-3">Tap a spot on the figure, or a card, to log just that one and see its trend.</p>

        {/* Figure + metric cards */}
        <div className="grid gap-5 mb-6 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
          <div className="rounded-2xl border border-line bg-mist/35 p-3 sm:p-4">
            <BodyFigure entries={entries} settings={settings} activeKey={quickKey || (entries.length > 0 ? metricKey : null)} onPick={pickMetric} todayStr={todayStr} />
          </div>
          <div className="min-w-0 space-y-3">
            {milestones && <MilestoneBanner key={milestones.id} milestones={milestones.items} onClose={() => setMilestones(null)} />}
            {quickKey && (
              <BodyQuickLog
                key={quickKey}
                def={getMetricDef(quickKey)}
                entries={entries}
                settings={settings}
                todayStr={todayStr}
                onSave={handleQuickSave}
                onClose={() => setQuickKey(null)}
              />
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
              {BODY_METRICS.map((def) => (
                <MetricCard
                  key={def.key}
                  def={def}
                  entries={entries}
                  settings={settings}
                  selected={def.key === metricKey && entries.length > 0}
                  onSelect={() => pickMetric(def.key)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Trend chart / compare */}
        {entries.length > 0 && (
          <section className="mb-7 rounded-2xl border border-line bg-paper p-4 sm:p-5 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h3 className="font-display text-lg font-extrabold text-ink flex-1 whitespace-nowrap">
                {showCompare ? 'Compare check-ins' : `${getMetricDef(metricKey).emoji} ${getMetricDef(metricKey).label} trend`}
              </h3>
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => setComparing((v) => !v)}
                  aria-pressed={showCompare}
                  className={`h-9 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${showCompare ? 'bg-teal text-white' : 'bg-teal-soft text-teal-dark hover:brightness-95'}`}
                >
                  {showCompare ? 'Back to chart' : 'Compare'}
                </button>
              )}
              {!showCompare && (
                <div className="inline-flex rounded-xl bg-mist p-1" role="tablist" aria-label="Chart range">
                  {CHART_RANGES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      role="tab"
                      aria-selected={range === r.value}
                      onClick={() => setRange(r.value)}
                      className={`px-2.5 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${range === r.value ? 'bg-paper text-ink shadow-xs' : 'text-ink-faint hover:text-ink'}`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {showCompare ? (
              <BodyCompare entries={entries} settings={settings} />
            ) : (
              <>
                <p className="text-[11px] text-ink-faint mb-1">
                  {rangeFrom?.days ? `Last ${rangeFrom.label === '1Y' ? 'year' : rangeFrom.label.replace('M', ' months').replace('1 months', 'month')}` : 'All time'} · hover or drag along the line to see each check-in.
                </p>
                <TrendChart metricKey={metricKey} entries={entries} settings={settings} range={range} todayStr={todayStr} workoutDates={workoutDates} />
              </>
            )}
          </section>
        )}

        {/* History */}
        <section>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <h3 className="font-display text-lg font-extrabold text-ink flex-1">History</h3>
            {entries.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-violet-soft text-violet text-xs font-bold cursor-pointer hover:brightness-95"
                  title="Copies your latest numbers, changes and workout frequency, ready to paste into an AI chat"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Copy for AI
                </button>
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-mist text-ink-soft text-xs font-bold cursor-pointer hover:bg-line"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </>
            )}
          </div>
          {entries.length === 0 ? (
            <div className="text-center py-10 rounded-2xl bg-mist/60">
              <div className="text-4xl mb-2">⚖️</div>
              <p className="text-sm font-semibold text-ink">No check-ins yet</p>
              <p className="text-xs text-ink-faint mt-1 mb-4">Start with just your weight. Add waist, biceps and more whenever you have a tape.</p>
              <button type="button" onClick={() => setEntryModal({ date: null })} className="h-10 px-5 rounded-xl bg-teal text-white text-sm font-bold cursor-pointer">
                Log first check-in
              </button>
            </div>
          ) : (
            <ul className="space-y-2">
              {visibleHistory.map((entry, i) => {
                const prevEntry = history[i + 1] || null;
                const workouts = prevEntry ? countWorkoutsBetween(workoutDates, prevEntry.date, entry.date) : null;
                return (
                  <li key={entry.id} className="group rounded-2xl border border-line px-3.5 py-3 hover:border-teal/50 transition">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-sm font-bold text-ink">{fmtDate(entry.date)}</span>
                      {workouts !== null && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink-faint bg-mist rounded-full px-2 py-0.5" title="Workouts logged since the previous check-in">
                          <Dumbbell className="w-3 h-3" />
                          {workouts} workout{workouts === 1 ? '' : 's'} since
                        </span>
                      )}
                      <span className="ml-auto flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition">
                        <button type="button" onClick={() => setEntryModal({ date: entry.date })} className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-semibold text-ink-soft hover:bg-mist cursor-pointer">
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(entry)} className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-semibold text-coral hover:bg-coral-soft cursor-pointer">
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {BODY_METRICS.filter((m) => Number.isFinite(entry[m.key])).map((m) => {
                        const prevVal = (() => {
                          for (let j = entries.indexOf(entry) - 1; j >= 0; j -= 1) if (Number.isFinite(entries[j][m.key])) return entries[j][m.key];
                          return null;
                        })();
                        const delta = prevVal !== null ? round(entry[m.key] - prevVal, 2) : null;
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setSelected(m.key)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-mist/70 hover:bg-teal-soft px-2.5 py-1 text-xs cursor-pointer transition"
                            title={`Show ${m.label} trend`}
                          >
                            <span className="text-ink-faint">{m.short}</span>
                            <span className="font-bold text-ink tabular-nums">{toDisplayValue(entry[m.key], m.unitType, settings)} {getUnitLabel(m.unitType, settings)}</span>
                            {delta !== null && delta !== 0 && (
                              <DeltaPill metricKey={m.key} delta={delta} value={entry[m.key]} goal={settings.goals[m.key]} settings={settings} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {entry.note && <p className="text-xs text-ink-soft mt-1.5 italic">“{entry.note}”</p>}
                  </li>
                );
              })}
            </ul>
          )}
          {history.length > 8 && (
            <button type="button" onClick={() => setShowAllHistory((v) => !v)} className="mt-3 w-full h-9 rounded-xl bg-mist text-ink-soft text-xs font-bold cursor-pointer hover:bg-line">
              {showAllHistory ? 'Show fewer' : `Show all ${history.length} check-ins`}
            </button>
          )}
        </section>
      </div>

      {flash && inOverlay(
        <div className="fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom,0px))] z-50 flex justify-center pointer-events-none" role="status">
          <span className="rounded-xl bg-ink text-paper text-sm font-semibold px-4 py-2.5 shadow-lg">{flash}</span>
        </div>
      )}
      {entryModal && inOverlay(
        <EntryModal
          user={user}
          entries={entries}
          settings={settings}
          initialDate={entryModal.date}
          onClose={() => setEntryModal(null)}
          onSaved={(data, replacedDate) => {
            const n = BODY_METRICS.filter((m) => Number.isFinite(data[m.key])).length;
            setQuickKey(null);
            celebrate(data, replacedDate);
            say(`Saved ${n} measurement${n === 1 ? '' : 's'} for ${fmtShort(data.date)}`);
          }}
        />
      )}
      {showSettings && inOverlay(
        <SettingsModal user={user} settings={settings} rawSettings={rawSettings} entries={entries} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
