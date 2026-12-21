import { useEffect, useRef, useState } from 'react';
import {
  formatSigned,
  fromDisplayValue,
  getChangeTone,
  getMetricSeries,
  getStepSize,
  getUnitLabel,
  round,
  toDisplayValue,
} from '../utils/bodyMetricsUtils';
import { TONE_CLASS, fmtShort } from './bodyShared';

const SCRUB_SPAN = 5; // ± kg / cm / % around the last value
// With no last value there is nothing to prefill, so the slider starts mid-way through a wide range.
const FIRST_VALUE_CENTRE = {
  weightKg: 65, bodyFatPct: 25, waistCm: 80, chestCm: 90, hipsCm: 95, bicepsCm: 28, thighCm: 52, neckCm: 34,
};
const BUMP_CLASS = 'w-12 h-12 flex-none rounded-xl bg-mist text-ink text-xl font-bold hover:bg-line active:scale-90 transition cursor-pointer';

/** Logs one measurement for today. `onSave(key, value)` resolves to an error message, or '' once saved. */
export default function BodyQuickLog({ def, entries, settings, todayStr, onSave, onClose }) {
  const panelRef = useRef(null);
  // Fixed while the panel is open, so the slider doesn't move under the finger.
  const [{ latest, compareTo }] = useState(() => {
    const series = getMetricSeries(entries, def.key);
    return {
      latest: series[series.length - 1] || null,
      compareTo: series.filter((p) => p.date < todayStr).pop() || null,
    };
  });

  const unit = getUnitLabel(def.unitType, settings);
  const step = getStepSize(def.unitType, settings);
  const show = (v) => toDisplayValue(v, def.unitType, settings);
  const centre = show(latest ? latest.value : FIRST_VALUE_CENTRE[def.key]);
  const maxTicks = Math.round(show(latest ? SCRUB_SPAN : FIRST_VALUE_CENTRE[def.key] * 0.5) / step);

  const [text, setText] = useState(latest ? String(centre) : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    panelRef.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  const num = parseFloat(text.replace(',', '.'));
  const hasValue = Number.isFinite(num);
  const ticks = hasValue ? Math.max(-maxTicks, Math.min(maxTicks, Math.round((num - centre) / step))) : 0;
  const setNumber = (n) => {
    setText(String(round(Math.max(0, n), 2)));
    setError('');
  };

  const diff = hasValue && compareTo ? round(num - show(compareTo.value), 2) : null;
  const goal = settings.goals[def.key];
  const tone = diff !== null ? getChangeTone(def.key, diff, num, goal ? show(goal) : undefined) : 'neutral';

  const submit = async (e) => {
    e.preventDefault();
    if (!hasValue || saving) return;
    setSaving(true);
    // Untouched value: keep the stored number exactly, without a round trip through lb / inches.
    const value = latest && num === centre ? latest.value : fromDisplayValue(num, def.unitType, settings);
    const problem = await onSave(def.key, value);
    // On success the parent closes this panel.
    if (problem) {
      setError(problem);
      setSaving(false);
    }
  };

  return (
    <form
      ref={panelRef}
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      aria-label={`Quick log ${def.label}`}
      className="scroll-my-20 rounded-2xl border border-teal bg-teal-soft/30 p-3.5"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-bold text-ink">{def.emoji} {def.label} today</span>
        <span className="text-[11px] text-ink-faint">
          {latest ? `last ${centre} ${unit}, ${latest.date === todayStr ? 'today' : fmtShort(latest.date)}` : 'first time'}
        </span>
        <button type="button" onClick={onClose} aria-label="Close quick log" className="ml-auto w-8 h-8 flex-none rounded-full text-ink-soft hover:bg-mist cursor-pointer">✕</button>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setNumber((hasValue ? num : centre) - step)} aria-label={`Decrease ${def.label}`} className={BUMP_CLASS}>−</button>
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            inputMode="decimal"
            value={text}
            placeholder="—"
            onChange={(e) => {
              setText(e.target.value.replace(/[^0-9.,]/g, ''));
              setError('');
            }}
            aria-label={`${def.label} in ${unit}`}
            className="w-full h-12 rounded-xl border border-line bg-paper text-center text-2xl font-extrabold tabular-nums text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-teal/40"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-faint pointer-events-none">{unit}</span>
        </div>
        <button type="button" onClick={() => setNumber((hasValue ? num : centre) + step)} aria-label={`Increase ${def.label}`} className={BUMP_CLASS}>+</button>
      </div>

      <input
        type="range"
        min={-maxTicks}
        max={maxTicks}
        step={1}
        value={ticks}
        onChange={(e) => setNumber(centre + Number(e.target.value) * step)}
        aria-label={`Slide to set ${def.label}`}
        aria-valuetext={hasValue ? `${num} ${unit}` : 'not set'}
        className="w-full h-8 mt-2 cursor-pointer"
        style={{ accentColor: 'var(--color-teal-dark)' }}
      />
      <div className="flex justify-between text-[10px] text-ink-faint tabular-nums" aria-hidden="true">
        <span>{round(centre - maxTicks * step, 1)}</span>
        <span>slide to adjust</span>
        <span>{round(centre + maxTicks * step, 1)}</span>
      </div>

      <div className="flex items-center gap-2 mt-2.5">
        <div className="flex-1 min-w-0 text-[11px] leading-snug">
          {error && <span className="text-coral font-semibold" role="alert">{error}</span>}
          {!error && diff !== null && (
            <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${TONE_CLASS[tone]}`}>
              {diff > 0 ? '▲ ' : diff < 0 ? '▼ ' : ''}{formatSigned(diff)} {unit} since {fmtShort(compareTo.date)}
            </span>
          )}
          {!error && diff === null && <span className="text-ink-faint">{def.tip}</span>}
        </div>
        <button
          type="submit"
          disabled={!hasValue || saving}
          className="h-11 px-5 flex-none rounded-xl bg-teal text-white text-sm font-bold shadow-sm hover:brightness-105 active:scale-95 transition disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
