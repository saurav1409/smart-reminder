import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { f as formatLocalDate, n as normalizeRoutineLists, g as getSelectedWeekdays, a as normalizeTags, M as ModalShell, b as buildSnoozeDateTime, c as buildTomorrowMorningDateTime, O as OfficerSearchSelect, W as WEEKDAYS_MONDAY_FIRST, d as db, e as getRoutineListAt } from "./index-CFp1luvv.js";
import { v as query, k as collection, x as where, D as getDocs } from "./firebase-vendor-DC1CDvxu.js";
function AddTaskModal({ isOpen, onClose, onAdd, onUpdate, onSaveAsTemplate, taskToEdit, existingSubtasks = [], existingTitles = [], officers = [], user, defaultCategory }) {
  const [title, setTitle] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState(defaultCategory || "today");
  const [frequency, setFrequency] = reactExports.useState("One Time");
  const [recurrenceData, setRecurrenceData] = reactExports.useState("");
  const [startDate, setStartDate] = reactExports.useState(() => formatLocalDate(/* @__PURE__ */ new Date()));
  const [dueDate, setDueDate] = reactExports.useState("");
  const [tagsInput, setTagsInput] = reactExports.useState("");
  const [officerId, setOfficerId] = reactExports.useState("");
  const [priority, setPriority] = reactExports.useState("Normal");
  const [remarks, setRemarks] = reactExports.useState("");
  const [reminderAt, setReminderAt] = reactExports.useState("");
  const [targetHours, setTargetHours] = reactExports.useState("");
  const [targetDate, setTargetDate] = reactExports.useState("");
  const [workoutType, setWorkoutType] = reactExports.useState("bodyweight");
  const [subTasks, setSubTasks] = reactExports.useState([]);
  const [subTaskInput, setSubTaskInput] = reactExports.useState("");
  const [taskType, setTaskType] = reactExports.useState("task");
  const [routineLists, setRoutineLists] = reactExports.useState([{ name: "List 1", subTasks: [] }]);
  const [routineSubTaskInputs, setRoutineSubTaskInputs] = reactExports.useState({});
  const [templates, setTemplates] = reactExports.useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = reactExports.useState("");
  const [formError, setFormError] = reactExports.useState("");
  const [showAdditionalDetails, setShowAdditionalDetails] = reactExports.useState(false);
  const [titleFocused, setTitleFocused] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const fetchData = async () => {
      if (!user) return;
      try {
        const qTmpl = query(collection(db, "templates"), where("userId", "==", user.uid));
        const snapTmpl = await getDocs(qTmpl);
        const fetchedTmpl = [];
        snapTmpl.forEach((doc) => fetchedTmpl.push({ id: doc.id, ...doc.data() }));
        setTemplates(fetchedTmpl);
      } catch (err) {
        console.error("Error fetching templates/exercises:", err);
      }
    };
    fetchData();
    if (taskToEdit) {
      const isRoutine = taskToEdit.taskType === "routine";
      const existingSubTaskContents = existingSubtasks.map((s) => s.content.replace(/^↳\s*/, ""));
      const savedRoutineLists = normalizeRoutineLists(taskToEdit.routineLists);
      const fallbackRoutineLists = [{ name: "List 1", subTasks: existingSubTaskContents }];
      setTaskType(isRoutine ? "routine" : "task");
      setTitle(taskToEdit.content || "");
      const effectiveColumn = taskToEdit.column === "completed" ? taskToEdit.previousColumn && taskToEdit.previousColumn !== "completed" ? taskToEdit.previousColumn : "today" : taskToEdit.column;
      setCategory(isRoutine ? "today" : effectiveColumn === "weekend" ? "today" : effectiveColumn || "today");
      setFrequency(isRoutine ? "Daily" : taskToEdit.frequency || "One Time");
      setRecurrenceData(taskToEdit.frequency === "Day of Week" ? getSelectedWeekdays(taskToEdit.recurrenceData) : taskToEdit.recurrenceData || "");
      setStartDate(taskToEdit.startDate || formatLocalDate(/* @__PURE__ */ new Date()));
      setDueDate(taskToEdit.dueDate || "");
      setTagsInput(Array.isArray(taskToEdit.tags) ? taskToEdit.tags.join(", ") : "");
      setOfficerId(taskToEdit.officerId != null ? String(taskToEdit.officerId) : "");
      setPriority(taskToEdit.priority || "Normal");
      setRemarks(taskToEdit.remarks || "");
      setReminderAt(taskToEdit.reminderAt || "");
      setTargetHours(taskToEdit.targetHours || "");
      setTargetDate(taskToEdit.targetDate || "");
      setWorkoutType(taskToEdit.workoutType || "bodyweight");
      setSubTasks(existingSubtasks.map((s) => ({ id: s.id, content: s.content.replace(/^↳\s*/, "") })));
      setRoutineLists(isRoutine ? savedRoutineLists.length > 0 ? savedRoutineLists : fallbackRoutineLists : fallbackRoutineLists);
      setRoutineSubTaskInputs({});
      setSelectedTemplateId("");
      setFormError("");
      setShowAdditionalDetails(false);
    } else {
      setTitle("");
      setCategory(defaultCategory || "today");
      setFrequency("One Time");
      setRecurrenceData("");
      setStartDate(formatLocalDate(/* @__PURE__ */ new Date()));
      setDueDate("");
      setTagsInput("");
      setOfficerId("");
      setPriority("Normal");
      setRemarks("");
      setReminderAt("");
      setTargetHours("");
      setTargetDate("");
      setWorkoutType("bodyweight");
      setSubTasks([]);
      setTaskType("task");
      setRoutineLists([{ name: "List 1", subTasks: [] }]);
      setRoutineSubTaskInputs({});
      setSelectedTemplateId("");
      setFormError("");
      setShowAdditionalDetails(false);
    }
  }, [isOpen, taskToEdit == null ? void 0 : taskToEdit.id, user == null ? void 0 : user.uid]);
  if (!isOpen) return null;
  const handleAddSubTaskLocal = (e) => {
    e.preventDefault();
    if (!subTaskInput.trim()) return;
    setSubTasks((prev) => [...prev, { content: subTaskInput.trim() }]);
    setSubTaskInput("");
  };
  const handleSubTaskChange = (index, value) => {
    setSubTasks((prev) => {
      const updated = [...prev];
      const item = updated[index];
      if (typeof item === "string") {
        updated[index] = value;
      } else {
        updated[index] = { ...item, content: value };
      }
      return updated;
    });
  };
  const handleRemoveSubTaskLocal = (index) => {
    setSubTasks((prev) => prev.filter((_, i) => i !== index));
  };
  const getRoutineSubTaskEntries = (contents) => {
    const unmatchedSubtasks = [...existingSubtasks];
    return contents.map((content) => {
      const matchIndex = unmatchedSubtasks.findIndex(
        (subTask) => subTask.content.replace(/^↳\s*/, "") === content
      );
      if (matchIndex === -1) return { content };
      const [match] = unmatchedSubtasks.splice(matchIndex, 1);
      return { id: match.id, content };
    });
  };
  const handleTaskTypeChange = (nextType) => {
    if (nextType === "routine") {
      setCategory("today");
      setFrequency("Daily");
      setRecurrenceData("");
      setRoutineLists((prev) => prev.length === 1 && prev[0].subTasks.length === 0 && subTasks.length > 0 ? [{ name: "List 1", subTasks: subTasks.map((subTask) => typeof subTask === "string" ? subTask : subTask.content) }] : prev);
    } else if (taskType === "routine") {
      const activeRoutine = getRoutineListAt(routineLists, (taskToEdit == null ? void 0 : taskToEdit.routineIndex) ?? 0);
      setSubTasks(activeRoutine ? getRoutineSubTaskEntries(activeRoutine.list.subTasks) : []);
    }
    setTaskType(nextType);
  };
  const updateRoutineList = (listIndex, update) => {
    setRoutineLists((prev) => prev.map(
      (routineList, index) => index === listIndex ? { ...routineList, ...update } : routineList
    ));
  };
  const addRoutineSubTask = (listIndex) => {
    const content = (routineSubTaskInputs[listIndex] || "").trim();
    if (!content) return;
    setRoutineLists((prev) => prev.map((routineList, index) => index === listIndex ? { ...routineList, subTasks: [...routineList.subTasks, content] } : routineList));
    setRoutineSubTaskInputs((prev) => ({ ...prev, [listIndex]: "" }));
  };
  const toggleWeekday = (day) => {
    setRecurrenceData((prev) => {
      const selectedDays = getSelectedWeekdays(prev);
      return selectedDays.includes(day) ? selectedDays.filter((selectedDay) => selectedDay !== day) : [...selectedDays, day];
    });
  };
  const handleTemplateSelection = (e) => {
    const templateId = e.target.value;
    setSelectedTemplateId(templateId);
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    setTitle(template.templateName || "");
    if (template.category && taskType !== "routine") {
      setCategory(template.category);
    }
    if (template.priority) {
      setPriority(template.priority);
    }
    if (template.frequency && taskType !== "routine") {
      setFrequency(template.frequency);
    }
    if (template.remarks) {
      setRemarks(template.remarks);
    }
    const templateSubTasks = (template.subTasks || []).map((content) => ({ content }));
    if (taskType === "routine") {
      setRoutineLists((prev) => prev.map((routineList, index) => index === 0 ? { ...routineList, subTasks: templateSubTasks.map((subTask) => subTask.content) } : routineList));
    } else {
      setSubTasks(templateSubTasks);
    }
  };
  const handleSaveCurrentAsTemplate = async () => {
    var _a;
    if (!onSaveAsTemplate || !title.trim()) return;
    const rawSubs = taskType === "routine" ? ((_a = routineLists[0]) == null ? void 0 : _a.subTasks) || [] : subTasks.map((i) => typeof i === "string" ? i : i.content);
    const cleanSubs = rawSubs.map((s) => String(s || "").trim()).filter(Boolean);
    await onSaveAsTemplate({
      templateName: title.trim(),
      subTasks: cleanSubs.length > 0 ? cleanSubs : [title.trim()],
      category: taskType === "routine" ? "today" : category,
      priority,
      frequency: taskType === "routine" ? "Daily" : frequency === "Daily" ? "Daily" : "One Time",
      remarks: remarks.trim() || null
    });
  };
  const handleSubmit = (e) => {
    var _a;
    e.preventDefault();
    setFormError("");
    if (!title.trim()) {
      setFormError("Please enter a task title.");
      return;
    }
    if (taskType === "routine" && routineLists.some(
      (list) => !list.name.trim() || list.subTasks.length === 0 || list.subTasks.some((subTask) => !subTask.trim())
    )) {
      setShowAdditionalDetails(true);
      setFormError("Give each routine list a name and at least one subtask.");
      return;
    }
    if (frequency === "Day of Week" && getSelectedWeekdays(recurrenceData).length === 0) {
      setShowAdditionalDetails(true);
      setFormError("Select at least one day of the week.");
      return;
    }
    if (taskType !== "routine" && frequency === "Day of Month") {
      const dayNum = parseInt(recurrenceData, 10);
      if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
        setShowAdditionalDetails(true);
        setFormError("Please enter a valid day of month (1 to 31).");
        return;
      }
    }
    if (taskType !== "routine" && frequency === "In X Days") {
      const interval = parseInt(recurrenceData, 10);
      if (!Number.isInteger(interval) || interval < 1) {
        setShowAdditionalDetails(true);
        setFormError("Please enter a valid interval of at least 1 day.");
        return;
      }
    }
    if (category === "habit") {
      const parsedTarget = parseFloat(targetHours);
      if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
        setShowAdditionalDetails(true);
        setFormError("Please enter a valid target number of hours for this skill task.");
        return;
      }
    }
    const normalizedRoutineLists = taskType === "routine" ? normalizeRoutineLists(routineLists) : null;
    const activeRoutine = taskType === "routine" ? getRoutineListAt(normalizedRoutineLists, (taskToEdit == null ? void 0 : taskToEdit.routineIndex) ?? 0) : null;
    const normalizedTags = normalizeTags(tagsInput);
    const parsedOfficerId = officerId ? Number(officerId) : null;
    const matchedOfficer = parsedOfficerId != null && Number.isInteger(parsedOfficerId) ? officers.find((o) => Number(o.id) === parsedOfficerId) : null;
    const resolvedOfficerName = matchedOfficer ? `${matchedOfficer.salutation ? `${matchedOfficer.salutation} ` : ""}${matchedOfficer.name}`.trim() : parsedOfficerId != null && taskToEdit && Number(taskToEdit.officerId) === parsedOfficerId ? taskToEdit.officerName || null : null;
    const resolvedOfficerFileNo = matchedOfficer ? matchedOfficer.file_no || null : parsedOfficerId != null && taskToEdit && Number(taskToEdit.officerId) === parsedOfficerId ? taskToEdit.officerFileNo || null : null;
    const payload = {
      title: title.trim(),
      category: taskType === "routine" ? "today" : category,
      frequency: taskType === "routine" ? "Daily" : frequency,
      recurrenceData: taskType === "routine" ? null : frequency === "One Time" || frequency === "Daily" ? null : frequency === "Day of Week" ? getSelectedWeekdays(recurrenceData) : recurrenceData,
      startDate,
      dueDate: dueDate || null,
      tags: normalizedTags,
      officerId: parsedOfficerId != null && Number.isInteger(parsedOfficerId) ? parsedOfficerId : null,
      officerName: resolvedOfficerName,
      officerFileNo: resolvedOfficerFileNo,
      priority,
      remarks,
      reminderAt: reminderAt || null,
      targetHours: category === "habit" ? parseFloat(targetHours) || 0 : null,
      targetDate: category === "habit" ? targetDate || null : null,
      workoutType: category === "workout" ? workoutType : null,
      taskType: taskType === "routine" ? "routine" : null,
      routineLists: normalizedRoutineLists,
      routineIndex: (activeRoutine == null ? void 0 : activeRoutine.index) ?? null,
      routineNextIndex: taskType === "routine" && Number.isInteger(taskToEdit == null ? void 0 : taskToEdit.routineNextIndex) ? ((_a = getRoutineListAt(normalizedRoutineLists, taskToEdit.routineNextIndex)) == null ? void 0 : _a.index) ?? null : null,
      subTasks: taskType === "routine" ? activeRoutine.list.subTasks : subTasks.map((i) => typeof i === "string" ? i : i.content)
    };
    if (taskToEdit) {
      onUpdate(
        taskToEdit.id,
        payload,
        taskType === "routine" ? getRoutineSubTaskEntries(payload.subTasks) : subTasks
      );
    } else {
      onAdd(payload);
    }
    onClose();
  };
  const categoryLabel = category === "work" ? "Work" : category === "workout" ? "Workout" : category === "habit" ? "Skills" : "Today";
  const selectedOfficer = officerId ? officers.find((o) => String(o.id) === String(officerId)) : null;
  const parsedTagPreview = normalizeTags(tagsInput);
  const detailSummaryParts = [
    categoryLabel,
    priority !== "Normal" ? `${priority} priority` : "",
    dueDate ? `Due ${dueDate}` : "",
    selectedOfficer ? `Officer: ${selectedOfficer.name}` : (taskToEdit == null ? void 0 : taskToEdit.officerName) && officerId ? `Officer: ${taskToEdit.officerName}` : "",
    parsedTagPreview.length > 0 ? parsedTagPreview.map((t) => `#${t}`).join(" ") : "",
    taskType === "routine" ? "Routine" : frequency !== "One Time" ? frequency : "",
    subTasks.length > 0 ? `${subTasks.length} subtask${subTasks.length === 1 ? "" : "s"}` : "",
    remarks.trim() ? "Notes" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ModalShell,
    {
      isOpen,
      onClose,
      ariaLabel: taskToEdit ? "Edit Task" : "Create New Task",
      maxWidthClass: "max-w-lg",
      cardClassName: "max-h-[90vh] flex flex-col",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col min-h-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center pb-4 mb-4 border-b border-line flex-none", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-violet font-semibold block mb-0.5", children: categoryLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-ink m-0 tracking-tight", children: taskToEdit ? "Edit Task" : "Create New Task" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-9 h-9 rounded-full bg-mist text-ink-faint hover:text-ink hover:bg-line flex items-center justify-center transition font-bold",
              "aria-label": "Close task modal",
              children: "✕"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col min-h-0 flex-1", children: [
          formError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-3 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs font-medium text-coral flex-none", role: "alert", children: formError }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-4 overflow-y-auto pr-0.5 pb-1 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "modal-task-title", className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Task Title *" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "modal-task-title",
                  type: "text",
                  value: title,
                  onChange: (e) => setTitle(e.target.value),
                  onFocus: () => setTitleFocused(true),
                  onBlur: () => setTimeout(() => setTitleFocused(false), 120),
                  placeholder: "What needs to be done?",
                  className: "w-full bg-mist border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet focus:bg-paper font-medium transition",
                  autoComplete: "off",
                  autoFocus: !taskToEdit,
                  required: true
                }
              ),
              titleFocused && title.trim().length >= 2 && existingTitles.length > 0 && (() => {
                const needle = title.trim().toLowerCase();
                const matches = existingTitles.filter((t) => {
                  const lower = t.toLowerCase();
                  return lower.includes(needle) && lower !== needle;
                }).slice(0, 5);
                if (matches.length === 0) return null;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "ul",
                  {
                    role: "listbox",
                    "aria-label": "Matching previous tasks",
                    className: "mt-1.5 rounded-xl border border-line bg-paper shadow-lg overflow-hidden divide-y divide-line/60",
                    children: matches.map((suggestion) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onMouseDown: (e) => {
                          e.preventDefault();
                          setTitle(suggestion);
                          setTitleFocused(false);
                        },
                        className: "w-full text-left px-3.5 py-2.5 text-sm text-ink hover:bg-violet-soft/60 hover:text-violet transition truncate",
                        children: suggestion
                      }
                    ) }, suggestion))
                  }
                );
              })()
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "modal-task-reminder", className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider", children: "Reminder (Optional)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setReminderAt(buildSnoozeDateTime(60)),
                      className: "rounded-lg bg-violet-soft/60 px-2 py-0.5 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition",
                      children: "+1 hr"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setReminderAt(buildTomorrowMorningDateTime(9)),
                      className: "rounded-lg bg-violet-soft/60 px-2 py-0.5 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition",
                      children: "Tomorrow 9 AM"
                    }
                  ),
                  reminderAt && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setReminderAt(""),
                      className: "rounded-lg bg-coral-soft px-2 py-0.5 text-[11px] font-semibold text-coral hover:bg-coral hover:text-white transition",
                      children: "Clear"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "modal-task-reminder",
                  type: "datetime-local",
                  value: reminderAt,
                  onChange: (e) => setReminderAt(e.target.value),
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet focus:bg-paper transition"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-line bg-mist/35", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setShowAdditionalDetails((prev) => !prev),
                  "aria-expanded": showAdditionalDetails,
                  className: "w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-mist/70 rounded-2xl cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-ink block", children: "Additional details" }),
                      !showAdditionalDetails && detailSummaryParts.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-ink-faint block truncate mt-0.5", children: detailSummaryParts.join(" · ") })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `flex-none text-xs font-bold text-ink-soft transition-transform duration-200 ${showAdditionalDetails ? "rotate-90" : ""}`,
                        "aria-hidden": "true",
                        children: "▸"
                      }
                    )
                  ]
                }
              ),
              showAdditionalDetails && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 pb-4 pt-2 border-t border-line/70 flex flex-col gap-4 animate-fade-in", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "task-type", className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Task Type" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "select",
                    {
                      id: "task-type",
                      value: taskType,
                      onChange: (e) => handleTaskTypeChange(e.target.value),
                      className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "task", children: "Standard task" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "routine", children: "Rotating routine" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: taskType === "routine" ? "Section / Category (fixed)" : "Section / Category *" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "select",
                      {
                        value: category,
                        onChange: (e) => setCategory(e.target.value),
                        disabled: taskType === "routine",
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium capitalize transition",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "today", children: "Today" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "work", children: "Work" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "workout", children: "Workout" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "habit", children: "Skills" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Priority" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "select",
                      {
                        value: priority,
                        onChange: (e) => setPriority(e.target.value),
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Normal", children: "Normal" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "High", children: "High" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Low", children: "Low" })
                        ]
                      }
                    )
                  ] })
                ] }),
                templates.length > 0 && !taskToEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Start from a template (Optional)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "select",
                    {
                      value: selectedTemplateId,
                      onChange: handleTemplateSelection,
                      className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "-- Choose a saved template --" }),
                        templates.map((template) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: template.id, children: template.templateName }, template.id))
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                  taskType === "routine" ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl border border-violet/15 bg-violet-soft/40 px-3.5 py-3 text-xs leading-relaxed text-ink-soft", children: "Repeats daily in Today. Complete the main task to advance to the next subtask list." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Frequency" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "select",
                      {
                        value: frequency,
                        onChange: (e) => {
                          const nextFrequency = e.target.value;
                          setFrequency(nextFrequency);
                          if (nextFrequency === "Day of Week") {
                            setRecurrenceData(getSelectedWeekdays(recurrenceData));
                          } else if (Array.isArray(recurrenceData)) {
                            setRecurrenceData("");
                          }
                        },
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "One Time", children: "One Time" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Daily", children: "Daily" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Week", children: "Weekly" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Month", children: "Day of Month" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "In X Days", children: "In X Days (Interval)" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Start Date" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "date",
                        value: startDate,
                        onChange: (e) => setStartDate(e.target.value),
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider", children: "Due Date (Optional)" }),
                      dueDate && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => setDueDate(""),
                          className: "text-[11px] font-semibold text-coral hover:underline",
                          children: "Clear"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "date",
                        value: dueDate,
                        onChange: (e) => setDueDate(e.target.value),
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet font-medium transition"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Tags (comma-separated)" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "text",
                        value: tagsInput,
                        onChange: (e) => setTagsInput(e.target.value),
                        placeholder: "e.g. Procurement, Transfer, LPC",
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                      }
                    )
                  ] })
                ] }),
                (category === "work" && officers.length > 0 || officerId) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border border-officer/30 bg-officer-soft/40 p-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-officer-dark uppercase tracking-wider", children: "👤 Link Officer (PA-II Order Studio)" }),
                    officerId && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setOfficerId(""),
                        className: "text-[11px] font-semibold text-coral hover:underline",
                        children: "Unlink"
                      }
                    )
                  ] }),
                  officers.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11.5px] text-ink-soft m-0", children: "No PA-II officers synced yet. Migrate or sign into PA-II Order Studio with this same account to link officers here." }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    OfficerSearchSelect,
                    {
                      officers,
                      value: officerId,
                      onChange: setOfficerId,
                      placeholder: "Search & select officer…",
                      size: "md",
                      ariaLabel: "Link PA-II officer"
                    }
                  )
                ] }),
                category === "workout" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Workout Type" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "select",
                    {
                      value: workoutType,
                      onChange: (e) => setWorkoutType(e.target.value),
                      className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-teal font-medium transition",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "bodyweight", children: "Bodyweight" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "weighted", children: "Weighted" })
                      ]
                    }
                  )
                ] }),
                category === "habit" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Target Hours *" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "number",
                        min: "0.5",
                        step: "0.5",
                        value: targetHours,
                        onChange: (e) => setTargetHours(e.target.value),
                        placeholder: "e.g. 2",
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition",
                        required: true
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Target Date (Optional)" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "date",
                        value: targetDate,
                        onChange: (e) => setTargetDate(e.target.value),
                        className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                      }
                    )
                  ] })
                ] }),
                taskType !== "routine" && frequency === "Day of Month" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Day of Month (1 - 31)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      min: "1",
                      max: "31",
                      value: recurrenceData,
                      onChange: (e) => setRecurrenceData(e.target.value),
                      placeholder: "e.g. 4",
                      required: true,
                      className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                    }
                  )
                ] }),
                taskType !== "routine" && frequency === "In X Days" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Repeat Every X Days" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "number",
                      min: "1",
                      value: recurrenceData,
                      onChange: (e) => setRecurrenceData(e.target.value),
                      placeholder: "e.g. 2",
                      required: true,
                      className: "w-full bg-paper border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                    }
                  )
                ] }),
                taskType !== "routine" && frequency === "Day of Week" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider", children: "Repeat on" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-ink-faint", children: "Select one or more" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 sm:grid-cols-7 gap-2", role: "group", "aria-label": "Days of the week", children: WEEKDAYS_MONDAY_FIRST.map((day) => {
                    const isSelected = getSelectedWeekdays(recurrenceData).includes(day);
                    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => toggleWeekday(day),
                        "aria-pressed": isSelected,
                        className: `min-h-11 rounded-xl border px-2 py-2 text-xs font-bold transition active:scale-95 ${isSelected ? "border-violet bg-violet text-white shadow-sm" : "border-line bg-mist text-ink-soft hover:border-violet/50 hover:bg-violet-soft/40"}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: day.slice(0, 3) }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: day.slice(0, 2) })
                        ]
                      },
                      day
                    );
                  }) })
                ] }),
                taskType === "routine" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider", children: "Rotating subtask lists *" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-ink-faint", children: "Each list is used for one completed day." })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setRoutineLists((prev) => [...prev, { name: `List ${prev.length + 1}`, subTasks: [] }]),
                        className: "flex-none rounded-xl bg-violet-soft px-3 py-2 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95",
                        children: "+ Add list"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: routineLists.map((routineList, listIndex) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-line bg-mist/40 p-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "text",
                          value: routineList.name,
                          onChange: (e) => updateRoutineList(listIndex, { name: e.target.value }),
                          placeholder: `List ${listIndex + 1}`,
                          "aria-label": `Name for routine list ${listIndex + 1}`,
                          className: "min-w-0 flex-1 rounded-lg bg-paper border border-line px-3 py-2 text-sm font-semibold text-ink focus:outline-none focus:border-violet"
                        }
                      ),
                      routineLists.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            setRoutineLists((prev) => prev.filter((_, index) => index !== listIndex));
                            setRoutineSubTaskInputs({});
                          },
                          className: "px-2 py-1 text-xs font-bold text-coral hover:text-coral/70",
                          "aria-label": `Remove routine list ${listIndex + 1}`,
                          children: "Remove list"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: routineList.subTasks.map((subTask, subTaskIndex) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-faint", children: "↳" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "text",
                          value: subTask,
                          onChange: (e) => updateRoutineList(listIndex, {
                            subTasks: routineList.subTasks.map((item, index) => index === subTaskIndex ? e.target.value : item)
                          }),
                          "aria-label": `Subtask ${subTaskIndex + 1} in list ${listIndex + 1}`,
                          className: "min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => updateRoutineList(listIndex, {
                            subTasks: routineList.subTasks.filter((_, index) => index !== subTaskIndex)
                          }),
                          className: "flex-none px-1 text-xs font-bold text-coral hover:text-coral/70",
                          "aria-label": `Remove subtask ${subTaskIndex + 1} from list ${listIndex + 1}`,
                          children: "✕"
                        }
                      )
                    ] }, `${listIndex}-${subTaskIndex}`)) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 mt-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "text",
                          value: routineSubTaskInputs[listIndex] || "",
                          onChange: (e) => setRoutineSubTaskInputs((prev) => ({ ...prev, [listIndex]: e.target.value })),
                          onKeyDown: (e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addRoutineSubTask(listIndex);
                            }
                          },
                          placeholder: "Add a subtask...",
                          "aria-label": `New subtask for list ${listIndex + 1}`,
                          className: "flex-1 min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-violet"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => addRoutineSubTask(listIndex),
                          className: "rounded-xl bg-violet-soft px-3.5 py-2 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95",
                          children: "Add"
                        }
                      )
                    ] })
                  ] }, listIndex)) })
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Subtasks (Optional)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "text",
                        value: subTaskInput,
                        onChange: (e) => setSubTaskInput(e.target.value),
                        placeholder: "Add a smaller step...",
                        className: "flex-1 min-w-0 bg-paper border border-line rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition",
                        onKeyDown: (e) => {
                          if (e.key === "Enter") handleAddSubTaskLocal(e);
                        }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: handleAddSubTaskLocal,
                        className: "flex-none rounded-xl bg-violet-soft px-4 py-2.5 text-xs font-bold text-violet hover:bg-violet hover:text-white transition active:scale-95",
                        children: "Add"
                      }
                    )
                  ] }),
                  subTasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 flex flex-col gap-2", children: subTasks.map((subTask, index) => {
                    const subTaskContent = typeof subTask === "string" ? subTask : subTask.content;
                    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-xl border border-line bg-mist/60 px-3 py-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-faint", children: "↳" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "text",
                          value: subTaskContent,
                          onChange: (e) => handleSubTaskChange(index, e.target.value),
                          className: "min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleRemoveSubTaskLocal(index),
                          className: "flex-none px-1 text-xs font-bold text-coral hover:text-coral/70",
                          "aria-label": `Remove subtask ${index + 1}`,
                          children: "✕"
                        }
                      )
                    ] }, subTask.id || index);
                  }) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Remarks (Optional)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "textarea",
                    {
                      value: remarks,
                      onChange: (e) => setRemarks(e.target.value),
                      placeholder: "Add extra notes, context, or progress details...",
                      rows: "3",
                      className: "w-full bg-paper border border-line rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-violet resize-y transition"
                    }
                  )
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-line mt-4 flex-none", children: [
            onSaveAsTemplate && title.trim() ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleSaveCurrentAsTemplate,
                className: "px-3.5 py-2 rounded-xl bg-violet-soft/70 text-violet hover:bg-violet hover:text-white font-semibold text-xs transition active:scale-95",
                title: "Save this task & subtasks as a reusable template",
                children: "💾 Save as Template"
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "px-5 py-2.5 rounded-xl bg-mist text-ink-soft font-semibold text-sm hover:bg-line transition",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "px-6 py-2.5 rounded-xl bg-violet text-white font-semibold text-sm hover:opacity-90 transition shadow-sm active:scale-95",
                  children: taskToEdit ? "Save Changes" : "Create Task"
                }
              )
            ] })
          ] })
        ] })
      ] })
    }
  );
}
export {
  AddTaskModal as default
};
