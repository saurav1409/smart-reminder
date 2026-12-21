import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const inputBase = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-violet/25 focus:border-violet transition";
const labelBase = "block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5";
const btnBase = "font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center";

const CATEGORY_LABELS = {
  today: '☀️ Today',
  work: '💼 Work',
  workout: '⚡ Workout',
  habit: '🎯 Skills',
};

export default function TemplateManager({ user, onBack, onLaunchTemplate }) {
  const [templates, setTemplates] = useState([]);
  const [templateName, setTemplateName] = useState('');
  const [category, setCategory] = useState('today');
  const [priority, setPriority] = useState('Normal');
  const [frequency, setFrequency] = useState('One Time');
  const [remarks, setRemarks] = useState('');
  const [subTasks, setSubTasks] = useState(['']);
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [launchingId, setLaunchingId] = useState(null);

  useEffect(() => {
    fetchTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchTemplates = async () => {
    const q = query(collection(db, 'templates'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    setTemplates(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const handleAddSubTaskField = () => setSubTasks([...subTasks, '']);

  const handleSubTaskChange = (index, value) => {
    const updated = [...subTasks];
    updated[index] = value;
    setSubTasks(updated);
  };

  const handleRemoveSubTaskField = (index) => {
    const updated = subTasks.filter((_, i) => i !== index);
    setSubTasks(updated.length > 0 ? updated : ['']);
  };

  const resetForm = () => {
    setEditingTemplateId(null);
    setTemplateName('');
    setCategory('today');
    setPriority('Normal');
    setFrequency('One Time');
    setRemarks('');
    setSubTasks(['']);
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
      remarks: remarks.trim() || null,
    };

    if (editingTemplateId) {
      await updateDoc(doc(db, 'templates', editingTemplateId), payload);
    } else {
      await addDoc(collection(db, 'templates'), {
        ...payload,
        userId: user.uid,
        createdAt: Date.now(),
      });
    }

    resetForm();
    fetchTemplates();
  };

  const handleEdit = (template) => {
    setEditingTemplateId(template.id);
    setTemplateName(template.templateName || '');
    setCategory(template.category || 'today');
    setPriority(template.priority || 'Normal');
    setFrequency(template.frequency || 'One Time');
    setRemarks(template.remarks || '');
    setSubTasks(template.subTasks?.length ? template.subTasks : ['']);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'templates', id));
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

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        <div className="flex items-start sm:items-center justify-between gap-3 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line">
          <div className="flex items-center gap-3.5">
            <span className="text-3xl p-2 bg-violet-soft/30 rounded-2xl border border-violet/20">🗂️</span>
            <div>
              <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-ink-faint mb-0.5">Dayboard</p>
              <h1 className="font-display font-semibold text-[24px] text-ink m-0 leading-none">
                {editingTemplateId ? 'Edit template' : 'Templates'}
              </h1>
            </div>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-semibold px-4 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95"
            >
              Back
            </button>
          )}
        </div>

        <form onSubmit={handleSaveTemplate} className="bg-mist/60 border border-line rounded-2xl p-5 sm:p-6 shadow-2xs mb-8">
          <div className="mb-4">
            <label className={labelBase}>Template name</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. New Officer Joining"
              required
              className={inputBase}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className={labelBase}>Default section</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputBase}>
                <option value="today">Today</option>
                <option value="work">Work</option>
                <option value="workout">Workout</option>
                <option value="habit">Skills</option>
              </select>
            </div>
            <div>
              <label className={labelBase}>Default priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputBase}>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className={labelBase}>Default frequency</label>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className={inputBase}>
                <option value="One Time">One Time</option>
                <option value="Daily">Daily</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className={labelBase}>Default remarks (optional)</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Standard checklist for incoming postings"
              className={inputBase}
            />
          </div>

          <label className={labelBase}>Subtasks included</label>
          <div className="flex flex-col gap-2.5 mb-3">
            {subTasks.map((st, index) => (
              <div key={index} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={st}
                  onChange={(e) => handleSubTaskChange(index, e.target.value)}
                  placeholder="e.g. Issue joining order"
                  className={inputBase}
                  required
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSubTaskField(index)}
                  className="w-10 h-10 flex-none rounded-lg bg-coral-soft text-coral hover:bg-coral hover:text-white transition flex items-center justify-center"
                  aria-label="Remove this item"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddSubTaskField}
            className="text-[13px] font-semibold text-violet hover:text-violet/80 transition mb-6 block"
          >
            + Add another item
          </button>

          <div className="flex gap-3">
            <button type="submit" className={cx(btnBase, "flex-1 bg-violet text-white hover:opacity-90")}>
              {editingTemplateId ? 'Update template' : 'Save template'}
            </button>
            {editingTemplateId && (
              <button
                type="button"
                onClick={resetForm}
                className={cx(btnBase, "bg-mist text-ink-soft hover:bg-line")}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <h2 className="font-display font-semibold text-[17px] text-ink mb-3">Your templates</h2>

        {templates.length === 0 ? (
          <div className="bg-mist/30 border border-line rounded-2xl py-12 px-6 text-center text-ink-faint text-[13.5px]">
            No templates yet — build one above to reuse a set of tasks whenever you need them.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {templates.map(t => (
              <div
                key={t.id}
                className="bg-paper border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display font-semibold text-[15.5px] text-ink m-0">{t.templateName}</p>
                    {t.category && (
                      <span className="rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                        {CATEGORY_LABELS[t.category] || t.category}
                      </span>
                    )}
                    {t.priority === 'High' && (
                      <span className="rounded-full bg-prio-high/12 border border-prio-high/35 px-2 py-0.5 text-[10px] font-mono font-bold text-prio-high">
                        ▲ High
                      </span>
                    )}
                    {t.frequency && t.frequency !== 'One Time' && (
                      <span className="rounded-full bg-violet-soft/60 px-2 py-0.5 text-[10px] font-mono font-semibold text-violet">
                        ↻ {t.frequency}
                      </span>
                    )}
                  </div>
                  {t.remarks && (
                    <p className="text-xs text-ink-soft mt-1 mb-0">{t.remarks}</p>
                  )}
                  <ul className="mt-2 space-y-1">
                    {(t.subTasks || []).map((st, i) => (
                      <li key={i} className="text-[13px] text-ink-soft flex items-start gap-2">
                        <span className="text-ink-faint mt-0.5">•</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2 flex-wrap sm:flex-nowrap flex-none">
                  {onLaunchTemplate && (
                    <button
                      type="button"
                      disabled={launchingId === t.id}
                      onClick={() => handleLaunch(t)}
                      className="px-4 py-2 rounded-full bg-emerald-600 text-white font-semibold text-[12px] hover:bg-emerald-700 transition min-h-[38px] active:scale-95 disabled:opacity-50"
                    >
                      {launchingId === t.id ? 'Creating…' : '▶ Create Task'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEdit(t)}
                    className="px-4 py-2 rounded-full bg-violet-soft text-violet font-semibold text-[12px] hover:bg-violet hover:text-white transition min-h-[38px]"
                  >
                    ✎ Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="px-4 py-2 rounded-full bg-coral-soft text-coral font-semibold text-[12px] hover:bg-coral hover:text-white transition min-h-[38px]"
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
