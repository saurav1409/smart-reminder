import { useMemo, useState } from 'react';
import { filterTasksBySearch } from '../utils/taskSearchUtils';
import { normalizeTaskAttachments } from '../utils/pdfAttachmentUtils';
import { TaskAttachmentList } from './WorkPdfSection';
import { formatHistoryAgo, formatHistoryDate, getTaskCompletionDates } from '../utils/historyUtils';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: '☀️ Today' },
  { id: 'work', label: '💼 Work' },
  { id: 'workout', label: '⚡ Workout' },
  { id: 'habit', label: '🎯 Skills' },
];

export default function CompletedTasksView({
  completedTasks,
  allTasks = [],
  columnMeta,
  onRestore,
  onDownloadTaskPdf,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [downloadingPdfId, setDownloadingPdfId] = useState(null);

  const handleDownloadPdf = async (att) => {
    if (!onDownloadTaskPdf || downloadingPdfId) return;
    setDownloadingPdfId(att.id);
    try {
      await onDownloadTaskPdf(att);
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const { tasks: filteredTasks } = useMemo(
    () => filterTasksBySearch(completedTasks, allTasks, searchQuery, categoryFilter),
    [completedTasks, allTasks, searchQuery, categoryFilter]
  );

  const hasActiveFilter = Boolean(searchQuery.trim()) || categoryFilter !== 'all';

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        <div className="flex items-center justify-between gap-3 pb-5 mb-5 border-b border-line">
          <div>
            <h2 className="font-display font-extrabold text-[22px] text-ink m-0">Completed Tasks</h2>
            <p className="text-xs text-ink-faint font-mono mt-0.5">
              {hasActiveFilter
                ? `${filteredTasks.length} of ${completedTasks.length} completed tasks`
                : `${completedTasks.length} completed ${completedTasks.length === 1 ? 'task' : 'tasks'} (most recent first)`}
            </p>
          </div>
        </div>

        {completedTasks.length > 0 && (
          <div className="mb-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-mist/45 px-3 py-1.5">
              <span className="px-1 text-ink-faint" aria-hidden="true">⌕</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search completed tasks, remarks, or subtasks..."
                aria-label="Search completed tasks"
                className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter completed tasks by category">
              {CATEGORY_FILTERS.map((opt) => {
                const isActive = categoryFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategoryFilter(opt.id)}
                    aria-pressed={isActive}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-mist/70 text-ink-soft border-line hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filteredTasks.length === 0 ? (
          <div className="py-20 text-center text-ink-faint font-medium text-sm">
            {hasActiveFilter ? (
              <div>
                <p>No completed tasks match your filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                  }}
                  className="mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              'No completed tasks found.'
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredTasks.map((task) => {
              const origCol = task.previousColumn === 'weekend' ? 'today' : (task.previousColumn || 'today');
              const colMeta = columnMeta[origCol] || columnMeta.today;
              return (
                <div
                  key={task.id}
                  className="bg-paper border border-line rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-medium line-through text-ink-faint block [overflow-wrap:anywhere]">
                      {task.content}
                    </span>
                    {task.remarks && (
                      <p className="text-xs text-ink-faint/90 mt-1 line-clamp-2 whitespace-pre-line">
                        {task.remarks}
                      </p>
                    )}
                    {normalizeTaskAttachments(task.attachments).length > 0 && (
                      <div className="mt-2">
                        <TaskAttachmentList
                          attachments={task.attachments}
                          onDownload={onDownloadTaskPdf ? handleDownloadPdf : undefined}
                          downloadingId={downloadingPdfId}
                          compact
                        />
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-ink-faint">
                      <span className="inline-flex items-center gap-1 rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-sans font-semibold text-ink-soft">
                        <span>{colMeta.icon}</span>
                        <span>{colMeta.title}</span>
                      </span>
                      {task.completedDate && (
                        <span className="font-sans font-semibold text-emerald-700">
                          ✓ Completed {formatHistoryDate(task.completedDate)}
                          <span className="font-mono font-normal text-ink-faint"> · {formatHistoryAgo(task.completedDate)}</span>
                        </span>
                      )}
                      {getTaskCompletionDates(task).length > 1 && (
                        <span>done {getTaskCompletionDates(task).length} times</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestore(task.id)}
                    className="self-end sm:self-center flex-none text-xs font-semibold px-4 py-2 bg-mist text-ink-soft hover:text-ink hover:bg-line/60 rounded-xl active:scale-95 transition"
                  >
                    Restore
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
