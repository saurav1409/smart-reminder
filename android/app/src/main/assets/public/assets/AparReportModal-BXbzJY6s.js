import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { am as getLastActionTimestamp, an as normalizeProgressNotes, f as formatLocalDate, ao as __vitePreload, M as ModalShell } from "./index-Bu945ScV.js";
import "./firebase-vendor-DC1CDvxu.js";
const toLocalDateFromMsOrStr = (value) => {
  if (!value) return "";
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) ? formatLocalDate(new Date(parsed)) : "";
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return formatLocalDate(new Date(value));
  }
  if (typeof (value == null ? void 0 : value.toDate) === "function") {
    return formatLocalDate(value.toDate());
  }
  if (typeof (value == null ? void 0 : value.seconds) === "number") {
    return formatLocalDate(new Date(value.seconds * 1e3));
  }
  return "";
};
function getAparPeriodPresets(now = /* @__PURE__ */ new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const fyStartYear = month >= 3 ? year : year - 1;
  const prevFyStartYear = fyStartYear - 1;
  const shortEnd = (y) => String(y + 1).slice(-2);
  return [
    {
      id: "all",
      label: "All Time",
      fromDate: null,
      toDate: null
    },
    {
      id: "current_fy",
      label: `FY ${fyStartYear}–${shortEnd(fyStartYear)}`,
      fromDate: `${fyStartYear}-04-01`,
      toDate: `${fyStartYear + 1}-03-31`
    },
    {
      id: "prev_fy",
      label: `FY ${prevFyStartYear}–${shortEnd(prevFyStartYear)}`,
      fromDate: `${prevFyStartYear}-04-01`,
      toDate: `${prevFyStartYear + 1}-03-31`
    },
    {
      id: "current_year",
      label: `Year ${year}`,
      fromDate: `${year}-01-01`,
      toDate: `${year}-12-31`
    },
    {
      id: "custom",
      label: "Custom",
      fromDate: null,
      toDate: null
    }
  ];
}
const isDateInRange = (dateStr, fromDate, toDate) => {
  if (!dateStr) return false;
  if (fromDate && dateStr < fromDate) return false;
  if (toDate && dateStr > toDate) return false;
  return true;
};
function buildAparReportData(tasks = [], {
  fromDate = null,
  toDate = null,
  statusFilter = "all",
  tagFilter = "all",
  officerFilter = "all"
} = {}) {
  const subtasksByParent = /* @__PURE__ */ new Map();
  tasks.forEach((task) => {
    if (!task || task.isDeleted || !task.parentId) return;
    const list = subtasksByParent.get(task.parentId);
    if (list) {
      list.push(task);
    } else {
      subtasksByParent.set(task.parentId, [task]);
    }
  });
  subtasksByParent.forEach((list) => {
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
  });
  const hasRangeFilter = Boolean(fromDate || toDate);
  const normalizedTagFilter = tagFilter && tagFilter !== "all" ? String(tagFilter).trim().toLowerCase() : null;
  const normalizedOfficerFilter = officerFilter && officerFilter !== "all" ? String(officerFilter) : null;
  const allWorkMapped = tasks.filter((task) => {
    if (!task || task.isDeleted || task.parentId) return false;
    const isActiveWork = task.column === "work";
    const isCompletedWork = task.column === "completed" && task.previousColumn === "work";
    return isActiveWork || isCompletedWork;
  }).map((task) => {
    const subtasks = subtasksByParent.get(task.id) || [];
    const isCompleted = task.column === "completed";
    const status = isCompleted ? "Completed" : "In Progress";
    const createdDate = toLocalDateFromMsOrStr(task.createdAt) || toLocalDateFromMsOrStr(task.startDate);
    const completedDates = Array.isArray(task.completedDates) ? task.completedDates.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort() : [];
    const completedDate = toLocalDateFromMsOrStr(task.completedDate) || (completedDates.length > 0 ? completedDates[completedDates.length - 1] : "");
    const lastActionMs = getLastActionTimestamp(task, subtasks);
    const lastActionDate = toLocalDateFromMsOrStr(lastActionMs);
    const tags = Array.isArray(task.tags) ? task.tags.map((t) => String(t || "").trim()).filter(Boolean) : [];
    return {
      id: task.id,
      title: String(task.content || "").trim(),
      status,
      isCompleted,
      priority: task.priority || "Normal",
      remarks: String(task.remarks || "").trim(),
      progressNotes: normalizeProgressNotes(task.progressNotes),
      frequency: task.frequency || "One Time",
      dueDate: task.dueDate || "",
      tags,
      officerId: task.officerId !== "" && task.officerId != null && Number.isFinite(Number(task.officerId)) ? Number(task.officerId) : null,
      officerName: String(task.officerName || "").trim(),
      officerFileNo: String(task.officerFileNo || "").trim(),
      createdDate,
      completedDate,
      lastActionDate,
      completedDates,
      order: task.order || 0,
      subtasks: subtasks.map((sub) => ({
        id: sub.id,
        content: String(sub.content || "").trim(),
        completed: sub.column === "completed"
      }))
    };
  });
  const availableTagsMap = /* @__PURE__ */ new Map();
  const availableOfficersMap = /* @__PURE__ */ new Map();
  allWorkMapped.forEach((item) => {
    item.tags.forEach((t) => {
      const key = t.toLowerCase();
      if (!availableTagsMap.has(key)) availableTagsMap.set(key, t);
    });
    if (item.officerId != null && item.officerName) {
      const key = String(item.officerId);
      if (!availableOfficersMap.has(key)) {
        availableOfficersMap.set(key, {
          id: item.officerId,
          name: item.officerName,
          fileNo: item.officerFileNo
        });
      }
    }
  });
  const items = allWorkMapped.filter((item) => {
    if (statusFilter === "completed" && !item.isCompleted) return false;
    if (statusFilter === "in_progress" && item.isCompleted) return false;
    if (normalizedTagFilter) {
      if (normalizedTagFilter === "__untagged__") {
        if (item.tags.length > 0) return false;
      } else if (!item.tags.some((t) => t.toLowerCase() === normalizedTagFilter)) {
        return false;
      }
    }
    if (normalizedOfficerFilter) {
      if (normalizedOfficerFilter === "__unlinked__") {
        if (item.officerId != null) return false;
      } else if (String(item.officerId) !== normalizedOfficerFilter) {
        return false;
      }
    }
    if (!hasRangeFilter) return true;
    const candidateDates = [
      item.completedDate,
      item.lastActionDate,
      item.createdDate,
      ...item.completedDates,
      ...item.progressNotes.map((n) => n.date)
    ].filter(Boolean);
    return candidateDates.some((d) => isDateInRange(d, fromDate, toDate));
  }).map(
    (item) => hasRangeFilter ? { ...item, progressNotes: item.progressNotes.filter((n) => isDateInRange(n.date, fromDate, toDate)) } : item
  ).sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1;
    const aDate = a.isCompleted ? a.completedDate || a.lastActionDate : a.lastActionDate || a.createdDate;
    const bDate = b.isCompleted ? b.completedDate || b.lastActionDate : b.lastActionDate || b.createdDate;
    if (aDate !== bDate) return (bDate || "").localeCompare(aDate || "");
    return a.order - b.order;
  });
  const completedCount = items.filter((i) => i.isCompleted).length;
  const inProgressCount = items.length - completedCount;
  const withRemarksCount = items.filter((i) => Boolean(i.remarks) || i.progressNotes.length > 0).length;
  return {
    items,
    availableTags: Array.from(availableTagsMap.values()).sort((a, b) => a.localeCompare(b)),
    availableOfficers: Array.from(availableOfficersMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    stats: {
      total: items.length,
      completed: completedCount,
      inProgress: inProgressCount,
      withRemarks: withRemarksCount
    }
  };
}
function formatAparExcelRows(items = []) {
  return items.map((item, idx) => {
    var _a, _b;
    return {
      "S.No": idx + 1,
      Task: item.title,
      Officer: item.officerName || "—",
      "File No.": item.officerFileNo || "—",
      Tags: ((_a = item.tags) == null ? void 0 : _a.length) > 0 ? item.tags.join(", ") : "—",
      Status: item.status,
      Priority: item.priority,
      "Due Date": item.dueDate || "—",
      Remarks: item.remarks || "—",
      "Progress Notes": ((_b = item.progressNotes) == null ? void 0 : _b.length) > 0 ? item.progressNotes.map((n) => `[${n.date}] ${n.text}`).join("\n") : "—",
      Subtasks: item.subtasks.length > 0 ? item.subtasks.map((s) => `${s.completed ? "[Done]" : "[Pending]"} ${s.content}`).join("\n") : "—",
      Frequency: item.frequency,
      "Created Date": item.createdDate || "—",
      "Last Action Date": item.lastActionDate || "—",
      "Completed Date": item.completedDate || "—"
    };
  });
}
function formatAparMarkdown(reportData, { periodLabel = "All Time", generatedDate = formatLocalDate(/* @__PURE__ */ new Date()), groupBy = "status" } = {}) {
  const { items = [], stats } = reportData || { items: [], stats: { total: 0, completed: 0, inProgress: 0 } };
  const lines = [
    "# APAR Report — Work Tasks & Remarks",
    "",
    `- **Period:** ${periodLabel}`,
    `- **Generated:** ${generatedDate}`,
    `- **Summary:** ${stats.total} total tasks (${stats.completed} completed, ${stats.inProgress} in progress)`,
    ""
  ];
  const renderSection = (heading, sectionItems) => {
    if (sectionItems.length === 0) return;
    lines.push(`## ${heading} (${sectionItems.length})`, "");
    sectionItems.forEach((item, index) => {
      var _a, _b;
      const dateMeta = item.isCompleted ? item.completedDate ? `Completed: ${item.completedDate}` : "" : item.lastActionDate ? `Last action: ${item.lastActionDate}` : "";
      const officerMeta = item.officerName ? `Officer: ${item.officerName}${item.officerFileNo ? ` (${item.officerFileNo})` : ""}` : "";
      const tagMeta = ((_a = item.tags) == null ? void 0 : _a.length) > 0 ? item.tags.map((t) => `#${t}`).join(" ") : "";
      const dueMeta = item.dueDate ? `Due: ${item.dueDate}` : "";
      const statusMeta = groupBy !== "status" ? item.status : "";
      const metaParts = [
        statusMeta,
        item.priority !== "Normal" ? `Priority: ${item.priority}` : "",
        officerMeta,
        tagMeta,
        dueMeta,
        dateMeta
      ].filter(Boolean);
      const metaSuffix = metaParts.length > 0 ? ` _(${metaParts.join(" · ")})_` : "";
      lines.push(`${index + 1}. **${item.title}**${metaSuffix}`);
      if (item.remarks) {
        lines.push(`   - **Remarks:** ${item.remarks}`);
      }
      if (((_b = item.progressNotes) == null ? void 0 : _b.length) > 0) {
        lines.push("   - **Progress notes:**");
        item.progressNotes.forEach((n) => {
          lines.push(`     - ${n.date}: ${n.text}`);
        });
      }
      if (item.subtasks.length > 0) {
        lines.push("   - **Subtasks:**");
        item.subtasks.forEach((sub) => {
          lines.push(`     - [${sub.completed ? "x" : " "}] ${sub.content}`);
        });
      }
      lines.push("");
    });
  };
  if (items.length === 0) {
    lines.push("_No work tasks found for the selected period and filter._", "");
  } else if (groupBy === "tag") {
    const groups = /* @__PURE__ */ new Map();
    items.forEach((item) => {
      var _a;
      const groupKeys = ((_a = item.tags) == null ? void 0 : _a.length) > 0 ? item.tags : ["Untagged"];
      groupKeys.forEach((key) => {
        const list = groups.get(key) || [];
        list.push(item);
        groups.set(key, list);
      });
    });
    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      if (a === "Untagged") return 1;
      if (b === "Untagged") return -1;
      return a.localeCompare(b);
    });
    sortedKeys.forEach((key) => renderSection(key === "Untagged" ? "General / Untagged" : `#${key}`, groups.get(key)));
  } else if (groupBy === "officer") {
    const groups = /* @__PURE__ */ new Map();
    items.forEach((item) => {
      const label = item.officerName ? `${item.officerName}${item.officerFileNo ? ` (${item.officerFileNo})` : ""}` : "General / Unlinked";
      const list = groups.get(label) || [];
      list.push(item);
      groups.set(label, list);
    });
    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      if (a === "General / Unlinked") return 1;
      if (b === "General / Unlinked") return -1;
      return a.localeCompare(b);
    });
    sortedKeys.forEach((key) => renderSection(key, groups.get(key)));
  } else {
    const completedItems = items.filter((i) => i.isCompleted);
    const inProgressItems = items.filter((i) => !i.isCompleted);
    renderSection("Completed Work Tasks", completedItems);
    renderSection("In Progress Work Tasks", inProgressItems);
  }
  return lines.join("\n").trim() + "\n";
}
async function exportAparToExcel(reportData, { periodLabel = "All Time", generatedDate = formatLocalDate(/* @__PURE__ */ new Date()) } = {}) {
  const XLSX = await __vitePreload(() => import("./xlsx-CCGMQF0C.js"), true ? [] : void 0);
  const workbook = XLSX.utils.book_new();
  const summaryRows = [
    { Field: "Report", Value: "APAR Report — Work Tasks & Remarks" },
    { Field: "Period", Value: periodLabel },
    { Field: "Generated Date", Value: generatedDate },
    { Field: "Total Work Tasks", Value: reportData.stats.total },
    { Field: "Completed Tasks", Value: reportData.stats.completed },
    { Field: "In Progress Tasks", Value: reportData.stats.inProgress },
    { Field: "Tasks with Remarks", Value: reportData.stats.withRemarks }
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet["!cols"] = [{ wch: 22 }, { wch: 46 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, "APAR Summary");
  const taskRows = formatAparExcelRows(reportData.items);
  const tasksSheet = XLSX.utils.json_to_sheet(
    taskRows.length > 0 ? taskRows : [{ "S.No": "", Task: "No work tasks found for this period.", Officer: "", "File No.": "", Tags: "", Status: "", Priority: "", "Due Date": "", Remarks: "", Subtasks: "", Frequency: "", "Created Date": "", "Last Action Date": "", "Completed Date": "" }]
  );
  tasksSheet["!cols"] = [
    { wch: 6 },
    // S.No
    { wch: 34 },
    // Task
    { wch: 24 },
    // Officer
    { wch: 20 },
    // File No.
    { wch: 20 },
    // Tags
    { wch: 13 },
    // Status
    { wch: 10 },
    // Priority
    { wch: 13 },
    // Due Date
    { wch: 52 },
    // Remarks
    { wch: 40 },
    // Subtasks
    { wch: 13 },
    // Frequency
    { wch: 13 },
    // Created Date
    { wch: 16 },
    // Last Action Date
    { wch: 15 }
    // Completed Date
  ];
  XLSX.utils.book_append_sheet(workbook, tasksSheet, "Work Tasks");
  const safePeriod = periodLabel.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  XLSX.writeFile(workbook, `APAR_Report_${safePeriod || "All"}_${generatedDate}.xlsx`);
}
function exportAparToMarkdown(reportData, { periodLabel = "All Time", generatedDate = formatLocalDate(/* @__PURE__ */ new Date()), groupBy = "status" } = {}) {
  const markdown = formatAparMarkdown(reportData, { periodLabel, generatedDate, groupBy });
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safePeriod = periodLabel.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  link.href = url;
  link.download = `APAR_Report_${safePeriod || "All"}_${generatedDate}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
const STATUS_OPTIONS = [
  { id: "all", label: "All Work Tasks" },
  { id: "completed", label: "Completed Only" },
  { id: "in_progress", label: "In Progress Only" }
];
const GROUP_BY_OPTIONS = [
  { id: "status", label: "By Status" },
  { id: "tag", label: "By Tag" },
  { id: "officer", label: "By Officer" }
];
function AparReportModal({ isOpen, onClose, tasks, currentDate }) {
  var _a, _b, _c, _d;
  const presets = reactExports.useMemo(() => getAparPeriodPresets(/* @__PURE__ */ new Date()), [currentDate]);
  const [selectedPresetId, setSelectedPresetId] = reactExports.useState("all");
  const [customFrom, setCustomFrom] = reactExports.useState(() => {
    var _a2;
    return ((_a2 = presets.find((p) => p.id === "current_fy")) == null ? void 0 : _a2.fromDate) || "";
  });
  const [customTo, setCustomTo] = reactExports.useState(() => currentDate || formatLocalDate(/* @__PURE__ */ new Date()));
  const [statusFilter, setStatusFilter] = reactExports.useState("all");
  const [tagFilter, setTagFilter] = reactExports.useState("all");
  const [officerFilter, setOfficerFilter] = reactExports.useState("all");
  const [groupBy, setGroupBy] = reactExports.useState("status");
  const [isExportingExcel, setIsExportingExcel] = reactExports.useState(false);
  const [exportError, setExportError] = reactExports.useState("");
  const [copied, setCopied] = reactExports.useState(false);
  const activePreset = presets.find((p) => p.id === selectedPresetId) || presets[0];
  const effectiveFrom = selectedPresetId === "custom" ? customFrom || null : activePreset.fromDate;
  const effectiveTo = selectedPresetId === "custom" ? customTo || null : activePreset.toDate;
  const periodLabel = selectedPresetId === "custom" ? `${customFrom || "Start"} to ${customTo || "Present"}` : activePreset.label;
  const reportData = reactExports.useMemo(
    () => buildAparReportData(tasks, {
      fromDate: effectiveFrom,
      toDate: effectiveTo,
      statusFilter,
      tagFilter,
      officerFilter
    }),
    [tasks, effectiveFrom, effectiveTo, statusFilter, tagFilter, officerFilter]
  );
  const generatedDate = currentDate || formatLocalDate(/* @__PURE__ */ new Date());
  const handleDownloadExcel = async () => {
    setIsExportingExcel(true);
    setExportError("");
    try {
      await exportAparToExcel(reportData, { periodLabel, generatedDate });
    } catch (err) {
      console.error("APAR Excel export failed:", err);
      setExportError("Failed to export APAR Report Excel file. Please try again.");
    } finally {
      setIsExportingExcel(false);
    }
  };
  const handleDownloadMarkdown = () => {
    exportAparToMarkdown(reportData, { periodLabel, generatedDate, groupBy });
  };
  const handleCopyText = async () => {
    const text = formatAparMarkdown(reportData, { periodLabel, generatedDate, groupBy });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    ModalShell,
    {
      isOpen,
      onClose,
      ariaLabel: "APAR Report",
      maxWidthClass: "max-w-2xl",
      cardClassName: "max-h-[90vh] flex flex-col",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 pb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl", "aria-hidden": "true", children: "📄" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-xl text-ink", children: "APAR Report" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft mt-1", children: "Export your Work tasks, remarks, and subtasks for annual self-appraisal." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-8 h-8 rounded-xl bg-mist text-ink-soft hover:text-ink hover:bg-line/60 flex items-center justify-center text-xs font-bold transition active:scale-95",
              "aria-label": "Close APAR Report modal",
              children: "✕"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex flex-col gap-4 overflow-y-auto pr-0.5 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2", children: "Appraisal Period" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: presets.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedPresetId(preset.id),
                  "aria-pressed": isSelected,
                  className: `px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 ${isSelected ? "bg-amber-soft text-amber-dark border-amber/40 shadow-2xs" : "bg-mist text-ink-soft border-line hover:text-ink"}`,
                  children: preset.label
                },
                preset.id
              );
            }) }),
            selectedPresetId === "custom" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-xs text-ink-soft font-semibold", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "From" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: customFrom,
                    onChange: (e) => setCustomFrom(e.target.value),
                    className: "rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-xs text-ink-soft font-semibold", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "To" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: customTo,
                    onChange: (e) => setCustomTo(e.target.value),
                    className: "rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber"
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2", children: "Task Status" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "inline-flex flex-wrap gap-1 rounded-xl bg-mist p-1 border border-line/80", children: STATUS_OPTIONS.map((opt) => {
                const isSelected = statusFilter === opt.id;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setStatusFilter(opt.id),
                    "aria-pressed": isSelected,
                    className: `px-2.5 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${isSelected ? "bg-paper text-ink shadow-2xs border border-line/70" : "text-ink-soft hover:text-ink border border-transparent"}`,
                    children: opt.label
                  },
                  opt.id
                );
              }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint mb-2", children: "Markdown Grouping" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "inline-flex flex-wrap gap-1 rounded-xl bg-mist p-1 border border-line/80", children: GROUP_BY_OPTIONS.map((opt) => {
                const isSelected = groupBy === opt.id;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setGroupBy(opt.id),
                    "aria-pressed": isSelected,
                    className: `px-2.5 py-1.5 rounded-lg text-xs font-semibold transition active:scale-95 ${isSelected ? "bg-amber-soft text-amber-dark shadow-2xs border border-amber/30" : "text-ink-soft hover:text-ink border border-transparent"}`,
                    children: opt.label
                  },
                  opt.id
                );
              }) })
            ] })
          ] }),
          (((_a = reportData.availableTags) == null ? void 0 : _a.length) > 0 || ((_b = reportData.availableOfficers) == null ? void 0 : _b.length) > 0) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
            ((_c = reportData.availableTags) == null ? void 0 : _c.length) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-xs text-ink-soft font-semibold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint", children: "Filter by Tag" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: tagFilter,
                  onChange: (e) => setTagFilter(e.target.value),
                  className: "rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-amber",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All Tags" }),
                    reportData.availableTags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: tag, children: [
                      "#",
                      tag
                    ] }, tag)),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "__untagged__", children: "Untagged Only" })
                  ]
                }
              )
            ] }),
            ((_d = reportData.availableOfficers) == null ? void 0 : _d.length) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-xs text-ink-soft font-semibold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] uppercase tracking-wider font-bold text-ink-faint", children: "Filter by Officer" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: officerFilter,
                  onChange: (e) => setOfficerFilter(e.target.value),
                  className: "rounded-xl border border-line bg-mist/40 px-3 py-2 text-xs text-ink outline-none focus:border-officer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All Officers" }),
                    reportData.availableOfficers.map((off) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: String(off.id), children: [
                      off.name,
                      off.fileNo ? ` (${off.fileNo})` : ""
                    ] }, off.id)),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "__unlinked__", children: "Unlinked / General" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-line bg-mist/50 px-3.5 py-2.5 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-extrabold text-lg text-ink", children: reportData.stats.total }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10px] uppercase tracking-wider text-ink-faint", children: "Total" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-extrabold text-lg text-emerald-700", children: reportData.stats.completed }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10px] uppercase tracking-wider text-emerald-700/80", children: "Completed" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-amber/30 bg-amber-soft/60 px-3.5 py-2.5 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-extrabold text-lg text-amber-dark", children: reportData.stats.inProgress }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10px] uppercase tracking-wider text-amber-dark/80", children: "In Progress" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-line bg-mist/30 p-3 max-h-56 overflow-y-auto", children: reportData.items.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-8 text-center text-xs text-ink-faint font-medium", children: "No work tasks found for this period and filter." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: reportData.items.map((item, idx) => {
            var _a2, _b2;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "rounded-xl border border-line/80 bg-paper px-3 py-2.5",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink", children: [
                      idx + 1,
                      ". ",
                      item.title
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `flex-none rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold border ${item.isCompleted ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-soft/70 text-amber-dark border-amber/30"}`,
                        children: item.status
                      }
                    )
                  ] }),
                  item.remarks && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11.5px] text-ink-soft mt-1 whitespace-pre-line", children: item.remarks }),
                  ((_a2 = item.progressNotes) == null ? void 0 : _a2.length) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-1 flex flex-col gap-0.5", children: item.progressNotes.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "text-[11.5px] text-ink-soft", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mr-1.5 font-mono text-[10.5px] font-semibold text-amber-dark", children: n.date }),
                    n.text
                  ] }, `${n.date}-${n.at}`)) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-ink-faint", children: [
                    item.officerName && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-officer-soft text-officer-dark border border-officer/30 px-2 py-0.25 font-sans font-semibold", children: [
                      "👤 ",
                      item.officerName
                    ] }),
                    (_b2 = item.tags) == null ? void 0 : _b2.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-mist border border-line px-1.5 py-0.25 text-ink-soft", children: [
                      "#",
                      tag
                    ] }, tag)),
                    item.dueDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "Due ",
                      item.dueDate
                    ] }),
                    item.isCompleted && item.completedDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "Completed ",
                      item.completedDate
                    ] }),
                    !item.isCompleted && item.lastActionDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "Last action ",
                      item.lastActionDate
                    ] }),
                    item.subtasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "· ",
                      item.subtasks.filter((s) => s.completed).length,
                      "/",
                      item.subtasks.length,
                      " subtasks done"
                    ] })
                  ] })
                ]
              },
              item.id
            );
          }) }) })
        ] }),
        exportError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2 text-xs font-medium text-coral", role: "alert", children: exportError }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleCopyText,
              disabled: reportData.items.length === 0,
              className: "px-3.5 py-2.5 rounded-xl bg-mist border border-line text-ink-soft hover:text-ink hover:bg-line/50 text-xs font-semibold transition active:scale-95 disabled:opacity-40",
              children: copied ? "✓ Copied!" : "📋 Copy Summary"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleDownloadMarkdown,
              disabled: reportData.items.length === 0,
              className: "px-3.5 py-2.5 rounded-xl bg-violet-soft text-violet border border-violet/25 hover:bg-violet hover:text-white text-xs font-semibold transition active:scale-95 disabled:opacity-40",
              children: "⬇ Markdown (.md)"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleDownloadExcel,
              disabled: reportData.items.length === 0 || isExportingExcel,
              className: "px-4 py-2.5 rounded-xl bg-amber text-white hover:brightness-105 text-xs font-semibold shadow-sm transition active:scale-95 disabled:opacity-40",
              children: isExportingExcel ? "Exporting..." : "📊 Download Excel (.xlsx)"
            }
          )
        ] })
      ]
    }
  );
}
export {
  AparReportModal as default
};
