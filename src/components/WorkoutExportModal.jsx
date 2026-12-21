import { useMemo, useRef, useState } from 'react';
import { Copy, Download } from 'lucide-react';
import ModalShell from './ModalShell';
import { formatLocalDate } from '../utils/dateUtils';
import { WORKOUT_EXPORT_RANGES, buildWorkoutExportText } from '../utils/workoutExportUtils';

/** Workout history plus a ready-made review request, to paste into any AI chat. Mount it only while it is open. */
export default function WorkoutExportModal({ tasks, exercises, bodyDocs = [], onClose }) {
  const [range, setRange] = useState('all');
  const [includeBody, setIncludeBody] = useState(false);
  const [status, setStatus] = useState('');
  const textRef = useRef(null);
  const hasBodyData = bodyDocs.some((d) => d && d.kind !== 'settings');

  const text = useMemo(
    () =>
      buildWorkoutExportText({
        tasks,
        exercises,
        bodyDocs,
        includeBody,
        rangeDays: WORKOUT_EXPORT_RANGES.find((r) => r.value === range)?.days ?? null,
      }),
    [tasks, exercises, bodyDocs, includeBody, range]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied. Paste it into any AI chat.');
    } catch {
      textRef.current?.focus();
      textRef.current?.select();
      setStatus("Couldn't copy automatically. The text is selected, so copy it from here.");
    }
  };

  const handleDownload = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `dayboard-workouts-${formatLocalDate(new Date())}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalShell onClose={onClose} ariaLabel="Export workouts for AI" maxWidthClass="max-w-lg" cardClassName="flex flex-col max-h-[88dvh]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display font-bold text-xl text-ink m-0">Export workouts for AI</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex-none w-9 h-9 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold"
          aria-label="Close export"
        >
          ✕
        </button>
      </div>
      <p className="text-xs text-ink-soft mt-1 mb-3">
        Your exercises, sets and missed days, with a review request at the top. Paste it into any AI chat.
      </p>

      <div className="flex rounded-2xl bg-mist p-1 mb-3" role="group" aria-label="Period to export">
        {WORKOUT_EXPORT_RANGES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setRange(value);
              setStatus('');
            }}
            aria-pressed={range === value}
            className={`flex-1 min-h-10 rounded-xl text-xs font-bold transition cursor-pointer ${
              range === value ? 'bg-paper text-ink shadow-xs' : 'text-ink-faint hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {hasBodyData && (
        <label className="flex items-center gap-2.5 min-h-10 mb-2 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={includeBody}
            onChange={(e) => {
              setIncludeBody(e.target.checked);
              setStatus('');
            }}
            className="w-4 h-4 accent-teal"
          />
          Include my weight and body measurements
        </label>
      )}

      <textarea
        ref={textRef}
        readOnly
        value={text}
        aria-label="Export preview"
        className="flex-1 min-h-[180px] h-[320px] w-full resize-none rounded-xl border border-line bg-mist/50 p-3 font-mono text-[11.5px] leading-relaxed text-ink focus:outline-none focus:border-teal"
      />

      <p className="min-h-5 mt-2 text-xs font-medium text-teal-dark" role="status">{status}</p>
      <div className="flex gap-2 mt-1">
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 min-h-11 rounded-full bg-mist text-ink-soft font-semibold text-sm hover:bg-line transition active:scale-[0.98] inline-flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" /> Download
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 min-h-11 rounded-full bg-teal text-white font-semibold text-sm hover:brightness-105 transition active:scale-[0.98] inline-flex items-center justify-center gap-2"
        >
          <Copy className="w-4 h-4" /> Copy
        </button>
      </div>
    </ModalShell>
  );
}
