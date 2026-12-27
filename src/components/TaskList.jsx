import { Fragment, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BarChart3,
  Bell,
  CheckCircle2,
  FileText,
  GripVertical,
  Loader2,
  Play,
  Sparkles,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import { formatLocalDate } from '../utils/dateUtils';
import {
  formatReminderLabel,
  getDaysSinceLastAction,
  getDueDateStatus,
  getWorkUrgency,
  isTaskReminderDue,
  isWaitingOnReply,
  normalizeProgressNotes,
} from '../utils/taskReminderUtils';
import {
  formatCompactWorkoutPreview,
  getDaysSinceExerciseLastLogged,
  getLastExerciseLog,
} from '../utils/workoutUtils';
import {
  ATTACHMENT_KINDS,
  normalizeTaskAttachments,
} from '../utils/pdfAttachmentUtils';
import { getPriorityStyle } from '../utils/priorityStyles';
import OfficerSearchSelect from './OfficerSearchSelect';
import { TaskAttachmentList } from './WorkPdfSection';

// Define the matching theme tint for hover per column
const COLUMN_HOVER_TINTS = {
  today: 'hover:bg-[#F2F0FF]',     // Soft violet hover
  work: 'hover:bg-[#FFF7E6]',      // Soft amber hover
  workout: 'hover:bg-[#E6F8F6]',   // Soft teal hover
  habit: 'hover:bg-[#F3E8FF]',     // Soft purple hover
};

const CATEGORY_META = {
  today: { label: 'Today', icon: '☀️', badge: 'bg-violet-soft/80 text-violet border-violet/20', cardEdge: 'border-l-violet' },
  weekend: { label: 'Today', icon: '☀️', badge: 'bg-violet-soft/80 text-violet border-violet/20', cardEdge: 'border-l-violet' },
  work: { label: 'Work', icon: '💼', badge: 'bg-amber-soft/80 text-amber-dark border-amber/30', cardEdge: 'border-l-amber' },
  workout: { label: 'Workout', icon: '⚡', badge: 'bg-teal-soft/70 text-teal-dark border-teal/25', cardEdge: 'border-l-teal' },
  habit: { label: 'Skills', icon: '🎯', badge: 'bg-purple-100 text-purple-700 border-purple-200', cardEdge: 'border-l-purple-500' },
  completed: { label: 'Completed', icon: '✔', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', cardEdge: 'border-l-emerald-500' },
};

const isLongRemark = (remarks) =>
  typeof remarks === 'string' && (remarks.length > 95 || remarks.includes('\n'));

export default function TaskList({ 
  rootTasks, 
  sortedTasks, 
  expandedTasks, 
  onTaskClick, 
  onComplete, 
  onSkip, 
  onDeferToTomorrow,
  onMoveToToday,
  onEdit, 
  onDelete, 
  onOpenReorder,
  onMoveToTop,
  onReorderSubtasks,
  onAddSubtask,
  onOpenHistory,
  onOpenAnalysis,
  onStartFocus,
  onOpenHabitLog,
  onOpenHabitHistory,
  activeFocusTaskId = null,
  onTouchTask,
  onAddWorkNote,
  onWorkFollowUp,
  onSetWaiting,
  onWaitingGotReply,
  onWaitingStill,
  sectionHeaders = null,
  onUploadTaskPdf,
  onDownloadTaskPdf,
  onDeleteTaskPdf,
  onOpenReminder,
  onTagClick,
  onOfficerClick,
  onAssignOfficer,
  officers = [],
  now,
  accent, 
  isToday,
  activeTab = 'today',
  completingTaskId = null,
  showCategoryBadge = false,
  searchQuery = '',
  onClearSearch = null,
  autoExpandParentIds = null,
  isAllDoneToday = false,
  completedTodayCount = 0,
}) {
  const [xpPopIds, setXpPopIds] = useState({});
  const [expandedRemarks, setExpandedRemarks] = useState({});
  const [noteTaskId, setNoteTaskId] = useState(null);
  const [waitingTaskId, setWaitingTaskId] = useState(null);
  const [waitingDraft, setWaitingDraft] = useState('');
  const [waitingDays, setWaitingDays] = useState(2);
  const [waitingError, setWaitingError] = useState('');
  const [savingWaiting, setSavingWaiting] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteError, setNoteError] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [subtaskTaskId, setSubtaskTaskId] = useState(null);
  const [subtaskDrafts, setSubtaskDrafts] = useState({});
  const [savingSubtaskParentId, setSavingSubtaskParentId] = useState(null);
  const [officerPickerTaskId, setOfficerPickerTaskId] = useState(null);
  const [savingOfficerTaskId, setSavingOfficerTaskId] = useState(null);
  const [pdfTaskId, setPdfTaskId] = useState(null);
  const [pdfKind, setPdfKind] = useState(ATTACHMENT_KINDS.INITIATING);
  const [pdfLabel, setPdfLabel] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [downloadingPdfId, setDownloadingPdfId] = useState(null);
  const [deletingPdfId, setDeletingPdfId] = useState(null);
  const [expandedPdfs, setExpandedPdfs] = useState({});

  const subtasksByParent = useMemo(() => {
    const map = new Map();
    sortedTasks.forEach((t) => {
      if (!t || t.isDeleted || !t.parentId) return;
      const list = map.get(t.parentId);
      if (list) list.push(t);
      else map.set(t.parentId, [t]);
    });
    return map;
  }, [sortedTasks]);

  const openNoteEditor = (taskId) => {
    setNoteTaskId((curr) => (curr === taskId ? null : taskId));
    setNoteDraft('');
    setNoteError('');
  };

  const openPdfDrawer = (task) => {
    const existing = normalizeTaskAttachments(task.attachments);
    const hasInitiating = existing.some((a) => a.kind === ATTACHMENT_KINDS.INITIATING);
    setPdfTaskId((curr) => (curr === task.id ? null : task.id));
    setPdfKind(hasInitiating ? ATTACHMENT_KINDS.PROGRESS : ATTACHMENT_KINDS.INITIATING);
    setPdfLabel('');
    setPdfError('');
  };

  const handleInlinePdfFiles = async (task, fileList) => {
    const file = fileList?.[0];
    if (!file || !onUploadTaskPdf || uploadingPdf) return;
    setUploadingPdf(true);
    setPdfError('');
    try {
      const result = await onUploadTaskPdf(task, {
        kind: pdfKind,
        label: pdfLabel.trim(),
        file,
      });
      if (result?.ok) {
        setPdfLabel('');
        setPdfTaskId(null);
        setExpandedPdfs((prev) => ({ ...prev, [task.id]: true }));
      } else {
        setPdfError(result?.error || 'Could not upload PDF.');
      }
    } catch (err) {
      setPdfError(err?.message || 'Could not upload PDF.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleDownloadPdf = async (att) => {
    if (!onDownloadTaskPdf || downloadingPdfId) return;
    setDownloadingPdfId(att.id);
    try {
      await onDownloadTaskPdf(att);
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const handleDeletePdf = async (task, att) => {
    if (!onDeleteTaskPdf || deletingPdfId) return;
    setDeletingPdfId(att.id);
    try {
      await onDeleteTaskPdf(task, att);
    } finally {
      setDeletingPdfId(null);
    }
  };

  const openWaitingEditor = (task) => {
    setWaitingTaskId((curr) => (curr === task.id ? null : task.id));
    setWaitingDraft(task.waitingOn || '');
    setWaitingDays(2);
    setWaitingError('');
  };

  const handleSaveWaiting = async (e, task) => {
    e.preventDefault();
    if (!onSetWaiting || savingWaiting) return;
    setSavingWaiting(true);
    setWaitingError('');
    try {
      const result = await onSetWaiting(task, waitingDraft, waitingDays);
      if (result?.ok) {
        setWaitingTaskId(null);
        setWaitingDraft('');
      } else {
        setWaitingError(result?.error || 'Could not save.');
      }
    } finally {
      setSavingWaiting(false);
    }
  };

  const handleSaveNote = async (e, task) => {
    e.preventDefault();
    if (!onAddWorkNote || savingNote) return;
    setSavingNote(true);
    setNoteError('');
    try {
      const result = await onAddWorkNote(task, noteDraft);
      if (result?.ok) {
        setNoteDraft('');
        setNoteTaskId(null);
        setExpandedRemarks((prev) => ({ ...prev, [task.id]: true }));
      } else {
        setNoteError(result?.error || 'Could not save note.');
      }
    } finally {
      setSavingNote(false);
    }
  };

  const handleSaveInlineSubtask = async (e, task, existingSubtasks) => {
    e.preventDefault();
    const draft = String(subtaskDrafts[task.id] || '').trim();
    if (!onAddSubtask || !draft || savingSubtaskParentId) return;
    setSavingSubtaskParentId(task.id);
    try {
      const ok = await onAddSubtask(task, draft, existingSubtasks);
      if (ok !== false) {
        setSubtaskDrafts((prev) => ({ ...prev, [task.id]: '' }));
        if (!expandedTasks[task.id]) {
          onTaskClick?.(task.id);
        }
      }
    } finally {
      setSavingSubtaskParentId(null);
    }
  };

  const handleAssignOfficerInline = async (task, officerIdStr) => {
    if (!onAssignOfficer || savingOfficerTaskId) return;
    const selected = officerIdStr
      ? officers.find((o) => String(o.id) === String(officerIdStr)) || null
      : null;
    setSavingOfficerTaskId(task.id);
    try {
      await onAssignOfficer(task, selected);
      setOfficerPickerTaskId(null);
    } finally {
      setSavingOfficerTaskId(null);
    }
  };

  // Shows a floating "+10 XP" badge over the checkbox briefly after completing a task
  const triggerXpPop = (id) => {
    setXpPopIds(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setXpPopIds(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 900);
  };

  if (rootTasks.length === 0) {
    const trimmedSearch = searchQuery.trim();
    if (trimmedSearch) {
      return (
        <div className="py-20 text-center animate-fade-in">
          <p className="text-ink-soft font-medium text-sm">
            No tasks matching <span className="font-semibold text-ink">"{trimmedSearch}"</span>.
          </p>
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink hover:bg-line/50 transition active:scale-95"
            >
              Clear search
            </button>
          )}
        </div>
      );
    }

    if (isAllDoneToday) {
      return (
        <div className="py-16 px-4 text-center animate-fade-in">
          <div className="celebrate-aura inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-4">
            <CheckCircle2 className="w-8 h-8" strokeWidth={2} />
          </div>
          <h3 className="font-display font-extrabold text-lg text-ink m-0">
            All caught up for today!
          </h3>
          <p className="text-xs sm:text-sm text-ink-soft mt-1.5 mb-3 max-w-xs mx-auto">
            You cleared every scheduled task for today. Take a breather or enjoy the sky.
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft border border-violet/25 px-3.5 py-1 font-mono text-[11px] font-bold text-violet">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>
              {completedTodayCount} {completedTodayCount === 1 ? 'task' : 'tasks'} completed today
            </span>
          </span>
        </div>
      );
    }

    return (
      <div className="py-20 text-center text-ink-faint font-medium text-sm animate-fade-in">
        <div className="float-gentle inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-mist/70 border border-line/70 text-violet mb-3">
          <Sparkles className="w-5 h-5" strokeWidth={2} />
        </div>
        <p className="m-0">No tasks here yet. Click "Add task" above to get started.</p>
      </div>
    );
  }

  const isSearchActive = Boolean(searchQuery.trim());
  const firstCompletedIndex = isSearchActive
    ? rootTasks.findIndex((t) => t.column === 'completed')
    : -1;
  const completedInResultsCount =
    firstCompletedIndex >= 0
      ? rootTasks.filter((t) => t.column === 'completed').length
      : 0;

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5">
      {onOpenReorder && rootTasks.length > 1 && (
        <button
          type="button"
          onClick={() => onOpenReorder()}
          className="self-end inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full border border-line bg-paper text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95"
        >
          <ArrowUpDown className="w-3.5 h-3.5" strokeWidth={2.1} />
          Reorder
        </button>
      )}
      {rootTasks.map((task, index) => {
        const showCompletedSearchDivider =
          isSearchActive && firstCompletedIndex >= 0 && index === firstCompletedIndex;
        const subtasks = subtasksByParent.get(task.id) || [];
        const isExpanded =
          Boolean(expandedTasks[task.id]) ||
          Boolean(autoExpandParentIds && autoExpandParentIds.has(task.id));
        const isCompleted = task.column === 'completed';
        const isRecurring = Boolean(task.frequency && task.frequency !== 'One Time');
        const canAddInlineSubtask = !isCompleted && task.taskType !== 'routine' && Boolean(onAddSubtask);
        const showInlineSubtaskComposer =
          canAddInlineSubtask && (isExpanded || subtaskTaskId === task.id);
        const isCompleting = completingTaskId === task.id;
        const hoverTintClass = COLUMN_HOVER_TINTS[activeTab] || 'hover:bg-mist/30';
        const showWorkAge = !isCompleted && task.column === 'work';
        const daysSinceAction = showWorkAge ? getDaysSinceLastAction(task, subtasks, now || new Date()) : null;
        const showWorkoutAge = !isCompleted && task.column === 'workout';
        const daysSinceExercise = showWorkoutAge
          ? getDaysSinceExerciseLastLogged(task.content, sortedTasks, now || new Date())
          : null;
        const lastWorkoutPreview = showWorkoutAge
          ? formatCompactWorkoutPreview(
              getLastExerciseLog(task.content, sortedTasks, { exerciseId: task.exerciseId })
            )
          : null;
        const isSkillTask = !isCompleted && task.column === 'habit';
        const skillLoggedHours = isSkillTask
          ? Math.round(
              (task.habitLogs || []).reduce((sum, l) => sum + (Number(l.hours) || 0), 0) * 100
            ) / 100
          : 0;
        const skillTargetHours = isSkillTask ? parseFloat(task.targetHours) || 0 : 0;
        const hasReminder = !isCompleted && Boolean(task.reminderAt);
        const reminderIsDue = hasReminder && isTaskReminderDue(task, now || new Date());
        const dueStatus = !isCompleted && task.dueDate
          ? getDueDateStatus(task.dueDate, formatLocalDate(now || new Date()))
          : null;
        const taskTags = Array.isArray(task.tags) ? task.tags.filter(Boolean) : [];
        const hasOfficer = Boolean(task.officerName);
        const priorityStyle = isCompleted ? null : getPriorityStyle(task);
        // Normal is the default, so its blue checkbox is enough; High and Low also get a label.
        const showPriorityPill = Boolean(priorityStyle) && priorityStyle.level !== 'Normal';
        const isWorkRow = !isCompleted && task.column === 'work';
        const isWaiting = isWorkRow && isWaitingOnReply(task);
        const waitingCheckDue = isWaiting && reminderIsDue;
        const workUrgency = isWorkRow ? getWorkUrgency(task, formatLocalDate(now || new Date())) : null;
        const urgencyClass = waitingCheckDue
          ? 'urgency-check'
          : workUrgency
            ? `urgency-${workUrgency}`
            : isWaiting
              ? 'urgency-waiting'
              : '';
        const sectionHeader = sectionHeaders?.get?.(task.id) || null;
        const categoryKey = isCompleted && task.previousColumn ? task.previousColumn : task.column;
        const categoryMeta = CATEGORY_META[categoryKey] || null;
        const showCategoryPill = showCategoryBadge && Boolean(categoryMeta);
        const cardEdgeClass =
          (showCategoryBadge && categoryMeta?.cardEdge) || accent?.cardEdge || 'border-l-violet';
        const hasLongRemark = isLongRemark(task.remarks);
        const isRemarkExpanded = Boolean(expandedRemarks[task.id]);
        const toggleRemark = () =>
          setExpandedRemarks((prev) => ({ ...prev, [task.id]: !prev[task.id] }));
        const progressNotes = normalizeProgressNotes(task.progressNotes);
        const visibleProgressNotes = isRemarkExpanded ? progressNotes : progressNotes.slice(-1);
        const taskAttachments = normalizeTaskAttachments(task.attachments);
        const isPdfsExpanded = Boolean(expandedPdfs[task.id]);
        const visibleAttachments =
          isPdfsExpanded || taskAttachments.length <= 2
            ? taskAttachments
            : taskAttachments.slice(-2);

        const workAgeBadgeClass =
          daysSinceAction === 0
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : daysSinceAction <= 2
              ? 'bg-mist text-ink-soft border-line'
              : daysSinceAction <= 6
                ? 'bg-amber-soft/80 text-amber-dark border-amber/30'
                : 'bg-coral-soft text-coral border-coral/25';

        return (
          <Fragment key={task.id}>
            {sectionHeader && (
              <div className={`flex items-center gap-2.5 ${index === 0 ? '' : 'pt-2'} pb-0.5`}>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider ${
                    sectionHeader.tone === 'coral'
                      ? 'border-coral/30 bg-coral-soft text-coral'
                      : sectionHeader.tone === 'teal'
                        ? 'border-teal/30 bg-teal-soft text-teal-dark'
                        : sectionHeader.tone === 'violet'
                          ? 'border-violet/25 bg-violet-soft text-violet'
                          : 'border-line bg-mist text-ink-soft'
                  }`}
                >
                  {sectionHeader.label}
                </span>
                <div className="flex-1 border-t border-line" />
              </div>
            )}
            {showCompletedSearchDivider && (
              <div className="flex items-center gap-2.5 pt-2 pb-0.5">
                <div className="flex-1 border-t border-line" />
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
                  Marked / Completed ({completedInResultsCount})
                </span>
                <div className="flex-1 border-t border-line" />
              </div>
            )}
          <div
            style={{ '--stagger-i': index }}
            className={`board-glass-card task-card-enter ${urgencyClass} ${officerPickerTaskId === task.id ? 'relative z-30' : ''} border border-t-line border-r-line border-b-line rounded-2xl p-3.5 sm:p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
              hoverTintClass
            } ${cardEdgeClass} border-l-4 ${
              isCompleted ? 'opacity-70 bg-mist/40' : ''
            } ${isCompleting ? 'task-completing' : ''}`}
          >
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 w-full">
                {!isCompleted && onOpenReorder && rootTasks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onOpenReorder(task.id)}
                    title="Change position"
                    aria-label={`Change position of ${task.content}`}
                    className="hidden sm:inline-flex items-center text-ink-faint cursor-pointer mt-1 hover:text-ink transition-colors"
                  >
                    <GripVertical className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                )}
                <div className="relative flex-none">
                  <button
                    onClick={() => {
                      if (!isCompleted && task.column !== 'workout' && task.column !== 'habit') {
                        triggerXpPop(task.id);
                      }
                      onComplete(task.id);
                    }}
                    aria-label={isCompleted ? `Mark "${task.content}" incomplete` : `Complete "${task.content}"`}
                    className={`check-btn relative before:absolute before:-inset-2.5 before:content-[''] w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-none transition-all duration-200 transform active:scale-75 mt-0.5 ${
                      isCompleted 
                        ? 'bg-emerald-500 border-emerald-500 text-white scale-105 shadow-xs' 
                        : priorityStyle?.check || 'border-line hover:border-ink-faint hover:bg-mist/50'
                    }`}
                    title={priorityStyle ? `${priorityStyle.level} priority` : undefined}
                  >
                    <span className={`transition-opacity duration-200 ${isCompleted ? 'opacity-100' : 'opacity-0'}`}>✓</span>
                  </button>
                  {xpPopIds[task.id] && (
                    <>
                      <span className="check-burst-ring" aria-hidden="true" />
                      <span className="xp-float pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-xs font-bold text-emerald-500 whitespace-nowrap z-10">
                        +10 XP
                      </span>
                    </>
                  )}
                </div>
                <div
                  className={`flex-1 min-w-0 ${subtasks.length > 0 || hasLongRemark ? 'cursor-pointer' : ''}`}
                  onClick={() => {
                    if (subtasks.length > 0) {
                      onTaskClick(task.id);
                    } else if (hasLongRemark) {
                      toggleRemark();
                    }
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold text-sm block min-w-0 flex-1 whitespace-normal [overflow-wrap:anywhere] transition-all duration-300 ${
                      isCompleted ? 'line-through text-ink-faint translate-x-0.5' : 'text-ink'
                    }`}>
                      {task.content}
                    </span>
                    {task.taskType === 'routine' && (
                      <span className="flex-none rounded-full bg-violet-soft/70 px-2 py-1 text-[10px] font-semibold text-violet">
                        ↻ {task.routineLists?.[task.routineIndex]?.name || 'Routine'}
                      </span>
                    )}
                    {subtasks.length > 0 && (
                      <span className="flex items-center gap-1 text-[11px] font-mono text-ink-faint flex-none select-none">
                        <span className={`inline-block transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                          ▸
                        </span>
                        {subtasks.length}
                      </span>
                    )}
                  </div>
                  {task.remarks && (
                    <div className="mt-1">
                      <p
                        className={`text-xs text-ink-soft leading-relaxed [overflow-wrap:anywhere] ${
                          isRemarkExpanded ? 'whitespace-pre-line' : 'line-clamp-2'
                        }`}
                      >
                        {task.remarks}
                      </p>
                      {hasLongRemark && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRemark();
                          }}
                          className="mt-0.5 text-[11px] font-semibold text-violet hover:underline"
                          aria-expanded={isRemarkExpanded}
                        >
                          {isRemarkExpanded ? 'Show less' : 'Show more'}
                        </button>
                      )}
                    </div>
                  )}
                  {progressNotes.length > 0 && (
                    <div className="mt-1.5">
                      <ul className="flex flex-col gap-0.5" aria-label="Progress notes">
                        {visibleProgressNotes.map((note) => (
                          <li
                            key={`${note.date}-${note.at}`}
                            className="text-xs text-ink-soft leading-relaxed [overflow-wrap:anywhere]"
                          >
                            <span className="mr-1.5 font-mono text-[10.5px] font-semibold text-amber-dark">
                              {note.date}
                            </span>
                            {note.text}
                          </li>
                        ))}
                      </ul>
                      {progressNotes.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRemark();
                          }}
                          className="mt-0.5 text-[11px] font-semibold text-violet hover:underline"
                          aria-expanded={isRemarkExpanded}
                        >
                          {isRemarkExpanded ? 'Show latest only' : `Show all ${progressNotes.length} notes`}
                        </button>
                      )}
                    </div>
                  )}
                  {taskAttachments.length > 0 && (
                    <div className="mt-2">
                      <TaskAttachmentList
                        attachments={visibleAttachments}
                        onDownload={onDownloadTaskPdf ? handleDownloadPdf : undefined}
                        onDelete={!isCompleted && onDeleteTaskPdf ? (att) => handleDeletePdf(task, att) : undefined}
                        downloadingId={downloadingPdfId}
                        deletingId={deletingPdfId}
                        compact
                      />
                      {taskAttachments.length > 2 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedPdfs((prev) => ({ ...prev, [task.id]: !prev[task.id] }));
                          }}
                          className="mt-1 text-[11px] font-semibold text-violet hover:underline"
                          aria-expanded={isPdfsExpanded}
                        >
                          {isPdfsExpanded ? 'Show fewer PDFs' : `Show all ${taskAttachments.length} PDFs`}
                        </button>
                      )}
                    </div>
                  )}
                  {(showCategoryPill || showPriorityPill || dueStatus || hasOfficer || taskTags.length > 0 || showWorkAge || showWorkoutAge || isSkillTask || hasReminder || isWorkRow) && (
                    <div className="mt-2 flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      {showCategoryPill && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badge}`}
                        >
                          <span>{categoryMeta.icon}</span>
                          <span>{categoryMeta.label}</span>
                        </span>
                      )}
                      {showPriorityPill && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-mono font-bold ${priorityStyle.pill}`}
                          title={`${priorityStyle.level} priority task`}
                        >
                          {priorityStyle.label}
                        </span>
                      )}
                      {dueStatus && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-mono font-semibold ${
                            dueStatus.state === 'overdue'
                              ? 'bg-coral-soft text-coral border-coral/30'
                              : dueStatus.state === 'today'
                                ? 'bg-amber-soft text-amber-dark border-amber/35'
                                : dueStatus.state === 'soon'
                                  ? 'bg-violet-soft/75 text-violet border-violet/25'
                                  : 'bg-mist text-ink-soft border-line'
                          }`}
                          title={`Due date: ${task.dueDate}`}
                        >
                          <span>⏳</span>
                          <span>{dueStatus.label}</span>
                        </span>
                      )}
                      {hasOfficer && (
                        <button
                          type="button"
                          onClick={(e) => {
                            if (!onOfficerClick || task.officerId == null) return;
                            e.stopPropagation();
                            onOfficerClick(task.officerId);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border border-officer/30 bg-officer-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-officer-dark ${
                            onOfficerClick && task.officerId != null ? 'hover:bg-officer hover:text-white transition cursor-pointer' : 'cursor-default'
                          }`}
                          title={task.officerFileNo ? `Officer File No: ${task.officerFileNo}` : 'Linked PA-II Officer'}
                        >
                          <span>👤</span>
                          <span className="max-w-[160px] truncate">{task.officerName}</span>
                        </button>
                      )}
                      {taskTags.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={(e) => {
                            if (!onTagClick) return;
                            e.stopPropagation();
                            onTagClick(tag);
                          }}
                          className={`inline-flex items-center rounded-full border border-line bg-mist/80 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-ink-soft ${
                            onTagClick ? 'hover:border-amber hover:bg-amber-soft hover:text-amber-dark transition cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                      {isSkillTask && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-purple-700">
                          <span>🎯</span>
                          <span>
                            {skillLoggedHours}h
                            {skillTargetHours > 0
                              ? ` / ${skillTargetHours}h (${Math.min(100, Math.round((skillLoggedHours / skillTargetHours) * 100))}%)`
                              : ' logged'}
                          </span>
                        </span>
                      )}
                      {showWorkoutAge && daysSinceExercise !== 0 && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold ${
                            daysSinceExercise === null
                              ? 'bg-mist text-ink-soft border-line'
                              : daysSinceExercise <= 3
                                ? 'bg-teal-soft/60 text-teal-dark border-teal/25'
                                : daysSinceExercise <= 6
                                  ? 'bg-amber-soft/80 text-amber-dark border-amber/30'
                                  : 'bg-coral-soft text-coral border-coral/25'
                          }`}
                          title="Calendar days since this exercise was last logged"
                        >
                          {daysSinceExercise === null
                            ? 'Not logged yet'
                            : `Last done ${daysSinceExercise}d ago`}
                        </span>
                      )}
                      {showWorkoutAge && lastWorkoutPreview && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full border border-teal/25 bg-teal-soft/40 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-teal-dark"
                          title="Summary of your last logged session for this exercise"
                        >
                          <span>Last: {lastWorkoutPreview}</span>
                        </span>
                      )}
                      {showWorkAge && daysSinceAction !== null && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold ${workAgeBadgeClass}`}
                          title="Calendar days since the last action on this work task"
                        >
                          <span>
                            {daysSinceAction === 0
                              ? 'Action today'
                              : `${daysSinceAction}d since action`}
                          </span>
                          {onTouchTask && daysSinceAction > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTouchTask(task.id);
                              }}
                              className="rounded-full bg-paper/80 px-1.5 py-0.25 text-[10px] font-sans font-bold text-ink hover:bg-paper transition active:scale-95"
                              title="Record action taken today"
                              aria-label={`Mark action taken today for ${task.content}`}
                            >
                              ↻ Today
                            </button>
                          )}
                        </span>
                      )}
                      {showWorkAge && onAddWorkNote && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openNoteEditor(task.id);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                            noteTaskId === task.id
                              ? 'bg-amber text-white border-amber'
                              : 'bg-amber-soft/75 text-amber-dark border-amber/30 hover:bg-amber hover:text-white'
                          }`}
                          title="Add a dated progress note (included in APAR Report)"
                          aria-expanded={noteTaskId === task.id}
                        >
                          <span>+ Note</span>
                        </button>
                      )}
                      {showWorkAge && onWorkFollowUp && !isWaiting && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal-soft/55 px-2 py-0.5 text-[11px] font-semibold text-teal-dark"
                          title="Log follow-up today & set reminder"
                        >
                          <span>🔔</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onWorkFollowUp(task, 3);
                            }}
                            className="rounded px-1 hover:bg-teal hover:text-white transition active:scale-95 cursor-pointer"
                            aria-label={`Follow up in 3 days for ${task.content}`}
                          >
                            3d
                          </button>
                          <span className="opacity-40">/</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onWorkFollowUp(task, 7);
                            }}
                            className="rounded px-1 hover:bg-teal hover:text-white transition active:scale-95 cursor-pointer"
                            aria-label={`Follow up in 7 days for ${task.content}`}
                          >
                            7d
                          </button>
                        </span>
                      )}
                      {showWorkAge && onUploadTaskPdf && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPdfDrawer(task);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                            pdfTaskId === task.id
                              ? 'bg-violet text-white border-violet'
                              : 'bg-violet-soft/75 text-violet border-violet/30 hover:bg-violet hover:text-white'
                          }`}
                          title="Attach initiating or progress PDF to Google Drive"
                          aria-expanded={pdfTaskId === task.id}
                        >
                          <FileText className="w-3 h-3" strokeWidth={2.2} />
                          <span>+ PDF</span>
                        </button>
                      )}
                      {showWorkAge && onAssignOfficer && officers.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOfficerPickerTaskId((curr) => (curr === task.id ? null : task.id));
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                            officerPickerTaskId === task.id
                              ? 'bg-officer text-white border-officer'
                              : 'bg-officer-soft/80 text-officer-dark border-officer/30 hover:bg-officer hover:text-white'
                          }`}
                          title={hasOfficer ? 'Change linked PA-II officer' : 'Tag this work task to a PA-II officer'}
                          aria-expanded={officerPickerTaskId === task.id}
                        >
                          <span>{hasOfficer ? '↻ Officer' : '+ Officer'}</span>
                        </button>
                      )}
                      {isWaiting && (
                        <span
                          className={`inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            waitingCheckDue
                              ? 'bg-teal text-white border-teal'
                              : 'bg-violet-soft/80 text-violet border-violet/25'
                          }`}
                          title={task.waitingSince ? `Waiting since ${task.waitingSince}` : 'Waiting on a reply'}
                        >
                          <span>📧</span>
                          <span className="min-w-0 max-w-[220px] truncate">
                            {waitingCheckDue
                              ? `Check email: ${task.waitingOn}'s reply`
                              : `Waiting on ${task.waitingOn}${
                                  task.reminderAt ? ` · check ${formatReminderLabel(task.reminderAt, now || new Date())}` : ''
                                }`}
                          </span>
                          {onWaitingGotReply && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onWaitingGotReply(task);
                              }}
                              className={`ml-0.5 flex-none whitespace-nowrap rounded-full px-1.5 py-0.25 text-[10px] font-bold transition active:scale-95 ${
                                waitingCheckDue ? 'bg-paper/90 text-teal-dark hover:bg-paper' : 'bg-paper/80 text-violet hover:bg-paper'
                              }`}
                              aria-label={`Reply received for ${task.content}`}
                              title="Reply received: stop waiting"
                            >
                              ✓ Got reply
                            </button>
                          )}
                          {onWaitingStill && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onWaitingStill(task, 2);
                              }}
                              className={`flex-none whitespace-nowrap rounded-full px-1.5 py-0.25 text-[10px] font-bold transition active:scale-95 ${
                                waitingCheckDue ? 'bg-paper/90 text-teal-dark hover:bg-paper' : 'bg-paper/80 text-violet hover:bg-paper'
                              }`}
                              aria-label={`Still waiting, remind again in 2 days for ${task.content}`}
                              title="Still waiting: remind me again in 2 days"
                            >
                              +2d
                            </button>
                          )}
                        </span>
                      )}
                      {isWorkRow && !isWaiting && onSetWaiting && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openWaitingEditor(task);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                            waitingTaskId === task.id
                              ? 'bg-violet text-white border-violet'
                              : 'bg-violet-soft/60 text-violet border-violet/25 hover:bg-violet hover:text-white'
                          }`}
                          title="Waiting on a reply from someone? Get reminded to check your email"
                          aria-expanded={waitingTaskId === task.id}
                        >
                          <span>📧 Waiting</span>
                        </button>
                      )}
                      {hasReminder && !isWaiting && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenReminder?.(task);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold transition active:scale-95 ${
                            reminderIsDue
                              ? 'bg-coral-soft text-coral border-coral/30 hover:bg-coral hover:text-white'
                              : 'bg-violet-soft/70 text-violet border-violet/20 hover:bg-violet hover:text-white'
                          }`}
                          title="Edit task reminder"
                        >
                          <span>🔔</span>
                          <span>
                            {reminderIsDue ? 'Due · ' : ''}
                            {formatReminderLabel(task.reminderAt, now || new Date())}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                  {isCompleted && task.workoutMetrics && (
                    <div className="mt-2 text-xs font-mono bg-teal-soft/30 border border-teal/20 rounded-xl p-2 text-teal-dark animate-fade-in">
                      <span className="font-bold">Logged:</span> {task.workoutMetrics.date} |{' '}
                      {task.workoutMetrics.setsData?.length
                        ? task.workoutMetrics.setsData.map((s, i) => `Set ${i + 1}: ${s.weight ? `${s.weight}kg × ` : ''}${s.reps}r`).join(' | ')
                        : 'Quick session'}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap w-full pt-2 border-t border-line/50">
                {task.column === 'workout' && (!isCompleted || onOpenHistory || onOpenAnalysis) && (
                  <div className="flex items-center gap-1.5 flex-none">
                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => onComplete(task.id)}
                        className="h-9 sm:h-7 px-3 rounded-full bg-teal text-white font-semibold text-[11px] hover:bg-teal-dark shadow-2xs transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1"
                        title="Open workout logger for this exercise"
                      >
                        <span>⚡</span>
                        <span>Log Sets</span>
                      </button>
                    )}
                    {onOpenHistory && (
                      <button
                        onClick={() => onOpenHistory(task.content)}
                        className="h-9 sm:h-7 px-2.5 rounded-full bg-violet-soft text-violet font-semibold text-[11px] hover:bg-violet hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1"
                        title="View Exercise History"
                      >
                        <BarChart3 className="w-3 h-3" strokeWidth={2.1} />
                        <span>History</span>
                      </button>
                    )}
                    {onOpenAnalysis && (
                      <button
                        onClick={() => onOpenAnalysis(task)}
                        className="h-9 sm:h-7 px-2.5 rounded-full bg-teal-soft text-teal-dark font-semibold text-[11px] hover:bg-teal hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center"
                        title="View workout analysis"
                      >
                        Analysis
                      </button>
                    )}
                  </div>
                )}

                {task.column === 'habit' && !isCompleted && (onStartFocus || onOpenHabitLog || onOpenHabitHistory) && (
                  <div className="flex items-center gap-1.5 flex-none">
                    {onStartFocus && (
                      <button
                        type="button"
                        onClick={() => onStartFocus(task)}
                        className={`h-9 sm:h-7 px-2.5 rounded-full font-semibold text-[11px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1 ${
                          activeFocusTaskId === task.id
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'bg-purple-100 text-purple-700 hover:bg-purple-600 hover:text-white'
                        }`}
                        title="Start Pomodoro / Stopwatch Focus Timer"
                      >
                        {activeFocusTaskId === task.id ? (
                          <Timer className="w-3 h-3" strokeWidth={2.2} />
                        ) : (
                          <Play className="w-3 h-3 fill-current" strokeWidth={2} />
                        )}
                        <span>{activeFocusTaskId === task.id ? 'Focusing' : 'Focus'}</span>
                      </button>
                    )}
                    {onOpenHabitLog && (
                      <button
                        type="button"
                        onClick={() => onOpenHabitLog(task)}
                        className="h-9 sm:h-7 px-2.5 rounded-full bg-violet-soft text-violet font-semibold text-[11px] hover:bg-violet hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center"
                        title="Log a practice session without hiding this skill"
                      >
                        + Log
                      </button>
                    )}
                    {onOpenHabitHistory && (
                      <button
                        type="button"
                        onClick={() => onOpenHabitHistory(task)}
                        className="h-9 sm:h-7 px-2.5 rounded-full bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1"
                        title="View, edit, or backfill skill sessions"
                      >
                        <BarChart3 className="w-3 h-3" strokeWidth={2.1} />
                        <span>History</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-end gap-1.5 flex-wrap ml-auto max-w-full">
                  {!isCompleted && onOpenReminder && (
                    <button
                      type="button"
                      onClick={() => onOpenReminder(task)}
                      className={`h-9 sm:h-7 w-9 sm:w-auto sm:px-2.5 rounded-lg font-semibold text-xs transition-all active:scale-95 inline-flex items-center justify-center ${
                        task.reminderAt
                          ? 'bg-violet-soft text-violet hover:bg-violet hover:text-white'
                          : 'bg-mist text-ink-soft hover:text-ink hover:bg-line/60'
                      }`}
                      title={task.reminderAt ? 'Edit reminder' : 'Set reminder'}
                      aria-label={task.reminderAt ? `Edit reminder for ${task.content}` : `Set reminder for ${task.content}`}
                    >
                      <Bell className="w-3.5 h-3.5" strokeWidth={2.1} />
                    </button>
                  )}
                  {!isCompleted && index > 0 && onMoveToTop && (
                    <button
                      onClick={() => onMoveToTop(task.id)}
                      className="h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center"
                      title="Move to top"
                      aria-label={`Move ${task.content} to top`}
                    >
                      <span className="sm:hidden">⤒</span>
                      <span className="hidden sm:inline">⤒ Top</span>
                    </button>
                  )}
                  {!isCompleted && isRecurring && onSkip && (
                    <button
                      onClick={() => onSkip(task.id)}
                      className="h-9 sm:h-7 px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center"
                      title="Skip this occurrence"
                    >
                      Skip
                    </button>
                  )}
                  {!isCompleted && !isRecurring && onDeferToTomorrow && (
                    <button
                      type="button"
                      onClick={() => onDeferToTomorrow(task)}
                      className="h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center"
                      title="Defer to tomorrow"
                      aria-label={`Defer ${task.content} to tomorrow`}
                    >
                      <span className="sm:hidden">↪ Tmrw</span>
                      <span className="hidden sm:inline">↪ Tomorrow</span>
                    </button>
                  )}
                  {!isCompleted && task.column === 'work' && onMoveToToday && (
                    <button
                      type="button"
                      onClick={() => onMoveToToday(task)}
                      className="h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-violet-soft/75 text-violet hover:bg-violet hover:text-white font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center"
                      title="Move to Today"
                      aria-label={`Move ${task.content} to Today`}
                    >
                      → Today
                    </button>
                  )}
                  {canAddInlineSubtask && subtasks.length === 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSubtaskTaskId((curr) => (curr === task.id ? null : task.id))
                      }
                      className={`h-9 sm:h-7 px-2 rounded-lg font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center ${
                        subtaskTaskId === task.id
                          ? 'bg-violet text-white'
                          : 'bg-mist text-ink-soft hover:text-ink hover:bg-line/60'
                      }`}
                      title="Add a subtask inline"
                      aria-label={`Add subtask to ${task.content}`}
                      aria-expanded={subtaskTaskId === task.id}
                    >
                      + Step
                    </button>
                  )}
                  <button
                    onClick={() => onEdit(task)}
                    className="h-9 sm:h-7 px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(task)}
                    className="h-9 sm:h-7 w-9 sm:w-auto sm:px-2.5 rounded-lg bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition-all active:scale-95 inline-flex items-center justify-center"
                    aria-label={`Delete ${task.content}`}
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2.3} />
                  </button>
                </div>
              </div>
            </div>

            {officerPickerTaskId === task.id && showWorkAge && onAssignOfficer && officers.length > 0 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-3 pt-3 border-t border-line/60 flex flex-col sm:flex-row sm:items-center gap-2 animate-fade-in"
              >
                <span className="text-[11px] font-semibold text-officer-dark flex-none">
                  👤 Tag Officer:
                </span>
                <OfficerSearchSelect
                  officers={officers}
                  value={task.officerId != null ? String(task.officerId) : ''}
                  disabled={savingOfficerTaskId === task.id}
                  onChange={(nextId) => handleAssignOfficerInline(task, nextId)}
                  placeholder="Search & select officer…"
                  autoOpen
                  ariaLabel={`Select PA-II officer for ${task.content}`}
                />
                <button
                  type="button"
                  onClick={() => setOfficerPickerTaskId(null)}
                  className="h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition flex-none self-end sm:self-auto"
                >
                  Close
                </button>
              </div>
            )}

            {waitingTaskId === task.id && isWorkRow && onSetWaiting && (
              <form
                onSubmit={(e) => handleSaveWaiting(e, task)}
                onClick={(e) => e.stopPropagation()}
                className="mt-3 pt-3 border-t border-line/60 flex flex-col gap-2 animate-fade-in"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <input
                    type="text"
                    value={waitingDraft}
                    onChange={(e) => {
                      setWaitingDraft(e.target.value);
                      if (waitingError) setWaitingError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation();
                        setWaitingTaskId(null);
                      }
                    }}
                    maxLength={200}
                    placeholder="Waiting on whose reply? e.g. Accounts team, budget approval"
                    aria-label={`Whose reply is ${task.content} waiting on`}
                    autoFocus
                    className="min-w-0 flex-1 rounded-xl border border-violet/40 bg-mist/40 px-3 py-2 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
                  />
                  <label className="flex flex-none items-center gap-1.5 text-[11px] font-semibold text-ink-soft">
                    <span>Check email in</span>
                    <select
                      value={waitingDays}
                      onChange={(e) => setWaitingDays(Number(e.target.value))}
                      className="rounded-lg border border-line bg-paper px-1.5 py-1 text-[11px] text-ink outline-none focus:border-violet"
                    >
                      {[1, 2, 3, 5, 7].map((d) => (
                        <option key={d} value={d}>
                          {d === 1 ? '1 day' : `${d} days`}
                        </option>
                      ))}
                    </select>
                    <span className="hidden sm:inline">at 10 AM</span>
                  </label>
                  <div className="flex items-center gap-1.5 justify-end flex-none">
                    <button
                      type="button"
                      onClick={() => setWaitingTaskId(null)}
                      className="h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingWaiting || !waitingDraft.trim()}
                      className="h-8 px-3.5 rounded-xl bg-violet text-white hover:brightness-105 text-xs font-semibold transition active:scale-95 disabled:opacity-50"
                    >
                      {savingWaiting ? 'Saving...' : 'Start waiting'}
                    </button>
                  </div>
                </div>
                {waitingError && <p className="text-[11px] font-medium text-coral">{waitingError}</p>}
              </form>
            )}

            {noteTaskId === task.id && showWorkAge && onAddWorkNote && (
              <form
                onSubmit={(e) => handleSaveNote(e, task)}
                onClick={(e) => e.stopPropagation()}
                className="mt-3 pt-3 border-t border-line/60 flex flex-col gap-2 animate-fade-in"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="hidden sm:inline-flex flex-none rounded-lg bg-amber-soft/70 border border-amber/25 px-2 py-1.5 font-mono text-[11px] font-semibold text-amber-dark">
                    {formatLocalDate(now || new Date())}
                  </span>
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      if (noteError) setNoteError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation();
                        setNoteTaskId(null);
                      }
                    }}
                    placeholder="Log a dated progress note (auto-added to APAR Report)..."
                    aria-label={`Add dated progress note for ${task.content}`}
                    autoFocus
                    className="min-w-0 flex-1 rounded-xl border border-amber/40 bg-mist/40 px-3 py-2 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-amber focus:bg-paper transition"
                  />
                  <div className="flex items-center gap-1.5 justify-end flex-none">
                    <button
                      type="button"
                      onClick={() => setNoteTaskId(null)}
                      className="h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingNote || !noteDraft.trim()}
                      className="h-8 px-3.5 rounded-xl bg-amber text-white hover:brightness-105 text-xs font-semibold transition active:scale-95 disabled:opacity-50"
                    >
                      {savingNote ? 'Saving...' : 'Save Note'}
                    </button>
                  </div>
                </div>
                {noteError && (
                  <p className="text-[11px] font-medium text-coral">{noteError}</p>
                )}
              </form>
            )}

            {pdfTaskId === task.id && showWorkAge && onUploadTaskPdf && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-3 pt-3 border-t border-line/60 flex flex-col gap-2 animate-fade-in"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <select
                    value={pdfKind}
                    onChange={(e) => setPdfKind(e.target.value)}
                    disabled={uploadingPdf}
                    aria-label="PDF attachment type"
                    className="rounded-xl border border-violet/30 bg-paper px-2.5 py-2 text-xs font-semibold text-ink outline-none focus:border-violet"
                  >
                    <option value={ATTACHMENT_KINDS.INITIATING}>Initiating PDF</option>
                    <option value={ATTACHMENT_KINDS.PROGRESS}>Progress PDF</option>
                  </select>
                  <input
                    type="text"
                    value={pdfLabel}
                    disabled={uploadingPdf}
                    onChange={(e) => {
                      setPdfLabel(e.target.value);
                      if (pdfError) setPdfError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.stopPropagation();
                        setPdfTaskId(null);
                      }
                    }}
                    placeholder={
                      pdfKind === ATTACHMENT_KINDS.INITIATING
                        ? 'Optional label (e.g. Initiating Order)...'
                        : 'Optional progress note (e.g. Reply received)...'
                    }
                    className="min-w-0 flex-1 rounded-xl border border-violet/30 bg-mist/40 px-3 py-2 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
                  />
                  <div className="flex items-center gap-1.5 justify-end flex-none">
                    <button
                      type="button"
                      disabled={uploadingPdf}
                      onClick={() => setPdfTaskId(null)}
                      className="h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95"
                    >
                      Cancel
                    </button>
                    <label
                      className={`h-8 px-3.5 rounded-xl bg-violet text-white hover:brightness-105 text-xs font-semibold transition active:scale-95 inline-flex items-center gap-1.5 cursor-pointer ${
                        uploadingPdf ? 'opacity-60 pointer-events-none' : ''
                      }`}
                    >
                      {uploadingPdf ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" strokeWidth={2.2} />
                      )}
                      <span>{uploadingPdf ? 'Uploading...' : 'Choose PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        disabled={uploadingPdf}
                        onChange={(e) => {
                          handleInlinePdfFiles(task, e.target.files);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                {pdfError && (
                  <p className="m-0 text-[11px] font-medium text-coral" role="alert">
                    {pdfError}
                  </p>
                )}
              </div>
            )}

            {((isExpanded && subtasks.length > 0) || showInlineSubtaskComposer) && (
              <div className="subtask-drawer-enter mt-3 pl-5 sm:pl-8 border-t border-line/50 pt-2.5 flex flex-col gap-2">
                {subtasks.map(sub => {
                  const trimmedQ = searchQuery.trim().toLowerCase();
                  const isSubMatch = Boolean(trimmedQ && String(sub.content || '').toLowerCase().includes(trimmedQ));
                  return (
                  <div
                    key={sub.id}
                    className={`flex items-center justify-between gap-2 text-xs transition-opacity ${
                      isSubMatch ? 'rounded-lg bg-violet-soft/45 px-2 py-1 -mx-2' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className={sub.column === 'completed' ? 'line-through text-ink-faint' : 'text-ink font-medium'}>
                        {sub.content}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {onReorderSubtasks && (
                        <>
                          <button
                            type="button"
                            onClick={() => onReorderSubtasks(task.id, sub.id, 'up')}
                            className="px-2 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line/60 hover:text-ink font-semibold text-[10px] transition active:scale-95"
                            title="Move subtask up"
                            aria-label={`Move ${sub.content} up`}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => onReorderSubtasks(task.id, sub.id, 'down')}
                            className="px-2 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line/60 hover:text-ink font-semibold text-[10px] transition active:scale-95"
                            title="Move subtask down"
                            aria-label={`Move ${sub.content} down`}
                          >
                            ↓
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => onComplete(sub.id)}
                        className={`check-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition active:scale-95 ${
                          sub.column === 'completed'
                            ? 'bg-mist text-ink-soft border-line hover:bg-line/60'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {sub.column === 'completed' ? 'Undo' : 'Mark Complete'}
                      </button>
                    </div>
                  </div>
                  );
                })}

                {showInlineSubtaskComposer && (
                  <form
                    onSubmit={(e) => handleSaveInlineSubtask(e, task, subtasks)}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 pt-1"
                  >
                    <span className="text-xs text-ink-faint select-none">↳</span>
                    <input
                      type="text"
                      value={subtaskDrafts[task.id] || ''}
                      onChange={(e) =>
                        setSubtaskDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          e.stopPropagation();
                          setSubtaskTaskId(null);
                        }
                      }}
                      placeholder="Add a subtask…"
                      aria-label={`New subtask for ${task.content}`}
                      autoFocus={subtaskTaskId === task.id && subtasks.length === 0}
                      className="min-w-0 flex-1 rounded-xl border border-line bg-mist/40 px-3 py-1.5 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
                    />
                    <button
                      type="submit"
                      disabled={savingSubtaskParentId === task.id || !(subtaskDrafts[task.id] || '').trim()}
                      className="flex-none rounded-xl bg-violet-soft px-3 py-1.5 text-xs font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 disabled:opacity-45"
                    >
                      {savingSubtaskParentId === task.id ? 'Adding…' : 'Add'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
          </Fragment>
        );
      })}
    </div>
  );
}
