import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { h as notificationsSupported, i as getDosesForDate, j as isMedicineLowStock, f as formatLocalDate, s as scheduledMs, k as isBeforeMedicineCreated, l as formatTime12, u as undoDose, m as markDose, o as WEEKDAYS, p as describeSchedule, d as db, r as requestMedicineNotificationPermission } from "./index-CS9UUaXb.js";
import { o as updateDoc, j as doc, B as addDoc, k as collection, y as deleteDoc } from "./firebase-vendor-DC1CDvxu.js";
const inputBase = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-coral/25 focus:border-coral transition";
const labelBase = "block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5";
const btnBase = "font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center";
const STATUS_STYLES = {
  taken: "bg-emerald-50 text-emerald-700 border-emerald-200",
  skipped: "bg-mist text-ink-soft border-line",
  missed: "bg-coral-soft text-coral border-coral/20",
  overdue: "bg-amber-50 text-amber-700 border-amber-200",
  upcoming: "bg-paper text-ink-faint border-line"
};
const emptyForm = () => ({
  name: "",
  dosage: "",
  notes: "",
  times: ["08:00"],
  frequency: "Daily",
  weekdays: [],
  recurrenceValue: "2",
  startDate: formatLocalDate(/* @__PURE__ */ new Date()),
  endDate: "",
  stockCount: "",
  lowStockThreshold: "5"
});
function MedicineManager({
  user,
  medicines,
  logs,
  now,
  onBack,
  linksAndLists = [],
  onAddToShoppingList = null
}) {
  const [tab, setTab] = reactExports.useState("today");
  const [showForm, setShowForm] = reactExports.useState(false);
  const [editingId, setEditingId] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm());
  const [historyMed, setHistoryMed] = reactExports.useState("all");
  const [historyRange, setHistoryRange] = reactExports.useState("30");
  const [permission, setPermission] = reactExports.useState(
    notificationsSupported() ? Notification.permission : "unsupported"
  );
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const todayDoses = reactExports.useMemo(() => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return getDosesForDate(medicines, logs, d);
  }, [medicines, logs, now]);
  const takenCount = todayDoses.filter((d) => {
    var _a;
    return ((_a = d.log) == null ? void 0 : _a.status) === "taken";
  }).length;
  const lowStockMedicines = reactExports.useMemo(
    () => medicines.filter(isMedicineLowStock).sort((a, b) => Number(a.stockCount) - Number(b.stockCount)),
    [medicines]
  );
  const medicinesById = reactExports.useMemo(
    () => new Map(medicines.map((m) => [m.id, m])),
    [medicines]
  );
  const shoppingTitlesLower = reactExports.useMemo(
    () => new Set(
      linksAndLists.filter((i) => i.type === "Shopping List" && !i.isChecked).map((i) => String(i.title || "").trim().toLowerCase())
    ),
    [linksAndLists]
  );
  const isInShoppingList = (med) => {
    const label = `${med.name}${med.dosage ? ` (${med.dosage})` : ""}`.trim().toLowerCase();
    return shoppingTitlesLower.has(label) || shoppingTitlesLower.has(String(med.name || "").trim().toLowerCase());
  };
  const handleRefill = async (med) => {
    const raw = window.prompt(`Add refill quantity for "${med.name}" (currently ${med.stockCount ?? 0} left):`, "30");
    if (raw === null) return;
    const addQty = parseInt(raw, 10);
    if (!Number.isFinite(addQty) || addQty <= 0) return;
    const nextStock = Math.min(1e5, (Number(med.stockCount) || 0) + addQty);
    await updateDoc(doc(db, "medicines", med.id), { stockCount: nextStock });
  };
  const doseStatus = (dose) => {
    if (dose.log) return dose.log.status;
    return scheduledMs(dose.date, dose.time) <= now.getTime() ? "overdue" : "upcoming";
  };
  const { historyGroups, stats } = reactExports.useMemo(() => {
    const days = historyRange === "all" ? 365 : Number(historyRange);
    const cutoff = new Date(now);
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (days - 1));
    const cutoffStr = formatLocalDate(cutoff);
    const rows = /* @__PURE__ */ new Map();
    logs.forEach((l) => {
      if (l.date < cutoffStr) return;
      if (historyMed !== "all" && l.medicineId !== historyMed) return;
      rows.set(l.id, {
        id: l.id,
        medicineId: l.medicineId,
        date: l.date,
        time: l.scheduledTime,
        name: l.medicineName,
        dosage: l.dosage,
        status: l.status,
        loggedAt: l.loggedAt,
        hasLog: true
      });
    });
    const scopedMeds = medicines.filter((m) => historyMed === "all" || m.id === historyMed);
    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      getDosesForDate(scopedMeds, logs, d).forEach((dose) => {
        if (dose.log || rows.has(dose.id)) return;
        if (scheduledMs(dose.date, dose.time) > now.getTime()) return;
        if (isBeforeMedicineCreated(dose)) return;
        rows.set(dose.id, {
          id: dose.id,
          medicineId: dose.medicine.id,
          date: dose.date,
          time: dose.time,
          name: dose.medicine.name,
          dosage: dose.medicine.dosage,
          status: "missed",
          loggedAt: null,
          hasLog: false
        });
      });
    }
    const list = Array.from(rows.values());
    const grouped = list.reduce((map, r) => {
      if (!map.has(r.date)) map.set(r.date, []);
      map.get(r.date).push(r);
      return map;
    }, /* @__PURE__ */ new Map());
    const groups = Array.from(grouped.entries()).sort((a, b) => b[0].localeCompare(a[0])).map(([date, items]) => [date, items.sort((a, b) => a.time.localeCompare(b.time))]);
    const taken = list.filter((r) => r.status === "taken").length;
    const skipped = list.filter((r) => r.status === "skipped").length;
    const missed = list.filter((r) => r.status === "missed").length;
    const total = taken + skipped + missed;
    return {
      historyGroups: groups,
      stats: { taken, skipped, missed, adherence: total ? Math.round(taken / total * 100) : null }
    };
  }, [logs, medicines, historyMed, historyRange, now]);
  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
  };
  const openEditForm = (med) => {
    var _a;
    setEditingId(med.id);
    setForm({
      name: med.name || "",
      dosage: med.dosage || "",
      notes: med.notes || "",
      times: ((_a = med.times) == null ? void 0 : _a.length) ? med.times : ["08:00"],
      frequency: med.frequency || "Daily",
      weekdays: med.frequency === "Day of Week" && Array.isArray(med.recurrenceData) ? med.recurrenceData : [],
      recurrenceValue: med.frequency === "Day of Month" || med.frequency === "In X Days" ? String(med.recurrenceData || "") : "2",
      startDate: med.startDate || formatLocalDate(/* @__PURE__ */ new Date()),
      endDate: med.endDate || "",
      stockCount: med.stockCount !== null && med.stockCount !== void 0 && med.stockCount !== "" ? String(med.stockCount) : "",
      lowStockThreshold: med.lowStockThreshold !== null && med.lowStockThreshold !== void 0 && med.lowStockThreshold !== "" ? String(med.lowStockThreshold) : "5"
    });
    setShowForm(true);
  };
  const handleSave = async (e) => {
    e.preventDefault();
    const times = [...new Set(form.times.filter(Boolean))].sort();
    if (!form.name.trim() || times.length === 0) return;
    if (form.frequency === "Day of Week" && form.weekdays.length === 0) return;
    const parsedStock = form.stockCount === "" ? null : Math.max(0, parseInt(form.stockCount, 10));
    const parsedThreshold = parsedStock === null || form.lowStockThreshold === "" ? null : Math.max(0, parseInt(form.lowStockThreshold, 10));
    const payload = {
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      notes: form.notes.trim(),
      times,
      frequency: form.frequency,
      recurrenceData: form.frequency === "Daily" ? null : form.frequency === "Day of Week" ? form.weekdays : form.recurrenceValue,
      startDate: form.startDate,
      endDate: form.endDate || null,
      stockCount: Number.isFinite(parsedStock) ? parsedStock : null,
      lowStockThreshold: Number.isFinite(parsedThreshold) ? parsedThreshold : null
    };
    if (editingId) {
      await updateDoc(doc(db, "medicines", editingId), payload);
    } else {
      await addDoc(collection(db, "medicines"), {
        ...payload,
        isActive: true,
        userId: user.uid,
        createdAt: Date.now()
      });
    }
    setShowForm(false);
    setEditingId(null);
  };
  const togglePaused = (med) => updateDoc(doc(db, "medicines", med.id), { isActive: med.isActive === false });
  const handleDelete = async (med) => {
    if (!window.confirm(`Delete "${med.name}"? Its past history will stay in your History tab.`)) return;
    await deleteDoc(doc(db, "medicines", med.id));
  };
  const enableReminders = async () => setPermission(await requestMedicineNotificationPermission());
  const dateLabel = (dateStr) => (/* @__PURE__ */ new Date(`${dateStr}T00:00:00`)).toLocaleDateString(void 0, { weekday: "short", day: "numeric", month: "short" });
  const tabs = [["today", "Today"], ["medicines", "Medicines"], ["history", "History"]];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-coral/20 rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start sm:items-center justify-between gap-3 pb-5 mb-5 sm:pb-6 sm:mb-6 border-b border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl p-2 bg-coral-soft rounded-2xl border border-coral/20", children: "💊" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0", children: "Medicines" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint mt-0.5", children: "Get reminded on the days you set, and see what you've taken" })
        ] })
      ] }),
      onBack && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: onBack, className: "text-xs font-semibold px-4 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95", children: "Back" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-1.5 bg-mist/60 rounded-2xl p-1.5 mb-6", children: tabs.map(([key, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        onClick: () => setTab(key),
        "aria-pressed": tab === key,
        className: `py-2.5 rounded-xl text-[13.5px] font-semibold transition active:scale-95 ${tab === key ? "bg-coral text-white shadow-xs" : "text-ink-soft hover:text-ink"}`,
        children: label
      },
      key
    )) }),
    lowStockMedicines.length > 0 && tab !== "history" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 rounded-2xl border border-coral/30 bg-coral-soft/45 p-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-display font-bold text-sm text-ink mb-2.5 m-0", children: [
        "⚠️ ",
        lowStockMedicines.length,
        " ",
        lowStockMedicines.length === 1 ? "medicine" : "medicines",
        " running low"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: lowStockMedicines.map((med) => {
        const alreadyQueued = isInShoppingList(med);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-paper border border-line rounded-xl px-3.5 py-2.5",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-ink min-w-0 truncate", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: med.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-2 font-mono text-xs font-bold text-coral", children: [
                  med.stockCount,
                  " left"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-none", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleRefill(med),
                    className: "px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold transition active:scale-95",
                    children: "+ Refill"
                  }
                ),
                onAddToShoppingList && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    disabled: alreadyQueued,
                    onClick: () => onAddToShoppingList(med),
                    className: `px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${alreadyQueued ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default" : "bg-blue-600 text-white hover:bg-blue-700"}`,
                    children: alreadyQueued ? "✓ On Shopping List" : "🛒 Add to Shopping List"
                  }
                )
              ] })
            ]
          },
          med.id
        );
      }) })
    ] }),
    tab === "today" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      permission === "default" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-amber-800 m-0", children: "Turn on notifications to be reminded when a dose is due." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: enableReminders, className: "text-xs font-semibold px-4 py-2 rounded-xl bg-amber-500 text-white active:scale-95 transition flex-none", children: "Turn on reminders" })
      ] }),
      permission === "denied" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-coral bg-coral-soft rounded-xl px-4 py-3 mb-5", children: "Notifications are blocked for this site. Allow them in your browser's site settings to get reminders. Due doses still show inside the app." }),
      permission === "unsupported" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft bg-mist rounded-xl px-4 py-3 mb-5", children: "This browser doesn't support notifications. Due doses will still show inside the app." }),
      todayDoses.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-16 text-center text-ink-faint text-sm", children: medicines.length === 0 ? "No medicines yet. Add one in the Medicines tab." : "Nothing scheduled for today." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono text-xs text-ink-faint mb-4", children: [
          takenCount,
          " of ",
          todayDoses.length,
          " doses taken today"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: todayDoses.map((dose) => {
          var _a;
          const status = doseStatus(dose);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border border-t-line border-r-line border-b-line border-l-4 border-l-coral rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper shadow-[0_1px_3px_rgba(15,23,42,0.04)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-semibold text-sm ${status === "taken" ? "line-through text-ink-faint" : "text-ink"}`, children: dose.medicine.name }),
                dose.medicine.dosage && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-soft", children: dose.medicine.dosage })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mt-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-ink-soft", children: formatTime12(dose.time) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[status]}`, children: status === "taken" && ((_a = dose.log) == null ? void 0 : _a.loggedAt) ? `Taken at ${new Date(dose.log.loggedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : status === "overdue" ? "Due now" : status === "skipped" ? "Skipped" : "Upcoming" })
              ] }),
              dose.medicine.notes && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft mt-1.5 m-0", children: dose.medicine.notes })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 justify-end", children: dose.log ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => undoDose(dose), className: "px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition", children: "Undo" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => markDose(user, dose, "skipped"), className: "px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition", children: "Skip" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => markDose(user, dose, "taken"), className: "px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition", children: "Mark taken" })
            ] }) })
          ] }, dose.id);
        }) })
      ] })
    ] }),
    tab === "medicines" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      !showForm && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: openNewForm, className: `${btnBase} bg-coral text-white mb-5`, children: "+ Add medicine" }),
      showForm && /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSave, className: "bg-mist/50 border border-line rounded-2xl p-4 sm:p-5 mb-6 flex flex-col gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Medicine name" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { className: inputBase, value: form.name, onChange: (e) => setField("name", e.target.value), placeholder: "e.g. Vitamin D", required: true })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Dosage (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { className: inputBase, value: form.dosage, onChange: (e) => setField("dosage", e.target.value), placeholder: "e.g. 1 tablet, 500 mg" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Reminder times" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
            form.times.map((t, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "time",
                  className: inputBase,
                  value: t,
                  required: true,
                  onChange: (e) => setField("times", form.times.map((x, j) => j === i ? e.target.value : x))
                }
              ),
              form.times.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setField("times", form.times.filter((_, j) => j !== i)), className: "text-coral font-bold px-2 py-1 flex-none", "aria-label": "Remove time", children: "✕" })
            ] }, i)),
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setField("times", [...form.times, "20:00"]), className: "text-xs font-semibold text-coral py-1 text-left", children: "+ Add another time" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Repeats" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: inputBase, value: form.frequency, onChange: (e) => setField("frequency", e.target.value), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Daily", children: "Daily" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Week", children: "Weekly (choose days)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Day of Month", children: "Monthly (day of month)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "In X Days", children: "Every X days" })
            ] })
          ] }),
          form.frequency === "Day of Month" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Day of month" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "number", min: "1", max: "31", className: inputBase, value: form.recurrenceValue, onChange: (e) => setField("recurrenceValue", e.target.value), required: true })
          ] }),
          form.frequency === "In X Days" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Every how many days" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "number", min: "1", className: inputBase, value: form.recurrenceValue, onChange: (e) => setField("recurrenceValue", e.target.value), required: true })
          ] })
        ] }),
        form.frequency === "Day of Week" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Days" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: WEEKDAYS.map((day) => {
            const on = form.weekdays.includes(day);
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-pressed": on,
                onClick: () => setField("weekdays", on ? form.weekdays.filter((d) => d !== day) : [...form.weekdays, day]),
                className: `px-3.5 py-2 rounded-xl text-xs font-semibold border transition active:scale-95 ${on ? "bg-coral text-white border-coral" : "bg-paper text-ink-soft border-line"}`,
                children: day.slice(0, 3)
              },
              day
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Start date" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", className: inputBase, value: form.startDate, onChange: (e) => setField("startDate", e.target.value), required: true })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "End date (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", className: inputBase, value: form.endDate, min: form.startDate, onChange: (e) => setField("endDate", e.target.value) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Stock left (optional pills/doses)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: "0",
                max: "100000",
                className: inputBase,
                value: form.stockCount,
                onChange: (e) => setField("stockCount", e.target.value),
                placeholder: "e.g. 30"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Low-stock alert at" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: "0",
                max: "100000",
                className: inputBase,
                value: form.lowStockThreshold,
                onChange: (e) => setField("lowStockThreshold", e.target.value),
                placeholder: "e.g. 5",
                disabled: form.stockCount === ""
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Notes (optional)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { className: inputBase, value: form.notes, onChange: (e) => setField("notes", e.target.value), placeholder: "e.g. after food" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
            setShowForm(false);
            setEditingId(null);
          }, className: `${btnBase} flex-1 bg-mist text-ink`, children: "Cancel" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: `${btnBase} flex-1 bg-coral text-white`, children: editingId ? "Save changes" : "Add medicine" })
        ] })
      ] }),
      medicines.length === 0 && !showForm ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-ink-faint text-sm", children: "No medicines added yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: medicines.slice().sort((a, b) => (a.name || "").localeCompare(b.name || "")).map((med) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `border border-line rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper ${med.isActive === false ? "opacity-60" : ""}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-sm text-ink", children: med.name }),
            med.dosage && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-soft", children: med.dosage }),
            med.isActive === false && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold px-2 py-0.5 rounded-full bg-mist text-ink-soft", children: "Paused" }),
            med.stockCount !== null && med.stockCount !== void 0 && med.stockCount !== "" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: `text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border ${isMedicineLowStock(med) ? "bg-coral-soft text-coral border-coral/25" : "bg-mist text-ink-soft border-line"}`,
                children: [
                  med.stockCount,
                  " left",
                  isMedicineLowStock(med) ? " · Low" : ""
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft mt-1 m-0", children: describeSchedule(med) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-wrap", children: [
          med.stockCount !== null && med.stockCount !== void 0 && med.stockCount !== "" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => handleRefill(med), className: "px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white text-xs font-semibold active:scale-95 transition", children: "+ Refill" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => togglePaused(med), className: "px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition", children: med.isActive === false ? "Resume" : "Pause" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => openEditForm(med), className: "px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition", children: "Edit" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { onClick: () => handleDelete(med), className: "px-2.5 py-1.5 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white text-xs font-semibold active:scale-95 transition", "aria-label": `Delete ${med.name}`, children: "✕" })
        ] })
      ] }, med.id)) })
    ] }),
    tab === "history" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: inputBase, value: historyMed, onChange: (e) => setHistoryMed(e.target.value), "aria-label": "Filter by medicine", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All medicines" }),
          medicines.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: m.id, children: m.name }, m.id))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: inputBase, value: historyRange, onChange: (e) => setHistoryRange(e.target.value), "aria-label": "Date range", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "7", children: "Last 7 days" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "30", children: "Last 30 days" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "90", children: "Last 90 days" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "Last 365 days" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6", children: [
        ["Adherence", stats.adherence === null ? "—" : `${stats.adherence}%`],
        ["Taken", stats.taken],
        ["Skipped", stats.skipped],
        ["Missed", stats.missed]
      ].map(([label, value]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border border-line rounded-2xl p-4 bg-mist/30", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-ink-soft mb-1", children: label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink", children: value })
      ] }, label)) }),
      historyGroups.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-ink-faint text-sm", children: "No doses recorded in this period yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-5", children: historyGroups.map(([date, items]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display font-bold text-sm text-ink mb-2", children: dateLabel(date) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: items.map((r) => {
          const medObj = medicinesById.get(r.medicineId) || {
            id: r.medicineId,
            name: r.name,
            dosage: r.dosage || ""
          };
          const doseLike = {
            id: r.id,
            medicine: medObj,
            date: r.date,
            time: r.time,
            status: r.status,
            log: r.hasLog ? { status: r.status } : null
          };
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border border-line rounded-xl px-4 py-3 bg-paper", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-semibold text-ink", children: r.name }),
              r.dosage && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-soft ml-2", children: r.dosage }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-ink-faint mt-0.5 m-0", children: [
                "Scheduled ",
                formatTime12(r.time),
                r.status === "taken" && r.loggedAt && ` · taken ${new Date(r.loggedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-none", children: [
              r.status === "missed" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => markDose(user, doseLike, "skipped"),
                    className: "px-2.5 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line text-[11px] font-semibold transition active:scale-95",
                    children: "Skip"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => markDose(user, doseLike, "taken"),
                    className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] font-semibold transition active:scale-95",
                    children: "Mark taken"
                  }
                )
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => undoDose(doseLike, medicinesById.get(r.medicineId)),
                  className: "px-2.5 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line text-[11px] font-semibold transition active:scale-95",
                  children: "Undo"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize flex-none ${STATUS_STYLES[r.status]}`, children: r.status })
            ] })
          ] }, r.id);
        }) })
      ] }, date)) })
    ] })
  ] }) });
}
export {
  MedicineManager as default
};
