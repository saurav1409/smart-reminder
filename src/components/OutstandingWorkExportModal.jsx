import { useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react';
import ModalShell from './ModalShell';
import { formatLocalDate } from '../utils/dateUtils';
import {
  buildOutstandingWorkReport,
  buildOutstandingWorkText,
  exportOutstandingWorkToExcel,
  exportOutstandingWorkToWord,
} from '../utils/outstandingWorkExport';

export default function OutstandingWorkExportModal({ isOpen, onClose, tasks = [], workSortBy = 'default' }) {
  const [includeWaiting, setIncludeWaiting] = useState(true);
  const [officerFilter, setOfficerFilter] = useState('all');
  const [exportingExcel, setExportingExcel] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const todayStr = formatLocalDate(new Date());

  const officerOptions = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => {
      if (
        !t.isDeleted &&
        !t.parentId &&
        t.isMain !== false &&
        t.column !== 'completed' &&
        (t.column === 'work' || t.previousColumn === 'work') &&
        t.officerName
      ) {
        set.add(String(t.officerName).trim());
      }
    });
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  const report = useMemo(
    () =>
      buildOutstandingWorkReport(tasks, todayStr, {
        includeWaiting,
        officerFilter,
        sortBy: workSortBy,
      }),
    [tasks, todayStr, includeWaiting, officerFilter, workSortBy]
  );

  const handleExcel = async () => {
    if (exportingExcel) return;
    setErrorMsg('');
    setExportingExcel(true);
    try {
      await exportOutstandingWorkToExcel(report);
    } catch (err) {
      console.error('Failed to export outstanding work Excel:', err);
      setErrorMsg('Could not generate Excel file. Please try again.');
    } finally {
      setExportingExcel(false);
    }
  };

  const handleWord = () => {
    setErrorMsg('');
    try {
      exportOutstandingWorkToWord(report);
    } catch (err) {
      console.error('Failed to export outstanding work Word doc:', err);
      setErrorMsg('Could not generate Word document. Please try again.');
    }
  };

  const handleCopy = async () => {
    setErrorMsg('');
    const text = buildOutstandingWorkText(report);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 2200);
    } catch {
      window.prompt('Copy briefing:', text);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Export outstanding work tasks for manager"
      maxWidthClass="max-w-2xl"
      cardClassName="max-h-[90vh] flex flex-col"
    >
      <div className="flex items-start justify-between gap-3 pb-3.5 mb-4 border-b border-line flex-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-violet-soft text-violet flex items-center justify-center flex-none">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-faint mb-0.5">
              Manager Briefing
            </p>
            <h2 className="font-display font-bold text-lg sm:text-xl text-ink m-0">
              Export Outstanding Work Tasks
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4 flex-none">
        <div className="rounded-xl bg-mist/60 border border-line/70 px-3 py-2">
          <div className="text-[10px] font-mono uppercase text-ink-faint">Outstanding</div>
          <div className="font-display text-lg font-extrabold text-ink tabular-nums">{report.stats.total}</div>
        </div>
        <div className="rounded-xl bg-coral-soft/60 border border-coral/20 px-3 py-2">
          <div className="text-[10px] font-mono uppercase text-coral">Overdue</div>
          <div className="font-display text-lg font-extrabold text-coral tabular-nums">{report.stats.overdue}</div>
        </div>
        <div className="rounded-xl bg-amber-soft/60 border border-amber/20 px-3 py-2">
          <div className="text-[10px] font-mono uppercase text-amber-dark">Due Today</div>
          <div className="font-display text-lg font-extrabold text-amber-dark tabular-nums">{report.stats.dueToday}</div>
        </div>
        <div className="rounded-xl bg-violet-soft/60 border border-violet/20 px-3 py-2">
          <div className="text-[10px] font-mono uppercase text-violet">Waiting</div>
          <div className="font-display text-lg font-extrabold text-violet tabular-nums">{report.stats.waiting}</div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl bg-teal-soft/60 border border-teal/20 px-3 py-2">
          <div className="text-[10px] font-mono uppercase text-teal-dark">Pending Steps</div>
          <div className="font-display text-lg font-extrabold text-teal-dark tabular-nums">
            {report.stats.pendingSteps}/{report.stats.totalSteps}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 flex-none">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft cursor-pointer">
          <input
            type="checkbox"
            checked={includeWaiting}
            onChange={(e) => setIncludeWaiting(e.target.checked)}
            className="rounded accent-violet cursor-pointer"
          />
          <span>Include &ldquo;Waiting on Reply&rdquo; tasks</span>
        </label>

        {officerOptions.length > 0 && (
          <select
            value={officerFilter}
            onChange={(e) => setOfficerFilter(e.target.value)}
            aria-label="Filter by officer"
            className="rounded-xl border border-line bg-mist px-3 py-1.5 text-xs font-semibold text-ink outline-none focus:border-violet"
          >
            <option value="all">All Officers ({officerOptions.length})</option>
            {officerOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Preview List */}
      <div className="flex-1 min-h-[160px] overflow-y-auto rounded-2xl border border-line bg-mist/35 p-3 space-y-2.5 mb-4">
        {report.items.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-faint">
            No outstanding work tasks match the selected filters.
          </div>
        ) : (
          report.items.map((item, idx) => (
            <div key={item.id} className="rounded-xl border border-line bg-paper p-3 text-xs">
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="font-bold text-ink">
                  {idx + 1}. {item.title}
                </span>
                <span className="flex-none font-mono text-[10px] px-2 py-0.5 rounded-full bg-mist text-ink-soft font-bold">
                  {item.statusLabel}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-ink-faint mb-1.5">
                {item.officerName && <span>Officer: {item.officerName}</span>}
                {item.dueDate && <span>Due: {item.dueDate}</span>}
                {item.totalSteps > 0 && (
                  <span className="text-teal-dark font-semibold">
                    Steps: {item.doneSteps}/{item.totalSteps}
                  </span>
                )}
                {item.updates.length > 0 && (
                  <span className="text-violet font-semibold">
                    {item.updates.length} update{item.updates.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
              {item.latestUpdate && (
                <p className="text-[11px] text-ink-soft truncate m-0">
                  <span className="font-mono font-bold text-teal-dark">{item.latestUpdate.date}:</span>{' '}
                  {item.latestUpdate.text}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {errorMsg && (
        <p className="text-xs font-semibold text-coral mb-3 flex-none" role="alert">
          {errorMsg}
        </p>
      )}

      {/* Export Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-none">
        <button
          type="button"
          disabled={exportingExcel || report.items.length === 0}
          onClick={handleExcel}
          className="h-11 px-4 rounded-xl bg-teal text-white text-xs sm:text-sm font-bold shadow-xs hover:brightness-105 active:scale-95 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {exportingExcel ? 'Building...' : 'Excel (.xlsx)'}
        </button>
        <button
          type="button"
          disabled={report.items.length === 0}
          onClick={handleWord}
          className="h-11 px-4 rounded-xl bg-violet text-white text-xs sm:text-sm font-bold shadow-xs hover:brightness-105 active:scale-95 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <FileText className="w-4 h-4" />
          Word Doc (.doc)
        </button>
        <button
          type="button"
          disabled={report.items.length === 0}
          onClick={handleCopy}
          className="h-11 px-4 rounded-xl bg-mist border border-line text-ink text-xs sm:text-sm font-bold hover:bg-line active:scale-95 transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {copiedText ? <Check className="w-4 h-4 text-teal-dark" /> : <Copy className="w-4 h-4" />}
          {copiedText ? 'Copied!' : 'Copy Summary'}
        </button>
      </div>
    </ModalShell>
  );
}
