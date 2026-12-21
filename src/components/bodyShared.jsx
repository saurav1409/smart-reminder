import { parseLocalDate } from '../utils/dateUtils';
import { formatSigned, getChangeTone, getMetricDef, getUnitLabel, toDisplayValue } from '../utils/bodyMetricsUtils';

export const TONE_CLASS = {
  good: 'text-teal-dark bg-teal-soft',
  bad: 'text-coral bg-coral-soft',
  neutral: 'text-ink-soft bg-mist',
};

export const fmtDate = (dateStr, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => {
  const d = parseLocalDate(dateStr);
  return d ? d.toLocaleDateString(undefined, opts) : dateStr;
};
export const fmtShort = (dateStr) => fmtDate(dateStr, { day: 'numeric', month: 'short' });

export function DeltaPill({ metricKey, delta, value, goal, settings, compact = false }) {
  if (!Number.isFinite(delta)) return null;
  const def = getMetricDef(metricKey);
  const shown = toDisplayValue(value, def.unitType, settings) - toDisplayValue(value - delta, def.unitType, settings);
  const tone = getChangeTone(metricKey, delta, value, goal);
  const arrow = delta > 0 ? '▲' : delta < 0 ? '▼' : '';
  return (
    <span className={`inline-flex items-center gap-1 font-bold rounded-full ${compact ? 'text-[10px] px-1.5' : 'text-[11px] px-2 py-0.5'} ${TONE_CLASS[tone]}`}>
      {arrow && <span className={compact ? 'text-[8px]' : 'text-[9px]'}>{arrow}</span>}
      {formatSigned(shown)}{!compact && ` ${getUnitLabel(def.unitType, settings)}`}
    </span>
  );
}
