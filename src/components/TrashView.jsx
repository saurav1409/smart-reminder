import { useMemo } from 'react';

export default function TrashView({ trashedTasks, onRestore, onPermanentDelete, onEmptyTrash }) {
  const { groupedItems, totalCount } = useMemo(() => {
    const trashedIds = new Set(trashedTasks.map((t) => t.id));
    const childrenByParent = new Map();
    const topLevel = [];

    trashedTasks.forEach((task) => {
      if (task.parentId && trashedIds.has(task.parentId)) {
        const list = childrenByParent.get(task.parentId) || [];
        list.push(task);
        childrenByParent.set(task.parentId, list);
      } else {
        topLevel.push(task);
      }
    });

    childrenByParent.forEach((list) => {
      list.sort((a, b) => (a.order || 0) - (b.order || 0));
    });

    return {
      groupedItems: topLevel.map((task) => ({
        task,
        subtasks: childrenByParent.get(task.id) || [],
        isOrphanSubtask: Boolean(task.parentId),
      })),
      totalCount: trashedTasks.length,
    };
  }, [trashedTasks]);

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] mb-1 text-ink">
              Recently Deleted Tasks
            </h2>
            <p className="text-xs text-ink-soft">
              Restoring a task places it and any deleted subtasks back into your active queue.
            </p>
          </div>
          {totalCount > 0 && (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="px-3.5 py-2 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition active:scale-95 whitespace-nowrap"
            >
              🗑 Empty Trash ({totalCount})
            </button>
          )}
        </div>
        {groupedItems.length === 0 ? (
          <div className="py-24 text-center text-ink-faint font-medium">Trash is empty.</div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {groupedItems.map(({ task, subtasks, isOrphanSubtask }) => (
              <div
                key={task.id}
                className="bg-paper border border-line rounded-2xl p-3.5 sm:p-4 flex flex-col gap-2.5 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-ink [overflow-wrap:anywhere]">
                        {task.content}
                      </span>
                      {isOrphanSubtask && (
                        <span className="rounded-full bg-mist border border-line px-2 py-0.5 text-[10px] font-mono text-ink-faint">
                          Subtask
                        </span>
                      )}
                      {subtasks.length > 0 && (
                        <span className="rounded-full bg-violet-soft/70 px-2 py-0.5 text-[10px] font-mono font-semibold text-violet">
                          +{subtasks.length} {subtasks.length === 1 ? 'subtask' : 'subtasks'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end flex-none">
                    <button
                      type="button"
                      onClick={() => onRestore(task)}
                      className="px-3.5 py-2 bg-violet-soft text-violet hover:bg-violet hover:text-white font-semibold text-xs rounded-xl active:scale-95 transition"
                    >
                      Restore{subtasks.length > 0 ? ' All' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPermanentDelete(task.id)}
                      className="px-3.5 py-2 bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs rounded-xl active:scale-95 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {subtasks.length > 0 && (
                  <div className="pl-4 border-l-2 border-line/80 flex flex-col gap-1">
                    {subtasks.map((sub) => (
                      <span key={sub.id} className="text-xs text-ink-soft truncate">
                        ↳ {sub.content}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
