/**
 * Resolves the normalized category bucket ('today' | 'work' | 'workout' | 'habit')
 * for an active or completed task.
 */
export function getNormalizedTaskCategory(task) {
  if (!task) return 'today';
  const raw =
    task.column === 'completed'
      ? task.previousColumn || 'today'
      : task.column || 'today';
  return raw === 'weekend' ? 'today' : raw;
}

/**
 * Filters root tasks by optional category filter and search query.
 * Search matches root title (`content`), `remarks`, AND any non-deleted child subtask title.
 *
 * Returns `{ tasks, matchedSubtaskParentIds }`, where `matchedSubtaskParentIds`
 * contains IDs of root tasks that matched via one or more subtasks.
 */
export function filterTasksBySearch(
  rootTasks = [],
  allTasks = [],
  searchQuery = '',
  categoryFilter = 'all'
) {
  const q = String(searchQuery || '').trim().toLowerCase();
  const normalizedFilter = categoryFilter && categoryFilter !== 'all' ? categoryFilter : null;

  const subtasksByParent = new Map();
  if (q) {
    allTasks.forEach((t) => {
      if (!t || t.isDeleted || !t.parentId) return;
      const list = subtasksByParent.get(t.parentId);
      if (list) list.push(t);
      else subtasksByParent.set(t.parentId, [t]);
    });
  }

  const matchedSubtaskParentIds = new Set();
  const matched = rootTasks.filter((task) => {
    if (!task) return false;
    if (normalizedFilter && getNormalizedTaskCategory(task) !== normalizedFilter) {
      return false;
    }
    if (!q) return true;

    const tagsText = Array.isArray(task.tags) ? task.tags.join(' ') : '';
    const notesText = Array.isArray(task.progressNotes)
      ? task.progressNotes.map((n) => n?.text || '').join(' ')
      : '';
    const rootText = `${task.content || ''} ${task.remarks || ''} ${notesText} ${task.officerName || ''} ${task.officerFileNo || ''} ${tagsText}`.toLowerCase();
    const subtasks = subtasksByParent.get(task.id) || [];
    const subtaskMatch = subtasks.some((sub) =>
      String(sub.content || '').toLowerCase().includes(q)
    );
    if (subtaskMatch) {
      matchedSubtaskParentIds.add(task.id);
    }
    return rootText.includes(q) || subtaskMatch;
  });

  const openTasks = [];
  const completedTasks = [];
  matched.forEach((task) => {
    if (task.column === 'completed') completedTasks.push(task);
    else openTasks.push(task);
  });

  return { tasks: [...openTasks, ...completedTasks], matchedSubtaskParentIds };
}
