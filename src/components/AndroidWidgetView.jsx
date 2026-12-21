import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  ExternalLink,
  Flame,
  Pill,
  Plus,
  RefreshCw,
  Sun,
  Target,
  Zap,
} from 'lucide-react';
import { db } from '../firebase';
import {
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getNextReminderAt, isTaskActiveOnDate } from '../recurrence';
import { getNextRoutineIndex, normalizeRoutineLists } from '../routineUtils';
import { createTaskWithSubtasks } from '../services/taskService';
import { awardUserXP, incrementDailyChallenge, updateStreak } from '../services/rewardsService';
import { useRewards } from '../useRewards';
import { useMedicines } from '../useMedicines';
import { formatTime12, markDose } from '../medicineUtils';
import { formatLocalDate, getSmartDefaultTab } from '../utils/dateUtils';
import { linkOrSignInWithGoogle } from './AccountButton';

const WIDGET_TABS = [
  { id: 'today', label: 'Today', Icon: Sun, accent: '#6C5CE7' },
  { id: 'work', label: 'Work', Icon: Briefcase, accent: '#F59E0B' },
  { id: 'workout', label: 'Workout', Icon: Zap, accent: '#14B8A6' },
  { id: 'habit', label: 'Skills', Icon: Target, accent: '#8B5CF6' },
];

export function parseWidgetConfig(search = '') {
  const params = new URLSearchParams(search);
  const rawTab = params.get('tab') || 'smart';
  const validTabs = ['smart', 'today', 'work', 'workout', 'habit'];
  const tab = validTabs.includes(rawTab) ? rawTab : 'smart';

  const rawTheme = params.get('theme') || 'light';
  const validThemes = ['light', 'dark', 'glass'];
  const theme = validThemes.includes(rawTheme) ? rawTheme : 'light';

  const rawDensity = params.get('density') || 'comfortable';
  const density = rawDensity === 'compact' ? 'compact' : 'comfortable';

  const showMeds = params.get('meds') !== '0';
  const showStreak = params.get('streak') !== '0';

  return { tab, theme, density, showMeds, showStreak };
}

export function buildWidgetUrl(config, origin = '') {
  const params = new URLSearchParams();
  params.set('widget', '1');
  if (config.tab && config.tab !== 'smart') params.set('tab', config.tab);
  if (config.theme && config.theme !== 'light') params.set('theme', config.theme);
  if (config.density && config.density !== 'comfortable') params.set('density', config.density);
  if (config.showMeds === false) params.set('meds', '0');
  if (config.showStreak === false) params.set('streak', '0');
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}/?${params.toString()}`;
}

export default function AndroidWidgetView({
  user,
  embedded = false,
  configOverride = null,
  onOpenFullApp = null,
}) {
  const config = useMemo(() => {
    if (configOverride) return configOverride;
    return parseWidgetConfig(typeof window !== 'undefined' ? window.location.search : '');
  }, [configOverride]);

  const resolvedDefaultTab = useMemo(
    () => (config.tab === 'smart' ? getSmartDefaultTab() : config.tab),
    [config.tab]
  );

  const [activeTab, setActiveTab] = useState(resolvedDefaultTab);
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(Boolean(user));
  const [completingIds, setCompletingIds] = useState(() => new Set());
  const [quickTitle, setQuickTitle] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const { rewardsData } = useRewards(user);
  const { dueDoses, todayDoses } = useMedicines(user);

  useEffect(() => {
    setActiveTab(resolvedDefaultTab);
  }, [resolvedDefaultTab]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoadingTasks(false);
      return;
    }
    setLoadingTasks(true);
    const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoadingTasks(false);
      },
      (err) => {
        console.error('Widget tasks listener error:', err);
        setLoadingTasks(false);
      }
    );
    return () => unsub();
  }, [user, refreshTick]);

  const todayDate = useMemo(() => new Date(), [refreshTick]);
  const todayStr = useMemo(() => formatLocalDate(todayDate), [todayDate]);

  const activeMainTasks = useMemo(() => {
    return tasks
      .filter(
        (t) =>
          !t.isDeleted &&
          !t.parentId &&
          t.column !== 'completed' &&
          isTaskActiveOnDate(t, todayDate)
      )
      .sort((a, b) => {
        const pRank = { High: 0, Normal: 1, Low: 2 };
        const pa = pRank[a.priority] ?? 1;
        const pb = pRank[b.priority] ?? 1;
        if (pa !== pb) return pa - pb;
        return (Number(a.order) || 0) - (Number(b.order) || 0);
      });
  }, [tasks, todayDate]);

  const countsByTab = useMemo(() => {
    const counts = { today: 0, work: 0, workout: 0, habit: 0 };
    activeMainTasks.forEach((t) => {
      if (counts[t.column] !== undefined) counts[t.column] += 1;
    });
    return counts;
  }, [activeMainTasks]);

  const visibleTasks = useMemo(
    () => activeMainTasks.filter((t) => t.column === activeTab),
    [activeMainTasks, activeTab]
  );

  const completedTodayCount = useMemo(
    () =>
      tasks.filter(
        (t) =>
          !t.isDeleted &&
          !t.parentId &&
          (t.completedDate === todayStr ||
            (Array.isArray(t.completedDates) && t.completedDates.includes(todayStr)))
      ).length,
    [tasks, todayStr]
  );

  const pendingMeds = useMemo(() => {
    if (dueDoses.length > 0) return dueDoses.slice(0, 2);
    return todayDoses.filter((d) => !d.log).slice(0, 2);
  }, [dueDoses, todayDoses]);

  const activeMeta = WIDGET_TABS.find((t) => t.id === activeTab) || WIDGET_TABS[0];

  const handleOpenApp = (tabId = activeTab) => {
    if (onOpenFullApp) {
      onOpenFullApp(tabId);
      return;
    }
    window.location.href = `/?tab=${encodeURIComponent(tabId)}`;
  };

  const handleCompleteTask = async (task) => {
    if (!user || completingIds.has(task.id)) return;
    if (task.column === 'workout' || task.column === 'habit') {
      handleOpenApp(task.column);
      return;
    }

    setCompletingIds((prev) => new Set(prev).add(task.id));
    try {
      const nowMs = Date.now();
      const batch = writeBatch(db);
      batch.update(doc(db, 'tasks', task.id), {
        column: 'completed',
        previousColumn: task.column,
        completedDate: todayStr,
        completedDates: arrayUnion(todayStr),
        reminderAt: getNextReminderAt(task, todayStr),
        lastActionAt: nowMs,
        ...(task.taskType === 'routine'
          ? {
              routineNextIndex: getNextRoutineIndex(
                task.routineIndex,
                normalizeRoutineLists(task.routineLists).length
              ),
            }
          : {}),
      });
      await batch.commit();

      await Promise.allSettled([
        awardUserXP(user.uid, 'task_complete', 10, task.id, { dedupeTaskId: true }),
        updateStreak(user.uid),
        incrementDailyChallenge(user.uid),
      ]);
    } catch (err) {
      console.error('Widget complete task failed:', err);
    } finally {
      setCompletingIds((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }
  };

  const handleTakeMedicine = async (dose) => {
    if (!user || !dose) return;
    try {
      await markDose(user.uid, dose, 'taken');
    } catch (err) {
      console.error('Widget mark dose failed:', err);
    }
  };

  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!user || !title || savingTask) return;
    setSavingTask(true);
    try {
      await createTaskWithSubtasks(user.uid, {
        title,
        category: activeTab,
        frequency: 'One Time',
        priority: 'Normal',
        remarks: '',
        startDate: todayStr,
        subTasks: [],
      });
      setQuickTitle('');
      setShowQuickAdd(false);
    } catch (err) {
      console.error('Widget quick add failed:', err);
    } finally {
      setSavingTask(false);
    }
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await linkOrSignInWithGoogle(user);
    } finally {
      setSigningIn(false);
    }
  };

  const isDark = config.theme === 'dark' || config.theme === 'glass';
  const isCompact = config.density === 'compact';

  const shellSurface =
    config.theme === 'glass'
      ? 'bg-slate-950/65 backdrop-blur-xl text-slate-100 border-white/15'
      : config.theme === 'dark'
        ? 'bg-[#0F172A] text-slate-100 border-slate-800'
        : 'bg-white text-slate-900 border-slate-200/90';

  const cardSurface =
    config.theme === 'glass'
      ? 'bg-white/10 hover:bg-white/15 border-white/10'
      : config.theme === 'dark'
        ? 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80'
        : 'bg-slate-50/90 hover:bg-slate-100/80 border-slate-200/70';

  const subtleText = isDark ? 'text-slate-400' : 'text-slate-500';
  const dateLabel = todayDate.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const widgetCard = (
    <div
      className={`flex flex-col border shadow-xl overflow-hidden font-body antialiased select-none ${
        embedded ? 'rounded-[26px] h-full' : 'rounded-[24px] min-h-screen w-full'
      } ${shellSurface}`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 border-b ${
          isDark ? 'border-white/10' : 'border-slate-100'
        } ${isCompact ? 'px-3 py-2' : 'px-3.5 py-2.5'}`}
      >
        <button
          type="button"
          onClick={() => handleOpenApp(activeTab)}
          className="flex items-center gap-2 min-w-0 text-left group cursor-pointer"
          title="Open full Dayboard"
        >
          <span
            className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-sm flex-none transition-transform group-active:scale-95"
            style={{ backgroundColor: activeMeta.accent }}
          >
            <activeMeta.Icon className="w-3.5 h-3.5" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-[13px] tracking-tight truncate">
                Dayboard
              </span>
              <span className={`font-mono text-[10px] font-semibold ${subtleText}`}>
                {dateLabel}
              </span>
            </div>
            <div className={`text-[10px] font-medium ${subtleText}`}>
              {completedTodayCount} done · {activeMainTasks.length} left
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 flex-none">
          {config.showStreak && user && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-lg px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                isDark
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-amber-50 text-amber-700 border border-amber-200/70'
              }`}
              title={`Level ${rewardsData.level} · ${rewardsData.currentStreak} day streak`}
            >
              <Flame className="w-3 h-3" strokeWidth={2.4} />
              {rewardsData.currentStreak || 0}
            </span>
          )}
          {user && (
            <>
              <button
                type="button"
                onClick={() => setShowQuickAdd((v) => !v)}
                aria-label="Quick add task"
                title="Quick add task"
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition active:scale-90 cursor-pointer ${
                  showQuickAdd
                    ? 'bg-violet text-white'
                    : isDark
                      ? 'bg-white/10 text-slate-200 hover:bg-white/15'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={() => setRefreshTick((n) => n + 1)}
                aria-label="Refresh widget"
                title="Refresh"
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition active:scale-90 cursor-pointer ${
                  isDark
                    ? 'bg-white/10 text-slate-300 hover:bg-white/15'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                <RefreshCw className="w-3 h-3" strokeWidth={2.2} />
              </button>
            </>
          )}
          {!embedded && (
            <button
              type="button"
              onClick={() => handleOpenApp(activeTab)}
              aria-label="Open full Dayboard"
              title="Open full Dayboard"
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition active:scale-90 cursor-pointer ${
                isDark
                  ? 'bg-white/10 text-slate-300 hover:bg-white/15'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              <ExternalLink className="w-3 h-3" strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>

      {!user ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-5 gap-3">
          <p className="text-xs font-semibold">Sign in to sync your Dayboard tasks</p>
          <p className={`text-[11px] max-w-[220px] ${subtleText}`}>
            Use the same Google account you sign into Dayboard with.
          </p>
          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="rounded-xl bg-violet px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105 active:scale-95 transition cursor-pointer disabled:opacity-60"
          >
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
        </div>
      ) : (
        <>
          {/* Category Tab Switcher */}
          <div
            className={`grid grid-cols-4 gap-1 border-b ${
              isDark ? 'border-white/10 bg-black/15' : 'border-slate-100 bg-slate-50/70'
            } px-2.5 py-1.5`}
          >
            {WIDGET_TABS.map(({ id, label, accent }) => {
              const selected = activeTab === id;
              const count = countsByTab[id] || 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    selected
                      ? 'text-white shadow-xs'
                      : isDark
                        ? 'text-slate-300 hover:bg-white/10'
                        : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                  style={selected ? { backgroundColor: accent } : undefined}
                >
                  <span className="truncate">{label}</span>
                  {count > 0 && (
                    <span
                      className={`font-mono text-[9.5px] px-1 rounded-md ${
                        selected
                          ? 'bg-white/25 text-white'
                          : isDark
                            ? 'bg-white/10 text-slate-300'
                            : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Inline Quick Add */}
          {showQuickAdd && (
            <form
              onSubmit={handleQuickAddSubmit}
              className={`flex items-center gap-1.5 px-3 py-2 border-b ${
                isDark ? 'border-white/10 bg-white/5' : 'border-slate-100 bg-violet-soft/30'
              }`}
            >
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder={`Add to ${activeMeta.label}...`}
                autoFocus
                className={`flex-1 min-w-0 rounded-lg border px-2.5 py-1 text-xs outline-none ${
                  isDark
                    ? 'bg-slate-900/70 border-white/15 text-white placeholder:text-slate-400 focus:border-violet'
                    : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-violet'
                }`}
              />
              <button
                type="submit"
                disabled={savingTask || !quickTitle.trim()}
                className="rounded-lg bg-violet px-2.5 py-1 text-[11px] font-bold text-white hover:brightness-105 active:scale-95 transition disabled:opacity-50 cursor-pointer flex-none"
              >
                {savingTask ? '...' : 'Add'}
              </button>
            </form>
          )}

          {/* Medicine Strip */}
          {config.showMeds && pendingMeds.length > 0 && (
            <div
              className={`flex flex-col gap-1 px-3 py-1.5 border-b ${
                isDark
                  ? 'border-white/10 bg-rose-500/10'
                  : 'border-rose-100 bg-rose-50/70'
              }`}
            >
              {pendingMeds.map((dose) => {
                const isDueNow = dueDoses.some((d) => d.id === dose.id);
                return (
                  <div
                    key={dose.id}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Pill
                        className={`w-3 h-3 flex-none ${
                          isDueNow ? 'text-rose-500' : 'text-violet'
                        }`}
                      />
                      <span className="font-semibold truncate">{dose.medicineName}</span>
                      <span className={`font-mono text-[10px] flex-none ${subtleText}`}>
                        {formatTime12(dose.time)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTakeMedicine(dose)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition active:scale-95 cursor-pointer flex-none ${
                        isDueNow
                          ? 'bg-rose-500 text-white hover:bg-rose-600'
                          : isDark
                            ? 'bg-white/15 text-slate-100 hover:bg-white/25'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Take
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Task List */}
          <div
            className={`flex-1 overflow-y-auto ${
              isCompact ? 'p-2 space-y-1' : 'p-2.5 space-y-1.5'
            }`}
          >
            {loadingTasks ? (
              <div className={`py-8 text-center text-xs ${subtleText}`}>
                Syncing tasks...
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="py-7 text-center px-3">
                <p className="text-xs font-semibold">All clear in {activeMeta.label}</p>
                <p className={`text-[11px] mt-0.5 ${subtleText}`}>
                  Tap + to capture a task for today.
                </p>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const isBusy = completingIds.has(task.id);
                const isHigh = task.priority === 'High';
                const opensModal = task.column === 'workout' || task.column === 'habit';

                return (
                  <div
                    key={task.id}
                    className={`flex items-center gap-2 rounded-xl border transition ${
                      isCompact ? 'px-2.5 py-1.5' : 'px-2.5 py-2'
                    } ${cardSurface} ${isBusy ? 'opacity-50' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCompleteTask(task)}
                      disabled={isBusy}
                      aria-label={
                        opensModal
                          ? `Log ${task.content} in Dayboard`
                          : `Complete ${task.content}`
                      }
                      title={opensModal ? 'Open in Dayboard to log' : 'Mark complete'}
                      className={`w-4.5 h-4.5 rounded-md border-2 flex items-center justify-center flex-none transition active:scale-90 cursor-pointer ${
                        isHigh
                          ? 'border-rose-400 hover:bg-rose-500/20'
                          : isDark
                            ? 'border-slate-500 hover:border-violet'
                            : 'border-slate-300 hover:border-violet'
                      }`}
                    >
                      {isBusy && <Check className="w-3 h-3 text-emerald-500" strokeWidth={3} />}
                    </button>

                    <div
                      className="min-w-0 flex-1 cursor-pointer"
                      onClick={() => handleOpenApp(task.column)}
                    >
                      <p
                        className={`font-medium truncate leading-snug ${
                          isCompact ? 'text-[11.5px]' : 'text-xs'
                        }`}
                      >
                        {task.content}
                      </p>
                      {(task.dueDate || task.officerName || (task.frequency && task.frequency !== 'One Time')) && (
                        <div className={`flex items-center gap-1.5 mt-0.5 text-[10px] ${subtleText}`}>
                          {task.dueDate && (
                            <span
                              className={`font-mono ${
                                task.dueDate < todayStr ? 'text-rose-500 font-semibold' : ''
                              }`}
                            >
                              {task.dueDate < todayStr ? `Overdue ${task.dueDate}` : `Due ${task.dueDate}`}
                            </span>
                          )}
                          {task.officerName && (
                            <span className="truncate text-indigo-400 font-medium">
                              · {task.officerName}
                            </span>
                          )}
                          {!task.dueDate && task.frequency && task.frequency !== 'One Time' && (
                            <span className="font-mono">{task.frequency}</span>
                          )}
                        </div>
                      )}
                    </div>

                    {isHigh && (
                      <span className="w-1.5 h-1.5 rounded-full bg-prio-high flex-none" title="High priority" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );

  if (embedded) return widgetCard;

  return (
    <div
      className={`min-h-screen w-full ${
        config.theme === 'glass'
          ? 'bg-transparent'
          : config.theme === 'dark'
            ? 'bg-[#090E1E]'
            : 'bg-[#F4F5F7]'
      }`}
    >
      {widgetCard}
    </div>
  );
}
