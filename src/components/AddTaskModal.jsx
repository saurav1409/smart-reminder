import { useState, useEffect, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { getRoutineListAt, normalizeRoutineLists } from '../routineUtils';
import { formatLocalDate, getSelectedWeekdays, WEEKDAYS_MONDAY_FIRST as WEEKDAYS } from '../utils/dateUtils';
import { buildSnoozeDateTime, buildTomorrowMorningDateTime, normalizeTags } from '../utils/taskReminderUtils';
import ModalShell from './ModalShell';
import OfficerSearchSelect from './OfficerSearchSelect';
import { WorkPdfModalSection } from './WorkPdfSection';
import { ensureDriveSession, resolveGoogleDriveClientId } from '../utils/googleDrive';

export default function AddTaskModal({ isOpen, onClose, onAdd, onUpdate, onSaveAsTemplate, taskToEdit, existingSubtasks = [], existingTitles = [], officers = [], user, defaultCategory, driveSettings = {}, onDownloadTaskPdf, onDeleteTaskPdf, onSaveDriveClientId }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(defaultCategory || 'today');
  const [frequency, setFrequency] = useState('One Time');
  const [recurrenceData, setRecurrenceData] = useState('');
  const [startDate, setStartDate] = useState(() => formatLocalDate(new Date()));
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [officerId, setOfficerId] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [remarks, setRemarks] = useState('');
  const [reminderAt, setReminderAt] = useState('');
  const [targetHours, setTargetHours] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [workoutType, setWorkoutType] = useState('bodyweight');
  
  const [subTasks, setSubTasks] = useState([]);
  const [subTaskInput, setSubTaskInput] = useState('');
  const [taskType, setTaskType] = useState('task');
  const [routineLists, setRoutineLists] = useState([{ name: 'List 1', subTasks: [] }]);
  const [routineSubTaskInputs, setRoutineSubTaskInputs] = useState({});

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [formError, setFormError] = useState('');
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
  const [stagedPdfs, setStagedPdfs] = useState([]);
  const [savingWithPdfs, setSavingWithPdfs] = useState(false);
  const [showTitleSuggestions, setShowTitleSuggestions] = useState(false);

  const filteredTitleSuggestions = useMemo(() => {
    if (!Array.isArray(existingTitles) || existingTitles.length === 0) return [];
    const q = title.trim().toLowerCase();
    const matches = q
      ? existingTitles.filter((t) => t.toLowerCase().includes(q) && t.toLowerCase() !== q)
      : existingTitles;
    return matches.slice(0, 12);
  }, [existingTitles, title]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      if (!user) return;
      try {
        const qTmpl = query(collection(db, 'templates'), where('userId', '==', user.uid));
        const snapTmpl = await getDocs(qTmpl);
        const fetchedTmpl = [];
        snapTmpl.forEach(doc => fetchedTmpl.push({ id: doc.id, ...doc.data() }));
        setTemplates(fetchedTmpl);

      } catch (err) {
        console.error("Error fetching templates/exercises:", err);
      }
    };

    fetchData();

    if (taskToEdit) {
      const isRoutine = taskToEdit.taskType === 'routine';
      const existingSubTaskContents = existingSubtasks.map(s => s.content.replace(/^↳\s*/, ''));
      const savedRoutineLists = normalizeRoutineLists(taskToEdit.routineLists);
      const fallbackRoutineLists = [{ name: 'List 1', subTasks: existingSubTaskContents }];
      setTaskType(isRoutine ? 'routine' : 'task');
      setTitle(taskToEdit.content || '');
      // Completed tasks keep their real category in previousColumn; using
      // 'completed' here would hide Skill/Workout fields and wipe them on save.
      const effectiveColumn = taskToEdit.column === 'completed'
        ? (taskToEdit.previousColumn && taskToEdit.previousColumn !== 'completed' ? taskToEdit.previousColumn : 'today')
        : taskToEdit.column;
      setCategory(isRoutine ? 'today' : (effectiveColumn === 'weekend' ? 'today' : (effectiveColumn || 'today')));
      setFrequency(isRoutine ? 'Daily' : (taskToEdit.frequency || 'One Time'));
      setRecurrenceData(taskToEdit.frequency === 'Day of Week'
        ? getSelectedWeekdays(taskToEdit.recurrenceData)
        : (taskToEdit.recurrenceData || ''));
      setStartDate(taskToEdit.startDate || formatLocalDate(new Date()));
      setDueDate(taskToEdit.dueDate || '');
      setTagsInput(Array.isArray(taskToEdit.tags) ? taskToEdit.tags.join(', ') : '');
      setOfficerId(taskToEdit.officerId != null ? String(taskToEdit.officerId) : '');
      setPriority(taskToEdit.priority || 'Normal');
      setRemarks(taskToEdit.remarks || '');
      setReminderAt(taskToEdit.reminderAt || '');
      setTargetHours(taskToEdit.targetHours || '');
      setTargetDate(taskToEdit.targetDate || '');
      setWorkoutType(taskToEdit.workoutType || 'bodyweight');
      setSubTasks(existingSubtasks.map(s => ({ id: s.id, content: s.content.replace(/^↳\s*/, '') })));
      setRoutineLists(isRoutine ? (savedRoutineLists.length > 0 ? savedRoutineLists : fallbackRoutineLists) : fallbackRoutineLists);
      setRoutineSubTaskInputs({});
      setSelectedTemplateId('');
      setFormError('');
      setShowAdditionalDetails(false);
      setStagedPdfs([]);
      setSavingWithPdfs(false);
    } else {
      setTitle('');
      setCategory(defaultCategory || 'today');
      setFrequency('One Time');
      setRecurrenceData('');
      setStartDate(formatLocalDate(new Date()));
      setDueDate('');
      setTagsInput('');
      setOfficerId('');
      setPriority('Normal');
      setRemarks('');
      setReminderAt('');
      setTargetHours('');
      setTargetDate('');
      setWorkoutType('bodyweight');
      setSubTasks([]);
      setTaskType('task');
      setRoutineLists([{ name: 'List 1', subTasks: [] }]);
      setRoutineSubTaskInputs({});
      setSelectedTemplateId('');
      setFormError('');
      setShowAdditionalDetails(false);
      setStagedPdfs([]);
      setSavingWithPdfs(false);
    }
    // Reset the form only when the modal opens or switches task; re-running on
    // background data changes (snapshots, tab changes) wipes what the user typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, taskToEdit?.id, user?.uid]);

  if (!isOpen) return null;

  const handleAddSubTaskLocal = (e) => {
    e.preventDefault();
    if (!subTaskInput.trim()) return;
    setSubTasks(prev => [...prev, { content: subTaskInput.trim() }]);
    setSubTaskInput('');
  };

  const handleSubTaskChange = (index, value) => {
    setSubTasks(prev => {
      const updated = [...prev];
      const item = updated[index];
      if (typeof item === 'string') {
        updated[index] = value;
      } else {
        updated[index] = { ...item, content: value };
      }
      return updated;
    });
  };

  const handleRemoveSubTaskLocal = (index) => {
    setSubTasks(prev => prev.filter((_, i) => i !== index));
  };

  const getRoutineSubTaskEntries = (contents) => {
    const unmatchedSubtasks = [...existingSubtasks];
    return contents.map(content => {
      const matchIndex = unmatchedSubtasks.findIndex(subTask =>
        subTask.content.replace(/^↳\s*/, '') === content
      );
      if (matchIndex === -1) return { content };

      const [match] = unmatchedSubtasks.splice(matchIndex, 1);
      return { id: match.id, content };
    });
  };

  const handleTaskTypeChange = (nextType) => {
    if (nextType === 'routine') {
      setCategory('today');
      setFrequency('Daily');
      setRecurrenceData('');
      setRoutineLists(prev => (
        prev.length === 1 && prev[0].subTasks.length === 0 && subTasks.length > 0
          ? [{ name: 'List 1', subTasks: subTasks.map(subTask => typeof subTask === 'string' ? subTask : subTask.content) }]
          : prev
      ));
    } else if (taskType === 'routine') {
      const activeRoutine = getRoutineListAt(routineLists, taskToEdit?.routineIndex ?? 0);
      setSubTasks(activeRoutine ? getRoutineSubTaskEntries(activeRoutine.list.subTasks) : []);
    }

    setTaskType(nextType);
  };

  const updateRoutineList = (listIndex, update) => {
    setRoutineLists(prev => prev.map((routineList, index) =>
      index === listIndex ? { ...routineList, ...update } : routineList
    ));
  };

  const addRoutineSubTask = (listIndex) => {
    const content = (routineSubTaskInputs[listIndex] || '').trim();
    if (!content) return;

    setRoutineLists(prev => prev.map((routineList, index) => (
      index === listIndex
        ? { ...routineList, subTasks: [...routineList.subTasks, content] }
        : routineList
    )));
    setRoutineSubTaskInputs(prev => ({ ...prev, [listIndex]: '' }));
  };

  const toggleWeekday = (day) => {
    setRecurrenceData(prev => {
      const selectedDays = getSelectedWeekdays(prev);
      return selectedDays.includes(day)
        ? selectedDays.filter(selectedDay => selectedDay !== day)
        : [...selectedDays, day];
    });
  };

  const handleTemplateSelection = (e) => {
    const templateId = e.target.value;
    setSelectedTemplateId(templateId);
    const template = templates.find(item => item.id === templateId);
    if (!template) return;
    setTitle(template.templateName || '');
    if (template.category && taskType !== 'routine') {
      setCategory(template.category);
    }
    if (template.priority) {
      setPriority(template.priority);
    }
    if (template.frequency && taskType !== 'routine') {
      setFrequency(template.frequency);
    }
    if (template.remarks) {
      setRemarks(template.remarks);
    }
    const templateSubTasks = (template.subTasks || []).map(content => ({ content }));
    if (taskType === 'routine') {
      setRoutineLists(prev => prev.map((routineList, index) => (
        index === 0
          ? { ...routineList, subTasks: templateSubTasks.map(subTask => subTask.content) }
          : routineList
      )));
    } else {
      setSubTasks(templateSubTasks);
    }
  };

  const handleSaveCurrentAsTemplate = async () => {
    if (!onSaveAsTemplate || !title.trim()) return;
    const rawSubs =
      taskType === 'routine'
        ? (routineLists[0]?.subTasks || [])
        : subTasks.map((i) => (typeof i === 'string' ? i : i.content));
    const cleanSubs = rawSubs.map((s) => String(s || '').trim()).filter(Boolean);
    await onSaveAsTemplate({
      templateName: title.trim(),
      subTasks: cleanSubs.length > 0 ? cleanSubs : [title.trim()],
      category: taskType === 'routine' ? 'today' : category,
      priority,
      frequency: taskType === 'routine' ? 'Daily' : (frequency === 'Daily' ? 'Daily' : 'One Time'),
      remarks: remarks.trim() || null,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingWithPdfs) return;
    setFormError('');
    if (!title.trim()) {
      setFormError('Please enter a task title.');
      return;
    }
    if (taskType === 'routine' && routineLists.some(list =>
      !list.name.trim() || list.subTasks.length === 0 || list.subTasks.some(subTask => !subTask.trim())
    )) {
      setShowAdditionalDetails(true);
      setFormError('Give each routine list a name and at least one subtask.');
      return;
    }
    if (frequency === 'Day of Week' && getSelectedWeekdays(recurrenceData).length === 0) {
      setShowAdditionalDetails(true);
      setFormError('Select at least one day of the week.');
      return;
    }
    if (taskType !== 'routine' && frequency === 'Day of Month') {
      const dayNum = parseInt(recurrenceData, 10);
      if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
        setShowAdditionalDetails(true);
        setFormError('Please enter a valid day of month (1 to 31).');
        return;
      }
    }
    if (taskType !== 'routine' && frequency === 'In X Days') {
      const interval = parseInt(recurrenceData, 10);
      if (!Number.isInteger(interval) || interval < 1) {
        setShowAdditionalDetails(true);
        setFormError('Please enter a valid interval of at least 1 day.');
        return;
      }
    }
    if (category === 'habit') {
      const parsedTarget = parseFloat(targetHours);
      if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
        setShowAdditionalDetails(true);
        setFormError('Please enter a valid target number of hours for this skill task.');
        return;
      }
    }

    const normalizedRoutineLists = taskType === 'routine' ? normalizeRoutineLists(routineLists) : null;
    const activeRoutine = taskType === 'routine'
      ? getRoutineListAt(normalizedRoutineLists, taskToEdit?.routineIndex ?? 0)
      : null;
    const normalizedTags = normalizeTags(tagsInput);
    const parsedOfficerId = officerId ? Number(officerId) : null;
    const matchedOfficer =
      parsedOfficerId != null && Number.isInteger(parsedOfficerId)
        ? officers.find((o) => Number(o.id) === parsedOfficerId)
        : null;
    const resolvedOfficerName = matchedOfficer
      ? `${matchedOfficer.salutation ? `${matchedOfficer.salutation} ` : ''}${matchedOfficer.name}`.trim()
      : parsedOfficerId != null && taskToEdit && Number(taskToEdit.officerId) === parsedOfficerId
        ? taskToEdit.officerName || null
        : null;
    const resolvedOfficerFileNo = matchedOfficer
      ? matchedOfficer.file_no || null
      : parsedOfficerId != null && taskToEdit && Number(taskToEdit.officerId) === parsedOfficerId
        ? taskToEdit.officerFileNo || null
        : null;

    const payload = {
      title: title.trim(),
      category: taskType === 'routine' ? 'today' : category,
      frequency: taskType === 'routine' ? 'Daily' : frequency,
      recurrenceData: taskType === 'routine'
        ? null
        : ((frequency === 'One Time' || frequency === 'Daily')
          ? null
          : frequency === 'Day of Week'
            ? getSelectedWeekdays(recurrenceData)
            : recurrenceData),
      startDate,
      dueDate: dueDate || null,
      tags: normalizedTags,
      officerId: parsedOfficerId != null && Number.isInteger(parsedOfficerId) ? parsedOfficerId : null,
      officerName: resolvedOfficerName,
      officerFileNo: resolvedOfficerFileNo,
      priority,
      remarks,
      reminderAt: reminderAt || null,
      targetHours: category === 'habit' ? (parseFloat(targetHours) || 0) : null,
      targetDate: category === 'habit' ? (targetDate || null) : null,
      workoutType: category === 'workout' ? workoutType : null,
      taskType: taskType === 'routine' ? 'routine' : null,
      routineLists: normalizedRoutineLists,
      routineIndex: activeRoutine?.index ?? null,
      routineNextIndex: taskType === 'routine' && Number.isInteger(taskToEdit?.routineNextIndex)
        ? getRoutineListAt(normalizedRoutineLists, taskToEdit.routineNextIndex)?.index ?? null
        : null,
      subTasks: taskType === 'routine'
        ? activeRoutine.list.subTasks
        : subTasks.map(i => typeof i === 'string' ? i : i.content),
      stagedPdfs: category === 'work' && taskType !== 'routine' ? stagedPdfs : [],
    };

    if (payload.stagedPdfs.length > 0) {
      setSavingWithPdfs(true);
      try {
        await ensureDriveSession(resolveGoogleDriveClientId(driveSettings));
        if (taskToEdit) {
          await onUpdate(
            taskToEdit.id,
            payload,
            taskType === 'routine' ? getRoutineSubTaskEntries(payload.subTasks) : subTasks
          );
        } else {
          await onAdd(payload);
        }
        onClose();
      } catch (err) {
        setFormError(err?.message || 'Could not upload PDF(s) to Google Drive.');
      } finally {
        setSavingWithPdfs(false);
      }
      return;
    }

    if (taskToEdit) {
      onUpdate(
        taskToEdit.id,
        payload,
        taskType === 'routine' ? getRoutineSubTaskEntries(payload.subTasks) : subTasks
      );
    } else {
      onAdd(payload);
    }
    onClose();
  };

  const categoryLabel =
    category === 'work'
      ? 'Work'
      : category === 'workout'
        ? 'Workout'
        : category === 'habit'
          ? 'Skills'
          : 'Today';

  const selectedOfficer = officerId
    ? officers.find((o) => String(o.id) === String(officerId))
    : null;
  const parsedTagPreview = normalizeTags(tagsInput);

  const detailSummaryParts = [
    categoryLabel,
    priority !== 'Normal' ? `${priority} priority` : '',
    dueDate ? `Due ${dueDate}` : '',
    selectedOfficer ? `Officer: ${selectedOfficer.name}` : (taskToEdit?.officerName && officerId ? `Officer: ${taskToEdit.officerName}` : ''),
    parsedTagPreview.length > 0 ? parsedTagPreview.map((t) => `#${t}`).join(' ') : '',
    taskType === 'routine' ? 'Routine' : frequency !== 'One Time' ? frequency : '',
    subTasks.length > 0 ? `${subTasks.length} subtask${subTasks.length === 1 ? '' : 's'}` : '',
    remarks.trim() ? 'Notes' : '',
  ].filter(Boolean);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={taskToEdit ? 'Edit Task' : 'Create New Task'}
      maxWidthClass="max-w-lg"
      cardClassName="max-h-[90vh] flex flex-col"
    >
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex justify-between items-center pb-4 mb-4 border-b border-line flex-none">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-violet font-semibold block mb-0.5">
              {categoryLabel}
            </span>
            <h2 className="font-display font-bold text-xl text-ink m-0 tracking-tight">
              {taskToEdit ? 'Edit Task' : 'Create New Task'}
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-mist text-ink-faint hover:text-ink hover:bg-line flex items-center justify-center transition font-bold"
            aria-label="Close task modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
          {formError && (
            <p className="mb-3 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs font-medium text-coral flex-none" role="alert">
              {formError}
            </p>
          )}
          <div className="flex flex-col gap-4 overflow-y-auto pr-0.5 pb-1 flex-1">
          {/* 1. Task Title */}
          <div className="relative">
            <label htmlFor="modal-task-title" className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
              Task Title *
            </label>
            <div className="relative">
              <input
                id="modal-task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (existingTitles.length > 0) setShowTitleSuggestions(true);
                }}
                onFocus={() => {
                  if (existingTitles.length > 0) setShowTitleSuggestions(true);
                }}
                onBlur={() => {
                  window.setTimeout(() => setShowTitleSuggestions(false), 150);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && showTitleSuggestions) {
                    e.stopPropagation();
                    setShowTitleSuggestions(false);
                  }
                }}
                placeholder="What needs to be done?"
                className={`w-full bg-mist border border-line rounded-xl px-4 py-3 ${
                  existingTitles.length > 0 ? 'pr-10' : ''
                } text-base sm:text-sm text-ink focus:outline-none focus:border-violet focus:bg-paper font-medium transition`}
                autoComplete="off"
                autoFocus={!taskToEdit}
                required
              />
              {existingTitles.length > 0 && (
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowTitleSuggestions((prev) => !prev);
                  }}
                  aria-label="Toggle task title suggestions"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-ink-muted hover:text-ink transition"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${showTitleSuggestions ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
            {showTitleSuggestions && filteredTitleSuggestions.length > 0 && (
              <ul
                role="listbox"
                aria-label="Existing task titles"
                className="absolute left-0 right-0 z-30 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-line bg-paper shadow-lg divide-y divide-line/60"
              >
                {filteredTitleSuggestions.map((existingTitle) => (
                  <li key={existingTitle}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setTitle(existingTitle);
                        setShowTitleSuggestions(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 text-sm text-ink hover:bg-mist active:bg-violet-soft/60 transition truncate"
                    >
                      {existingTitle}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 1b. Quick Category Selector (keeps Work PDF option immediately accessible from any tab) */}
          {taskType !== 'routine' && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint mr-1">
                Category:
              </span>
              {[
                { id: 'today', label: 'Skills / Today' },
                { id: 'work', label: 'Work' },
                { id: 'workout', label: 'Workout' },
                { id: 'habit', label: 'Habit' },
              ].map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategory(opt.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-violet text-white border-violet shadow-sm'
                        : 'bg-mist/70 text-ink-soft border-line hover:border-violet/40 hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. Reminder */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="modal-task-reminder" className="block font-semibold text-xs text-ink-soft uppercase tracking-wider">
                Reminder (Optional)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReminderAt(buildSnoozeDateTime(60))}
                  className="rounded-lg bg-violet-soft/60 px-2 py-0.5 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition"
                >
                  +1 hr
                </button>
                <button
                  type="button"
                  onClick={() => setReminderAt(buildTomorrowMorningDateTime(9))}
                  className="rounded-lg bg-violet-soft/60 px-2 py-0.5 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition"
                >
                  Tomorrow 9 AM
                </button>
                {reminderAt && (
                  <button
                    type="button"
                    onClick={() => setReminderAt('')}
                    className="rounded-lg bg-coral-soft px-2 py-0.5 text-[11px] font-semibold text-coral hover:bg-coral hover:text-white transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <input
              id="modal-task-reminder"
              type="datetime-local"
              value={reminderAt}
              onChange={(e) => setReminderAt(e.target.value)}
              className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet focus:bg-paper transition"
            />
          </div>

          {/* 2b. Work PDFs (Google Drive) */}
          {category === 'work' && taskType !== 'routine' && (
            <WorkPdfModalSection
              existingAttachments={taskToEdit?.attachments || []}
              stagedPdfs={stagedPdfs}
              onAddStagedPdf={(item) => setStagedPdfs((prev) => [...prev, item])}
              onRemoveStagedPdf={(uid) =>
                setStagedPdfs((prev) => prev.filter((item) => item.uid !== uid))
              }
              onDownloadExisting={onDownloadTaskPdf}
              onDeleteExisting={
                taskToEdit && onDeleteTaskPdf
                  ? (att) => onDeleteTaskPdf(taskToEdit, att)
                  : undefined
              }
              driveSettings={driveSettings}
              onSaveDriveClientId={onSaveDriveClientId}
            />
          )}

          {/* 3. Collapsible Additional Details */}
          <div className="rounded-2xl border border-line bg-mist/35">
            <button
              type="button"
              onClick={() => setShowAdditionalDetails((prev) => !prev)}
              aria-expanded={showAdditionalDetails}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-mist/70 rounded-2xl cursor-pointer"
            >
              <div className="min-w-0">
                <span className="text-xs font-bold text-ink block">Additional details</span>
                {!showAdditionalDetails && detailSummaryParts.length > 0 && (
                  <span className="text-[11px] font-mono text-ink-faint block truncate mt-0.5">
                    {detailSummaryParts.join(' · ')}
                  </span>
                )}
              </div>
              <span
                className={`flex-none text-xs font-bold text-ink-soft transition-transform duration-200 ${
                  showAdditionalDetails ? 'rotate-90' : ''
                }`}
                aria-hidden="true"
              >
                ▸
              </span>
            </button>

            {showAdditionalDetails && (
              <div className="px-4 pb-4 pt-2 border-t border-line/70 flex flex-col gap-4 animate-fade-in">
          <div>
            <label htmlFor="task-type" className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
              Task Type
            </label>
            <select
              id="task-type"
              value={taskType}
              onChange={(e) => handleTaskTypeChange(e.target.value)}
              className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
            >
              <option value="task">Standard task</option>
              <option value="routine">Rotating routine</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                {taskType === 'routine' ? 'Section / Category (fixed)' : 'Section / Category *'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={taskType === 'routine'}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium capitalize transition"
              >
                <option value="today">Today</option>
                <option value="work">Work</option>
                <option value="workout">Workout</option>
                <option value="habit">Skills</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {templates.length > 0 && !taskToEdit && (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Start from a template (Optional)
              </label>
              <select
                value={selectedTemplateId}
                onChange={handleTemplateSelection}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              >
                <option value="">-- Choose a saved template --</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>{template.templateName}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {taskType === 'routine' ? (
              <div className="rounded-xl border border-violet/15 bg-violet-soft/40 px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
                Repeats daily in Today. Complete the main task to advance to the next subtask list.
              </div>
            ) : (
              <div>
                <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => {
                    const nextFrequency = e.target.value;
                    setFrequency(nextFrequency);
                    if (nextFrequency === 'Day of Week') {
                      setRecurrenceData(getSelectedWeekdays(recurrenceData));
                    } else if (Array.isArray(recurrenceData)) {
                      setRecurrenceData('');
                    }
                  }}
                  className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
                >
                  <option value="One Time">One Time</option>
                  <option value="Daily">Daily</option>
                  <option value="Day of Week">Weekly</option>
                  <option value="Day of Month">Day of Month</option>
                  <option value="In X Days">In X Days (Interval)</option>
                </select>
              </div>
            )}

            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider">
                  Due Date (Optional)
                </label>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="text-[11px] font-semibold text-coral hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
              />
            </div>

            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. Procurement, Transfer, LPC"
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              />
            </div>
          </div>

          {((category === 'work' && officers.length > 0) || officerId) && (
            <div className="rounded-xl border border-officer/30 bg-officer-soft/40 p-3">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block font-semibold text-xs text-officer-dark uppercase tracking-wider">
                  👤 Link Officer (PA-II Order Studio)
                </label>
                {officerId && (
                  <button
                    type="button"
                    onClick={() => setOfficerId('')}
                    className="text-[11px] font-semibold text-coral hover:underline"
                  >
                    Unlink
                  </button>
                )}
              </div>
              {officers.length === 0 ? (
                <p className="text-[11.5px] text-ink-soft m-0">
                  No PA-II officers synced yet. Migrate or sign into PA-II Order Studio with this same account to link officers here.
                </p>
              ) : (
                <OfficerSearchSelect
                  officers={officers}
                  value={officerId}
                  onChange={setOfficerId}
                  placeholder="Search & select officer…"
                  size="md"
                  ariaLabel="Link PA-II officer"
                />
              )}
            </div>
          )}

          {category === 'workout' && (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Workout Type
              </label>
              <select
                value={workoutType}
                onChange={(e) => setWorkoutType(e.target.value)}
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-teal font-medium transition"
              >
                <option value="bodyweight">Bodyweight</option>
                <option value="weighted">Weighted</option>
              </select>
            </div>
          )}

          {category === 'habit' && (
            <>
              <div>
                <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                  Target Hours *
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={targetHours}
                  onChange={(e) => setTargetHours(e.target.value)}
                  placeholder="e.g. 2"
                  className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                  Target Date (Optional)
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                />
              </div>
            </>
          )}

          {taskType !== 'routine' && frequency === 'Day of Month' && (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Day of Month (1 - 31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={recurrenceData}
                onChange={(e) => setRecurrenceData(e.target.value)}
                placeholder="e.g. 4"
                required
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              />
            </div>
          )}

          {taskType !== 'routine' && frequency === 'In X Days' && (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Repeat Every X Days
              </label>
              <input
                type="number"
                min="1"
                value={recurrenceData}
                onChange={(e) => setRecurrenceData(e.target.value)}
                placeholder="e.g. 2"
                required
                className="w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              />
            </div>
          )}

          {taskType !== 'routine' && frequency === 'Day of Week' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider">
                  Repeat on
                </label>
                <span className="text-[11px] text-ink-faint">Select one or more</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" role="group" aria-label="Days of the week">
                {WEEKDAYS.map(day => {
                  const isSelected = getSelectedWeekdays(recurrenceData).includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWeekday(day)}
                      aria-pressed={isSelected}
                      className={`min-h-11 rounded-xl border px-2 py-2 text-xs font-bold transition active:scale-95 ${
                        isSelected
                          ? 'border-violet bg-violet text-white shadow-sm'
                          : 'border-line bg-mist text-ink-soft hover:border-violet/50 hover:bg-violet-soft/40'
                      }`}
                    >
                      <span className="hidden sm:inline">{day.slice(0, 3)}</span>
                      <span className="sm:hidden">{day.slice(0, 2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {taskType === 'routine' ? (
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <div>
                  <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider">
                    Rotating subtask lists *
                  </label>
                  <span className="text-[11px] text-ink-faint">Each list is used for one completed day.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRoutineLists(prev => [...prev, { name: `List ${prev.length + 1}`, subTasks: [] }])}
                  className="flex-none rounded-xl bg-violet-soft px-3 py-2 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95"
                >
                  + Add list
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {routineLists.map((routineList, listIndex) => (
                  <div key={listIndex} className="rounded-2xl border border-line bg-mist/40 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="text"
                        value={routineList.name}
                        onChange={(e) => updateRoutineList(listIndex, { name: e.target.value })}
                        placeholder={`List ${listIndex + 1}`}
                        aria-label={`Name for routine list ${listIndex + 1}`}
                        className="min-w-0 flex-1 rounded-lg bg-paper border border-line px-3 py-2 text-sm font-semibold text-ink focus:outline-none focus:border-violet"
                      />
                      {routineLists.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setRoutineLists(prev => prev.filter((_, index) => index !== listIndex));
                            setRoutineSubTaskInputs({});
                          }}
                          className="px-2 py-1 text-xs font-bold text-coral hover:text-coral/70"
                          aria-label={`Remove routine list ${listIndex + 1}`}
                        >
                          Remove list
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      {routineList.subTasks.map((subTask, subTaskIndex) => (
                        <div key={`${listIndex}-${subTaskIndex}`} className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2">
                          <span className="text-xs text-ink-faint">↳</span>
                          <input
                            type="text"
                            value={subTask}
                            onChange={(e) => updateRoutineList(listIndex, {
                              subTasks: routineList.subTasks.map((item, index) => index === subTaskIndex ? e.target.value : item)
                            })}
                            aria-label={`Subtask ${subTaskIndex + 1} in list ${listIndex + 1}`}
                            className="min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateRoutineList(listIndex, {
                              subTasks: routineList.subTasks.filter((_, index) => index !== subTaskIndex)
                            })}
                            className="flex-none px-1 text-xs font-bold text-coral hover:text-coral/70"
                            aria-label={`Remove subtask ${subTaskIndex + 1} from list ${listIndex + 1}`}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <input
                        type="text"
                        value={routineSubTaskInputs[listIndex] || ''}
                        onChange={(e) => setRoutineSubTaskInputs(prev => ({ ...prev, [listIndex]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addRoutineSubTask(listIndex);
                          }
                        }}
                        placeholder="Add a subtask..."
                        aria-label={`New subtask for list ${listIndex + 1}`}
                        className="flex-1 min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-violet"
                      />
                      <button
                        type="button"
                        onClick={() => addRoutineSubTask(listIndex)}
                        className="rounded-xl bg-violet-soft px-3.5 py-2 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Subtasks (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subTaskInput}
                  onChange={(e) => setSubTaskInput(e.target.value)}
                  placeholder="Add a smaller step..."
                  className="flex-1 min-w-0 bg-paper border border-line rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddSubTaskLocal(e);
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddSubTaskLocal}
                  className="flex-none rounded-xl bg-violet-soft px-4 py-2.5 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95"
                >
                  Add
                </button>
              </div>
              {subTasks.length > 0 && (
                <div className="mt-2 flex flex-col gap-2">
                  {subTasks.map((subTask, index) => {
                    const subTaskContent = typeof subTask === 'string' ? subTask : subTask.content;
                    return (
                      <div key={subTask.id || index} className="flex items-center gap-2 rounded-xl border border-line bg-mist/60 px-3 py-2">
                        <span className="text-xs text-ink-faint">↳</span>
                        <input
                          type="text"
                          value={subTaskContent}
                          onChange={(e) => handleSubTaskChange(index, e.target.value)}
                          className="min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSubTaskLocal(index)}
                          className="flex-none px-1 text-xs font-bold text-coral hover:text-coral/70"
                          aria-label={`Remove subtask ${index + 1}`}
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
              Remarks (Optional)
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add extra notes, context, or progress details..."
              rows="3"
              className="w-full bg-paper border border-line rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet resize-y transition"
            />
          </div>
              </div>
            )}
          </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-line mt-4 flex-none">
            {onSaveAsTemplate && title.trim() ? (
              <button
                type="button"
                onClick={handleSaveCurrentAsTemplate}
                className="px-3.5 py-2 rounded-xl bg-violet-soft/70 text-violet hover:bg-violet hover:text-white font-semibold text-xs transition active:scale-95"
                title="Save this task & subtasks as a reusable template"
              >
                💾 Save as Template
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-mist text-ink-soft font-semibold text-sm hover:bg-line transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingWithPdfs}
                className="px-6 py-2.5 rounded-xl bg-violet text-white font-semibold text-sm hover:opacity-90 transition shadow-sm active:scale-95 disabled:opacity-60"
              >
                {savingWithPdfs
                  ? 'Uploading PDF & Saving...'
                  : taskToEdit
                    ? 'Save Changes'
                    : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </ModalShell>
  );
}