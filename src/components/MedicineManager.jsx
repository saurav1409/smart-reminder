import { useMemo, useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import {
  WEEKDAYS, formatLocalDate, formatTime12, scheduledMs, getDosesForDate, isBeforeMedicineCreated,
  isMedicineLowStock, markDose, undoDose, describeSchedule, notificationsSupported, requestMedicineNotificationPermission,
} from '../medicineUtils';

const inputBase = "w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[14px] text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-coral/25 focus:border-coral transition";
const labelBase = "block font-mono text-[10.5px] tracking-wider uppercase text-ink-faint mb-1.5";
const btnBase = "font-body font-semibold text-[13.5px] px-5 py-2.5 rounded-full border-none cursor-pointer whitespace-nowrap transition active:scale-[0.97] min-h-[44px] flex items-center justify-center";

const STATUS_STYLES = {
  taken: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  skipped: 'bg-mist text-ink-soft border-line',
  missed: 'bg-coral-soft text-coral border-coral/20',
  overdue: 'bg-amber-50 text-amber-700 border-amber-200',
  upcoming: 'bg-paper text-ink-faint border-line',
};

const emptyForm = () => ({
  name: '', dosage: '', notes: '',
  times: ['08:00'],
  frequency: 'Daily',
  weekdays: [],
  recurrenceValue: '2',
  startDate: formatLocalDate(new Date()),
  endDate: '',
  stockCount: '',
  lowStockThreshold: '5',
});

export default function MedicineManager({
  user,
  medicines,
  logs,
  now,
  onBack,
  linksAndLists = [],
  onAddToShoppingList = null,
}) {
  const [tab, setTab] = useState('today');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [historyMed, setHistoryMed] = useState('all');
  const [historyRange, setHistoryRange] = useState('30');
  const [permission, setPermission] = useState(
    notificationsSupported() ? Notification.permission : 'unsupported'
  );

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));

  // ---------- Today ----------
  const todayDoses = useMemo(() => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return getDosesForDate(medicines, logs, d);
  }, [medicines, logs, now]);

  const takenCount = todayDoses.filter(d => d.log?.status === 'taken').length;
  const lowStockMedicines = useMemo(
    () => medicines.filter(isMedicineLowStock).sort((a, b) => Number(a.stockCount) - Number(b.stockCount)),
    [medicines]
  );
  const medicinesById = useMemo(
    () => new Map(medicines.map((m) => [m.id, m])),
    [medicines]
  );
  const shoppingTitlesLower = useMemo(
    () =>
      new Set(
        linksAndLists
          .filter((i) => i.type === 'Shopping List' && !i.isChecked)
          .map((i) => String(i.title || '').trim().toLowerCase())
      ),
    [linksAndLists]
  );

  const isInShoppingList = (med) => {
    const label = `${med.name}${med.dosage ? ` (${med.dosage})` : ''}`.trim().toLowerCase();
    return shoppingTitlesLower.has(label) || shoppingTitlesLower.has(String(med.name || '').trim().toLowerCase());
  };

  const handleRefill = async (med) => {
    const raw = window.prompt(`Add refill quantity for "${med.name}" (currently ${med.stockCount ?? 0} left):`, '30');
    if (raw === null) return;
    const addQty = parseInt(raw, 10);
    if (!Number.isFinite(addQty) || addQty <= 0) return;
    const nextStock = Math.min(100000, (Number(med.stockCount) || 0) + addQty);
    await updateDoc(doc(db, 'medicines', med.id), { stockCount: nextStock });
  };

  const doseStatus = (dose) => {
    if (dose.log) return dose.log.status;
    return scheduledMs(dose.date, dose.time) <= now.getTime() ? 'overdue' : 'upcoming';
  };

  // ---------- History ----------
  const { historyGroups, stats } = useMemo(() => {
    const days = historyRange === 'all' ? 365 : Number(historyRange);
    const cutoff = new Date(now);
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - (days - 1));
    const cutoffStr = formatLocalDate(cutoff);
    const rows = new Map();

    // Logged doses (kept even if the medicine was later deleted).
    logs.forEach(l => {
      if (l.date < cutoffStr) return;
      if (historyMed !== 'all' && l.medicineId !== historyMed) return;
      rows.set(l.id, {
        id: l.id, medicineId: l.medicineId, date: l.date, time: l.scheduledTime, name: l.medicineName,
        dosage: l.dosage, status: l.status, loggedAt: l.loggedAt, hasLog: true,
      });
    });

    // Scheduled doses in the past with no log = missed.
    const scopedMeds = medicines.filter(m => historyMed === 'all' || m.id === historyMed);
    for (let i = 0; i < days; i++) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      getDosesForDate(scopedMeds, logs, d).forEach(dose => {
        if (dose.log || rows.has(dose.id)) return;
        if (scheduledMs(dose.date, dose.time) > now.getTime()) return;
        if (isBeforeMedicineCreated(dose)) return;
        rows.set(dose.id, {
          id: dose.id, medicineId: dose.medicine.id, date: dose.date, time: dose.time, name: dose.medicine.name,
          dosage: dose.medicine.dosage, status: 'missed', loggedAt: null, hasLog: false,
        });
      });
    }

    const list = Array.from(rows.values());
    const grouped = list.reduce((map, r) => {
      if (!map.has(r.date)) map.set(r.date, []);
      map.get(r.date).push(r);
      return map;
    }, new Map());

    const groups = Array.from(grouped.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, items]) => [date, items.sort((a, b) => a.time.localeCompare(b.time))]);

    const taken = list.filter(r => r.status === 'taken').length;
    const skipped = list.filter(r => r.status === 'skipped').length;
    const missed = list.filter(r => r.status === 'missed').length;
    const total = taken + skipped + missed;
    return {
      historyGroups: groups,
      stats: { taken, skipped, missed, adherence: total ? Math.round((taken / total) * 100) : null },
    };
  }, [logs, medicines, historyMed, historyRange, now]);

  // ---------- Form ----------
  const openNewForm = () => { setEditingId(null); setForm(emptyForm()); setShowForm(true); };

  const openEditForm = (med) => {
    setEditingId(med.id);
    setForm({
      name: med.name || '',
      dosage: med.dosage || '',
      notes: med.notes || '',
      times: med.times?.length ? med.times : ['08:00'],
      frequency: med.frequency || 'Daily',
      weekdays: med.frequency === 'Day of Week' && Array.isArray(med.recurrenceData) ? med.recurrenceData : [],
      recurrenceValue: med.frequency === 'Day of Month' || med.frequency === 'In X Days'
        ? String(med.recurrenceData || '') : '2',
      startDate: med.startDate || formatLocalDate(new Date()),
      endDate: med.endDate || '',
      stockCount: med.stockCount !== null && med.stockCount !== undefined && med.stockCount !== '' ? String(med.stockCount) : '',
      lowStockThreshold: med.lowStockThreshold !== null && med.lowStockThreshold !== undefined && med.lowStockThreshold !== '' ? String(med.lowStockThreshold) : '5',
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const times = [...new Set(form.times.filter(Boolean))].sort();
    if (!form.name.trim() || times.length === 0) return;
    if (form.frequency === 'Day of Week' && form.weekdays.length === 0) return;

    const parsedStock = form.stockCount === '' ? null : Math.max(0, parseInt(form.stockCount, 10));
    const parsedThreshold =
      parsedStock === null || form.lowStockThreshold === ''
        ? null
        : Math.max(0, parseInt(form.lowStockThreshold, 10));

    const payload = {
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      notes: form.notes.trim(),
      times,
      frequency: form.frequency,
      recurrenceData:
        form.frequency === 'Daily' ? null
        : form.frequency === 'Day of Week' ? form.weekdays
        : form.recurrenceValue,
      startDate: form.startDate,
      endDate: form.endDate || null,
      stockCount: Number.isFinite(parsedStock) ? parsedStock : null,
      lowStockThreshold: Number.isFinite(parsedThreshold) ? parsedThreshold : null,
    };

    if (editingId) {
      await updateDoc(doc(db, 'medicines', editingId), payload);
    } else {
      await addDoc(collection(db, 'medicines'), {
        ...payload, isActive: true, userId: user.uid, createdAt: Date.now(),
      });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const togglePaused = (med) => updateDoc(doc(db, 'medicines', med.id), { isActive: med.isActive === false });

  const handleDelete = async (med) => {
    if (!window.confirm(`Delete "${med.name}"? Its past history will stay in your History tab.`)) return;
    await deleteDoc(doc(db, 'medicines', med.id));
  };

  const enableReminders = async () => setPermission(await requestMedicineNotificationPermission());

  const dateLabel = (dateStr) =>
    new Date(`${dateStr}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  const tabs = [['today', 'Today'], ['medicines', 'Medicines'], ['history', 'History']];

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-coral/20 rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        <div className="flex items-start sm:items-center justify-between gap-3 pb-5 mb-5 sm:pb-6 sm:mb-6 border-b border-line">
          <div className="flex items-center gap-3.5">
            <span className="text-3xl p-2 bg-coral-soft rounded-2xl border border-coral/20">💊</span>
            <div>
              <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0">Medicines</h2>
              <p className="text-xs text-ink-faint mt-0.5">Get reminded on the days you set, and see what you've taken</p>
            </div>
          </div>
          {onBack && (
            <button onClick={onBack} className="text-xs font-semibold px-4 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line transition active:scale-95">
              Back
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-mist/60 rounded-2xl p-1.5 mb-6">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              aria-pressed={tab === key}
              className={`py-2.5 rounded-xl text-[13.5px] font-semibold transition active:scale-95 ${
                tab === key ? 'bg-coral text-white shadow-xs' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Low-stock refill banner */}
        {lowStockMedicines.length > 0 && tab !== 'history' && (
          <div className="mb-5 rounded-2xl border border-coral/30 bg-coral-soft/45 p-4">
            <p className="font-display font-bold text-sm text-ink mb-2.5 m-0">
              ⚠️ {lowStockMedicines.length} {lowStockMedicines.length === 1 ? 'medicine' : 'medicines'} running low
            </p>
            <div className="flex flex-col gap-2">
              {lowStockMedicines.map((med) => {
                const alreadyQueued = isInShoppingList(med);
                return (
                  <div
                    key={med.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-paper border border-line rounded-xl px-3.5 py-2.5"
                  >
                    <span className="text-sm text-ink min-w-0 truncate">
                      <span className="font-semibold">{med.name}</span>
                      <span className="ml-2 font-mono text-xs font-bold text-coral">
                        {med.stockCount} left
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5 justify-end flex-none">
                      <button
                        type="button"
                        onClick={() => handleRefill(med)}
                        className="px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold transition active:scale-95"
                      >
                        + Refill
                      </button>
                      {onAddToShoppingList && (
                        <button
                          type="button"
                          disabled={alreadyQueued}
                          onClick={() => onAddToShoppingList(med)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
                            alreadyQueued
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {alreadyQueued ? '✓ On Shopping List' : '🛒 Add to Shopping List'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- TODAY ---------------- */}
        {tab === 'today' && (
          <div>
            {permission === 'default' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
                <p className="text-sm text-amber-800 m-0">Turn on notifications to be reminded when a dose is due.</p>
                <button onClick={enableReminders} className="text-xs font-semibold px-4 py-2 rounded-xl bg-amber-500 text-white active:scale-95 transition flex-none">
                  Turn on reminders
                </button>
              </div>
            )}
            {permission === 'denied' && (
              <p className="text-xs text-coral bg-coral-soft rounded-xl px-4 py-3 mb-5">
                Notifications are blocked for this site. Allow them in your browser's site settings to get reminders. Due doses still show inside the app.
              </p>
            )}
            {permission === 'unsupported' && (
              <p className="text-xs text-ink-soft bg-mist rounded-xl px-4 py-3 mb-5">
                This browser doesn't support notifications. Due doses will still show inside the app.
              </p>
            )}

            {todayDoses.length === 0 ? (
              <div className="py-16 text-center text-ink-faint text-sm">
                {medicines.length === 0
                  ? 'No medicines yet. Add one in the Medicines tab.'
                  : 'Nothing scheduled for today.'}
              </div>
            ) : (
              <>
                <p className="font-mono text-xs text-ink-faint mb-4">{takenCount} of {todayDoses.length} doses taken today</p>
                <div className="flex flex-col gap-3">
                  {todayDoses.map(dose => {
                    const status = doseStatus(dose);
                    return (
                      <div key={dose.id} className="border border-t-line border-r-line border-b-line border-l-4 border-l-coral rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-semibold text-sm ${status === 'taken' ? 'line-through text-ink-faint' : 'text-ink'}`}>
                              {dose.medicine.name}
                            </span>
                            {dose.medicine.dosage && <span className="text-xs text-ink-soft">{dose.medicine.dosage}</span>}
                          </div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-xs font-mono text-ink-soft">{formatTime12(dose.time)}</span>
                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[status]}`}>
                              {status === 'taken' && dose.log?.loggedAt
                                ? `Taken at ${new Date(dose.log.loggedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                                : status === 'overdue' ? 'Due now' : status === 'skipped' ? 'Skipped' : 'Upcoming'}
                            </span>
                          </div>
                          {dose.medicine.notes && <p className="text-xs text-ink-soft mt-1.5 m-0">{dose.medicine.notes}</p>}
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                          {dose.log ? (
                            <button onClick={() => undoDose(dose)} className="px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition">
                              Undo
                            </button>
                          ) : (
                            <>
                              <button onClick={() => markDose(user, dose, 'skipped')} className="px-3.5 py-2 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition">
                                Skip
                              </button>
                              <button onClick={() => markDose(user, dose, 'taken')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition">
                                Mark taken
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ---------------- MEDICINES ---------------- */}
        {tab === 'medicines' && (
          <div>
            {!showForm && (
              <button onClick={openNewForm} className={`${btnBase} bg-coral text-white mb-5`}>+ Add medicine</button>
            )}

            {showForm && (
              <form onSubmit={handleSave} className="bg-mist/50 border border-line rounded-2xl p-4 sm:p-5 mb-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Medicine name</label>
                    <input className={inputBase} value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. Vitamin D" required />
                  </div>
                  <div>
                    <label className={labelBase}>Dosage (optional)</label>
                    <input className={inputBase} value={form.dosage} onChange={e => setField('dosage', e.target.value)} placeholder="e.g. 1 tablet, 500 mg" />
                  </div>
                </div>

                <div>
                  <label className={labelBase}>Reminder times</label>
                  <div className="flex flex-col gap-2">
                    {form.times.map((t, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="time" className={inputBase} value={t} required
                          onChange={e => setField('times', form.times.map((x, j) => (j === i ? e.target.value : x)))}
                        />
                        {form.times.length > 1 && (
                          <button type="button" onClick={() => setField('times', form.times.filter((_, j) => j !== i))} className="text-coral font-bold px-2 py-1 flex-none" aria-label="Remove time">✕</button>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={() => setField('times', [...form.times, '20:00'])} className="text-xs font-semibold text-coral py-1 text-left">
                      + Add another time
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Repeats</label>
                    <select className={inputBase} value={form.frequency} onChange={e => setField('frequency', e.target.value)}>
                      <option value="Daily">Daily</option>
                      <option value="Day of Week">Weekly (choose days)</option>
                      <option value="Day of Month">Monthly (day of month)</option>
                      <option value="In X Days">Every X days</option>
                    </select>
                  </div>
                  {form.frequency === 'Day of Month' && (
                    <div>
                      <label className={labelBase}>Day of month</label>
                      <input type="number" min="1" max="31" className={inputBase} value={form.recurrenceValue} onChange={e => setField('recurrenceValue', e.target.value)} required />
                    </div>
                  )}
                  {form.frequency === 'In X Days' && (
                    <div>
                      <label className={labelBase}>Every how many days</label>
                      <input type="number" min="1" className={inputBase} value={form.recurrenceValue} onChange={e => setField('recurrenceValue', e.target.value)} required />
                    </div>
                  )}
                </div>

                {form.frequency === 'Day of Week' && (
                  <div>
                    <label className={labelBase}>Days</label>
                    <div className="flex flex-wrap gap-2">
                      {WEEKDAYS.map(day => {
                        const on = form.weekdays.includes(day);
                        return (
                          <button
                            key={day} type="button" aria-pressed={on}
                            onClick={() => setField('weekdays', on ? form.weekdays.filter(d => d !== day) : [...form.weekdays, day])}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition active:scale-95 ${on ? 'bg-coral text-white border-coral' : 'bg-paper text-ink-soft border-line'}`}
                          >
                            {day.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Start date</label>
                    <input type="date" className={inputBase} value={form.startDate} onChange={e => setField('startDate', e.target.value)} required />
                  </div>
                  <div>
                    <label className={labelBase}>End date (optional)</label>
                    <input type="date" className={inputBase} value={form.endDate} min={form.startDate} onChange={e => setField('endDate', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Stock left (optional pills/doses)</label>
                    <input
                      type="number"
                      min="0"
                      max="100000"
                      className={inputBase}
                      value={form.stockCount}
                      onChange={e => setField('stockCount', e.target.value)}
                      placeholder="e.g. 30"
                    />
                  </div>
                  <div>
                    <label className={labelBase}>Low-stock alert at</label>
                    <input
                      type="number"
                      min="0"
                      max="100000"
                      className={inputBase}
                      value={form.lowStockThreshold}
                      onChange={e => setField('lowStockThreshold', e.target.value)}
                      placeholder="e.g. 5"
                      disabled={form.stockCount === ''}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelBase}>Notes (optional)</label>
                  <input className={inputBase} value={form.notes} onChange={e => setField('notes', e.target.value)} placeholder="e.g. after food" />
                </div>

                <div className="flex items-center gap-2.5">
                  <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className={`${btnBase} flex-1 bg-mist text-ink`}>Cancel</button>
                  <button type="submit" className={`${btnBase} flex-1 bg-coral text-white`}>{editingId ? 'Save changes' : 'Add medicine'}</button>
                </div>
              </form>
            )}

            {medicines.length === 0 && !showForm ? (
              <div className="py-12 text-center text-ink-faint text-sm">No medicines added yet.</div>
            ) : (
              <div className="flex flex-col gap-3">
                {medicines
                  .slice()
                  .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
                  .map(med => (
                    <div key={med.id} className={`border border-line rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-paper ${med.isActive === false ? 'opacity-60' : ''}`}>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-ink">{med.name}</span>
                          {med.dosage && <span className="text-xs text-ink-soft">{med.dosage}</span>}
                          {med.isActive === false && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-mist text-ink-soft">Paused</span>}
                          {med.stockCount !== null && med.stockCount !== undefined && med.stockCount !== '' && (
                            <span
                              className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                                isMedicineLowStock(med)
                                  ? 'bg-coral-soft text-coral border-coral/25'
                                  : 'bg-mist text-ink-soft border-line'
                              }`}
                            >
                              {med.stockCount} left{isMedicineLowStock(med) ? ' · Low' : ''}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-soft mt-1 m-0">{describeSchedule(med)}</p>
                      </div>
                      <div className="flex items-center gap-1.5 justify-end flex-wrap">
                        {med.stockCount !== null && med.stockCount !== undefined && med.stockCount !== '' && (
                          <button onClick={() => handleRefill(med)} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white text-xs font-semibold active:scale-95 transition">
                            + Refill
                          </button>
                        )}
                        <button onClick={() => togglePaused(med)} className="px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition">
                          {med.isActive === false ? 'Resume' : 'Pause'}
                        </button>
                        <button onClick={() => openEditForm(med)} className="px-3 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line/60 text-xs font-semibold active:scale-95 transition">Edit</button>
                        <button onClick={() => handleDelete(med)} className="px-2.5 py-1.5 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white text-xs font-semibold active:scale-95 transition" aria-label={`Delete ${med.name}`}>✕</button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- HISTORY ---------------- */}
        {tab === 'history' && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <select className={inputBase} value={historyMed} onChange={e => setHistoryMed(e.target.value)} aria-label="Filter by medicine">
                <option value="all">All medicines</option>
                {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <select className={inputBase} value={historyRange} onChange={e => setHistoryRange(e.target.value)} aria-label="Date range">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="all">Last 365 days</option>
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                ['Adherence', stats.adherence === null ? '—' : `${stats.adherence}%`],
                ['Taken', stats.taken],
                ['Skipped', stats.skipped],
                ['Missed', stats.missed],
              ].map(([label, value]) => (
                <div key={label} className="border border-line rounded-2xl p-4 bg-mist/30">
                  <span className="block text-xs text-ink-soft mb-1">{label}</span>
                  <span className="font-display font-extrabold text-2xl text-ink">{value}</span>
                </div>
              ))}
            </div>

            {historyGroups.length === 0 ? (
              <div className="py-12 text-center text-ink-faint text-sm">No doses recorded in this period yet.</div>
            ) : (
              <div className="flex flex-col gap-5">
                {historyGroups.map(([date, items]) => (
                  <div key={date}>
                    <h4 className="font-display font-bold text-sm text-ink mb-2">{dateLabel(date)}</h4>
                    <div className="flex flex-col gap-2">
                      {items.map(r => {
                        const medObj = medicinesById.get(r.medicineId) || {
                          id: r.medicineId,
                          name: r.name,
                          dosage: r.dosage || '',
                        };
                        const doseLike = {
                          id: r.id,
                          medicine: medObj,
                          date: r.date,
                          time: r.time,
                          status: r.status,
                          log: r.hasLog ? { status: r.status } : null,
                        };
                        return (
                        <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border border-line rounded-xl px-4 py-3 bg-paper">
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-ink">{r.name}</span>
                            {r.dosage && <span className="text-xs text-ink-soft ml-2">{r.dosage}</span>}
                            <p className="text-xs text-ink-faint mt-0.5 m-0">
                              Scheduled {formatTime12(r.time)}
                              {r.status === 'taken' && r.loggedAt && ` · taken ${new Date(r.loggedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 justify-end flex-none">
                            {r.status === 'missed' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => markDose(user, doseLike, 'skipped')}
                                  className="px-2.5 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line text-[11px] font-semibold transition active:scale-95"
                                >
                                  Skip
                                </button>
                                <button
                                  type="button"
                                  onClick={() => markDose(user, doseLike, 'taken')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] font-semibold transition active:scale-95"
                                >
                                  Mark taken
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => undoDose(doseLike, medicinesById.get(r.medicineId))}
                                className="px-2.5 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line text-[11px] font-semibold transition active:scale-95"
                              >
                                Undo
                              </button>
                            )}
                            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize flex-none ${STATUS_STYLES[r.status]}`}>
                              {r.status}
                            </span>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
