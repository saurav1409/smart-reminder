import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { f as formatLocalDate, d as db, g as getSelectedWeekdays, W as WEEKDAYS_MONDAY_FIRST, M as ModalShell } from "./index-CFp1luvv.js";
import { w as writeBatch, j as doc, k as collection, B as addDoc } from "./firebase-vendor-DC1CDvxu.js";
const inputBase = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-base sm:text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-teal/25 focus:border-teal transition";
const labelBase = "block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5";
const btnBase = "font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center";
function ExerciseManager({ user, tasks = [], exercises = [], onBack, onOpenAnalysis }) {
  const [exerciseName, setExerciseName] = reactExports.useState("");
  const [exerciseType, setExerciseType] = reactExports.useState("bodyweight");
  const [targetMuscle, setTargetMuscle] = reactExports.useState("");
  const [frequency, setFrequency] = reactExports.useState("In X Days");
  const [recurrenceData, setRecurrenceData] = reactExports.useState("2");
  const [startDate, setStartDate] = reactExports.useState(() => formatLocalDate(/* @__PURE__ */ new Date()));
  const [editingId, setEditingId] = reactExports.useState(null);
  const [selectedExerciseForHistory, setSelectedExerciseForHistory] = reactExports.useState(null);
  const [formError, setFormError] = reactExports.useState("");
  const recoveredIdsRef = reactExports.useRef(/* @__PURE__ */ new Set());
  reactExports.useEffect(() => {
    if (!user || tasks.length === 0) return;
    const existingNames = new Set(exercises.map((ex) => (ex.name || "").toLowerCase()));
    const missingExercises = tasks.filter(
      (task) => (task.column === "workout" || task.previousColumn === "workout") && !task.isDeleted && task.isMain !== false && task.content && !existingNames.has(task.content.toLowerCase()) && !recoveredIdsRef.current.has(task.id)
    );
    if (missingExercises.length === 0) return;
    const batch = writeBatch(db);
    missingExercises.forEach((task) => {
      recoveredIdsRef.current.add(task.id);
      const exerciseRef = doc(collection(db, "exercises"));
      batch.set(exerciseRef, {
        name: task.content,
        type: task.workoutType || "bodyweight",
        targetMuscle: "",
        frequency: task.frequency || "One Time",
        recurrenceData: task.recurrenceData || null,
        startDate: task.startDate || formatLocalDate(/* @__PURE__ */ new Date()),
        userId: user.uid,
        createdAt: task.createdAt || Date.now()
      });
      batch.update(doc(db, "tasks", task.id), { exerciseId: exerciseRef.id });
    });
    batch.commit().catch((err) => console.error("Failed to recover missing exercises:", err));
  }, [user, tasks, exercises]);
  const exerciseHistoryLogs = reactExports.useMemo(() => {
    if (!selectedExerciseForHistory) return [];
    const targetName = (selectedExerciseForHistory.name || "").toLowerCase();
    const matchedLogs = [];
    tasks.forEach((task) => {
      var _a;
      if (task.isDeleted || ((_a = task.content) == null ? void 0 : _a.toLowerCase()) !== targetName) return;
      const logs = task.workoutLogs || (task.workoutMetrics ? [task.workoutMetrics] : []);
      logs.forEach((log) => matchedLogs.push({ id: task.id, ...log }));
    });
    return matchedLogs.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [selectedExerciseForHistory, tasks]);
  const resetForm = () => {
    setEditingId(null);
    setExerciseName("");
    setExerciseType("bodyweight");
    setTargetMuscle("");
    setFrequency("In X Days");
    setRecurrenceData("2");
    setStartDate(formatLocalDate(/* @__PURE__ */ new Date()));
    setFormError("");
  };
  const toggleWeekday = (day) => {
    setRecurrenceData((prev) => {
      const selected = getSelectedWeekdays(prev);
      return selected.includes(day) ? selected.filter((d) => d !== day) : [...selected, day];
    });
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!exerciseName.trim()) {
      setFormError("Please enter an exercise name.");
      return;
    }
    const selectedWeekdays = frequency === "Day of Week" ? getSelectedWeekdays(recurrenceData) : [];
    if (frequency === "Day of Week" && selectedWeekdays.length === 0) {
      setFormError("Please select at least one day of the week.");
      return;
    }
    if (frequency === "Day of Month") {
      const dayNum = parseInt(recurrenceData, 10);
      if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 31) {
        setFormError("Please enter a valid day of month (1 to 31).");
        return;
      }
    }
    if (frequency === "In X Days") {
      const interval = parseInt(recurrenceData, 10);
      if (!Number.isInteger(interval) || interval < 1) {
        setFormError("Please enter a valid interval of at least 1 day.");
        return;
      }
    }
    const normalizedRecurrence = frequency === "One Time" || frequency === "Daily" ? null : frequency === "Day of Week" ? selectedWeekdays : recurrenceData;
    const trimmedTarget = targetMuscle.trim();
    const autoRemarks = `Type: ${exerciseType}${trimmedTarget ? ` | Target: ${trimmedTarget}` : ""}`;
    const payload = {
      name: exerciseName.trim(),
      type: exerciseType,
      targetMuscle: trimmedTarget,
      frequency,
      recurrenceData: normalizedRecurrence,
      startDate,
      userId: user.uid
    };
    if (editingId) {
      const existingEx = exercises.find((ex) => ex.id === editingId);
      const batch = writeBatch(db);
      batch.update(doc(db, "exercises", editingId), payload);
      tasks.forEach((task) => {
        if (task.isDeleted) return;
        const isWorkoutTask = task.column === "workout" || task.previousColumn === "workout";
        const matchesExercise = task.exerciseId === editingId || isWorkoutTask && existingEx && task.content === existingEx.name;
        if (matchesExercise) {
          const existingRemarks = String(task.remarks || "").trim();
          const shouldUpdateRemarks = !existingRemarks || existingRemarks.startsWith("Type:");
          batch.update(doc(db, "tasks", task.id), {
            content: exerciseName.trim(),
            workoutType: exerciseType,
            frequency,
            recurrenceData: normalizedRecurrence,
            startDate,
            ...shouldUpdateRemarks ? { remarks: autoRemarks } : {}
          });
        }
      });
      await batch.commit();
    } else {
      const docRef = await addDoc(collection(db, "exercises"), {
        ...payload,
        createdAt: Date.now()
      });
      await addDoc(collection(db, "tasks"), {
        content: exerciseName.trim(),
        column: "workout",
        frequency,
        priority: "Normal",
        workoutType: exerciseType,
        remarks: autoRemarks,
        recurrenceData: normalizedRecurrence,
        startDate,
        isMain: true,
        isDeleted: false,
        userId: user.uid,
        order: Date.now(),
        createdAt: Date.now(),
        exerciseId: docRef.id
      });
    }
    resetForm();
  };
  const handleEdit = (ex) => {
    setEditingId(ex.id);
    setExerciseName(ex.name);
    setExerciseType(ex.type || "bodyweight");
    setTargetMuscle(ex.targetMuscle || "");
    const nextFreq = ex.frequency || "In X Days";
    setFrequency(nextFreq);
    setRecurrenceData(
      nextFreq === "Day of Week" ? getSelectedWeekdays(ex.recurrenceData) : Array.isArray(ex.recurrenceData) ? ex.recurrenceData[0] || "" : ex.recurrenceData || ""
    );
    setStartDate(ex.startDate || formatLocalDate(/* @__PURE__ */ new Date()));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exercise and its workout tasks?")) return;
    const exToDelete = exercises.find((ex) => ex.id === id);
    if (!exToDelete) return;
    const batch = writeBatch(db);
    batch.delete(doc(db, "exercises", id));
    tasks.forEach((task) => {
      const matchesByExerciseId = task.exerciseId === id;
      const matchesByWorkoutTask = (task.column === "workout" || task.previousColumn === "workout") && task.content === exToDelete.name;
      if (matchesByExerciseId || matchesByWorkoutTask) {
        batch.delete(doc(db, "tasks", task.id));
      }
    });
    await batch.commit();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-[840px] mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start sm:items-center justify-between gap-3 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl sm:text-3xl p-2 bg-teal-soft/30 rounded-2xl border border-teal/20 flex-none", children: "⚡" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10.5px] tracking-[0.16em] uppercase text-ink-faint mb-0.5", children: "Library & Schedule" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-bold text-lg sm:text-[24px] text-ink m-0 leading-snug", children: editingId ? "Edit Exercise" : "Workout Exercises & Schedule" })
          ] })
        ] }),
        onBack && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onBack,
            className: "flex-none text-xs font-semibold px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95",
            children: "Back"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSave, className: "bg-mist/60 border border-line rounded-2xl p-5 sm:p-6 shadow-2xs mb-8", children: [
        formError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs font-medium text-coral", role: "alert", children: formError }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Exercise Name *" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: exerciseName,
              onChange: (e) => setExerciseName(e.target.value),
              placeholder: "e.g. Bulgarian Squats, Lateral raises, Push-ups",
              required: true,
              className: inputBase
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Workout Type *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: exerciseType,
                onChange: (e) => setExerciseType(e.target.value),
                className: inputBase,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "bodyweight", children: "Bodyweight (Reps only)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "weighted", children: "Additional Weights (Weight & Reps)" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Target Muscle / Group" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: targetMuscle,
                onChange: (e) => setTargetMuscle(e.target.value),
                placeholder: "e.g. Legs, Shoulders, Chest",
                className: inputBase
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Frequency *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: frequency,
                onChange: (e) => {
                  const next = e.target.value;
                  setFrequency(next);
                  if (next === "In X Days") setRecurrenceData("2");
                  else if (next === "Day of Month") setRecurrenceData("1");
                  else if (next === "Day of Week") setRecurrenceData(getSelectedWeekdays(recurrenceData));
                  else setRecurrenceData("");
                },
                className: inputBase,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "One Time", children: "One Time" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Daily", children: "Daily" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Week", children: "Day of Week" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Month", children: "Day of Month" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "In X Days", children: "In X Days (Interval)" })
                ]
              }
            )
          ] }),
          frequency === "Day of Month" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Day of Month (1 - 31)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: "1",
                max: "31",
                value: recurrenceData,
                onChange: (e) => setRecurrenceData(e.target.value),
                placeholder: "e.g. 15",
                required: true,
                className: inputBase
              }
            )
          ] }),
          frequency === "In X Days" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Interval (Every X Days)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: "1",
                value: recurrenceData,
                onChange: (e) => setRecurrenceData(e.target.value),
                placeholder: "e.g. 2",
                required: true,
                className: inputBase
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Start Date" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "date",
                value: startDate,
                onChange: (e) => setStartDate(e.target.value),
                className: inputBase
              }
            )
          ] })
        ] }),
        frequency === "Day of Week" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: `${labelBase} mb-0`, children: "Repeat on" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-ink-faint", children: "Select one or more" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 sm:grid-cols-7 gap-2", role: "group", "aria-label": "Workout days of the week", children: WEEKDAYS_MONDAY_FIRST.map((day) => {
            const isSelected = getSelectedWeekdays(recurrenceData).includes(day);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => toggleWeekday(day),
                "aria-pressed": isSelected,
                className: `min-h-10 rounded-xl border px-2 py-2 text-xs font-bold transition active:scale-95 ${isSelected ? "border-teal bg-teal text-white shadow-xs" : "border-line bg-paper text-ink-soft hover:border-teal/50 hover:bg-teal-soft/40"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: day.slice(0, 3) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: day.slice(0, 2) })
                ]
              },
              day
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: `${btnBase} flex-1 bg-teal text-white hover:opacity-90`, children: editingId ? "Update Exercise & Schedule" : "Add Exercise & Sync to Board" }),
          editingId && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: resetForm,
              className: `${btnBase} bg-mist text-ink-soft hover:bg-line`,
              children: "Cancel"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-semibold text-[17px] text-ink mb-3", children: "Configured Exercises" }),
      exercises.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-mist/30 border border-line rounded-2xl py-12 px-6 text-center text-ink-faint text-[13.5px]", children: "No exercises configured yet. Add your exercises above to sync them with your Workout board." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: exercises.map((ex) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-paper border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-semibold text-[15.5px] text-ink m-0", children: ex.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-soft/50 text-teal-dark font-semibold", children: ex.type })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-ink-faint mt-1 font-mono", children: [
                ex.targetMuscle ? `Target: ${ex.targetMuscle} | ` : "",
                "Schedule: ",
                ex.frequency,
                " ",
                ex.recurrenceData ? `(${Array.isArray(ex.recurrenceData) ? ex.recurrenceData.join(", ") : ex.recurrenceData})` : ""
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 flex-wrap sm:flex-nowrap flex-none", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => setSelectedExerciseForHistory(ex),
                  className: "px-3.5 py-2 rounded-full bg-violet-soft text-violet font-semibold text-[12px] hover:bg-violet hover:text-white transition",
                  children: "📊 History"
                }
              ),
              onOpenAnalysis && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => onOpenAnalysis({ content: ex.name, exerciseId: ex.id }),
                  className: "px-3.5 py-2 rounded-full bg-teal-soft text-teal-dark font-semibold text-[12px] hover:bg-teal hover:text-white transition",
                  title: "View workout analysis",
                  children: "Analysis"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => handleEdit(ex),
                  className: "px-3.5 py-2 rounded-full bg-teal-soft/40 text-teal-dark font-semibold text-[12px] hover:bg-teal hover:text-white transition",
                  children: "✎ Edit"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  onClick: () => handleDelete(ex.id),
                  className: "px-3.5 py-2 rounded-full bg-coral-soft text-coral font-semibold text-[12px] hover:bg-coral hover:text-white transition",
                  children: "🗑 Delete"
                }
              )
            ] })
          ]
        },
        ex.id
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ModalShell,
      {
        isOpen: Boolean(selectedExerciseForHistory),
        onClose: () => setSelectedExerciseForHistory(null),
        ariaLabel: selectedExerciseForHistory ? `${selectedExerciseForHistory.name} history` : "Exercise history",
        maxWidthClass: "max-w-lg",
        cardClassName: "max-h-[85vh] overflow-y-auto",
        children: selectedExerciseForHistory && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center pb-3 mb-4 border-b border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-teal font-bold", children: "Performance Logs" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-bold text-xl text-ink m-0", children: [
                selectedExerciseForHistory.name,
                " History"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                onClick: () => setSelectedExerciseForHistory(null),
                className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold",
                "aria-label": "Close exercise history",
                children: "✕"
              }
            )
          ] }),
          exerciseHistoryLogs.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-ink-faint text-sm", children: "No completed history logs recorded for this exercise yet. Complete workouts from your board to populate logs!" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: exerciseHistoryLogs.map((log, idx) => {
            var _a;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/50 border border-line rounded-2xl p-4 font-mono text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-between items-center mb-2 pb-1.5 border-b border-line text-teal-dark font-bold", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "📅 Date: ",
                log.date
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-1 text-ink", children: (_a = log.setsData) == null ? void 0 : _a.map((set, sIdx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between bg-paper px-3 py-1.5 rounded-xl border border-line/60", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Set ",
                  sIdx + 1
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  set.weight ? `${set.weight} kg × ` : "",
                  set.reps,
                  " reps"
                ] })
              ] }, sIdx)) })
            ] }, `${log.id}-${log.date}-${idx}`);
          }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-4 mt-4 border-t border-line text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setSelectedExerciseForHistory(null),
              className: "px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition",
              children: "Close"
            }
          ) })
        ] })
      }
    )
  ] });
}
export {
  ExerciseManager as default
};
