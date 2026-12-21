import { useEffect, useMemo, useState } from 'react';
import {
  buildHistoryEntries,
  formatHistoryAgo,
  formatHistoryDate,
  getHistoryYears,
  groupHistoryByMonth,
  searchHistory,
  summarizeHistory,
} from '../utils/historyUtils';

const KIND_FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'completed', label: '✓ Completed' },
  { id: 'note', label: '📝 Notes' },
  { id: 'workout', label: '⚡ Workouts' },
  { id: 'skill', label: '🎯 Skills' },
  { id: 'project', label: '📁 Projects' },
];

const KIND_META = {
  completed: { icon: '✓', label: 'Completed', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  note: { icon: '📝', label: 'Note', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  workout: { icon: '⚡', label: 'Workout', chip: 'bg-sky-50 text-sky-700 border-sky-200' },
  skill: { icon: '🎯', label: 'Skill', chip: 'bg-violet-50 text-violet-700 border-violet-200' },
  project: { icon: '📁', label: 'Project', chip: 'bg-blue-50 text-blue-700 border-blue-200' },
};

const PAGE_SIZE = 120;

export default function HistoryView({
  allTasks = [],
  projects = [],
  projectItems = [],
  columnMeta = {},
  onOpenProject,
}) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [year, setYear] = useState('all');
  const [focusTaskId, setFocusTaskId] = useState(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const entries = useMemo(
    () => buildHistoryEntries(allTasks, projects, projectItems),
    [allTasks, projects, projectItems]
  );
  const years = useMemo(() => getHistoryYears(entries), [entries]);

  const matched = useMemo(() => {
    const base = searchHistory(entries, { query, kind, year });
    return focusTaskId ? base.filter((e) => e.taskId === focusTaskId) : base;
  }, [entries, query, kind, year, focusTaskId]);

  const kindCounts = useMemo(() => {
    const counts = { all: 0 };
    searchHistory(entries, { query, year }).forEach((e) => {
      if (focusTaskId && e.taskId !== focusTaskId) return;
      counts.all += 1;
      counts[e.kind] = (counts[e.kind] || 0) + 1;
    });
    return counts;
  }, [entries, query, year, focusTaskId]);

  const summary = useMemo(
    () => (query.trim() ? summarizeHistory(searchHistory(entries, { query, kind, year })) : []),
    [entries, query, kind, year]
  );

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [query, kind, year, focusTaskId]);

  const groups = useMemo(() => groupHistoryByMonth(matched.slice(0, limit)), [matched, limit]);
  const focusTask = focusTaskId ? summary.find((s) => s.taskId === focusTaskId) : null;
  const hasFilter = Boolean(query.trim()) || kind !== 'all' || year !== 'all' || Boolean(focusTaskId);

  const resetAll = () => {
    setQuery('');
    setKind('all');
    setYear('all');
    setFocusTaskId(null);
  };

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        <div className="pb-5 mb-5 border-b border-line">
          <h2 className="font-display font-extrabold text-[22px] text-ink m-0">History</h2>
          <p className="text-xs text-ink-faint font-mono mt-0.5">
            {hasFilter
              ? `${matched.length} of ${entries.length} entries`
              : `${entries.length} things you did or saved, newest first`}
          </p>
        </div>

        <div className="mb-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-mist/45 px-3 py-1.5">
            <span className="px-1 text-ink-faint" aria-hidden="true">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusTaskId(null);
              }}
              placeholder='Search e.g. "Sharma file" or "squats"'
              aria-label="Search history"
              autoFocus
              className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
            />
            {hasFilter && (
              <button
                type="button"
                onClick={resetAll}
                className="rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter history by type">
            {KIND_FILTERS.map((opt) => {
              const isActive = kind === opt.id;
              const count = kindCounts[opt.id] || 0;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKind(opt.id)}
                  aria-pressed={isActive}
                  className={`rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 ${
                    isActive
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-mist/70 text-ink-soft border-line hover:text-ink'
                  }`}
                >
                  {opt.label} <span className="opacity-70 font-mono">{count}</span>
                </button>
              );
            })}
            {years.length > 1 && (
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                aria-label="Filter history by year"
                className="ml-auto rounded-full border border-line bg-mist/70 px-3 py-1 text-xs font-semibold text-ink-soft"
              >
                <option value="all">All years</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {summary.length > 0 && (
          <div className="mb-6">
            <p className="text-[11px] font-mono uppercase tracking-wide text-ink-faint mb-2">
              {focusTask ? 'Showing one match · tap again to see all' : 'Best matches · tap one to see only it'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {summary.slice(0, 6).map((s) => {
                const isFocused = focusTaskId === s.taskId;
                return (
                  <button
                    key={s.taskId}
                    type="button"
                    onClick={() => setFocusTaskId(isFocused ? null : s.taskId)}
                    aria-pressed={isFocused}
                    className={`text-left rounded-2xl border p-3 transition active:scale-[0.98] ${
                      isFocused ? 'border-emerald-500 bg-emerald-50/70' : 'border-line bg-mist/40 hover:bg-mist/70'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-ink [overflow-wrap:anywhere]">{s.title}</span>
                    {s.parentTitle && (
                      <span className="block text-[11px] text-ink-faint">in {s.parentTitle}</span>
                    )}
                    <span className="mt-1 block text-xs text-ink-soft">
                      {s.days === 1 ? 'Once' : `${s.days} days`} · last {formatHistoryDate(s.lastDate)} ({formatHistoryAgo(s.lastDate)})
                      {s.days > 1 && <> · first {formatHistoryDate(s.firstDate)}</>}
                      {s.totalMinutes > 0 && <> · {s.totalMinutes} min total</>}
                    </span>
                  </button>
                );
              })}
            </div>
            {summary.length > 6 && !focusTask && (
              <p className="mt-2 text-[11px] text-ink-faint">and {summary.length - 6} more below</p>
            )}
          </div>
        )}

        {matched.length === 0 ? (
          <div className="py-20 text-center text-ink-faint font-medium text-sm">
            {hasFilter ? (
              <div>
                <p>Nothing in your history matches that.</p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              'Tick off tasks, add notes or log workouts and they will show up here.'
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {groups.map((group) => (
              <section key={group.key}>
                <h3 className="sticky top-0 z-[1] mb-2 bg-paper/90 py-1 text-xs font-bold uppercase tracking-wide text-ink-soft">
                  {group.label} <span className="font-mono font-normal text-ink-faint">· {group.entries.length}</span>
                </h3>
                <ol className="flex flex-col gap-2">
                  {group.entries.map((entry) => {
                    const meta = KIND_META[entry.kind] || KIND_META.completed;
                    const colMeta =
                      entry.kind === 'project' ? {} : columnMeta[entry.category] || columnMeta.today || {};
                    return (
                      <li
                        key={entry.id}
                        className="bg-paper border border-line rounded-2xl p-3 sm:p-3.5 flex gap-3 shadow-2xs"
                      >
                        <div className="w-[74px] flex-none text-right">
                          <span className="block text-xs font-semibold text-ink">{formatHistoryDate(entry.date)}</span>
                          <span className="block text-[10.5px] font-mono text-ink-faint">{formatHistoryAgo(entry.date)}</span>
                        </div>
                        <div className="min-w-0 flex-1 border-l border-line pl-3">
                          <span className="block text-sm font-medium text-ink [overflow-wrap:anywhere]">
                            {entry.title}
                          </span>
                          {entry.parentTitle && (
                            <span className="block text-[11px] text-ink-faint">in {entry.parentTitle}</span>
                          )}
                          {entry.detail && (
                            <p
                              className={`text-xs mt-1 whitespace-pre-line [overflow-wrap:anywhere] ${
                                entry.kind === 'note' ? 'text-ink-soft' : 'text-ink-faint font-mono'
                              }`}
                            >
                              {entry.detail}
                            </p>
                          )}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${meta.chip}`}
                            >
                              {meta.icon} {meta.label}
                            </span>
                            {colMeta.title && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                                {colMeta.icon} {colMeta.title}
                              </span>
                            )}
                            {entry.kind === 'project' && onOpenProject && (
                              <button
                                type="button"
                                onClick={() => onOpenProject(entry.projectId)}
                                className="rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft hover:text-ink transition"
                              >
                                Open project
                              </button>
                            )}
                            {entry.officerName && (
                              <span className="inline-flex items-center rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                                {entry.officerName}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
            {matched.length > limit && (
              <button
                type="button"
                onClick={() => setLimit((n) => n + PAGE_SIZE)}
                className="self-center px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition"
              >
                Show more ({matched.length - limit} left)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
