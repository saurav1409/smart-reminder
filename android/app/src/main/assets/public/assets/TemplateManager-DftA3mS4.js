import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { d as db } from "./index-BsatbKzl.js";
import { v as query, x as where, k as collection, D as getDocs, o as updateDoc, j as doc, B as addDoc, y as deleteDoc } from "./firebase-vendor-DC1CDvxu.js";
const cx = (...classes) => classes.filter(Boolean).join(" ");
const inputBase = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-violet/25 focus:border-violet transition";
const labelBase = "block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5";
const btnBase = "font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center";
const CATEGORY_LABELS = {
  today: "☀️ Today",
  work: "💼 Work",
  workout: "⚡ Workout",
  habit: "🎯 Skills"
};
function TemplateManager({ user, onBack, onLaunchTemplate }) {
  const [templates, setTemplates] = reactExports.useState([]);
  const [templateName, setTemplateName] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState("today");
  const [priority, setPriority] = reactExports.useState("Normal");
  const [frequency, setFrequency] = reactExports.useState("One Time");
  const [remarks, setRemarks] = reactExports.useState("");
  const [subTasks, setSubTasks] = reactExports.useState([""]);
  const [editingTemplateId, setEditingTemplateId] = reactExports.useState(null);
  const [launchingId, setLaunchingId] = reactExports.useState(null);
  reactExports.useEffect(() => {
    fetchTemplates();
  }, [user]);
  const fetchTemplates = async () => {
    const q = query(collection(db, "templates"), where("userId", "==", user.uid));
    const snapshot = await getDocs(q);
    setTemplates(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  };
  const handleAddSubTaskField = () => setSubTasks([...subTasks, ""]);
  const handleSubTaskChange = (index, value) => {
    const updated = [...subTasks];
    updated[index] = value;
    setSubTasks(updated);
  };
  const handleRemoveSubTaskField = (index) => {
    const updated = subTasks.filter((_, i) => i !== index);
    setSubTasks(updated.length > 0 ? updated : [""]);
  };
  const resetForm = () => {
    setEditingTemplateId(null);
    setTemplateName("");
    setCategory("today");
    setPriority("Normal");
    setFrequency("One Time");
    setRemarks("");
    setSubTasks([""]);
  };
  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    const filteredSubTasks = subTasks.map((st) => st.trim()).filter(Boolean);
    if (!templateName.trim() || filteredSubTasks.length === 0) return;
    const payload = {
      templateName: templateName.trim(),
      subTasks: filteredSubTasks,
      category,
      priority,
      frequency,
      remarks: remarks.trim() || null
    };
    if (editingTemplateId) {
      await updateDoc(doc(db, "templates", editingTemplateId), payload);
    } else {
      await addDoc(collection(db, "templates"), {
        ...payload,
        userId: user.uid,
        createdAt: Date.now()
      });
    }
    resetForm();
    fetchTemplates();
  };
  const handleEdit = (template) => {
    var _a;
    setEditingTemplateId(template.id);
    setTemplateName(template.templateName || "");
    setCategory(template.category || "today");
    setPriority(template.priority || "Normal");
    setFrequency(template.frequency || "One Time");
    setRemarks(template.remarks || "");
    setSubTasks(((_a = template.subTasks) == null ? void 0 : _a.length) ? template.subTasks : [""]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "templates", id));
    fetchTemplates();
  };
  const handleLaunch = async (template) => {
    if (!onLaunchTemplate || launchingId) return;
    setLaunchingId(template.id);
    try {
      await onLaunchTemplate(template);
    } finally {
      setLaunchingId(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start sm:items-center justify-between gap-3 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl p-2 bg-violet-soft/30 rounded-2xl border border-violet/20", children: "🗂️" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-[10.5px] tracking-[0.16em] uppercase text-ink-faint mb-0.5", children: "Dayboard" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-semibold text-[24px] text-ink m-0 leading-none", children: editingTemplateId ? "Edit template" : "Templates" })
        ] })
      ] }),
      onBack && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onBack,
          className: "text-xs font-semibold px-4 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95",
          children: "Back"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSaveTemplate, className: "bg-mist/60 border border-line rounded-2xl p-5 sm:p-6 shadow-2xs mb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Template name" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: templateName,
            onChange: (e) => setTemplateName(e.target.value),
            placeholder: "e.g. New Officer Joining",
            required: true,
            className: inputBase
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Default section" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: category, onChange: (e) => setCategory(e.target.value), className: inputBase, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "today", children: "Today" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "work", children: "Work" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "workout", children: "Workout" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "habit", children: "Skills" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Default priority" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: priority, onChange: (e) => setPriority(e.target.value), className: inputBase, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Normal", children: "Normal" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "High", children: "High" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Low", children: "Low" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Default frequency" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { value: frequency, onChange: (e) => setFrequency(e.target.value), className: inputBase, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "One Time", children: "One Time" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Daily", children: "Daily" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Default remarks (optional)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: remarks,
            onChange: (e) => setRemarks(e.target.value),
            placeholder: "e.g. Standard checklist for incoming postings",
            className: inputBase
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: labelBase, children: "Subtasks included" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2.5 mb-3", children: subTasks.map((st, index) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 items-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: st,
            onChange: (e) => handleSubTaskChange(index, e.target.value),
            placeholder: "e.g. Issue joining order",
            className: inputBase,
            required: true
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleRemoveSubTaskField(index),
            className: "w-10 h-10 flex-none rounded-lg bg-coral-soft text-coral hover:bg-coral hover:text-white transition flex items-center justify-center",
            "aria-label": "Remove this item",
            children: "✕"
          }
        )
      ] }, index)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: handleAddSubTaskField,
          className: "text-[13px] font-semibold text-violet hover:text-violet/80 transition mb-6 block",
          children: "+ Add another item"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: cx(btnBase, "flex-1 bg-violet text-white hover:opacity-90"), children: editingTemplateId ? "Update template" : "Save template" }),
        editingTemplateId && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: resetForm,
            className: cx(btnBase, "bg-mist text-ink-soft hover:bg-line"),
            children: "Cancel"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-semibold text-[17px] text-ink mb-3", children: "Your templates" }),
    templates.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-mist/30 border border-line rounded-2xl py-12 px-6 text-center text-ink-faint text-[13.5px]", children: "No templates yet — build one above to reuse a set of tasks whenever you need them." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: templates.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-paper border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 shadow-2xs",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-semibold text-[15.5px] text-ink m-0", children: t.templateName }),
              t.category && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft", children: CATEGORY_LABELS[t.category] || t.category }),
              t.priority === "High" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-coral-soft border border-coral/25 px-2 py-0.5 text-[10px] font-mono font-bold text-coral", children: "▲ High" }),
              t.frequency && t.frequency !== "One Time" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-violet-soft/60 px-2 py-0.5 text-[10px] font-mono font-semibold text-violet", children: [
                "↻ ",
                t.frequency
              ] })
            ] }),
            t.remarks && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft mt-1 mb-0", children: t.remarks }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-2 space-y-1", children: (t.subTasks || []).map((st, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "text-[13px] text-ink-soft flex items-start gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-faint mt-0.5", children: "•" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: st })
            ] }, i)) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 flex-wrap sm:flex-nowrap flex-none", children: [
            onLaunchTemplate && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                disabled: launchingId === t.id,
                onClick: () => handleLaunch(t),
                className: "px-4 py-2 rounded-full bg-emerald-600 text-white font-semibold text-[12px] hover:bg-emerald-700 transition min-h-[38px] active:scale-95 disabled:opacity-50",
                children: launchingId === t.id ? "Creating…" : "▶ Create Task"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleEdit(t),
                className: "px-4 py-2 rounded-full bg-violet-soft text-violet font-semibold text-[12px] hover:bg-violet hover:text-white transition min-h-[38px]",
                children: "✎ Edit"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleDelete(t.id),
                className: "px-4 py-2 rounded-full bg-coral-soft text-coral font-semibold text-[12px] hover:bg-coral hover:text-white transition min-h-[38px]",
                children: "🗑 Delete"
              }
            )
          ] })
        ]
      },
      t.id
    )) })
  ] }) });
}
export {
  TemplateManager as default
};
