import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  Check,
  ExternalLink,
  MessageSquarePlus,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { Officer, WorkTask } from '../types';
import { OfficerSearchSelect } from './OfficerSearchSelect';
import {
  appendOfficerWorkNote,
  assignWorkTaskOfficer,
  createOfficerWorkTask,
  formatLocalDateISO,
  isWorkCategoryTask,
  softDeleteOfficerWorkTask,
  toggleOfficerWorkTaskComplete,
} from '../workTasksApi';

export type WorkHubFilter = 'all' | 'pending' | 'linked' | 'unlinked' | 'completed';

interface WorkTasksHubProps {
  officers: Officer[];
  workTasks: WorkTask[];
  initialFilter?: WorkHubFilter;
  onOpenOfficer: (officerId: number, initialTab?: 'docs' | 'work') => void;
}

export const WorkTasksHub: React.FC<WorkTasksHubProps> = ({
  officers,
  workTasks,
  initialFilter = 'pending',
  onOpenOfficer,
}) => {
  const [filter, setFilter] = useState<WorkHubFilter>(initialFilter);
  const [officerFilter, setOfficerFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  // Quick-add state
  const [title, setTitle] = useState('');
  const [newOfficerId, setNewOfficerId] = useState('');
  const [priority, setPriority] = useState<'Normal' | 'High' | 'Low'>('Normal');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);

  // Inline note & officer assign state
  const [noteTaskId, setNoteTaskId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const todayStr = formatLocalDateISO();

  const sortedOfficers = useMemo(
    () =>
      [...officers].sort((a, b) => {
        if ((a.is_demo || 0) !== (b.is_demo || 0)) return (a.is_demo || 0) - (b.is_demo || 0);
        return a.name.localeCompare(b.name);
      }),
    [officers]
  );

  const officerById = useMemo(
    () => new Map(officers.map((o) => [Number(o.id), o])),
    [officers]
  );

  const { allWorkRoots, subtasksByParent, stats } = useMemo(() => {
    const subMap = new Map<string, WorkTask[]>();
    workTasks.forEach((t) => {
      if (!t.parentId) return;
      const list = subMap.get(t.parentId) || [];
      list.push(t);
      subMap.set(t.parentId, list);
    });

    const roots = workTasks
      .filter(isWorkCategoryTask)
      .sort((a, b) => {
        const aDone = a.column === 'completed';
        const bDone = b.column === 'completed';
        if (aDone !== bDone) return aDone ? 1 : -1;
        return (b.lastActionAt || b.createdAt || 0) - (a.lastActionAt || a.createdAt || 0);
      });

    let pending = 0;
    let linkedPending = 0;
    let unlinkedPending = 0;
    let overdue = 0;
    let completed = 0;

    roots.forEach((t) => {
      if (t.column === 'completed') {
        completed += 1;
      } else {
        pending += 1;
        if (t.officerId != null) linkedPending += 1;
        else unlinkedPending += 1;
        if (t.dueDate && t.dueDate < todayStr) overdue += 1;
      }
    });

    return {
      allWorkRoots: roots,
      subtasksByParent: subMap,
      stats: { total: roots.length, pending, linkedPending, unlinkedPending, overdue, completed },
    };
  }, [workTasks, todayStr]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allWorkRoots.filter((t) => {
      const isDone = t.column === 'completed';
      if (filter === 'pending' && isDone) return false;
      if (filter === 'completed' && !isDone) return false;
      if (filter === 'linked' && t.officerId == null) return false;
      if (filter === 'unlinked' && t.officerId != null) return false;

      if (officerFilter !== 'ALL') {
        if (officerFilter === 'UNLINKED') {
          if (t.officerId != null) return false;
        } else if (String(t.officerId ?? '') !== officerFilter) {
          return false;
        }
      }

      if (q) {
        const subs = (subtasksByParent.get(t.id) || []).map((s) => s.content).join(' ');
        const hay = `${t.content} ${t.remarks || ''} ${t.officerName || ''} ${t.officerFileNo || ''} ${(t.tags || []).join(' ')} ${subs}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allWorkRoots, filter, officerFilter, search, subtasksByParent]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      const off = newOfficerId ? officerById.get(Number(newOfficerId)) || null : null;
      await createOfficerWorkTask(off, {
        title,
        priority,
        dueDate,
        tags: tagsInput,
        remarks,
      });
      setTitle('');
      setPriority('Normal');
      setDueDate('');
      setTagsInput('');
      setRemarks('');
    } catch (err: any) {
      setError(err?.message || 'Failed to create work task.');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignOfficer = async (taskId: string, nextOfficerIdStr: string) => {
    setAssigningId(taskId);
    setError(null);
    try {
      const off = nextOfficerIdStr ? officerById.get(Number(nextOfficerIdStr)) || null : null;
      await assignWorkTaskOfficer(taskId, off);
    } catch (err: any) {
      setError(err?.message || 'Could not update officer tag.');
    } finally {
      setAssigningId(null);
    }
  };

  const handleSaveNote = async (e: React.FormEvent, task: WorkTask) => {
    e.preventDefault();
    if (!noteText.trim() || savingNote) return;
    setSavingNote(true);
    setError(null);
    try {
      await appendOfficerWorkNote(task, noteText);
      setNoteText('');
      setNoteTaskId(null);
    } catch (err: any) {
      setError(err?.message || 'Could not save progress note.');
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-[1440px] mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
          <Briefcase className="h-6 w-6 text-indigo-600" />
          Dayboard Work Tasks &amp; Officer Tagging
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          View all Work tasks from Dayboard, manually tag tasks to PA-II Officers in 1 click, log
          dated APAR progress notes, and mark items complete — synced live both ways.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setFilter('linked')}
          className="text-left rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 hover:bg-indigo-50 transition cursor-pointer"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
            Officer-Tagged Pending
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.linkedPending}</div>
          <div className="text-[11px] text-indigo-700/80">Visible on officer cases</div>
        </button>

        <button
          type="button"
          onClick={() => setFilter('unlinked')}
          className="text-left rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 hover:bg-amber-50 transition cursor-pointer"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Unlinked Pending
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.unlinkedPending}</div>
          <div className="text-[11px] text-amber-800/80">Ready to tag to an officer</div>
        </button>

        <button
          type="button"
          onClick={() => setFilter('pending')}
          className="text-left rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 hover:bg-rose-50 transition cursor-pointer"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
            Overdue
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.overdue}</div>
          <div className="text-[11px] text-rose-700/80">Past due date</div>
        </button>

        <button
          type="button"
          onClick={() => setFilter('completed')}
          className="text-left rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 hover:bg-emerald-50 transition cursor-pointer"
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Completed Work
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.completed}</div>
          <div className="text-[11px] text-emerald-700/80">Included in APAR Report</div>
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Quick Add Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Plus className="h-3.5 w-3.5 text-indigo-600" />
          Quick Add Work Task (Syncs Live to Dayboard)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What work task needs to be tracked?"
            className="md:col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <OfficerSearchSelect
            officers={sortedOfficers}
            value={newOfficerId}
            onChange={setNewOfficerId}
            placeholder="Tag Officer (Optional)…"
            emptyLabel="Clear officer"
            size="md"
            ariaLabel="Tag officer for new work task"
            className="md:col-span-3"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'Normal' | 'High' | 'Low')}
            aria-label="Priority"
            className="md:col-span-1 rounded-lg border border-slate-300 px-2 py-2 text-sm bg-white"
          >
            <option value="Normal">Norm</option>
            <option value="High">High</option>
            <option value="Low">Low</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Due date"
            className="md:col-span-2 rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
          />
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Tags (LPC, Audit)"
            className="md:col-span-2 rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Remarks / initial progress note (optional)..."
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:bg-white focus:border-indigo-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? 'Adding...' : 'Add Work Task'}
          </button>
        </div>
      </form>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, remarks, tags, or officer name..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={officerFilter}
          onChange={(e) => setOfficerFilter(e.target.value)}
          aria-label="Filter by officer"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 max-w-[220px]"
        >
          <option value="ALL">All Officers</option>
          <option value="UNLINKED">Unlinked Only</option>
          {sortedOfficers.map((o) => (
            <option key={o.id} value={String(o.id)}>
              {o.salutation ? `${o.salutation} ` : ''}
              {o.name}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['pending', `Pending (${stats.pending})`],
              ['unlinked', `Unlinked (${stats.unlinkedPending})`],
              ['linked', 'Linked'],
              ['completed', `Done (${stats.completed})`],
              ['all', `All (${stats.total})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                filter === key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      {visibleTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center text-sm text-slate-400">
          No Dayboard Work tasks match your current filters.
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleTasks.map((task) => {
            const isDone = task.column === 'completed';
            const isOverdue = Boolean(!isDone && task.dueDate && task.dueDate < todayStr);
            const linkedOfficer = task.officerId != null ? officerById.get(Number(task.officerId)) : null;
            const subtasks = subtasksByParent.get(task.id) || [];

            return (
              <div
                key={task.id}
                className={`rounded-2xl border bg-white p-4 shadow-2xs transition ${
                  isDone ? 'border-slate-200 opacity-75' : 'border-slate-200 hover:border-indigo-200'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleOfficerWorkTaskComplete(task)}
                      title={isDone ? 'Mark pending' : 'Mark complete'}
                      className={`mt-0.5 h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer transition ${
                        isDone
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 hover:border-indigo-500'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-sm font-semibold ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {task.content}
                        </span>
                        {!isDone && task.priority === 'High' && (
                          <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            ▲ High
                          </span>
                        )}
                        {task.dueDate && !isDone && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-mono font-semibold ${
                              isOverdue
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            <CalendarClock className="h-3 w-3" />
                            {isOverdue ? `Overdue · ${task.dueDate}` : `Due ${task.dueDate}`}
                          </span>
                        )}
                        {isDone && task.completedDate && (
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-emerald-700">
                            Done {task.completedDate}
                          </span>
                        )}
                        {(task.tags || []).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-amber-800"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {task.remarks && (
                        <p className="mt-1.5 text-xs text-slate-600 whitespace-pre-line line-clamp-3">
                          {task.remarks}
                        </p>
                      )}

                      {subtasks.length > 0 && (
                        <div className="mt-1.5 text-[11px] font-mono text-slate-500">
                          {subtasks.filter((s) => s.column === 'completed').length}/{subtasks.length}{' '}
                          subtasks done
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right controls: 1-click Officer Tagging + Open Officer + Note + Delete */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <UserCheck
                        className={`h-4 w-4 shrink-0 ${
                          task.officerId != null ? 'text-indigo-600' : 'text-slate-300'
                        }`}
                      />
                      <OfficerSearchSelect
                        officers={sortedOfficers}
                        value={task.officerId != null ? String(task.officerId) : ''}
                        disabled={assigningId === task.id}
                        onChange={(nextId) => handleAssignOfficer(task.id, nextId)}
                        placeholder="Tag to officer…"
                        emptyLabel="Unlink officer"
                        align="right"
                        tone={task.officerId != null ? 'indigo' : 'amber'}
                        ariaLabel={`Assign officer to ${task.content}`}
                        className="w-48 sm:w-52"
                      />
                    </div>

                    {linkedOfficer && (
                      <button
                        type="button"
                        onClick={() => onOpenOfficer(linkedOfficer.id, 'work')}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                        title="Open this officer's case"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Case
                      </button>
                    )}

                    {!isDone && (
                      <button
                        type="button"
                        onClick={() => {
                          setNoteTaskId((curr) => (curr === task.id ? null : task.id));
                          setNoteText('');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        + Note
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Move "${task.content}" to Dayboard Trash?`)) {
                          softDeleteOfficerWorkTask(task.id);
                        }
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 cursor-pointer"
                      title="Move task to Trash"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {noteTaskId === task.id && (
                  <form
                    onSubmit={(e) => handleSaveNote(e, task)}
                    className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2"
                  >
                    <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 font-mono text-[11px] font-semibold text-amber-800 shrink-0">
                      {todayStr}
                    </span>
                    <input
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Log dated progress note (syncs to Dayboard & APAR)..."
                      autoFocus
                      className="flex-1 rounded-lg border border-amber-300 px-3 py-1.5 text-xs focus:outline-none focus:border-amber-500"
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setNoteTaskId(null)}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingNote || !noteText.trim()}
                        className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer disabled:opacity-50"
                      >
                        {savingNote ? 'Saving...' : 'Save Note'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
