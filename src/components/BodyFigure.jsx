import { shiftLocalDate } from '../utils/dateUtils';
import { getLatestChange, getMetricDef, getUnitLabel, toDisplayValue } from '../utils/bodyMetricsUtils';
import { DeltaPill } from './bodyShared';

const STALE_DAYS = 30;
const VIEW_W = 300;
const VIEW_H = 400;
const CX = VIEW_W / 2;

// Dot position on the figure, and which side its label sits on.
const HOTSPOTS = [
  { key: 'neckCm', x: CX, y: 63, side: 'right' },
  { key: 'chestCm', x: CX, y: 104, side: 'left' },
  { key: 'bicepsCm', x: CX + 42, y: 124, side: 'right' },
  { key: 'waistCm', x: CX, y: 164, side: 'left' },
  { key: 'hipsCm', x: CX + 20, y: 196, side: 'right' },
  { key: 'thighCm', x: CX - 18, y: 242, side: 'left' },
];
// Whole-body numbers have no spot on the figure, so they sit beside the legs.
const CHIPS = [
  { key: 'weightKg', y: 330, side: 'left' },
  { key: 'bodyFatPct', y: 330, side: 'right' },
];

const FIGURE_CSS = `
.body-hotspot-pulse { transform-box: fill-box; transform-origin: center; animation: body-hotspot-pulse 1.8s ease-out infinite; }
@keyframes body-hotspot-pulse { from { transform: scale(0.7); opacity: 0.7; } to { transform: scale(2.4); opacity: 0; } }
[data-motion='off'] .body-hotspot-pulse, [data-motion='calm'] .body-hotspot-pulse { animation: none; transform: scale(1.6); opacity: 0.35; }
@media (prefers-reduced-motion: reduce) { .body-hotspot-pulse { animation: none; transform: scale(1.6); opacity: 0.35; } }
`;

// One half of the outline (neck, arm, torso, leg, inner thigh); s = 1 is the right side, -1 mirrors it.
const halfOutline = (s) => {
  const p = (dx, y) => `${CX + s * dx},${y}`;
  return [
    p(9, 52),
    `C${p(9, 66)} ${p(13, 71)} ${p(28, 75)}`,
    `C${p(42, 78)} ${p(48, 87)} ${p(50, 102)}`,
    `C${p(53, 122)} ${p(55, 138)} ${p(58, 154)}`,
    `C${p(62, 174)} ${p(65, 188)} ${p(66, 204)}`,
    `C${p(67, 218)} ${p(57, 221)} ${p(55, 207)}`,
    `C${p(52, 188)} ${p(47, 172)} ${p(43, 154)}`,
    `C${p(39, 138)} ${p(36, 124)} ${p(33, 110)}`,
    `C${p(32, 128)} ${p(27, 142)} ${p(27, 156)}`,
    `C${p(27, 172)} ${p(35, 184)} ${p(35, 204)}`,
    `C${p(36, 236)} ${p(29, 262)} ${p(27, 288)}`,
    `C${p(29, 314)} ${p(22, 344)} ${p(19, 368)}`,
    `C${p(20, 376)} ${p(28, 381)} ${p(26, 386)}`,
    `L${p(8, 386)}`,
    `C${p(6, 378)} ${p(8, 344)} ${p(8, 318)}`,
    `C${p(8, 286)} ${p(5, 250)} ${p(0, 218)}`,
  ].join(' ');
};
const FIGURE_HALVES = [1, -1].map((s) => ({
  side: s,
  // The fill reaches 1px past the middle so the two halves join without a seam.
  fill: `M${CX - s},52 L${halfOutline(s)} L${CX - s},218 Z`,
  stroke: `M${halfOutline(s)}`,
}));

function MetricLabel({ spot, settings, active, onPick }) {
  const { key, y, side, latest, needsLog } = spot;
  const def = getMetricDef(key);
  const unit = getUnitLabel(def.unitType, settings);
  const shown = latest ? toDisplayValue(latest.value, def.unitType, settings) : null;
  let look = 'border-line bg-paper hover:border-teal/60';
  if (active) look = 'border-teal bg-teal-soft';
  else if (needsLog) look = 'border-dashed border-amber/60 bg-paper hover:border-amber';

  return (
    <button
      type="button"
      onClick={() => onPick(key)}
      aria-pressed={active}
      aria-label={latest ? `${def.label}, ${shown} ${unit}. Tap to update` : `${def.label}, not logged yet. Tap to add`}
      style={{ top: `${(y / VIEW_H) * 100}%` }}
      className={`absolute w-[27%] min-h-[46px] -translate-y-1/2 rounded-xl border px-1 py-1 flex flex-col items-center justify-center text-center transition cursor-pointer active:scale-95 ${
        side === 'left' ? 'left-0' : 'right-0'
      } ${look}`}
    >
      <span className="text-[10px] font-semibold text-ink-soft leading-tight">{def.label}</span>
      {latest ? (
        <>
          <span className="text-[13px] font-extrabold text-ink tabular-nums leading-tight whitespace-nowrap">
            {shown}<span className="text-[10px] font-semibold text-ink-faint"> {unit}</span>
          </span>
          {Number.isFinite(latest.delta) && latest.delta !== 0 && (
            <DeltaPill metricKey={key} delta={latest.delta} value={latest.value} goal={settings.goals[key]} settings={settings} compact />
          )}
        </>
      ) : (
        <span className="text-[11px] font-bold text-teal-dark leading-tight">+ Add</span>
      )}
    </button>
  );
}

/** Tappable front-facing figure. `onPick(metricKey)` selects a metric and opens its quick log. */
export default function BodyFigure({ entries, settings, activeKey, onPick, todayStr }) {
  const staleBefore = shiftLocalDate(todayStr, -STALE_DAYS);
  const withData = (spot) => {
    const latest = getLatestChange(entries, spot.key);
    return { ...spot, latest, needsLog: !latest || latest.date < staleBefore };
  };
  const spots = HOTSPOTS.map(withData);
  const labels = [...spots, ...CHIPS.map(withData)];

  return (
    <div className="relative w-full max-w-[320px] mx-auto" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }} role="group" aria-label="Body figure">
      <style>{FIGURE_CSS}</style>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
        {FIGURE_HALVES.map((h) => (
          <path key={`fill-${h.side}`} d={h.fill} fill="var(--color-mist)" />
        ))}
        {FIGURE_HALVES.map((h) => (
          <path key={`stroke-${h.side}`} d={h.stroke} fill="none" stroke="var(--color-ink-faint)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <ellipse cx={CX} cy="31" rx="18" ry="23" fill="var(--color-mist)" stroke="var(--color-ink-faint)" strokeWidth="1.8" />

        {spots.map((s) => {
          const active = s.key === activeKey;
          const color = s.needsLog ? 'var(--color-amber)' : 'var(--color-teal)';
          const labelEdge = VIEW_W * (s.side === 'left' ? 0.27 : 0.73);
          return (
            <g key={s.key} onClick={() => onPick(s.key)} className="cursor-pointer">
              <line x1={s.x} y1={s.y} x2={labelEdge} y2={s.y} stroke={active ? 'var(--color-teal)' : 'var(--color-line)'} strokeWidth="1.5" strokeDasharray="3 3" />
              {s.needsLog && <circle cx={s.x} cy={s.y} r="7" fill={color} className="body-hotspot-pulse" />}
              <circle cx={s.x} cy={s.y} r={active ? 8 : 6} fill={color} stroke="var(--color-paper)" strokeWidth="2.5" />
              <circle cx={s.x} cy={s.y} r="18" fill="transparent" />
            </g>
          );
        })}
      </svg>
      {labels.map((s) => (
        <MetricLabel key={s.key} spot={s} settings={settings} active={s.key === activeKey} onPick={onPick} />
      ))}
    </div>
  );
}
