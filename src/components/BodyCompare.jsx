import { useState } from 'react';
import { buildBodyComparison, getMetricDef, getUnitLabel, toDisplayValue } from '../utils/bodyMetricsUtils';
import { DeltaPill, fmtDate, fmtShort } from './bodyShared';

function DateSelect({ label, value, options, onChange }) {
  return (
    <label className="flex-1 min-w-0">
      <span className="block text-[10px] uppercase tracking-wide font-bold text-ink-faint mb-1">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded-xl border border-line bg-paper px-2.5 text-sm font-semibold text-ink"
      >
        {options.map((d) => (
          <option key={d} value={d}>{fmtDate(d, { day: 'numeric', month: 'short', year: 'numeric' })}</option>
        ))}
      </select>
    </label>
  );
}

function Reading({ def, reading, columnDate, settings }) {
  if (!reading) return <span className="text-ink-faint">—</span>;
  return (
    <>
      <span className="font-bold text-ink tabular-nums">{toDisplayValue(reading.value, def.unitType, settings)}</span>
      <span className="text-[10px] text-ink-faint"> {getUnitLabel(def.unitType, settings)}</span>
      {reading.date !== columnDate && <span className="block text-[10px] text-ink-faint">from {fmtShort(reading.date)}</span>}
    </>
  );
}

/** Side-by-side table of every metric on two check-in dates (needs at least two entries). */
export default function BodyCompare({ entries, settings }) {
  const [picked, setPicked] = useState({ from: null, to: null });
  const dates = entries.map((e) => e.date);
  const first = dates[0];
  const last = dates[dates.length - 1];
  // Fall back to first vs latest when nothing is picked, or a picked check-in was deleted.
  let from = dates.includes(picked.from) ? picked.from : first;
  let to = dates.includes(picked.to) ? picked.to : last;
  if (from >= to) [from, to] = [first, last];
  const rows = buildBodyComparison(entries, from, to);

  return (
    <div>
      <div className="flex gap-2.5 mb-3">
        <DateSelect label="From" value={from} options={dates.filter((d) => d < to)} onChange={(d) => setPicked({ from: d, to })} />
        <DateSelect label="To" value={to} options={dates.filter((d) => d > from)} onChange={(d) => setPicked({ from, to: d })} />
      </div>
      <div className="rounded-2xl border border-line overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-mist/70 text-[11px] text-ink-soft">
            <tr>
              <th scope="col" className="text-left font-bold pl-3 pr-1 py-2">Metric</th>
              <th scope="col" className="text-right font-bold px-1.5 py-2">{fmtShort(from)}</th>
              <th scope="col" className="text-right font-bold px-1.5 py-2">{fmtShort(to)}</th>
              <th scope="col" className="text-right font-bold pl-1.5 pr-3 py-2">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const def = getMetricDef(r.key);
              return (
                <tr key={r.key} className="border-t border-line">
                  <th scope="row" className="text-left text-xs font-semibold text-ink-soft pl-3 pr-1 py-2">{def.emoji} {def.label}</th>
                  <td className="text-right px-1.5 py-2"><Reading def={def} reading={r.from} columnDate={from} settings={settings} /></td>
                  <td className="text-right px-1.5 py-2"><Reading def={def} reading={r.to} columnDate={to} settings={settings} /></td>
                  <td className="text-right pl-1.5 pr-3 py-2">
                    {r.delta !== null ? (
                      <span className="whitespace-nowrap">
                        <DeltaPill metricKey={r.key} delta={r.delta} value={r.to.value} goal={settings.goals[r.key]} settings={settings} />
                      </span>
                    ) : (
                      <span className="text-[11px] text-ink-faint">{r.from && r.to ? 'no new reading' : '—'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
