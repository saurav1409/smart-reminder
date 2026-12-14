import { useMemo, useState } from 'react';
import ModalShell from './ModalShell';
import { formatLocalDate } from '../utils/dateUtils';
import {
  buildAparReportData,
  formatAparMarkdown,
  getAparPeriodPresets,
} from '../utils/aparReportUtils';
import { exportAparToExcel, exportAparToMarkdown } from '../utils/aparExport';

const STATUS_OPTIONS = [
  { id: 'all', label: 'All Work Tasks' },
  { id: 'completed', label: 'Completed Only' },
  { id: 'in_progress', label: 'In Progress Only' },
];

const GROUP_BY_OPTIONS = [
  { id: 'status', label: 'By Status' },
  { id: 'tag', label: 'By Tag' },
  { id: 'officer', label: 'By Officer' },
];

export default function AparReportModal({ isOpen, onClose, tasks, currentDate }) {
  const presets = useMemo(() => getAparPeriodPresets(new Date()), [currentDate]);
  const [selectedPresetId, setSelectedPresetId] = useState('all');
  const [customFrom, setCustomFrom] = useState(() => presets.find((p) => p.id === 'current_fy')?.fromDate || '');
  const [customTo, setCustomTo] = useState(() => currentDate || formatLocalDate(new Date()));
  const [statusFilter, setStatusFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [officerFilter, setOfficerFilter] = useState('all');
  const [groupBy, setGroupBy] = useState('status');
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [exportError, setExportError] = useState('');
  const [copied, setCopied] = useState(false);

  const activePreset = presets.find((p) => p.id === selectedPresetId) || presets[0];
  const effectiveFrom = selectedPresetId === 'custom' ? customFrom || null : activePreset.fromDate;
  const effectiveTo = selectedPresetId === 'custom' ? customTo || null : activePreset.toDate;

  const periodLabel =
    selectedPresetId === 'custom'
      ? `${customFrom || 'Start'} to ${customTo || 'Present'}`
      : activePreset.label;

  const reportData = useMemo(
    () =>
      buildAparReportData(tasks, {
        fromDate: effectiveFrom,
        toDate: effectiveTo,
        statusFilter,
        tagFilter,
        officerFilter,
      }),
    [tasks, effectiveFrom, effectiveTo, statusFilter, tagFilter, officerFilter]
  );

  const generatedDate = currentDate || formatLocalDate(new Date());

  const handleDownloadExcel = async () => {
    setIsExportingExcel(true);
    setExportError('');
    try {
      await exportAparToExcel(reportData, { periodLabel, generatedDate });
    } catch (err) {
      console.error('APAR Excel export failed:', err);
      setExportError('Failed to export APAR Report Excel file. Please try again.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleDownloadMarkdown = () => {
    exportAparToMarkdown(reportData, { periodLabel, generatedDate, groupBy });
  };

  const handleCopyText = async () => {
    const text = formatAparMarkdown(reportData, { periodLabel, generatedDate, groupBy });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="APAR Report"
      maxWidthClass="max-w-2xl"
      cardClassName="max-h-[90vh] flex flex-col"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">📄</span>
            <h3 className="font-display font-extrabold text-xl text-ink">APAR Report</h3>
          </div>
          <p className="text-xs text-ink-soft mt-1">
            Export your Work tasks, remarks, and subtasks for annual self-appraisal.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-xl bg-mist text-ink-soft hover:text-ink hover:bg-line/60 flex items-center justify-center text-xs font-bold transition active:scale-95"
          aria-label="Close APAR Report modal"
        >
          ✕
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-4 overflow-y-auto pr-0.5 flex-1">
        {/* Period Filter */}
        <div>
          <span className="block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2">
            Appraisal Period
          </span>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPresetId(preset.id)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${
                    isSelected
                      ? 'bg-amber-soft text-amber-dark border-amber/40 shadow-2xs'
                      : 'bg-mist text-ink-soft border-line hover:text-ink'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {selectedPresetId === 'custom' && (
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs text-ink-soft font-semibold">
                <span>From</span>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-ink-soft font-semibold">
                <span>To</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber"
                />
              </label>
            </div>
          )}
        </div>

        {/* Status & Grouping */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2">
              Task Status
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-xl bg-mist p-1 border border-line/80">
              {STATUS_OPTIONS.map((opt) => {
                const isSelected = statusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    aria-pressed={isSelected}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? 'bg-paper text-ink shadow-2xs border border-line/70'
                        : 'text-ink-soft hover:text-ink border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2">
              Markdown Grouping
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-xl bg-mist p-1 border border-line/80">
              {GROUP_BY_OPTIONS.map((opt) => {
                const isSelected = groupBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGroupBy(opt.id)}
                    aria-pressed={isSelected}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${
                      isSelected
                        ? 'bg-amber-soft text-amber-dark shadow-2xs border border-amber/30'
                        : 'text-ink-soft hover:text-ink border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {(reportData.availableTags?.length > 0 || reportData.availableOfficers?.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {reportData.availableTags?.length > 0 && (
              <label className="flex flex-col gap-1 text-xs text-ink-soft font-semibold">
                <span className="font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint">
                  Filter by Tag
                </span>
                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  className="rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber"
                >
                  <option value="all">All Tags</option>
                  {reportData.availableTags.map((tag) => (
                    <option key={tag} value={tag}>#{tag}</option>
                  ))}
                  <option value="__untagged__">Untagged Only</option>
                </select>
              </label>
            )}
            {reportData.availableOfficers?.length > 0 && (
              <label className="flex flex-col gap-1 text-xs text-ink-soft font-semibold">
                <span className="font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint">
                  Filter by Officer
                </span>
                <select
                  value={officerFilter}
                  onChange={(e) => setOfficerFilter(e.target.value)}
                  className="rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-officer"
                >
                  <option value="all">All Officers</option>
                  {reportData.availableOfficers.map((off) => (
                    <option key={off.id} value={String(off.id)}>
                      {off.name}{off.fileNo ? ` (${off.fileNo})` : ''}
                    </option>
                  ))}
                  <option value="__unlinked__">Unlinked / General</option>
                </select>
              </label>
            )}
          </div>
        )}

        {/* Live Summary Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-line bg-mist/50 px-3.5 py-2.5 text-center">
            <p className="font-display font-extrabold text-lg text-ink">{reportData.stats.total}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">Total</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-center">
            <p className="font-display font-extrabold text-lg text-emerald-700">{reportData.stats.completed}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-700/80">Completed</p>
          </div>
          <div className="rounded-2xl border border-amber/30 bg-amber-soft/60 px-3.5 py-2.5 text-center">
            <p className="font-display font-extrabold text-lg text-amber-dark">{reportData.stats.inProgress}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-amber-dark/80">In Progress</p>
          </div>
        </div>

        {/* Preview List */}
        <div className="rounded-2xl border border-line bg-mist/30 p-3 max-h-56 overflow-y-auto">
          {reportData.items.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-faint font-medium">
              No work tasks found for this period and filter.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {reportData.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-line/80 bg-paper px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">
                      {idx + 1}. {item.title}
                    </span>
                    <span
                      className={`flex-none rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold border ${
                        item.isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-soft/70 text-amber-dark border-amber/30'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  {item.remarks && (
                    <p className="text-[11.5px] text-ink-soft mt-1 whitespace-pre-line">
                      {item.remarks}
                    </p>
                  )}
                  {item.progressNotes?.length > 0 && (
                    <ul className="mt-1 flex flex-col gap-0.5">
                      {item.progressNotes.map((n) => (
                        <li key={`${n.date}-${n.at}`} className="text-[11.5px] text-ink-soft">
                          <span className="mr-1.5 font-mono text-[10.5px] font-semibold text-amber-dark">{n.date}</span>
                          {n.text}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-ink-faint">
                    {item.officerName && (
                      <span className="rounded-full bg-officer-soft text-officer-dark border border-officer/30 px-2 py-0.25 font-sans font-semibold">
                        👤 {item.officerName}
                      </span>
                    )}
                    {item.tags?.map((tag) => (
                      <span key={tag} className="rounded-full bg-mist border border-line px-1.5 py-0.25 text-ink-soft">
                        #{tag}
                      </span>
                    ))}
                    {item.dueDate && <span>Due {item.dueDate}</span>}
                    {item.isCompleted && item.completedDate && <span>Completed {item.completedDate}</span>}
                    {!item.isCompleted && item.lastActionDate && <span>Last action {item.lastActionDate}</span>}
                    {item.subtasks.length > 0 && (
                      <span>
                        · {item.subtasks.filter((s) => s.completed).length}/{item.subtasks.length} subtasks done
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Action Buttons */}
      {exportError && (
        <p className="mt-3 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2 text-xs font-medium text-coral" role="alert">
          {exportError}
        </p>
      )}
      <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleCopyText}
          disabled={reportData.items.length === 0}
          className="px-3.5 py-2.5 rounded-xl bg-mist border border-line text-ink-soft hover:text-ink hover:bg-line/50 text-xs font-semibold transition active:scale-95 disabled:opacity-40"
        >
          {copied ? '✓ Copied!' : '📋 Copy Summary'}
        </button>
        <button
          type="button"
          onClick={handleDownloadMarkdown}
          disabled={reportData.items.length === 0}
          className="px-3.5 py-2.5 rounded-xl bg-violet-soft text-violet border border-violet/25 hover:bg-violet hover:text-white text-xs font-semibold transition active:scale-95 disabled:opacity-40"
        >
          ⬇ Markdown (.md)
        </button>
        <button
          type="button"
          onClick={handleDownloadExcel}
          disabled={reportData.items.length === 0 || isExportingExcel}
          className="px-4 py-2.5 rounded-xl bg-amber text-white hover:brightness-105 text-xs font-semibold shadow-sm transition active:scale-95 disabled:opacity-40"
        >
          {isExportingExcel ? 'Exporting...' : '📊 Download Excel (.xlsx)'}
        </button>
      </div>
    </ModalShell>
  );
}
