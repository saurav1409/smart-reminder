import { formatCompactWorkoutPreview, getWorkoutLogs } from './workoutUtils.js';
import { formatLocalDate, parseLocalDate } from './dateUtils.js';

/**
 * Searchable history: one dated entry per thing Pratibha did.
 *
 * kinds:
 *  - 'completed' : a task (or subtask) marked complete on that date
 *  - 'note'      : a dated progress note on a task
 *  - 'workout'   : a logged workout session
 *  - 'skill'     : a logged skill session (hours)
 *  - 'project'   : an idea, checklist line or link saved in a project (dated the day it was
 *                  ticked off, otherwise the day it was saved)
 *
 * Completion dates come from `completedDates` (every day a task was ticked,
 * recurring occurrences included) plus `completedDate` (the latest one).
 */

export const HISTORY_KINDS = ['completed', 'note', 'workout', 'skill', 'project'];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDateKey = (value) => typeof value === 'string' && DATE_RE.test(value);

const normalizeCategory = (task) => {
  const raw = task?.column === 'completed' ? task?.previousColumn || 'today' : task?.column || 'today';
  return raw === 'weekend' ? 'today' : raw;
};

/** Every date a task was marked complete, oldest first, deduped. */
export function getTaskCompletionDates(task) {
  if (!task) return [];
  const dates = new Set();
  if (Array.isArray(task.completedDates)) {
    task.completedDates.forEach((d) => {
      if (isDateKey(d)) dates.add(d);
    });
  }
  if (isDateKey(task.completedDate)) dates.add(task.completedDate);
  return [...dates].sort();
}

const searchTextForTask = (task, parent) =>
  [
    task?.content,
    task?.remarks,
    task?.officerName,
    task?.officerFileNo,
    Array.isArray(task?.tags) ? task.tags.join(' ') : '',
    parent?.content,
    parent?.officerName,
    parent?.officerFileNo,
  ]
    .filter(Boolean)
    .join(' ');

const formatHours = (hours) => {
  const n = Number(hours) || 0;
  if (n <= 0) return '';
  if (n < 1) return `${Math.round(n * 60)} min`;
  return `${Math.round(n * 100) / 100}h`;
};

export function describeWorkoutLog(log) {
  if (!log) return '';
  const parts = [];
  if (log.quick) parts.push('10-min minimum');
  const preview = formatCompactWorkoutPreview(log);
  if (preview) parts.push(preview);
  if (Number.isFinite(log.durationMin) && !log.quick) parts.push(`${log.durationMin} min`);
  return parts.join(' · ');
}

const PROJECT_ITEM_LABELS = { idea: 'Idea saved', check: 'On the checklist', link: 'Link saved' };

function buildProjectEntries(projects, projectItems) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  return projectItems.flatMap((item) => {
    const project = byId.get(item.projectId);
    if (!project) return [];
    const ticked = Boolean(item.done) && isDateKey(item.doneDate);
    const savedAt = Number(item.createdAt) || 0;
    if (!ticked && !savedAt) return [];
    return [
      {
        id: `${item.id}:project`,
        taskId: item.id,
        projectId: project.id,
        kind: 'project',
        date: ticked ? item.doneDate : formatLocalDate(new Date(savedAt)),
        title: String(item.text || '').trim() || 'Untitled',
        parentTitle: project.name || '',
        category: '',
        officerName: '',
        detail: ticked ? 'Checked off' : PROJECT_ITEM_LABELS[item.kind] || '',
        searchText: [project.name, item.url].filter(Boolean).join(' '),
      },
    ];
  });
}

/**
 * Builds the full history, newest first.
 * Deleted tasks (Trash) are left out. Subtasks carry their parent's title.
 */
export function buildHistoryEntries(tasks = [], projects = [], projectItems = []) {
  const list = Array.isArray(tasks) ? tasks.filter(Boolean) : [];
  const byId = new Map(list.map((t) => [t.id, t]));
  const entries = buildProjectEntries(projects, projectItems);

  list.forEach((task) => {
    if (task.isDeleted) return;
    const parent = task.parentId ? byId.get(task.parentId) : null;
    if (parent?.isDeleted) return;
    const category = normalizeCategory(parent || task);
    const title = String(task.content || '').trim() || 'Untitled task';
    const base = {
      taskId: task.id,
      title,
      parentTitle: parent ? String(parent.content || '').trim() : '',
      category,
      officerName: (parent || task).officerName || '',
      searchText: searchTextForTask(task, parent),
    };

    const workoutLogs = parent ? [] : getWorkoutLogs(task).filter((l) => isDateKey(l?.date));
    const habitLogs = parent || !Array.isArray(task.habitLogs)
      ? []
      : task.habitLogs.filter((l) => isDateKey(l?.date));
    const loggedDates = new Set([...workoutLogs, ...habitLogs].map((l) => l.date));

    workoutLogs.forEach((log, i) => {
      entries.push({
        ...base,
        id: `${task.id}:workout:${log.date}:${i}`,
        kind: 'workout',
        date: log.date,
        detail: describeWorkoutLog(log),
        durationMin: Number.isFinite(log.durationMin) ? log.durationMin : null,
      });
    });

    habitLogs.forEach((log, i) => {
      entries.push({
        ...base,
        id: `${task.id}:skill:${log.date}:${i}`,
        kind: 'skill',
        date: log.date,
        detail: formatHours(log.hours),
      });
    });

    // A day already covered by a workout/skill log doesn't need a second "completed" row.
    getTaskCompletionDates(task).forEach((date) => {
      if (loggedDates.has(date)) return;
      entries.push({
        ...base,
        id: `${task.id}:completed:${date}`,
        kind: 'completed',
        date,
        detail: '',
      });
    });

    if (Array.isArray(task.progressNotes)) {
      task.progressNotes.forEach((note, i) => {
        const text = String(note?.text || '').trim();
        if (!text || !isDateKey(note?.date)) return;
        entries.push({
          ...base,
          id: `${task.id}:note:${note.date}:${i}`,
          kind: 'note',
          date: note.date,
          detail: text,
          searchText: `${base.searchText} ${text}`,
          at: Number.isFinite(note.at) ? note.at : 0,
        });
      });
    }
  });

  const kindOrder = { completed: 0, workout: 1, skill: 2, note: 3, project: 4 };
  return entries.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.at || 0) - (a.at || 0) ||
      kindOrder[a.kind] - kindOrder[b.kind] ||
      a.title.localeCompare(b.title)
  );
}

const tokenize = (query) =>
  String(query || '')
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);

/**
 * Filters history. Every word of the query must appear somewhere in the entry
 * (title, parent task, remarks, officer, file no., tags, note text, details),
 * so "sharma file" finds a task titled "Send file" tagged with officer Sharma.
 */
export function searchHistory(entries = [], { query = '', kind = 'all', category = 'all', year = 'all' } = {}) {
  const words = tokenize(query);
  return entries.filter((entry) => {
    if (kind !== 'all' && entry.kind !== kind) return false;
    if (category !== 'all' && entry.category !== category) return false;
    if (year !== 'all' && !entry.date.startsWith(String(year))) return false;
    if (words.length === 0) return true;
    const hay = `${entry.title} ${entry.searchText || ''} ${entry.detail || ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** Years that have history, newest first (for the year filter). */
export const getHistoryYears = (entries = []) =>
  [...new Set(entries.map((e) => e.date.slice(0, 4)))].sort().reverse();

/**
 * Per-task summary of matching entries: how many times, first and last date.
 * Sorted by most recent activity.
 */
export function summarizeHistory(entries = []) {
  const groups = new Map();
  entries.forEach((e) => {
    const key = e.taskId;
    const g = groups.get(key) || {
      taskId: e.taskId,
      title: e.title,
      parentTitle: e.parentTitle,
      kinds: new Set(),
      count: 0,
      days: new Set(),
      firstDate: e.date,
      lastDate: e.date,
      totalMinutes: 0,
    };
    g.count += 1;
    g.days.add(e.date);
    g.kinds.add(e.kind);
    if (e.date < g.firstDate) g.firstDate = e.date;
    if (e.date > g.lastDate) g.lastDate = e.date;
    if (Number.isFinite(e.durationMin)) g.totalMinutes += e.durationMin;
    groups.set(key, g);
  });
  return [...groups.values()]
    .map((g) => ({ ...g, kinds: [...g.kinds], days: g.days.size }))
    .sort((a, b) => b.lastDate.localeCompare(a.lastDate) || b.count - a.count);
}

/** Groups entries (already newest first) into months: [{ key: '2026-12', label, entries }]. */
export function groupHistoryByMonth(entries = []) {
  const groups = [];
  let current = null;
  entries.forEach((e) => {
    const key = e.date.slice(0, 7);
    if (!current || current.key !== key) {
      const d = parseLocalDate(`${key}-01`);
      current = {
        key,
        label: d ? d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : key,
        entries: [],
      };
      groups.push(current);
    }
    current.entries.push(e);
  });
  return groups;
}

/** "Fri, 19 Dec 2026" (year left out when it is the current year). */
export function formatHistoryDate(dateStr, today = new Date()) {
  const d = parseLocalDate(dateStr);
  if (!d) return dateStr || '';
  const sameYear = d.getFullYear() === today.getFullYear();
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

/** "today", "yesterday", "5 days ago", "3 weeks ago", "2 months ago", "1 year ago". */
export function formatHistoryAgo(dateStr, today = new Date()) {
  const d = parseLocalDate(dateStr);
  if (!d) return '';
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((t - d) / 86400000);
  if (days < 0) return '';
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}
