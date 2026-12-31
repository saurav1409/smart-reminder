import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Droplets,
  FileText,
  Flame,
  Layers,
  Menu,
  Moon,
  Plus,
  Search,
  SlidersHorizontal,
  Sun,
  Target,
  Zap,
} from 'lucide-react';
import { db } from './firebase';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import Sidebar from './components/Sidebar';
import TaskList from './components/TaskList';
import AccountButton, { linkOrSignInWithGoogle } from './components/AccountButton';
import SideRails from './components/SideRails';
import ErrorBoundary from './components/ErrorBoundary';
import Toast from './components/Toast';
import CompletedTasksView from './components/CompletedTasksView';
import HistoryView from './components/HistoryView';
import TrashView from './components/TrashView';
import SkyBackdrop from './components/SkyBackdrop';
import {
  clearWorkoutDraft,
  ExerciseHistoryModal,
  HabitHistoryModal,
  HabitLogModal,
  loadWorkoutDraft,
  getWorkoutDraftStartedAt,
  WorkoutAnalysisModal,
  WorkoutLogModal,
} from './components/WorkoutModals';
import WorkoutSessionBanner from './components/WorkoutSessionBanner';
import FocusTimerBar from './components/FocusTimerBar';
import {
  getNextReminderAt,
  getPendingScheduledDates,
  getPreviousCompletedDate,
  isTaskActiveOnDate,
} from './recurrence';
import { getNextRoutineIndex, normalizeRoutineLists } from './routineUtils';
import {
  addInlineSubtaskInDb,
  createTaskWithSubtasks,
  deleteDuplicateMainTasks,
  emptyTrashTasks,
  permanentlyDeleteTaskWithSubtasks,
  reorderSubtasksInDb,
  reorderTasksInDb,
  resetStaleRecurringTasks,
  restoreTaskWithSubtasks,
  restoreWorkoutScheduleDates,
  shiftWorkoutTaskSchedules,
  softDeleteTaskWithSubtasks,
  updateTaskWithSubtasks,
} from './services/taskService';
import {
  awardUserXP,
  incrementDailyChallenge,
  initializeUserRewards,
  updateStreak,
} from './services/rewardsService';
import { useRewards } from './useRewards';
import { getDailyQuote } from './quotes';
import { useMedicines } from './useMedicines';
import { formatTime12, markDose } from './medicineUtils';
import { formatLocalDate, getSmartDefaultTab, parseLocalDate, shiftLocalDate } from './utils/dateUtils';
import { getEffectiveDailyChallenge } from './utils/rewardsUtils';
import { useTaskReminders } from './hooks/useTaskReminders';
import { useWatchlistAlerts } from './hooks/useWatchlistAlerts';
import { useBodyCheckinReminder } from './hooks/useBodyCheckinReminder';
import { EXERCISES_TAB_KEY } from './utils/bodyMetricsUtils';
import {
  buildNutritionEntryDoc,
  computeDayNutritionTotals,
  formatWaterLiters,
  nutritionEntryDocId,
  splitNutritionDocs,
} from './utils/nutritionUtils';
import { useNetworkStatus } from './hooks/useNetworkStatus';
import { useAndroidWidgetSync } from './hooks/useAndroidWidgetSync';
import {
  cancelNativeNotification,
  exitAndroidApp,
  isAndroidWidgetAvailable,
  scheduleNativeNotification,
  subscribeToAndroidBackButton,
  syncAndroidSystemBars,
  triggerHaptic,
} from './utils/androidWidgetBridge';
import {
  buildBriefingNotificationBody,
  computeMorningBriefing,
  getNextDailyTriggerMs,
  loadBriefingSettings,
  saveBriefingSettings,
} from './utils/briefingUtils';
import {
  connectKoshFinance,
  connectKoshWithEmail,
  disconnectKoshFinance,
  fetchYesterdayExpenditure,
  subscribeKoshAuth,
} from './utils/financeBriefingUtils';
import {
  buildFollowUpReminderAt,
  buildProgressNote,
  buildSnoozeDateTime,
  arrangeWorkTasks,
  buildWorkBriefing,
  formatReminderLabel,
  normalizeWaitingOn,
  sortWorkTasks,
  WAITING_CHECK_TIME,
  WORK_BRIEFING_DISMISS_KEY,
  WORK_SORT_OPTIONS,
} from './utils/taskReminderUtils';
import {
  buildTaskAttachmentRecord,
  inspectWorkPdfFile,
  MAX_TASK_ATTACHMENTS,
  normalizeTaskAttachments,
  triggerPdfDownload,
} from './utils/pdfAttachmentUtils';
import {
  deletePdfFromDrive,
  downloadPdfFromDrive,
  ensureDriveSession,
  ensureWorkTaskDriveFolder,
  resolveGoogleDriveClientId,
  saveLocalGoogleDriveClientId,
  uploadPdfToDrive,
} from './utils/googleDrive';
import { filterTasksBySearch } from './utils/taskSearchUtils';
import {
  clearNotificationActionFromUrl,
  parseNotificationActionFromSearch,
  subscribeToSwNotificationActions,
  syncRemindersToServiceWorker,
} from './utils/swReminderBridge';
import {
  buildMinimumWorkoutLog,
  buildTimedWorkoutLog,
  buildWeeklyWorkoutRecap,
  computeWorkoutAnalysis,
  getDaysSinceLastWorkout,
  getLastExerciseLog,
  getWorkoutLogs,
  getWorkoutStreak,
  isRecapDay,
  keepLogTiming,
  MINIMUM_WORKOUT_TITLE,
  WORKOUT_RECAP_DISMISS_KEY,
} from './utils/workoutUtils';
import WorkoutPushCard from './components/WorkoutPushCard';
import WorkBriefingCard from './components/WorkBriefingCard';
import WeeklyWorkoutRecap from './components/WeeklyWorkoutRecap';
import { useWorkoutNudges } from './hooks/useWorkoutNudges';
import { getSolarSkyState, loadSkyPreferences, saveSkyPreferences } from './utils/skyUtils';
import {
  ACCENT_THEMES,
  getAmbientGreeting,
  getBoardGlassVars,
  loadAppearancePreferences,
  resolveDarkMode,
  saveAppearancePreferences,
} from './utils/appearanceUtils';
import AppearancePopover from './components/AppearancePopover';
import ReminderModal from './components/ReminderModal';
import WorkoutCalendar from './components/WorkoutCalendar';
import HomeCalendar from './components/HomeCalendar';
import QuickAddBar from './components/QuickAddBar';
import ShortcutsHelpModal from './components/ShortcutsHelpModal';
import ReorderModal from './components/ReorderModal';
import { getPriorityStyle } from './utils/priorityStyles';

const AddTaskModal = lazy(() => import('./components/AddTaskModal'));
const TemplateManager = lazy(() => import('./components/TemplateManager'));
const ExerciseManager = lazy(() => import('./components/ExerciseManager'));
const MedicineManager = lazy(() => import('./components/MedicineManager'));
const RewardsDashboard = lazy(() => import('./components/RewardsDashboard'));
const LinksView = lazy(() => import('./components/LinksView'));
const WatchlistView = lazy(() => import('./components/WatchlistView'));
const ProjectsView = lazy(() => import('./components/ProjectsView'));
const AparReportModal = lazy(() => import('./components/AparReportModal'));
const OutstandingWorkExportModal = lazy(() => import('./components/OutstandingWorkExportModal'));
const MorningBriefingModal = lazy(() => import('./components/MorningBriefingModal'));

const COLUMN_META = {
  today: { title: 'Today', icon: '☀️', Icon: Sun, themeColor: '#6C5CE7', pageBg: 'bg-[#F7F6FF]' },
  work: { title: 'Work', icon: '💼', Icon: Briefcase, themeColor: '#F2A93B', pageBg: 'bg-[#FFFDF9]' },
  workout: { title: 'Workout', icon: '⚡', Icon: Zap, themeColor: '#14B8A6', pageBg: 'bg-[#F2FAF9]' },
  habit: { title: 'Skills', icon: '🎯', Icon: Target, themeColor: '#8B5CF6', pageBg: 'bg-[#F8F5FF]' },
  completed: { title: 'Completed', icon: '✔', Icon: CheckCircle2, themeColor: '#10B981', pageBg: 'bg-[#F4FBF7]' },
  all: { title: 'All tasks', icon: '📋', Icon: Layers, themeColor: '#6C5CE7', pageBg: 'bg-mist' },
};

const COLUMN_ACCENT = {
  today: { cardEdge: 'border-l-violet', freqText: 'text-violet', body: 'border-violet-soft' },
  work: { cardEdge: 'border-l-amber', freqText: 'text-amber-dark', body: 'border-amber-soft' },
  workout: { cardEdge: 'border-l-teal', freqText: 'text-teal-dark', body: 'border-teal-soft' },
  habit: { cardEdge: 'border-l-purple-500', freqText: 'text-purple-600', body: 'border-purple-200' },
};

const TAB_KEYS = ['today', 'work', 'workout', 'habit'];

const ALL_TASKS_CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: '☀️ Today' },
  { id: 'work', label: '💼 Work' },
  { id: 'workout', label: '⚡ Workout' },
  { id: 'habit', label: '🎯 Skills' },
];

// Keep in sync with `.task-completing` duration in animations.css.
const TASK_COMPLETE_ANIMATION_MS = 360;
const WORK_SORT_STORAGE_KEY = 'dayboard_work_sort_v1';

const readStoredString = (key) => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};

const writeStoredString = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
};

const loadWorkSortPreference = () => {
  try {
    const saved = localStorage.getItem(WORK_SORT_STORAGE_KEY);
    if (Object.values(WORK_SORT_OPTIONS).includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read failures
  }
  return WORK_SORT_OPTIONS.DEFAULT;
};

const ViewFallback = () => (
  <div className="w-full max-w-[840px] mx-auto bg-paper border border-line rounded-[28px] p-12 text-center text-sm text-ink-faint shadow-sm">
    Loading view...
  </div>
);

export default function TaskBoard({ user }) {
  const [tasks, setTasks] = useState([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [currentDate, setCurrentDate] = useState(() => formatLocalDate(new Date()));
  const [linksAndLists, setLinksAndLists] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [projectItems, setProjectItems] = useState([]);
  const [openProjectId, setOpenProjectId] = useState(null);
  const [pendingShareLink, setPendingShareLink] = useState(null);
  const [bodyDocs, setBodyDocs] = useState([]);
  const [bodyDocsLoaded, setBodyDocsLoaded] = useState(false);
  const [nutritionDocs, setNutritionDocs] = useState([]);
  const [exercisesList, setExercisesList] = useState([]);
  const [officersList, setOfficersList] = useState([]);
  const [driveSettings, setDriveSettings] = useState({});
  const [currentView, setCurrentView] = useState('board');
  const [activeTab, setActiveTab] = useState(getSmartDefaultTab);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [expandedTasks, setExpandedTasks] = useState({});
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [allTasksSearchQuery, setAllTasksSearchQuery] = useState('');
  const [allTasksCategoryFilter, setAllTasksCategoryFilter] = useState('all');
  const [workTagFilter, setWorkTagFilter] = useState('all');
  const [workOfficerFilter, setWorkOfficerFilter] = useState('all');
  const [showWorkFilters, setShowWorkFilters] = useState(false);
  const workFiltersRef = useRef(null);
  const workActiveFilterCount =
    (workTagFilter !== 'all' ? 1 : 0) + (workOfficerFilter !== 'all' ? 1 : 0);

  useEffect(() => {
    if (!showWorkFilters) return;
    const handlePointerDown = (event) => {
      if (workFiltersRef.current && !workFiltersRef.current.contains(event.target)) {
        setShowWorkFilters(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setShowWorkFilters(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showWorkFilters]);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const [workSortBy, setWorkSortBy] = useState(loadWorkSortPreference);
  const [skyPrefs, setSkyPrefs] = useState(loadSkyPreferences);
  const [appearancePrefs, setAppearancePrefs] = useState(loadAppearancePreferences);

  const searchInputRef = useRef(null);
  const quickAddInputRef = useRef(null);
  const pendingUrlNotifActionRef = useRef(
    typeof window !== 'undefined' ? parseNotificationActionFromSearch(window.location.search) : null
  );
  const isOnline = useNetworkStatus();

  const handleUpdateSkyPrefs = (nextPrefs) => {
    setSkyPrefs(nextPrefs);
    saveSkyPreferences(nextPrefs);
  };

  const handleUpdateAppearance = (nextPrefs) => {
    setAppearancePrefs(nextPrefs);
    saveAppearancePreferences(nextPrefs);
  };

  const [workoutLogTask, setWorkoutLogTask] = useState(null);
  const [workoutLogDate, setWorkoutLogDate] = useState(null);
  const [editingWorkoutLogIndex, setEditingWorkoutLogIndex] = useState(null);
  const [workoutSets, setWorkoutSets] = useState([{ weight: '', reps: '', done: false, warmup: false }]);
  // When the current exercise log was opened (today's new logs only); used to time the workout.
  const [workoutStartedAt, setWorkoutStartedAt] = useState(null);
  const [workoutDraftRestored, setWorkoutDraftRestored] = useState(false);
  const [habitLogTask, setHabitLogTask] = useState(null);
  const [habitLogDate, setHabitLogDate] = useState(() => formatLocalDate(new Date()));
  const [editingHabitLogIndex, setEditingHabitLogIndex] = useState(null);
  const [habitMarkCompleteToday, setHabitMarkCompleteToday] = useState(true);
  const [loggedHours, setLoggedHours] = useState('');
  const [historyModalHabitTaskId, setHistoryModalHabitTaskId] = useState(null);
  const [activeFocusTask, setActiveFocusTask] = useState(null);

  const [historyModalExerciseName, setHistoryModalExerciseName] = useState(null);
  const [analysisWorkoutTask, setAnalysisWorkoutTask] = useState(null);
  const [reminderModalTask, setReminderModalTask] = useState(null);
  const [isAparModalOpen, setIsAparModalOpen] = useState(false);
  const [isOutstandingExportOpen, setIsOutstandingExportOpen] = useState(false);
  const [isBriefingOpen, setIsBriefingOpen] = useState(false);
  const [briefingSettings, setBriefingSettings] = useState(() => loadBriefingSettings());
  const [koshUser, setKoshUser] = useState(null);
  const [koshSummary, setKoshSummary] = useState(null);
  const [koshLoading, setKoshLoading] = useState(false);
  const [koshError, setKoshError] = useState('');
  const [showMobileCalendar, setShowMobileCalendar] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);
  const [isLinkingGuest, setIsLinkingGuest] = useState(false);

  const [completingTaskId, setCompletingTaskId] = useState(null);
  const completingIdsRef = useRef(new Set());
  const resetInFlightRef = useRef(new Set());
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const dismissToast = () => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  };

  const showToast = (message, { type = 'info', onUndo = null, durationMs = 5000 } = {}) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ message, type, onUndo });
    toastTimerRef.current = window.setTimeout(() => setToast(null), durationMs);
  };

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const { rewardsData, rewardEvents } = useRewards(user);
  const { medicines, medicineLogs, todayDoses, dueDoses, snoozeDose, now: medicineNow } = useMedicines(user);
  const {
    dueTaskReminders,
    notificationPermission,
    requestNotificationPermission,
  } = useTaskReminders(tasks, medicineNow);

  // Returning seasons / next-episode heads-ups for the watchlist (while the app is open)
  useWatchlistAlerts(user, watchlist, medicineNow, showToast);
  // Body check-in day reminder (in-app toast once a day) + sidebar dot
  const bodyCheckin = useBodyCheckinReminder(user, bodyDocs, bodyDocsLoaded, medicineNow, showToast);

  // Body now lives inside the Exercises page: send the old 'body' view to its tab.
  useEffect(() => {
    if (currentView !== 'body') return;
    try {
      localStorage.setItem(EXERCISES_TAB_KEY, 'body');
    } catch {
      // Storage blocked: Exercises still opens, on its default tab.
    }
    setCurrentView('exercises');
  }, [currentView]);

  // Evening workout nudges (7:50 PM and 8:00 PM) on days with no workout logged
  useWorkoutNudges(tasks, tasksLoaded, medicineNow, showToast);

  // Keep currentDate fresh across midnight without requiring a page reload.
  useEffect(() => {
    const syncDate = () => {
      const localDate = formatLocalDate(new Date());
      setCurrentDate((prev) => (prev === localDate ? prev : localDate));
    };
    const intervalId = window.setInterval(syncDate, 60_000);
    // Update immediately when the phone unlocks / laptop wakes / tab regains focus
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(WORK_SORT_STORAGE_KEY, workSortBy);
    } catch {
      // Ignore storage write failures
    }
  }, [workSortBy]);

  const dailyQuote = useMemo(() => getDailyQuote(), [currentDate]);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const prevLevelRef = useRef(null);
  const [showChallengeConfetti, setShowChallengeConfetti] = useState(false);
  const prevChallengeCompleteRef = useRef(null);

  useEffect(() => {
    const level = rewardsData.level;
    if (level == null) return;
    if (prevLevelRef.current !== null && level > prevLevelRef.current) {
      setShowLevelUp(true);
      const timer = setTimeout(() => setShowLevelUp(false), 2200);
      prevLevelRef.current = level;
      return () => clearTimeout(timer);
    }
    prevLevelRef.current = level;
  }, [rewardsData.level]);

  useEffect(() => {
    const challenge = getEffectiveDailyChallenge(rewardsData.dailyChallenges, currentDate);
    const isComplete = challenge.target > 0 && challenge.completedCount >= challenge.target;
    if (prevChallengeCompleteRef.current === false && isComplete) {
      setShowChallengeConfetti(true);
      const timer = setTimeout(() => setShowChallengeConfetti(false), 1600);
      prevChallengeCompleteRef.current = isComplete;
      return () => clearTimeout(timer);
    }
    prevChallengeCompleteRef.current = isComplete;
  }, [rewardsData.dailyChallenges, currentDate]);

  useEffect(() => {
    if (!user) return;
    initializeUserRewards(user.uid).catch((err) => console.error(err));

    const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const unsubTasks = onSnapshot(
      query(collection(db, 'tasks'), where('userId', '==', user.uid)),
      { includeMetadataChanges: true },
      (snap) => {
        setTasks(toList(snap));
        setTasksLoaded(true);
        setHasPendingWrites(Boolean(snap.metadata?.hasPendingWrites));
      },
      (err) => console.error('tasks listener:', err)
    );
    const unsubLinks = onSnapshot(
      query(collection(db, 'links_and_lists'), where('userId', '==', user.uid)),
      (snap) => setLinksAndLists(toList(snap)),
      (err) => console.error('links listener:', err)
    );
    const unsubWatchlist = onSnapshot(
      query(collection(db, 'watchlist'), where('userId', '==', user.uid)),
      (snap) => setWatchlist(toList(snap)),
      (err) => console.error('watchlist listener:', err)
    );
    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), where('userId', '==', user.uid)),
      (snap) => {
        setProjects(toList(snap));
        setProjectsLoaded(true);
      },
      (err) => console.error('projects listener:', err)
    );
    const unsubProjectItems = onSnapshot(
      query(collection(db, 'project_items'), where('userId', '==', user.uid)),
      (snap) => setProjectItems(toList(snap)),
      (err) => console.error('project items listener:', err)
    );
    const unsubBody = onSnapshot(
      query(collection(db, 'body_metrics'), where('userId', '==', user.uid)),
      (snap) => {
        setBodyDocs(toList(snap));
        setBodyDocsLoaded(true);
      },
      (err) => console.error('body metrics listener:', err)
    );
    const unsubNutrition = onSnapshot(
      query(collection(db, 'nutrition_logs'), where('userId', '==', user.uid)),
      (snap) => setNutritionDocs(toList(snap)),
      (err) => console.error('nutrition logs listener:', err)
    );
    const unsubEx = onSnapshot(
      query(collection(db, 'exercises'), where('userId', '==', user.uid)),
      (snap) => setExercisesList(toList(snap)),
      (err) => console.error('exercises listener:', err)
    );
    const unsubOfficers = onSnapshot(
      collection(db, 'users', user.uid, 'officers'),
      (snap) => {
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            return { ...data, id: Number(data.id ?? d.id) };
          })
          // Hide PA-II demo/sample officers from pickers and filters.
          .filter((o) => Number.isFinite(o.id) && o.name && !Number(o.is_demo))
          .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
        setOfficersList(list);
      },
      () => {
        // Optional PA-II Order Studio collection; ignore if not yet populated/rules not deployed
        setOfficersList([]);
      }
    );
    const unsubDriveSettings = onSnapshot(
      doc(db, 'users', user.uid, 'meta', 'settings'),
      (snap) => {
        setDriveSettings(snap.exists() ? snap.data() || {} : {});
      },
      () => {
        setDriveSettings({});
      }
    );

    return () => {
      unsubTasks();
      unsubLinks();
      unsubWatchlist();
      unsubProjects();
      unsubProjectItems();
      unsubBody();
      unsubNutrition();
      unsubEx();
      unsubOfficers();
      unsubDriveSettings();
    };
  }, [user]);

  // Reset recurring tasks that were completed on a prior local day.
  useEffect(() => {
    if (!user || tasks.length === 0) return;
    const staleCompletedRecurringTasks = tasks.filter(
      (t) =>
        !t.isDeleted &&
        t.column === 'completed' &&
        t.frequency &&
        t.frequency !== 'One Time' &&
        t.completedDate !== currentDate
    );
    // Subtasks ticked on an earlier day under a repeating (non-routine) parent start fresh too.
    // Routine subtasks are rebuilt by the routine reset instead.
    const tasksById = new Map(tasks.map((t) => [t.id, t]));
    const staleCompletedSubtasks = tasks.filter((t) => {
      if (t.isDeleted || !t.parentId || t.column !== 'completed' || t.completedDate === currentDate) {
        return false;
      }
      const parent = tasksById.get(t.parentId);
      return Boolean(
        parent &&
          !parent.isDeleted &&
          parent.taskType !== 'routine' &&
          parent.frequency &&
          parent.frequency !== 'One Time'
      );
    });
    if (staleCompletedRecurringTasks.length === 0 && staleCompletedSubtasks.length === 0) return;

    // Skip tasks already being reset — snapshots can fire again (metadata/server
    // updates, StrictMode) before the first reset commits, which would otherwise
    // create duplicate routine subtasks.
    const inFlight = resetInFlightRef.current;
    const freshTasks = staleCompletedRecurringTasks.filter((t) => !inFlight.has(t.id));
    const freshSubtasks = staleCompletedSubtasks.filter((t) => !inFlight.has(t.id));
    if (freshTasks.length === 0 && freshSubtasks.length === 0) return;
    const claimedIds = [...freshTasks, ...freshSubtasks].map((t) => t.id);
    claimedIds.forEach((id) => inFlight.add(id));

    resetStaleRecurringTasks(freshTasks, tasks, user.uid, freshSubtasks)
      .catch((err) => console.error('Failed to reset recurring tasks for the new day:', err))
      .finally(() => {
        // Release after a short delay so the committed snapshot lands first.
        window.setTimeout(() => claimedIds.forEach((id) => inFlight.delete(id)), 5000);
      });
  }, [currentDate, tasks, user]);

  const todayDate = useMemo(() => {
    const parsed = parseLocalDate(currentDate);
    if (parsed) return parsed;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [tasks]
  );

  const allActiveRootTasks = useMemo(
    () => sortedTasks.filter((t) => !t.isDeleted && !t.parentId),
    [sortedTasks]
  );

  // "All Tasks" view is labelled as active tasks — exclude completed history.
  const allOpenRootTasks = useMemo(
    () => allActiveRootTasks.filter((t) => t.column !== 'completed'),
    [allActiveRootTasks]
  );

  const { workAvailableTags, workAvailableOfficers } = useMemo(() => {
    const tagsMap = new Map();
    const officersMap = new Map();
    allActiveRootTasks.forEach((task) => {
      if (task.column !== 'work') return;
      (task.tags || []).forEach((t) => {
        const clean = String(t || '').trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (!tagsMap.has(key)) tagsMap.set(key, clean);
      });
      if (task.officerId != null && task.officerName) {
        const key = String(task.officerId);
        if (!officersMap.has(key)) {
          officersMap.set(key, {
            id: Number(task.officerId),
            name: task.officerName,
            fileNo: task.officerFileNo || '',
          });
        }
      }
    });
    return {
      workAvailableTags: Array.from(tagsMap.values()).sort((a, b) => a.localeCompare(b)),
      workAvailableOfficers: Array.from(officersMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    };
  }, [allActiveRootTasks]);

  const activeTabTasks = useMemo(() => {
    const isTaskActiveForTab = (task, tabId) => {
      const isTodayTask = tabId === 'today' && ['today', 'weekend'].includes(task.column);
      if (task.column !== tabId && !isTodayTask) return false;
      if (isTodayTask || (task.frequency && task.frequency !== 'One Time')) {
        return isTaskActiveOnDate(task, todayDate);
      }
      if (task.startDate) {
        const parsedStart = parseLocalDate(task.startDate);
        if (parsedStart && todayDate < parsedStart) return false;
      }
      return true;
    };
    let filtered = allActiveRootTasks.filter((t) => isTaskActiveForTab(t, activeTab));
    if (activeTab === 'work') {
      if (workTagFilter !== 'all') {
        const needle = workTagFilter.toLowerCase();
        filtered = filtered.filter((t) =>
          Array.isArray(t.tags) && t.tags.some((tag) => String(tag).toLowerCase() === needle)
        );
      }
      if (workOfficerFilter !== 'all') {
        filtered = filtered.filter((t) => String(t.officerId ?? '') === String(workOfficerFilter));
      }
      const ordered =
        workSortBy !== WORK_SORT_OPTIONS.DEFAULT
          ? sortWorkTasks(filtered, sortedTasks, workSortBy, medicineNow)
          : filtered;
      // Waiting-reply checks, then overdue / due today / due soon, then the rest, then waiting.
      const { check, urgent, normal, waiting } = arrangeWorkTasks(ordered, currentDate, medicineNow || new Date());
      return [...check, ...urgent, ...normal, ...waiting];
    }
    return filtered;
  }, [
    allActiveRootTasks,
    activeTab,
    todayDate,
    currentDate,
    workSortBy,
    workTagFilter,
    workOfficerFilter,
    sortedTasks,
    medicineNow,
  ]);

  // Section dividers for the Work tab ("Check for replies", "Urgent", "Other work", "Waiting on reply").
  const workSectionHeaders = useMemo(() => {
    const headers = new Map();
    if (activeTab !== 'work' || taskSearchQuery.trim()) return headers;
    const { check, urgent, normal, waiting } = arrangeWorkTasks(
      activeTabTasks,
      currentDate,
      medicineNow || new Date()
    );
    if (check.length === 0 && urgent.length === 0 && waiting.length === 0) return headers;
    if (check[0]) headers.set(check[0].id, { label: `📧 Check for replies (${check.length})`, tone: 'teal' });
    if (urgent[0]) headers.set(urgent[0].id, { label: `⏳ Urgent (${urgent.length})`, tone: 'coral' });
    if (normal[0]) headers.set(normal[0].id, { label: `Other work (${normal.length})`, tone: 'neutral' });
    if (waiting[0]) headers.set(waiting[0].id, { label: `⌛ Waiting on reply (${waiting.length})`, tone: 'violet' });
    return headers;
  }, [activeTab, taskSearchQuery, activeTabTasks, currentDate, medicineNow]);

  const workoutStreak = useMemo(() => getWorkoutStreak(tasks, currentDate), [tasks, currentDate]);

  // Morning work briefing (Today + Work tabs) until dismissed for the day.
  const [workBriefingDismissedOn, setWorkBriefingDismissedOn] = useState(() =>
    readStoredString(WORK_BRIEFING_DISMISS_KEY)
  );
  const workBriefing = useMemo(() => buildWorkBriefing(tasks, currentDate), [tasks, currentDate]);
  const showWorkBriefing =
    !taskSearchQuery.trim() && workBriefingDismissedOn !== currentDate && workBriefing.total > 0;
  const dismissWorkBriefing = () => {
    setWorkBriefingDismissedOn(currentDate);
    writeStoredString(WORK_BRIEFING_DISMISS_KEY, currentDate);
  };

  // Sunday workout recap (Today + Workout tabs) until dismissed for that week.
  const [workoutRecapDismissedWeek, setWorkoutRecapDismissedWeek] = useState(() =>
    readStoredString(WORKOUT_RECAP_DISMISS_KEY)
  );
  const workoutRecap = useMemo(
    () => (isRecapDay(currentDate) ? buildWeeklyWorkoutRecap(tasks, currentDate) : null),
    [tasks, currentDate]
  );
  const showWorkoutRecap =
    Boolean(workoutRecap) && workoutRecapDismissedWeek !== workoutRecap.weekStart;
  const dismissWorkoutRecap = () => {
    if (!workoutRecap) return;
    setWorkoutRecapDismissedWeek(workoutRecap.weekStart);
    writeStoredString(WORKOUT_RECAP_DISMISS_KEY, workoutRecap.weekStart);
  };

  const isWorkCustomView =
    activeTab === 'work' &&
    !taskSearchQuery.trim() &&
    (workSortBy !== WORK_SORT_OPTIONS.DEFAULT ||
      workTagFilter !== 'all' ||
      workOfficerFilter !== 'all');

  const { tasks: visibleRootTasks, matchedSubtaskParentIds: boardMatchedSubtaskParentIds } = useMemo(() => {
    if (!taskSearchQuery.trim()) {
      return { tasks: activeTabTasks, matchedSubtaskParentIds: new Set() };
    }
    return filterTasksBySearch(allActiveRootTasks, sortedTasks, taskSearchQuery);
  }, [taskSearchQuery, activeTabTasks, allActiveRootTasks, sortedTasks]);

  const { tasks: allTasksFiltered, matchedSubtaskParentIds: allTasksMatchedSubtaskParentIds } = useMemo(
    () =>
      filterTasksBySearch(
        allTasksSearchQuery.trim() ? allActiveRootTasks : allOpenRootTasks,
        sortedTasks,
        allTasksSearchQuery,
        allTasksCategoryFilter
      ),
    [allActiveRootTasks, allOpenRootTasks, sortedTasks, allTasksSearchQuery, allTasksCategoryFilter]
  );
  const isAllTasksFiltered = Boolean(allTasksSearchQuery.trim()) || allTasksCategoryFilter !== 'all';

  const { completedTodayTasks, todayTaskTotal, todayCompletionPercent } = useMemo(() => {
    const dueToday = allActiveRootTasks.filter(
      (task) => task.column !== 'completed' && isTaskActiveOnDate(task, todayDate)
    );
    const completedToday = sortedTasks.filter(
      (task) =>
        !task.isDeleted &&
        !task.parentId &&
        task.column === 'completed' &&
        task.completedDate === currentDate
    );
    const total = dueToday.length + completedToday.length;
    return {
      completedTodayTasks: completedToday,
      todayTaskTotal: total,
      todayCompletionPercent: total === 0 ? 0 : Math.round((completedToday.length / total) * 100),
    };
  }, [allActiveRootTasks, sortedTasks, todayDate, currentDate]);

  const exerciseHistoryLogs = useMemo(() => {
    if (!historyModalExerciseName) return [];
    const targetName = historyModalExerciseName.toLowerCase();
    const matchedLogs = [];
    tasks.forEach((task) => {
      if (task.isDeleted || task.content?.toLowerCase() !== targetName) return;
      const logs = task.workoutLogs || (task.workoutMetrics ? [task.workoutMetrics] : []);
      logs.forEach((log) => matchedLogs.push({ id: task.id, ...log }));
    });
    return matchedLogs.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [historyModalExerciseName, tasks]);

  const workoutAnalysis = useMemo(() => {
    if (!analysisWorkoutTask) return null;
    return computeWorkoutAnalysis(
      analysisWorkoutTask.content,
      tasks,
      analysisWorkoutTask.exerciseId
    );
  }, [analysisWorkoutTask, tasks]);

  const lastSessionLogForModal = useMemo(() => {
    if (!workoutLogTask || editingWorkoutLogIndex !== null) return null;
    return getLastExerciseLog(workoutLogTask.content, tasks, {
      beforeDate: workoutLogDate,
      exerciseId: workoutLogTask.exerciseId,
    });
  }, [workoutLogTask, editingWorkoutLogIndex, tasks, workoutLogDate]);

  const workoutModalAnalysis = useMemo(() => {
    if (!workoutLogTask) return null;
    return computeWorkoutAnalysis(workoutLogTask.content, tasks, workoutLogTask.exerciseId);
  }, [workoutLogTask, tasks]);

  const pendingWorkoutsToday = useMemo(() => {
    return allActiveRootTasks.filter((task) => {
      if (task.column !== 'workout') return false;
      if (task.frequency && task.frequency !== 'One Time') {
        return isTaskActiveOnDate(task, todayDate);
      }
      if (task.startDate) {
        const parsedStart = parseLocalDate(task.startDate);
        if (parsedStart && todayDate < parsedStart) return false;
      }
      return true;
    });
  }, [allActiveRootTasks, todayDate]);

  const completedWorkoutsToday = useMemo(() => {
    return tasks.filter(
      (task) =>
        !task.isDeleted &&
        !task.parentId &&
        getWorkoutLogs(task).some((log) => log.date === currentDate)
    );
  }, [tasks, currentDate]);

  const nextWorkoutTaskForModal = useMemo(() => {
    if (!workoutLogTask || editingWorkoutLogIndex !== null || workoutLogDate !== currentDate) {
      return null;
    }
    return pendingWorkoutsToday.find((t) => t.id !== workoutLogTask.id) || null;
  }, [workoutLogTask, editingWorkoutLogIndex, workoutLogDate, currentDate, pendingWorkoutsToday]);

  const existingTitles = useMemo(
    () => [
      ...new Set(
        tasks
          .filter((t) => t.isMain && !t.isDeleted)
          .map((t) => (t.content || '').trim())
          .filter(Boolean)
      ),
    ],
    [tasks]
  );

  const daysSinceLastWorkout = useMemo(
    () => getDaysSinceLastWorkout(tasks, medicineNow),
    [tasks, medicineNow]
  );

  const handleRemoveDuplicateTasks = async () => {
    const mainTasks = tasks.filter((t) => t.isMain && !t.isDeleted);
    const seen = new Map();
    const duplicates = [];

    mainTasks
      .slice()
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
      .forEach((task) => {
        const key = (task.content || '').trim().toLowerCase();
        if (!key) return;
        if (seen.has(key)) {
          duplicates.push(task);
        } else {
          seen.set(key, task);
        }
      });

    if (duplicates.length === 0) {
      showToast('No duplicate tasks found');
      return;
    }

    const preview = duplicates.slice(0, 5).map((t) => `• ${t.content}`).join('\n');
    const more = duplicates.length > 5 ? `\n...and ${duplicates.length - 5} more` : '';
    if (
      !window.confirm(
        `Found ${duplicates.length} duplicate task(s) with the exact same name. The oldest copy of each will be kept and the rest deleted (including their subtasks):\n\n${preview}${more}\n\nContinue?`
      )
    ) {
      return;
    }

    try {
      await deleteDuplicateMainTasks(duplicates, tasks);
      showToast(`Removed ${duplicates.length} duplicate task${duplicates.length === 1 ? '' : 's'}`);
    } catch (err) {
      console.error('Failed to remove duplicates:', err);
      showToast("Couldn't remove duplicates. Check your connection.", { type: 'error' });
    }
  };

  const handleExportExcel = async () => {
    try {
      const { exportBackupToExcel } = await import('./utils/excelBackup');
      await exportBackupToExcel({
        userId: user.uid,
        tasks,
        linksAndLists,
        watchlist,
        exercisesList,
        medicines,
        medicineLogs,
        projects,
        projectItems,
      });
      showToast('Excel backup downloaded');
    } catch (err) {
      console.error('Export failed:', err);
      showToast('Failed to export Excel backup.', { type: 'error' });
    }
  };

  const handleImportExcel = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { importBackupFromExcel } = await import('./utils/excelBackup');
      const result = await importBackupFromExcel(file, user.uid, () =>
        window.confirm('Overwrite matching collections with this Excel backup?')
      );
      if (result.status === 'empty') {
        showToast('No importable records found in that Excel file.', { type: 'error' });
      } else if (result.status === 'ok') {
        showToast('Excel backup imported successfully');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to import Excel file. Please check the file format.', { type: 'error' });
    } finally {
      e.target.value = '';
    }
  };

  // Reorder panel: { items, selectedId } while open.
  const [reorderPanel, setReorderPanel] = useState(null);

  const openReorderPanel = (selectedId = null) => {
    const list = currentView === 'all' ? allOpenRootTasks : visibleRootTasks;
    let group = '';
    const items = list.map((t) => {
      // Work keeps urgent / waiting tasks in their own groups; tasks are arranged within each.
      if (currentView !== 'all') group = workSectionHeaders.get(t.id)?.label || group;
      return { id: t.id, label: t.content, group, dot: getPriorityStyle(t)?.dot };
    });
    setReorderPanel({ items, selectedId });
  };

  const handleSaveTaskOrder = async (orderedIds) => {
    setReorderPanel(null);
    const byId = new Map(allActiveRootTasks.map((t) => [t.id, t]));
    try {
      await reorderTasksInDb(orderedIds.map((id) => byId.get(id)).filter(Boolean));
    } catch (err) {
      console.error('Failed to reorder tasks:', err);
      showToast("Couldn't save new task order.", { type: 'error' });
    }
  };

  const handleMoveToTop = async (taskId) => {
    const listToReorder = currentView === 'all' ? allOpenRootTasks : visibleRootTasks;
    const currentTasks = [...listToReorder];
    const draggedIndex = currentTasks.findIndex((t) => t.id === taskId);
    if (draggedIndex <= 0) return;

    const [removed] = currentTasks.splice(draggedIndex, 1);
    currentTasks.unshift(removed);

    try {
      await reorderTasksInDb(currentTasks);
    } catch (err) {
      console.error('Failed to move task to top:', err);
      showToast("Couldn't move task to top.", { type: 'error' });
    }
  };

  const handleReorderSubtasks = async (parentId, subtaskId, direction) => {
    const siblings = sortedTasks
      .filter((task) => task.parentId === parentId && !task.isDeleted)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const currentIndex = siblings.findIndex((task) => task.id === subtaskId);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= siblings.length) return;

    const [movedTask] = siblings.splice(currentIndex, 1);
    siblings.splice(targetIndex, 0, movedTask);

    try {
      await reorderSubtasksInDb(parentId, siblings);
    } catch (err) {
      console.error('Failed to reorder subtasks:', err);
      showToast("Couldn't reorder subtasks.", { type: 'error' });
    }
  };

  const handleAddInlineSubtask = async (parentTask, content, existingSubtasks) => {
    try {
      await addInlineSubtaskInDb(user.uid, parentTask, content, existingSubtasks);
      showToast('Subtask added');
      return true;
    } catch (err) {
      console.error('Failed to add inline subtask:', err);
      showToast("Couldn't add subtask. Check your connection.", { type: 'error' });
      return false;
    }
  };

  const handleDeferToTomorrow = async (task) => {
    if (!task?.id) return;
    const tomorrowStr = shiftLocalDate(currentDate, 1);
    const prevStartDate = task.startDate ?? null;
    const prevReminderAt = task.reminderAt ?? null;
    let nextReminderAt = prevReminderAt;
    if (prevReminderAt) {
      const [remDate, remTime] = String(prevReminderAt).split('T');
      if (remDate && remTime && remDate <= currentDate) {
        nextReminderAt = `${tomorrowStr}T${remTime}`;
      }
    }

    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        startDate: tomorrowStr,
        reminderAt: nextReminderAt,
        lastActionAt: Date.now(),
      });
      showToast(`Deferred "${task.content}" to tomorrow`, {
        onUndo: async () => {
          await updateDoc(doc(db, 'tasks', task.id), {
            startDate: prevStartDate,
            reminderAt: prevReminderAt,
            lastActionAt: Date.now(),
          });
        },
      });
    } catch (err) {
      console.error('Failed to defer task:', err);
      showToast("Couldn't defer task. Check your connection.", { type: 'error' });
    }
  };

  const handleMoveToToday = async (task) => {
    if (!task?.id) return;
    const prevColumn = task.column;
    const prevPreviousColumn = task.previousColumn ?? null;
    const prevStartDate = task.startDate ?? null;
    const nextStartDate = !task.startDate || task.startDate > currentDate ? currentDate : task.startDate;

    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        column: 'today',
        previousColumn: prevColumn,
        startDate: nextStartDate,
        lastActionAt: Date.now(),
      });
      showToast(`Moved "${task.content}" to Today`, {
        onUndo: async () => {
          await updateDoc(doc(db, 'tasks', task.id), {
            column: prevColumn,
            previousColumn: prevPreviousColumn,
            startDate: prevStartDate,
            lastActionAt: Date.now(),
          });
        },
      });
    } catch (err) {
      console.error('Failed to move task to Today:', err);
      showToast("Couldn't move task to Today. Check your connection.", { type: 'error' });
    }
  };

  const handleTouchTask = async (taskId) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), { lastActionAt: Date.now() });
      showToast('Marked action taken today');
    } catch (err) {
      console.error('Failed to update task action timestamp:', err);
      showToast("Couldn't save update. Check your connection.", { type: 'error' });
    }
  };

  const handleAddWorkNote = async (task, noteText) => {
    const result = buildProgressNote(noteText, currentDate, Date.now(), task.progressNotes);
    if (!result.ok) return result;
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        progressNotes: arrayUnion(result.value),
        lastActionAt: Date.now(),
      });
      showToast('Dated progress note added');
      return { ok: true };
    } catch (err) {
      console.error('Failed to add work progress note:', err);
      showToast("Couldn't save progress note. Check your connection.", { type: 'error' });
      return { ok: false, error: "Couldn't save progress note. Please try again." };
    }
  };

  const handleSetWaiting = async (task, waitingOnText, days = 2) => {
    const who = normalizeWaitingOn(waitingOnText);
    if (!task?.id) return { ok: false, error: 'Task not found.' };
    if (!who) return { ok: false, error: 'Write whose reply you are waiting for.' };
    const safeDays = Math.max(1, Math.min(30, Math.round(Number(days) || 2)));
    const reminderAt = buildFollowUpReminderAt(safeDays, new Date(), WAITING_CHECK_TIME);
    const noteResult = buildProgressNote(`Waiting on reply: ${who}`, currentDate, Date.now(), task.progressNotes);
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        waitingOn: who,
        waitingSince: currentDate,
        reminderAt,
        lastActionAt: Date.now(),
        ...(noteResult.ok ? { progressNotes: arrayUnion(noteResult.value) } : {}),
      });
      triggerHaptic('light');
      if (isAndroidWidgetAvailable() && notificationPermission === 'default') {
        requestNotificationPermission();
      }
      showToast(`Waiting on ${who}. Check-back reminder: ${formatReminderLabel(reminderAt)}`);
      return { ok: true };
    } catch (err) {
      console.error('Failed to mark task as waiting:', err);
      showToast("Couldn't save. Check your connection.", { type: 'error' });
      return { ok: false, error: "Couldn't save. Please try again." };
    }
  };

  const handleWaitingGotReply = async (task) => {
    if (!task?.id) return;
    const who = task.waitingOn || 'reply';
    const noteResult = buildProgressNote(`Reply received: ${who}`, currentDate, Date.now(), task.progressNotes);
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        waitingOn: null,
        waitingSince: null,
        reminderAt: null,
        lastActionAt: Date.now(),
        ...(noteResult.ok ? { progressNotes: arrayUnion(noteResult.value) } : {}),
      });
      triggerHaptic('success');
      showToast(`Reply from ${who} noted. "${task.content}" is back in your work list.`);
    } catch (err) {
      console.error('Failed to clear waiting state:', err);
      showToast("Couldn't save. Check your connection.", { type: 'error' });
    }
  };

  const handleWaitingStill = async (task, days = 2) => {
    if (!task?.id) return;
    const safeDays = Math.max(1, Math.min(30, Math.round(Number(days) || 2)));
    const reminderAt = buildFollowUpReminderAt(safeDays, new Date(), WAITING_CHECK_TIME);
    const noteResult = buildProgressNote(
      `Still waiting on ${task.waitingOn || 'reply'}, checking again in ${safeDays}d`,
      currentDate,
      Date.now(),
      task.progressNotes
    );
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        reminderAt,
        lastActionAt: Date.now(),
        ...(noteResult.ok ? { progressNotes: arrayUnion(noteResult.value) } : {}),
      });
      triggerHaptic('light');
      showToast(`I'll remind you to check again ${formatReminderLabel(reminderAt)}`);
    } catch (err) {
      console.error('Failed to snooze waiting check:', err);
      showToast("Couldn't save. Check your connection.", { type: 'error' });
    }
  };

  const handleLogMinimumWorkout = async () => {
    if (!user) return false;
    const todayStr = formatLocalDate(new Date());
    const log = buildMinimumWorkoutLog(todayStr);
    const existing = tasks.find(
      (t) => !t.isDeleted && !t.parentId && t.content === MINIMUM_WORKOUT_TITLE
    );
    try {
      let taskId;
      if (existing) {
        const logs = getWorkoutLogs(existing);
        if (logs.some((l) => l?.date === todayStr && l?.quick)) {
          showToast('10-min minimum already logged today 💪');
          return true;
        }
        await updateDoc(doc(db, 'tasks', existing.id), {
          column: 'completed',
          previousColumn: 'workout',
          completedDate: todayStr,
          completedDates: arrayUnion(todayStr),
          workoutLogs: [...logs, log],
          workoutMetrics: { date: todayStr, setsData: [] },
          lastActionAt: Date.now(),
        });
        taskId = existing.id;
      } else {
        const nowMs = Date.now();
        const ref = await addDoc(collection(db, 'tasks'), {
          userId: user.uid,
          content: MINIMUM_WORKOUT_TITLE,
          column: 'completed',
          previousColumn: 'workout',
          frequency: 'One Time',
          workoutType: 'bodyweight',
          startDate: todayStr,
          completedDate: todayStr,
          completedDates: [todayStr],
          workoutLogs: [log],
          workoutMetrics: { date: todayStr, setsData: [] },
          isDeleted: false,
          createdAt: nowMs,
          lastActionAt: nowMs,
          order: nowMs,
        });
        taskId = ref.id;
      }
      triggerHaptic('success');
      showToast('⚡ 10-min minimum logged. Streak kept!');
      const awardRes = await awardUserXP(user.uid, 'workout_logged', 30, taskId, { dedupeTaskId: true });
      if (awardRes?.awarded !== false) {
        await incrementDailyChallenge(user.uid);
      }
      await updateStreak(user.uid);
      return true;
    } catch (err) {
      console.error('Failed to log minimum workout:', err);
      showToast("Couldn't log the workout. Check your connection.", { type: 'error' });
      return false;
    }
  };

  const handleWorkFollowUp = async (task, days = 3) => {
    if (!task?.id) return;
    const safeDays = Math.max(1, Math.round(Number(days) || 3));
    const existingTime =
      typeof task.reminderAt === 'string' && task.reminderAt.includes('T')
        ? task.reminderAt.split('T')[1]?.slice(0, 5)
        : '10:00';
    const nextReminderAt = buildFollowUpReminderAt(safeDays, new Date(), existingTime);
    const noteResult = buildProgressNote(
      `Followed up — check back in ${safeDays}d`,
      currentDate,
      Date.now(),
      task.progressNotes
    );

    try {
      const updates = {
        reminderAt: nextReminderAt,
        lastActionAt: Date.now(),
      };
      if (noteResult.ok) {
        updates.progressNotes = arrayUnion(noteResult.value);
      }
      await updateDoc(doc(db, 'tasks', task.id), updates);
      triggerHaptic('light');
      if (isAndroidWidgetAvailable() && notificationPermission === 'default') {
        requestNotificationPermission();
      }
      showToast(`Follow-up set for ${formatReminderLabel(nextReminderAt)}`);
    } catch (err) {
      console.error('Failed to schedule work follow-up:', err);
      showToast("Couldn't schedule follow-up. Check your connection.", { type: 'error' });
    }
  };

  const handleSaveDriveClientId = async (clientId) => {
    const clean = saveLocalGoogleDriveClientId(clientId);
    if (!user?.isAnonymous) {
      await setDoc(
        doc(db, 'users', user.uid, 'meta', 'settings'),
        { google_drive_client_id: clean, updated_at: new Date().toISOString() },
        { merge: true }
      );
    }
    showToast(clean ? 'Google Drive Client ID saved' : 'Google Drive Client ID cleared');
  };

  const uploadStagedPdfsToTask = async (taskId, taskTitle, stagedList, existingAttachments = []) => {
    if (!Array.isArray(stagedList) || stagedList.length === 0) return;
    const normalizedExisting = normalizeTaskAttachments(existingAttachments);
    if (normalizedExisting.length + stagedList.length > MAX_TASK_ATTACHMENTS) {
      throw new Error(`Maximum of ${MAX_TASK_ATTACHMENTS} PDFs per task reached.`);
    }

    const clientId = resolveGoogleDriveClientId(driveSettings);
    const session = await ensureDriveSession(clientId);
    const { taskFolderId } = await ensureWorkTaskDriveFolder(
      session.accessToken,
      { id: taskId, content: taskTitle }
    );

    const newRecords = [];
    try {
      for (const item of stagedList) {
        const uploaded = await uploadPdfToDrive(
          session.accessToken,
          taskFolderId,
          item.fileName,
          item.bytes
        );
        newRecords.push(
          buildTaskAttachmentRecord({
            kind: item.kind,
            label: item.label,
            fileName: uploaded.name || item.fileName,
            driveFileId: uploaded.id,
            driveFolderId: taskFolderId,
            driveWebViewLink: uploaded.webViewLink,
            sizeBytes: uploaded.sizeBytes || item.sizeBytes,
            date: currentDate,
          })
        );
      }
    } finally {
      if (newRecords.length > 0) {
        const merged = normalizeTaskAttachments([
          ...normalizedExisting,
          ...newRecords,
        ]);
        await updateDoc(doc(db, 'tasks', taskId), {
          attachments: merged,
          lastActionAt: Date.now(),
        });
      }
    }
  };

  const handleUploadTaskPdf = async (task, { kind, label, file }) => {
    if (!task?.id || !file) return { ok: false, error: 'Missing task or file.' };
    const existing = normalizeTaskAttachments(task.attachments);
    if (existing.length >= MAX_TASK_ATTACHMENTS) {
      return { ok: false, error: `Maximum of ${MAX_TASK_ATTACHMENTS} PDFs per task reached.` };
    }
    try {
      const inspected = await inspectWorkPdfFile(file);
      await uploadStagedPdfsToTask(
        task.id,
        task.content,
        [{ kind, label, fileName: inspected.fileName, bytes: inspected.bytes, sizeBytes: inspected.sizeBytes }],
        existing
      );
      showToast('PDF uploaded to Google Drive');
      return { ok: true };
    } catch (err) {
      console.error('Failed to upload task PDF:', err);
      const msg = err?.message || 'Could not upload PDF to Google Drive.';
      showToast(msg, { type: 'error' });
      return { ok: false, error: msg };
    }
  };

  const handleDownloadTaskPdf = async (attachment) => {
    if (!attachment?.driveFileId) return;
    try {
      const clientId = resolveGoogleDriveClientId(driveSettings);
      const session = await ensureDriveSession(clientId);
      const bytes = await downloadPdfFromDrive(session.accessToken, attachment.driveFileId);
      triggerPdfDownload(bytes, attachment.fileName);
    } catch (err) {
      console.error('Failed to download task PDF:', err);
      showToast(err?.message || 'Could not download PDF from Google Drive.', { type: 'error' });
    }
  };

  const handleDeleteTaskPdf = async (task, attachment) => {
    if (!task?.id || !attachment?.driveFileId) return;
    try {
      const clientId = resolveGoogleDriveClientId(driveSettings);
      const session = await ensureDriveSession(clientId);
      await deletePdfFromDrive(session.accessToken, attachment.driveFileId);
      const remaining = normalizeTaskAttachments(task.attachments).filter(
        (a) => a.id !== attachment.id
      );
      await updateDoc(doc(db, 'tasks', task.id), {
        attachments: remaining.length > 0 ? remaining : null,
        lastActionAt: Date.now(),
      });
      showToast('PDF deleted from Google Drive & task');
    } catch (err) {
      console.error('Failed to delete task PDF:', err);
      showToast(err?.message || 'Could not delete PDF.', { type: 'error' });
    }
  };

  const handleAssignOfficer = async (task, officer) => {
    if (!task?.id) return;
    const officerName = officer
      ? `${officer.salutation ? `${officer.salutation} ` : ''}${officer.name}`.trim()
      : null;
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        officerId: officer ? Number(officer.id) : null,
        officerName,
        officerFileNo: officer?.file_no || null,
        lastActionAt: Date.now(),
      });
      showToast(officerName ? `Tagged to ${officerName}` : 'Unlinked officer');
    } catch (err) {
      console.error('Failed to assign officer:', err);
      showToast("Couldn't update officer tag. Check your connection.", { type: 'error' });
    }
  };

  const handleSetReminder = async (taskId, reminderAt) => {
    await updateDoc(doc(db, 'tasks', taskId), {
      reminderAt: reminderAt || null,
      lastActionAt: Date.now(),
    });
    triggerHaptic('light');
    if (reminderAt && isAndroidWidgetAvailable() && notificationPermission === 'default') {
      requestNotificationPermission();
    }
  };

  const handleClearReminder = async (taskId) => {
    await updateDoc(doc(db, 'tasks', taskId), {
      reminderAt: null,
      lastActionAt: Date.now(),
    });
  };

  const handleSnoozeReminder = async (taskId, minutes = 60) => {
    await updateDoc(doc(db, 'tasks', taskId), {
      reminderAt: buildSnoozeDateTime(minutes),
      lastActionAt: Date.now(),
    });
  };

  const handleShiftWorkoutSchedule = async () => {
    if (!window.confirm('Shift all active workout schedule dates forward by 1 day?')) return;

    try {
      const workoutTasks = tasks.filter((t) => !t.isDeleted && t.column === 'workout' && t.startDate);
      const previousDates = await shiftWorkoutTaskSchedules(workoutTasks, 1, exercisesList);
      showToast('Workout schedule shifted forward by 1 day', {
        onUndo: async () => {
          await restoreWorkoutScheduleDates(previousDates);
        },
      });
    } catch (err) {
      console.error('Error shifting workout schedule:', err);
      showToast('Failed to shift workout schedule.', { type: 'error' });
    }
  };

  const handleComplete = async (taskId) => {
    if (completingIdsRef.current.has(taskId)) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (task.column === 'completed') {
      try {
        const nowMs = Date.now();
        const batch = writeBatch(db);
        batch.update(doc(db, 'tasks', taskId), {
          column: task.previousColumn || 'today',
          lastActionAt: nowMs,
          ...(task.completedDate ? { completedDates: arrayRemove(task.completedDate) } : {}),
          completedDate: getPreviousCompletedDate(task, task.completedDate),
          ...(task.taskType === 'routine' ? { routineNextIndex: null } : {}),
        });
        if (task.parentId) {
          batch.update(doc(db, 'tasks', task.parentId), { lastActionAt: nowMs });
        }
        await batch.commit();
        if (!task.parentId) {
          showToast(`Restored "${task.content}"`);
        }
      } catch (err) {
        console.error('Failed to restore task:', err);
        showToast("Couldn't restore task. Check your connection.", { type: 'error' });
      }
      return;
    }

    if (task.column === 'workout') {
      openWorkoutLogForTask(task, formatLocalDate(new Date()));
      return;
    }
    if (task.column === 'habit') {
      openHabitLogModal(task, { hours: '', date: currentDate, markComplete: true, editIndex: null });
      return;
    }

    completingIdsRef.current.add(taskId);
    setCompletingTaskId(taskId);
    triggerHaptic('success');

    setTimeout(async () => {
      try {
        const nowMs = Date.now();
        const todayStr = formatLocalDate(new Date());
        const nextReminderAt = getNextReminderAt(task, todayStr);
        const existingCompletedDates = Array.isArray(task.completedDates)
          ? task.completedDates.filter((d) => typeof d === 'string' && d)
          : [];
        const nextCompletedDates = existingCompletedDates.includes(todayStr)
          ? existingCompletedDates
          : [...existingCompletedDates, todayStr];
        const completionPayload = {
          column: 'completed',
          previousColumn: task.column,
          completedDate: todayStr,
          completedDates: nextCompletedDates,
          reminderAt: nextReminderAt,
          lastActionAt: nowMs,
          ...(task.taskType === 'routine'
            ? {
                routineNextIndex: getNextRoutineIndex(
                  task.routineIndex,
                  normalizeRoutineLists(task.routineLists).length
                ),
              }
            : {}),
        };
        const hasValidParent = Boolean(task.parentId && tasks.some((p) => p.id === task.parentId));
        const commitCompletion = async (payload) => {
          if (hasValidParent) {
            const batch = writeBatch(db);
            batch.update(doc(db, 'tasks', taskId), payload);
            batch.update(doc(db, 'tasks', task.parentId), { lastActionAt: nowMs });
            await batch.commit();
          } else {
            await updateDoc(doc(db, 'tasks', taskId), payload);
          }
        };
        let usedFallbackWithoutCompletedDates = false;
        try {
          await commitCompletion(completionPayload);
        } catch (primaryErr) {
          if (primaryErr?.code === 'permission-denied') {
            const { completedDates: _omitted, ...fallbackPayload } = completionPayload;
            try {
              await commitCompletion(fallbackPayload);
              usedFallbackWithoutCompletedDates = true;
            } catch (fallbackErr) {
              if (fallbackErr?.code === 'permission-denied') {
                await commitCompletion({
                  column: 'completed',
                  lastActionAt: nowMs,
                });
                usedFallbackWithoutCompletedDates = true;
              } else {
                throw fallbackErr;
              }
            }
          } else {
            throw primaryErr;
          }
        }
        if (!task.parentId) {
          showToast(`Completed "${task.content}"`, {
            onUndo: async () => {
              await updateDoc(doc(db, 'tasks', taskId), {
                column: task.column,
                lastActionAt: Date.now(),
                ...(!usedFallbackWithoutCompletedDates ? { completedDates: arrayRemove(todayStr) } : {}),
                completedDate: task.completedDate ?? null,
                reminderAt: task.reminderAt ?? null,
                ...(task.taskType === 'routine' ? { routineNextIndex: task.routineNextIndex ?? null } : {}),
              });
            },
          });
        }
        try {
          const awardRes = await awardUserXP(user.uid, 'task_complete', 10, taskId, {
            dedupeTaskId: true,
          });
          // Subtasks don't count toward the "complete N tasks" daily challenge.
          if (awardRes?.awarded !== false && !task.parentId) {
            await incrementDailyChallenge(user.uid);
          }
          await updateStreak(user.uid);
        } catch (rewardErr) {
          console.warn('Rewards update skipped after task completion:', rewardErr);
        }
      } catch (err) {
        console.error('Failed to complete task:', err);
        const detail = err?.code ? ` (${err.code})` : '';
        showToast(`Couldn't complete task${detail}. Check your connection.`, { type: 'error' });
      } finally {
        completingIdsRef.current.delete(taskId);
        setCompletingTaskId((curr) => (curr === taskId ? null : curr));
      }
    }, TASK_COMPLETE_ANIMATION_MS);
  };

  // When a repeating task's occurrence is skipped, move a due reminder to the next occurrence.
  const getSkipReminderUpdate = (task, datesToSkip) => {
    if (!task.reminderAt || !task.frequency || task.frequency === 'One Time') return {};
    const afterSkip = {
      ...task,
      skippedDates: [...(task.skippedDates || []), ...datesToSkip],
    };
    return { reminderAt: getNextReminderAt(afterSkip, currentDate) };
  };

  const handleSkipTask = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const pendingDates = getPendingScheduledDates(task, todayDate);
    const datesToSkip = pendingDates.length > 0 ? pendingDates : [currentDate];

    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        skippedDates: arrayUnion(...datesToSkip),
        ...getSkipReminderUpdate(task, datesToSkip),
        lastActionAt: Date.now(),
      });
      showToast(`Skipped "${task.content}"`, {
        onUndo: async () => {
          await updateDoc(doc(db, 'tasks', taskId), {
            skippedDates: arrayRemove(...datesToSkip),
            ...(task.reminderAt ? { reminderAt: task.reminderAt } : {}),
            lastActionAt: Date.now(),
          });
        },
      });
    } catch (err) {
      console.error('Failed to skip task:', err);
      showToast("Couldn't skip task. Check your connection.", { type: 'error' });
    }
  };

  const closeWorkoutLogModal = () => {
    setWorkoutLogTask(null);
    setWorkoutLogDate(null);
    setEditingWorkoutLogIndex(null);
    setWorkoutDraftRestored(false);
    setWorkoutSets([{ weight: '', reps: '', done: false, warmup: false }]);
    setWorkoutStartedAt(null);
  };

  const openWorkoutLogForTask = (task, dateStr) => {
    if (!task) return;
    const targetDate = dateStr || formatLocalDate(new Date());
    const savedDraft = loadWorkoutDraft(task.id, targetDate);
    setWorkoutLogTask(task);
    setWorkoutLogDate(targetDate);
    setEditingWorkoutLogIndex(null);
    // Only live workouts (today) are timed; logs added for past days have no timing.
    // Reopening keeps the original start only if a set was already ticked (not just a peek).
    const draftStartedAt = savedDraft?.some((set) => set.done)
      ? getWorkoutDraftStartedAt(task.id, targetDate)
      : null;
    setWorkoutStartedAt(
      targetDate === formatLocalDate(new Date()) ? draftStartedAt || Date.now() : null
    );
    if (savedDraft?.length) {
      setWorkoutDraftRestored(true);
      setWorkoutSets(savedDraft);
      return;
    }
    const prevLog = getLastExerciseLog(task.content, tasks, {
      beforeDate: targetDate,
      exerciseId: task.exerciseId,
    });
    setWorkoutDraftRestored(false);
    setWorkoutSets(
      prevLog?.setsData?.length
        ? prevLog.setsData.map((s) => ({
            weight: s.weight ?? '',
            reps: s.reps ?? '',
            done: false,
            warmup: Boolean(s.warmup),
          }))
        : [{ weight: '', reps: '', done: false, warmup: false }]
    );
  };

  const handleOpenLogForDate = (task, dateStr) => {
    openWorkoutLogForTask(task, dateStr);
  };

  const handleOpenEditWorkoutLog = ({ task, log, logIndex }) => {
    setWorkoutLogTask(task);
    setWorkoutLogDate(log?.date || currentDate);
    setEditingWorkoutLogIndex(logIndex);
    setWorkoutDraftRestored(false);
    setWorkoutStartedAt(null);
    const initialSets =
      Array.isArray(log?.setsData) && log.setsData.length > 0
        ? log.setsData.map((s) => ({
            weight: s.weight ?? '',
            reps: s.reps ?? '',
            done: false,
            warmup: Boolean(s.warmup),
          }))
        : [{ weight: '', reps: '', done: false, warmup: false }];
    setWorkoutSets(initialSets);
  };

  const handleDeleteWorkoutLog = async () => {
    if (!workoutLogTask || editingWorkoutLogIndex === null) return;
    if (!window.confirm(`Delete this workout log from ${workoutLogDate}?`)) return;

    const existingLogs = [...getWorkoutLogs(workoutLogTask)];
    existingLogs.splice(editingWorkoutLogIndex, 1);

    const latestMetrics =
      existingLogs.length > 0
        ? existingLogs.reduce((latest, entry) => ((entry.date || '') >= (latest.date || '') ? entry : latest))
        : null;

    const todayStr = formatLocalDate(new Date());
    const stillHasTodayLog = existingLogs.some((entry) => entry.date === todayStr);
    const shouldRestoreColumn =
      workoutLogDate === todayStr && !stillHasTodayLog && workoutLogTask.column === 'completed';

    await updateDoc(doc(db, 'tasks', workoutLogTask.id), {
      workoutLogs: existingLogs,
      workoutMetrics: latestMetrics,
      lastActionAt: Date.now(),
      ...(shouldRestoreColumn
        ? {
            column: workoutLogTask.previousColumn || 'workout',
            completedDate: latestMetrics?.date || null,
          }
        : {}),
    });

    closeWorkoutLogModal();
  };

  const saveWorkoutLogAndComplete = async (e, { nextTask = null } = {}) => {
    if (e?.preventDefault) e.preventDefault();
    if (!workoutLogTask) return;

    const hasValidReps = (workoutSets || []).slice(0, 50).some((s) => Number(s?.reps) > 0);
    if (!hasValidReps) {
      showToast('Enter reps for at least one set before saving.', { type: 'error' });
      return;
    }

    const todayStr = formatLocalDate(new Date());
    const targetDateStr = workoutLogDate || todayStr;
    const existingWorkoutLogs = [...getWorkoutLogs(workoutLogTask)];
    const completedTaskId = workoutLogTask.id;
    const isEditingLog = editingWorkoutLogIndex !== null;
    // Timed from when this log was opened to now (saving = marking it complete).
    const builtLog = buildTimedWorkoutLog(targetDateStr, workoutSets, {
      startedAt: isEditingLog ? null : workoutStartedAt,
      finishedAt: isEditingLog ? null : Date.now(),
    });
    const updatedLog = isEditingLog
      ? keepLogTiming(existingWorkoutLogs[editingWorkoutLogIndex], builtLog)
      : builtLog;

    if (isEditingLog) {
      existingWorkoutLogs[editingWorkoutLogIndex] = updatedLog;
      const latestMetrics = existingWorkoutLogs.reduce((latest, entry) =>
        (entry.date || '') >= (latest.date || '') ? entry : latest
      );

      await updateDoc(doc(db, 'tasks', completedTaskId), {
        workoutMetrics: { date: latestMetrics.date, setsData: latestMetrics.setsData },
        workoutLogs: existingWorkoutLogs,
        lastActionAt: Date.now(),
      });
      clearWorkoutDraft(completedTaskId, targetDateStr);
      closeWorkoutLogModal();
      return;
    }

    const nextLogs = [...existingWorkoutLogs, updatedLog];
    const latestMetrics = nextLogs.reduce((latest, entry) =>
      (entry.date || '') >= (latest.date || '') ? entry : latest
    );
    const isLoggingToday = targetDateStr === todayStr;

    await updateDoc(doc(db, 'tasks', completedTaskId), {
      ...(isLoggingToday
        ? {
            column: 'completed',
            previousColumn: workoutLogTask.column === 'completed' ? (workoutLogTask.previousColumn || 'workout') : workoutLogTask.column,
            completedDate: todayStr,
            completedDates: arrayUnion(todayStr),
            reminderAt: getNextReminderAt(workoutLogTask, todayStr),
          }
        : {}),
      lastActionAt: Date.now(),
      workoutMetrics: { date: latestMetrics.date, setsData: latestMetrics.setsData },
      workoutLogs: nextLogs,
    });
    clearWorkoutDraft(completedTaskId, targetDateStr);
    triggerHaptic('success');

    if (nextTask) {
      openWorkoutLogForTask(nextTask, targetDateStr);
    } else {
      closeWorkoutLogModal();
    }

    const awardRes = await awardUserXP(user.uid, 'workout_logged', 30, completedTaskId, {
      dedupeTaskId: isLoggingToday,
    });
    if (isLoggingToday) {
      if (awardRes?.awarded !== false) {
        await incrementDailyChallenge(user.uid);
      }
      const streakRes = await updateStreak(user.uid);
      if (streakRes?.freezeEarned) {
        showToast('Workout logged · ❄️ Earned a Streak Freeze!');
      } else if (streakRes?.freezeConsumed) {
        showToast('Workout logged · ❄️ Streak Freeze protected your streak!');
      }
    }
  };

  const historyModalHabitTask = useMemo(
    () => (historyModalHabitTaskId ? tasks.find((t) => t.id === historyModalHabitTaskId) || null : null),
    [historyModalHabitTaskId, tasks]
  );

  const closeHabitLogModal = () => {
    setHabitLogTask(null);
    setLoggedHours('');
    setEditingHabitLogIndex(null);
    setHabitLogDate(currentDate);
    setHabitMarkCompleteToday(true);
  };

  const openHabitLogModal = (
    task,
    { hours = '', date = currentDate, markComplete = false, editIndex = null } = {}
  ) => {
    setHabitLogTask(task);
    setLoggedHours(hours);
    setHabitLogDate(date || currentDate);
    setHabitMarkCompleteToday(markComplete);
    setEditingHabitLogIndex(editIndex);
  };

  const handleFinishFocusSession = (task, minutes) => {
    setActiveFocusTask(null);
    const hrs = Math.max(0.05, Math.round((minutes / 60) * 100) / 100);
    openHabitLogModal(task, {
      hours: String(hrs),
      date: currentDate,
      markComplete: false,
      editIndex: null,
    });
  };

  const handleDeleteHabitLog = async (task, logIndex) => {
    if (!task || logIndex == null) return;
    const existingLogs = [...(task.habitLogs || [])];
    const targetEntry = existingLogs[logIndex];
    if (!targetEntry) return;
    if (!window.confirm(`Delete ${targetEntry.hours}h session on ${targetEntry.date || 'this date'}?`)) return;

    existingLogs.splice(logIndex, 1);
    const todayStr = formatLocalDate(new Date());
    const stillHasTodayLog = existingLogs.some((entry) => entry.date === todayStr);
    const shouldRestoreColumn =
      targetEntry.date === todayStr && !stillHasTodayLog && task.column === 'completed';

    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        habitLogs: existingLogs,
        lastActionAt: Date.now(),
        ...(shouldRestoreColumn
          ? {
              column: task.previousColumn || 'habit',
              completedDate:
                existingLogs.length > 0
                  ? existingLogs.reduce((latest, e) => ((e.date || '') >= (latest.date || '') ? e : latest)).date || null
                  : null,
            }
          : {}),
      });
      if (habitLogTask?.id === task.id && editingHabitLogIndex === logIndex) {
        closeHabitLogModal();
      }
      showToast('Deleted skill session');
    } catch (err) {
      console.error('Failed to delete habit log:', err);
      showToast("Couldn't delete session. Check your connection.", { type: 'error' });
    }
  };

  const saveHabitLogAndComplete = async (e) => {
    e.preventDefault();
    if (!habitLogTask) return;
    const todayStr = formatLocalDate(new Date());
    const targetDateStr = habitLogDate || todayStr;
    const hoursNum = Math.round((parseFloat(loggedHours) || 0) * 100) / 100;
    if (hoursNum <= 0) return;

    const existingLogs = [...(habitLogTask.habitLogs || [])];
    const completedTaskId = habitLogTask.id;

    try {
      if (editingHabitLogIndex !== null) {
        existingLogs[editingHabitLogIndex] = { date: targetDateStr, hours: hoursNum };
        await updateDoc(doc(db, 'tasks', completedTaskId), {
          habitLogs: existingLogs,
          lastActionAt: Date.now(),
        });
        closeHabitLogModal();
        showToast(`Updated session (${hoursNum}h)`);
        return;
      }

      const alreadyLoggedToday = existingLogs.some((entry) => entry.date === todayStr);
      const isLoggingToday = targetDateStr === todayStr;
      const shouldCompleteToday = isLoggingToday && habitMarkCompleteToday;
      const nextLogs = [...existingLogs, { date: targetDateStr, hours: hoursNum }];

      await updateDoc(doc(db, 'tasks', completedTaskId), {
        ...(shouldCompleteToday
          ? {
              column: 'completed',
              previousColumn:
                habitLogTask.column === 'completed'
                  ? habitLogTask.previousColumn || 'habit'
                  : habitLogTask.column,
              completedDate: todayStr,
              completedDates: arrayUnion(todayStr),
              reminderAt: getNextReminderAt(habitLogTask, todayStr),
            }
          : {}),
        lastActionAt: Date.now(),
        habitLogs: nextLogs,
      });

      const xpEarned = Math.max(1, Math.round(hoursNum * 25));
      const skillTitle = habitLogTask.content;
      closeHabitLogModal();

      await awardUserXP(user.uid, 'focus_hours', xpEarned, completedTaskId);
      let streakNote = '';
      if (isLoggingToday) {
        if (!alreadyLoggedToday) {
          await incrementDailyChallenge(user.uid);
        }
        const streakRes = await updateStreak(user.uid);
        if (streakRes?.freezeEarned) {
          streakNote = ' · ❄️ Earned a Streak Freeze!';
        } else if (streakRes?.freezeConsumed) {
          streakNote = ' · ❄️ Streak Freeze saved your streak!';
        }
      }
      showToast(`Logged ${hoursNum}h for "${skillTitle}" (+${xpEarned} XP)${streakNote}`);
    } catch (err) {
      console.error('Failed to save habit log:', err);
      showToast("Couldn't save skill session. Check your connection.", { type: 'error' });
    }
  };

  const handleDeleteTask = async (task) => {
    if (!task) return;

    const isRecurringTask = Boolean(task.frequency && task.frequency !== 'One Time');
    if (isRecurringTask) {
      const deleteCurrentOnly = window.confirm(
        `Delete only the current instance of "${task.content}"?\n\nOK = current instance only\nCancel = delete the whole repeating task`
      );
      if (deleteCurrentOnly) {
        const pendingDates = getPendingScheduledDates(task, todayDate);
        const datesToSkip = pendingDates.length > 0 ? pendingDates : [currentDate];
        await updateDoc(doc(db, 'tasks', task.id), {
          skippedDates: arrayUnion(...datesToSkip),
        ...getSkipReminderUpdate(task, datesToSkip),
          lastActionAt: Date.now(),
        });
        showToast(`Skipped "${task.content}"`, {
          onUndo: async () => {
            await updateDoc(doc(db, 'tasks', task.id), {
              skippedDates: arrayRemove(...datesToSkip),
            ...(task.reminderAt ? { reminderAt: task.reminderAt } : {}),
              lastActionAt: Date.now(),
            });
          },
        });
        return;
      }
    }

    if (!window.confirm(`Are you sure you want to delete "${task.content}"?`)) return;

    try {
      const deletedIds = await softDeleteTaskWithSubtasks(task.id, tasks);
      const subtaskCount = Math.max(0, deletedIds.length - 1);
      showToast(
        subtaskCount > 0
          ? `Moved "${task.content}" (+${subtaskCount} ${subtaskCount === 1 ? 'subtask' : 'subtasks'}) to Trash`
          : `Moved "${task.content}" to Trash`,
        {
          onUndo: async () => {
            const nowMs = Date.now();
            const batch = writeBatch(db);
            deletedIds.forEach((id) => {
              batch.update(doc(db, 'tasks', id), { isDeleted: false, lastActionAt: nowMs });
            });
            await batch.commit();
          },
        }
      );
    } catch (err) {
      console.error('Failed to delete task:', err);
      showToast("Couldn't delete task. Check your connection.", { type: 'error' });
    }
  };

  const handleRestoreFromTrash = async (task) => {
    try {
      const restoredCount = await restoreTaskWithSubtasks(task, tasks);
      showToast(
        restoredCount > 1
          ? `Restored "${task.content}" and ${restoredCount - 1} ${restoredCount - 1 === 1 ? 'subtask' : 'subtasks'}`
          : `Restored "${task.content}"`
      );
    } catch (err) {
      console.error('Failed to restore from trash:', err);
      showToast("Couldn't restore task. Check your connection.", { type: 'error' });
    }
  };

  const handlePermanentDeleteFromTrash = async (taskId) => {
    try {
      await permanentlyDeleteTaskWithSubtasks(taskId, tasks);
      showToast('Permanently deleted from Trash');
    } catch (err) {
      console.error('Failed to permanently delete task:', err);
      showToast("Couldn't delete task. Check your connection.", { type: 'error' });
    }
  };

  const handleAddMedicineToShoppingList = async (med) => {
    if (!med?.name) return;
    const itemTitle = `${med.name}${med.dosage ? ` (${med.dosage})` : ''}`.trim();
    try {
      await addDoc(collection(db, 'links_and_lists'), {
        title: itemTitle,
        url: '',
        type: 'Shopping List',
        isChecked: false,
        userId: user.uid,
        createdAt: Date.now(),
      });
      showToast(`Added "${itemTitle}" to Shopping List`);
    } catch (err) {
      console.error('Failed to add medicine to shopping list:', err);
      showToast("Couldn't add to Shopping List. Check your connection.", { type: 'error' });
    }
  };

  const handleLaunchTemplate = async (template) => {
    if (!template?.templateName) return;
    const targetCategory = template.category || 'today';
    try {
      await createTaskWithSubtasks(user.uid, {
        title: template.templateName,
        category: targetCategory,
        frequency: template.frequency || 'One Time',
        priority: template.priority || 'Normal',
        remarks: template.remarks || '',
        startDate: currentDate,
        targetHours: targetCategory === 'habit' ? 1 : null,
        workoutType: targetCategory === 'workout' ? 'bodyweight' : null,
        subTasks: template.subTasks || [],
      });
      setActiveTab(targetCategory);
      setCurrentView('board');
      showToast(`Created "${template.templateName}" from template`);
    } catch (err) {
      console.error('Failed to launch template:', err);
      showToast("Couldn't create task from template. Check your connection.", { type: 'error' });
    }
  };

  const handleSaveAsTemplate = async (templatePayload) => {
    if (!templatePayload?.templateName) return;
    try {
      await addDoc(collection(db, 'templates'), {
        ...templatePayload,
        userId: user.uid,
        createdAt: Date.now(),
      });
      showToast(`Saved "${templatePayload.templateName}" as template`);
    } catch (err) {
      console.error('Failed to save template:', err);
      showToast("Couldn't save template. Check your connection.", { type: 'error' });
    }
  };

  const handleAddTask = async (newTaskData) => {
    const { stagedPdfs = [], ...taskPayload } = newTaskData || {};
    let taskId = null;
    try {
      taskId = await createTaskWithSubtasks(user.uid, taskPayload);
    } catch (err) {
      console.error('Failed to create task:', err);
      showToast(err?.message || "Couldn't create task. Check your connection.", { type: 'error' });
      throw err;
    }

    if (stagedPdfs.length > 0 && taskId) {
      try {
        await uploadStagedPdfsToTask(taskId, taskPayload.title, stagedPdfs, []);
        showToast(
          stagedPdfs.length === 1
            ? 'Task created & PDF uploaded to Google Drive'
            : `Task created & ${stagedPdfs.length} PDFs uploaded to Google Drive`
        );
      } catch (err) {
        console.error('Task created, but PDF upload failed:', err);
        showToast(
          err?.message
            ? `Task created, but PDF upload failed: ${err.message}`
            : 'Task created, but PDF upload failed. Use "+ PDF" on the task card to retry.',
          { type: 'error' }
        );
      }
    }
  };

  const handleQuickAddTask = async (parsedTask) => {
    try {
      await createTaskWithSubtasks(user.uid, parsedTask);
      const targetTabTitle = COLUMN_META[parsedTask.category]?.title || 'Today';
      if (parsedTask.explicitDate && parsedTask.startDate > currentDate) {
        showToast(`Added "${parsedTask.title}" for ${parsedTask.startDate}`);
      } else if (parsedTask.category !== activeTab) {
        showToast(`Added "${parsedTask.title}" to ${targetTabTitle}`);
      } else {
        showToast(`Added "${parsedTask.title}"`);
      }
    } catch (err) {
      console.error('Failed to quick-add task:', err);
      showToast("Couldn't create task. Check your connection.", { type: 'error' });
    }
  };

  // Mirror active reminders and today's medicine doses to the Service Worker
  // so Periodic Background Sync can evaluate them when supported.
  useEffect(() => {
    if (!user) return;
    syncRemindersToServiceWorker(tasks, todayDoses, medicineNow);
  }, [user, tasks, todayDoses, medicineNow]);

  // Sync live tasks, medicines, and streak stats to the Android home screen widget
  // when running inside the Capacitor Android app (safe no-op on web/PWA).
  useAndroidWidgetSync({
    user,
    tasks,
    tasksLoaded,
    allActiveRootTasks,
    todayDate,
    currentDate,
    completedTodayCount: completedTodayTasks.length,
    todayTaskTotal,
    todayCompletionPercent,
    dueDoses,
    rewardsData,
    onCompleteTaskFromWidget: handleComplete,
    onWidgetLaunchAction: (launchAction) => {
      const action = launchAction?.action;
      const tab = launchAction?.tab;
      if (action === 'share_watchlist') {
        setPendingShareLink({
          sharedText: launchAction?.sharedText || '',
          sharedSubject: launchAction?.sharedSubject || '',
          url: launchAction?.url || '',
          at: launchAction?.at || Date.now(),
        });
        setCurrentView('watchlist');
        return;
      }
      if (action === 'briefing') {
        setCurrentView('board');
        setIsBriefingOpen(true);
        return;
      }
      if (action === 'medicines') {
        setCurrentView('medicines');
        return;
      }
      if (tab && TAB_KEYS.includes(tab)) {
        setActiveTab(tab);
      }
      setCurrentView('board');
      if (action === 'quickadd') {
        setTaskToEdit(null);
        setIsModalOpen(true);
      }
    },
  });

  // Subscribe to optional Kosh Finance auth and load yesterday's expenditure
  const yesterdayKey = useMemo(() => shiftLocalDate(currentDate, -1), [currentDate]);

  const refreshKoshSummary = async () => {
    setKoshLoading(true);
    setKoshError('');
    try {
      const res = await fetchYesterdayExpenditure(yesterdayKey);
      setKoshSummary(res);
    } catch (err) {
      setKoshError(err?.message || 'Could not load Kosh expenses');
    } finally {
      setKoshLoading(false);
    }
  };

  useEffect(() => {
    return subscribeKoshAuth((u) => {
      setKoshUser(u);
      if (!u) {
        setKoshSummary(null);
      }
    });
  }, []);

  useEffect(() => {
    if (!koshUser) return;
    refreshKoshSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [koshUser?.uid, yesterdayKey]);

  const morningBriefing = useMemo(
    () =>
      computeMorningBriefing({
        tasks,
        exercises: exercisesList,
        medicines,
        medicineLogs,
        watchlist,
        rewards: rewardsData,
        todayKey: currentDate,
        yesterdayKey,
        financeSummary: koshSummary,
      }),
    [tasks, exercisesList, medicines, medicineLogs, watchlist, rewardsData, currentDate, yesterdayKey, koshSummary]
  );

  // Auto-open Daily Briefing once per day on first morning open
  useEffect(() => {
    if (!user || !briefingSettings.morningEnabled) return;
    if (briefingSettings.lastShownDate === currentDate) return;
    if (new Date().getHours() < 4) return;
    const next = { ...briefingSettings, lastShownDate: currentDate };
    setBriefingSettings(next);
    saveBriefingSettings(next);
    setIsBriefingOpen(true);
  }, [user, currentDate, briefingSettings]);

  const handleUpdateBriefingSettings = (next) => {
    setBriefingSettings(next);
    saveBriefingSettings(next);
  };

  // Sync Android AlarmManager schedules for Morning Briefing and Workout Start Reminder
  useEffect(() => {
    if (!isAndroidWidgetAvailable()) return;
    if (briefingSettings.morningEnabled) {
      const triggerAtMs = getNextDailyTriggerMs(briefingSettings.morningTime);
      if (triggerAtMs) {
        scheduleNativeNotification({
          id: 'dayboard_morning_briefing',
          title: '☀ Good Morning — Dayboard Briefing',
          body: buildBriefingNotificationBody(morningBriefing),
          triggerAtMs,
          channelId: 'dayboard_reminders',
          action: 'briefing',
          tab: 'today',
          vibrationMs: 250,
          soundEnabled: true,
        });
      }
    } else {
      cancelNativeNotification('dayboard_morning_briefing');
    }

    if (briefingSettings.workoutEnabled) {
      const workoutTriggerMs = getNextDailyTriggerMs(briefingSettings.workoutTime);
      if (workoutTriggerMs) {
        scheduleNativeNotification({
          id: 'dayboard_workout_start',
          title: '💪 Time to Start Workout',
          body:
            morningBriefing.workoutCount > 0
              ? `${morningBriefing.workoutCount} workout item${morningBriefing.workoutCount === 1 ? '' : 's'} scheduled today — tap to begin!`
              : 'Tap to open your Workout board in Dayboard.',
          triggerAtMs: workoutTriggerMs,
          channelId: 'dayboard_rest_timer',
          action: 'workout',
          tab: 'workout',
          vibrationMs: 400,
          soundEnabled: true,
        });
      }
    } else {
      cancelNativeNotification('dayboard_workout_start');
    }
  }, [briefingSettings, morningBriefing]);

  // Smart Android back-button handler: closes top-most modal/drawer/search first,
  // navigates back to the Today board, and requires a double-press to exit.
  const backStateRef = useRef({});
  const lastBackExitAtRef = useRef(0);
  backStateRef.current = {
    reminderModalTask,
    isAparModalOpen,
    isBriefingOpen,
    historyModalExerciseName,
    analysisWorkoutTask,
    historyModalHabitTaskId,
    workoutLogTask,
    habitLogTask,
    isModalOpen,
    showShortcutsModal,
    showWorkFilters,
    showMobileCalendar,
    isMobileMenuOpen,
    taskSearchQuery,
    allTasksSearchQuery,
    currentView,
    activeTab,
  };

  useEffect(() => {
    return subscribeToAndroidBackButton(() => {
      const s = backStateRef.current;
      if (s.reminderModalTask) {
        setReminderModalTask(null);
        return;
      }
      if (s.isAparModalOpen) {
        setIsAparModalOpen(false);
        return;
      }
      if (s.isBriefingOpen) {
        setIsBriefingOpen(false);
        return;
      }
      if (s.historyModalExerciseName) {
        setHistoryModalExerciseName(null);
        return;
      }
      if (s.analysisWorkoutTask) {
        setAnalysisWorkoutTask(null);
        return;
      }
      if (s.historyModalHabitTaskId) {
        setHistoryModalHabitTaskId(null);
        return;
      }
      if (s.workoutLogTask) {
        closeWorkoutLogModal();
        return;
      }
      if (s.habitLogTask) {
        closeHabitLogModal();
        return;
      }
      if (s.isModalOpen) {
        setIsModalOpen(false);
        setTaskToEdit(null);
        return;
      }
      if (s.showShortcutsModal) {
        setShowShortcutsModal(false);
        return;
      }
      if (s.showWorkFilters) {
        setShowWorkFilters(false);
        return;
      }
      if (s.showMobileCalendar) {
        setShowMobileCalendar(false);
        return;
      }
      if (s.isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        return;
      }
      if (s.taskSearchQuery) {
        setTaskSearchQuery('');
        return;
      }
      if (s.allTasksSearchQuery) {
        setAllTasksSearchQuery('');
        return;
      }
      if (s.currentView !== 'board') {
        setCurrentView('board');
        return;
      }
      if (s.activeTab !== 'today') {
        setActiveTab('today');
        return;
      }

      const nowMs = Date.now();
      if (nowMs - lastBackExitAtRef.current < 2000) {
        exitAndroidApp();
      } else {
        lastBackExitAtRef.current = nowMs;
        showToast('Press back again to exit', { durationMs: 2000 });
      }
    });
  }, []);

  // Execute interactive notification actions (Done / Snooze +1h / Mark taken / Open)
  // received either via Service Worker postMessage or via URL query params on cold launch.
  const executeNotificationAction = async ({ action, data = {} }) => {
    if (action === 'open_medicines' || (action === 'open' && data.kind === 'medicine')) {
      setCurrentView('medicines');
      return true;
    }
    if (data.kind === 'workout_nudge') {
      setCurrentView('board');
      setActiveTab('workout');
      return true;
    }
    if (action === 'done' && data.taskId) {
      const targetTask = tasks.find((t) => t.id === data.taskId);
      if (!targetTask) return false;
      setCurrentView('board');
      await handleComplete(data.taskId);
      return true;
    }
    if (action === 'snooze_60' && data.taskId) {
      const targetTask = tasks.find((t) => t.id === data.taskId);
      if (!targetTask) return false;
      await handleSnoozeReminder(data.taskId, 60);
      showToast(`Snoozed "${targetTask.content}" for 1 hour`);
      return true;
    }
    if (action === 'med_taken' && data.doseId) {
      const targetDose = todayDoses.find((d) => d.id === data.doseId);
      if (!targetDose) return false;
      await markDose(user, targetDose, 'taken');
      showToast(`Marked ${targetDose.medicine.name} as taken`);
      return true;
    }
    setCurrentView('board');
    return true;
  };

  const notifActionHandlerRef = useRef(executeNotificationAction);
  notifActionHandlerRef.current = executeNotificationAction;

  useEffect(() => {
    return subscribeToSwNotificationActions((payload) => {
      notifActionHandlerRef.current(payload).catch((err) =>
        console.error('Notification action failed:', err)
      );
    });
  }, []);

  useEffect(() => {
    const pending = pendingUrlNotifActionRef.current;
    if (!pending || !user) return;
    const needsTasks = pending.action === 'done' || pending.action === 'snooze_60';
    const needsDoses = pending.action === 'med_taken';
    if (needsTasks && tasks.length === 0) return;
    if (needsDoses && todayDoses.length === 0) return;

    pendingUrlNotifActionRef.current = null;
    clearNotificationActionFromUrl();
    notifActionHandlerRef.current(pending).catch((err) =>
      console.error('Cold-launch notification action failed:', err)
    );
  }, [user, tasks, todayDoses]);

  // Global keyboard shortcuts (disabled while typing in inputs or when modals are open).
  useEffect(() => {
    const hasBlockingModal = Boolean(
      isModalOpen ||
        workoutLogTask ||
        habitLogTask ||
        historyModalHabitTaskId ||
        reminderModalTask ||
        isAparModalOpen ||
        historyModalExerciseName ||
        analysisWorkoutTask
    );

    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      const tagName = target?.tagName;
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (hasBlockingModal) return;

      if (e.key === '?') {
        e.preventDefault();
        setShowShortcutsModal((prev) => !prev);
        return;
      }

      if (showShortcutsModal) return;

      if (e.key === '/') {
        e.preventDefault();
        if (currentView !== 'board') {
          setCurrentView('board');
          window.setTimeout(() => searchInputRef.current?.focus(), 0);
        } else {
          searchInputRef.current?.focus();
        }
        return;
      }

      const lowerKey = e.key.toLowerCase();
      if (lowerKey === 'q') {
        e.preventDefault();
        if (currentView !== 'board') {
          setCurrentView('board');
          window.setTimeout(() => quickAddInputRef.current?.focus(), 0);
        } else {
          quickAddInputRef.current?.focus();
        }
        return;
      }

      if (lowerKey === 'n') {
        e.preventDefault();
        setTaskToEdit(null);
        setIsModalOpen(true);
        return;
      }

      const tabIdx = ['1', '2', '3', '4'].indexOf(e.key);
      if (tabIdx !== -1) {
        e.preventDefault();
        setCurrentView('board');
        setActiveTab(TAB_KEYS[tabIdx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentView,
    isModalOpen,
    workoutLogTask,
    habitLogTask,
    historyModalHabitTaskId,
    reminderModalTask,
    isAparModalOpen,
    isBriefingOpen,
    historyModalExerciseName,
    analysisWorkoutTask,
    showShortcutsModal,
  ]);

  const handleUpdateTask = async (taskId, data, subTasks) => {
    const existingTask = tasks.find((task) => task.id === taskId);
    const existingSubtasks = tasks.filter((task) => task.parentId === taskId);
    const { stagedPdfs = [], ...taskData } = data || {};
    try {
      await updateTaskWithSubtasks(
        user.uid,
        taskId,
        existingTask,
        existingSubtasks,
        taskData,
        subTasks,
        exercisesList
      );
    } catch (err) {
      console.error('Failed to update task:', err);
      showToast(err?.message || "Couldn't save task changes. Check your connection.", { type: 'error' });
      throw err;
    }

    if (stagedPdfs.length > 0) {
      try {
        await uploadStagedPdfsToTask(
          taskId,
          taskData.title,
          stagedPdfs,
          existingTask?.attachments || []
        );
        showToast(
          stagedPdfs.length === 1
            ? 'Task updated & PDF uploaded to Google Drive'
            : `Task updated & ${stagedPdfs.length} PDFs uploaded to Google Drive`
        );
      } catch (err) {
        console.error('Task updated, but PDF upload failed:', err);
        showToast(
          err?.message
            ? `Task saved, but PDF upload failed: ${err.message}`
            : 'Task saved, but PDF upload failed. Use "+ PDF" on the task card to retry.',
          { type: 'error' }
        );
      }
    }
  };

  const solarState = useMemo(
    () => getSolarSkyState(medicineNow, { lat: skyPrefs.lat, lon: skyPrefs.lon }),
    [medicineNow, skyPrefs.lat, skyPrefs.lon]
  );

  const isDarkTheme = resolveDarkMode(
    appearancePrefs.themeMode,
    solarState.phase,
    skyPrefs.enabled
  );

  // Keep Android status bar / navigation bar backdrop and icon contrast synced with
  // Light, Dark, and Live Sky phases.
  useEffect(() => {
    if (!isAndroidWidgetAvailable()) return;
    let barBg = isDarkTheme ? '#090E1E' : '#F7F6FF';
    let darkIconsBackdrop = isDarkTheme;

    if (skyPrefs.enabled) {
      if (isDarkTheme || solarState.phase === 'night') {
        barBg = '#141538';
        darkIconsBackdrop = true;
      } else if (solarState.phase === 'dawn') {
        barBg = '#FBE0CE';
      } else if (solarState.phase === 'morning') {
        barBg = '#C5EAFA';
      } else if (solarState.phase === 'midday') {
        barBg = '#C3DBFA';
      } else if (solarState.phase === 'sunset') {
        barBg = '#FCE0BA';
      } else if (solarState.phase === 'dusk') {
        barBg = '#D0CEFA';
      }
    }

    syncAndroidSystemBars({ isDark: darkIconsBackdrop, backgroundColor: barBg });
  }, [isDarkTheme, skyPrefs.enabled, solarState.phase]);

  const boardGlassStyle = useMemo(
    () =>
      getBoardGlassVars(appearancePrefs.columnOpacity, {
        isDark: isDarkTheme,
        accentTheme: appearancePrefs.accentTheme,
      }),
    [appearancePrefs.columnOpacity, isDarkTheme, appearancePrefs.accentTheme]
  );

  const accentPrimary =
    ACCENT_THEMES[appearancePrefs.accentTheme]?.primary || '#6C5CE7';

  const baseActiveTabMeta = COLUMN_META[activeTab] || COLUMN_META.today;
  const activeTabMeta = useMemo(
    () =>
      activeTab === 'today'
        ? { ...baseActiveTabMeta, themeColor: accentPrimary }
        : baseActiveTabMeta,
    [activeTab, baseActiveTabMeta, accentPrimary]
  );

  const ambientDateLabel = useMemo(() => {
    const d = parseLocalDate(currentDate) || new Date();
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }, [currentDate]);

  const userFirstName = useMemo(() => {
    if (!user || user.isAnonymous) return '';
    const first = String(user.displayName || '').trim().split(/\s+/)[0];
    return first || '';
  }, [user]);

  const currentPageBg = ['links', 'projects', 'watchlist', 'habits', 'completed', 'history', 'all', 'trash', 'exercises', 'medicines'].includes(
    currentView
  )
    ? 'bg-[#F4F6F9]'
    : activeTabMeta.pageBg;

  const completedTasksList = useMemo(
    () =>
      tasks
        .filter((t) => !t.isDeleted && !t.parentId && t.column === 'completed')
        .sort(
          (a, b) =>
            (b.completedDate || '').localeCompare(a.completedDate || '') ||
            (b.lastActionAt || 0) - (a.lastActionAt || 0)
        ),
    [tasks]
  );
  const trashedTasksList = useMemo(() => tasks.filter((t) => t.isDeleted), [tasks]);

  const handleEmptyTrash = async () => {
    if (trashedTasksList.length === 0) return;
    if (
      !window.confirm(
        `Permanently delete all ${trashedTasksList.length} item${trashedTasksList.length === 1 ? '' : 's'} in Trash? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await emptyTrashTasks(trashedTasksList);
      showToast(`Emptied ${trashedTasksList.length} item${trashedTasksList.length === 1 ? '' : 's'} from Trash`);
    } catch (err) {
      console.error('Failed to empty trash:', err);
      showToast("Couldn't empty trash. Check your connection.", { type: 'error' });
    }
  };

  const isWorkoutCalendarContext =
    (currentView === 'board' && activeTab === 'workout') || currentView === 'exercises';

  const activeCalendarWidget = isWorkoutCalendarContext ? (
    <WorkoutCalendar
      tasks={tasks}
      currentDate={currentDate}
      onEditTask={(t) => {
        setTaskToEdit(t);
        setIsModalOpen(true);
      }}
      onEditWorkoutLog={handleOpenEditWorkoutLog}
      onLogWorkoutForDate={handleOpenLogForDate}
    />
  ) : (
    <HomeCalendar
      tasks={tasks}
      currentDate={currentDate}
      onEditTask={(t) => {
        setTaskToEdit(t);
        setIsModalOpen(true);
      }}
      onEditWorkoutLog={handleOpenEditWorkoutLog}
    />
  );

  const todayNutrition = useMemo(() => {
    const { entriesByDate, settings } = splitNutritionDocs(nutritionDocs);
    const entry = entriesByDate.get(currentDate) || null;
    const totals = computeDayNutritionTotals(entry);
    return { entry, totals, settings };
  }, [nutritionDocs, currentDate]);

  const handleQuickAddWater = async (deltaMl) => {
    if (!user) return;
    const currentWater = todayNutrition.entry?.waterMl || 0;
    if ((deltaMl > 0 && currentWater >= 20000) || (deltaMl < 0 && currentWater <= 0)) return;
    const payload = buildNutritionEntryDoc(
      user.uid,
      currentDate,
      currentWater + deltaMl,
      todayNutrition.entry?.meals || [],
      todayNutrition.entry?.createdAt ?? null
    );
    try {
      await setDoc(doc(db, 'nutrition_logs', nutritionEntryDocId(user.uid, currentDate)), payload);
    } catch (err) {
      console.error('quick add water failed:', err);
    }
  };

  const navigateView = (nextView) => {
    const target = nextView || 'board';
    if (
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      appearancePrefs.motionMode !== 'off' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    ) {
      document.startViewTransition(() => {
        flushSync(() => setCurrentView(target));
      });
      return;
    }
    setCurrentView(target);
  };

  return (
    <div
      className={`dayboard-root flex min-h-screen relative transition-colors duration-500 ${
        isDarkTheme ? 'theme-dark bg-[#090E1E]' : 'bg-[#F8F9FA]'
      }`}
      style={boardGlassStyle}
      data-motion={appearancePrefs.motionMode}
    >
      <SkyBackdrop
        now={medicineNow}
        skyPrefs={skyPrefs}
        skyBrightness={appearancePrefs.skyBrightness}
        celestialGlow={appearancePrefs.celestialGlow}
        fullWidth
      />

      <Sidebar
        currentView={currentView}
        setCurrentView={navigateView}
        activeTabMeta={activeTabMeta}
        activeTab={activeTab}
        linksAndLists={linksAndLists}
        bodyCheckinDue={bodyCheckin.due}
        watchlistCount={watchlist.filter((i) => i.status !== 'Watched' && i.archived !== true).length}
        onExportExcel={handleExportExcel}
        onImportExcel={handleImportExcel}
        onRemoveDuplicates={handleRemoveDuplicateTasks}
        dueMedicineCount={dueDoses.length}
        user={user}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        skyPrefs={skyPrefs}
        onUpdateSkyPrefs={handleUpdateSkyPrefs}
        appearancePrefs={appearancePrefs}
        onUpdateAppearance={handleUpdateAppearance}
        now={medicineNow}
      />

      <div
        className={`dashboard-shell ${skyPrefs.enabled ? 'sky-active bg-transparent' : currentPageBg} relative flex-1 min-w-0 font-body text-ink antialiased px-3.5 pt-4 pb-20 sm:px-7 sm:pt-7 sm:pb-20 overflow-x-clip`}
      >
        <div className="dashboard-grid relative z-10 max-w-[1440px] mx-auto items-start">
          <SideRails
            currentStreak={rewardsData.currentStreak}
            level={rewardsData.level}
            todayCompletionPercent={todayCompletionPercent}
            completedTodayCount={completedTodayTasks.length}
            todayTaskTotal={todayTaskTotal}
            activeTabTitle={activeTabMeta.title}
            upNextTasks={activeTabTasks}
            dailyQuote={dailyQuote}
            calendarWidget={activeCalendarWidget}
          />

          <main className="dashboard-main min-w-0 w-full">
            <div className="mb-4 flex items-center justify-between gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="relative w-10 h-10 rounded-xl bg-paper border border-line shadow-2xs flex items-center justify-center text-ink-soft hover:text-ink active:scale-95 transition"
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                <Menu className="w-4.5 h-4.5" strokeWidth={2.1} />
                {dueDoses.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-coral text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-paper">
                    {dueDoses.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('board')}
                className="flex items-center gap-1.5 font-sans font-black tracking-wider text-sm text-ink/85 uppercase"
              >
                <span
                  className="w-2 h-2 rounded-full flex-none"
                  style={{ backgroundColor: activeTabMeta.themeColor }}
                />
                <span>Dayboard</span>
              </button>

              <div className="flex items-center gap-1.5">
                <AppearancePopover
                  appearancePrefs={appearancePrefs}
                  onUpdateAppearance={handleUpdateAppearance}
                  skyPrefs={skyPrefs}
                  onUpdateSkyPrefs={handleUpdateSkyPrefs}
                  isDark={isDarkTheme}
                  compact
                />
                <AccountButton
                  user={user}
                  showLabel
                  menuPlacement="bottom-right"
                  skyPrefs={skyPrefs}
                  onUpdateSkyPrefs={handleUpdateSkyPrefs}
                  now={medicineNow}
                  onExportExcel={handleExportExcel}
                  onImportExcel={handleImportExcel}
                  onRemoveDuplicates={handleRemoveDuplicateTasks}
                  className="h-10 rounded-full bg-paper border border-line px-3.5 text-xs font-semibold text-ink-soft hover:text-ink shadow-2xs transition active:scale-95 inline-flex items-center"
                />
              </div>
            </div>

            {(!isOnline || hasPendingWrites) && (
              <div
                role="status"
                aria-live="polite"
                className={`mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-medium ${
                  !isOnline
                    ? 'border-amber/35 bg-amber-soft/70 text-amber-dark'
                    : 'border-violet/25 bg-violet-soft/55 text-violet'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full flex-none ${
                      !isOnline ? 'bg-amber' : 'bg-violet animate-pulse'
                    }`}
                  />
                  <span className="truncate">
                    {!isOnline
                      ? 'Offline mode — changes are saved locally and will sync automatically.'
                      : 'Syncing offline changes…'}
                  </span>
                </span>
                {!isOnline && hasPendingWrites && (
                  <span className="flex-none rounded-full bg-paper/80 px-2 py-0.5 font-mono text-[10px] font-bold">
                    Queued
                  </span>
                )}
              </div>
            )}

            {user?.isAnonymous && !guestBannerDismissed && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/30 bg-amber-soft/60 px-4 py-3">
                <p className="text-xs text-amber-dark font-medium">
                  <span className="font-bold">Guest mode:</span> Your board is only saved in this browser. Sign in with Google to sync across devices.
                </p>
                <div className="flex items-center gap-2 flex-none">
                  <button
                    type="button"
                    disabled={isLinkingGuest}
                    onClick={async () => {
                      setIsLinkingGuest(true);
                      try {
                        await linkOrSignInWithGoogle(user);
                      } finally {
                        setIsLinkingGuest(false);
                      }
                    }}
                    className="rounded-xl bg-violet px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 disabled:opacity-60"
                  >
                    {isLinkingGuest ? 'Connecting...' : 'Sign in with Google'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuestBannerDismissed(true)}
                    className="rounded-xl px-2 py-1.5 text-xs font-semibold text-amber-dark/70 hover:text-amber-dark transition"
                    aria-label="Dismiss guest mode notice"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            <FocusTimerBar
              task={activeFocusTask}
              onFinishAndLog={handleFinishFocusSession}
              onCancel={() => setActiveFocusTask(null)}
            />

            {dueTaskReminders.length > 0 && (
              <div className="mb-5 rounded-2xl border border-violet/25 bg-violet-soft/45 p-4">
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <span className="font-display font-bold text-sm text-ink">
                    🔔 {dueTaskReminders.length} {dueTaskReminders.length === 1 ? 'task reminder' : 'task reminders'} due
                  </span>
                  {notificationPermission === 'default' && (
                    <button
                      type="button"
                      onClick={requestNotificationPermission}
                      className="text-xs font-semibold text-violet hover:underline"
                    >
                      Enable alerts
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {dueTaskReminders.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-paper border border-line rounded-xl px-3.5 py-2.5"
                    >
                      <span className="text-sm text-ink min-w-0 truncate">
                        <span className="font-semibold">{task.content}</span>
                        <span className="text-ink-faint text-xs">
                          {' '}· {formatReminderLabel(task.reminderAt, medicineNow)}
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5 justify-end flex-none">
                        <button
                          type="button"
                          onClick={() => handleSnoozeReminder(task.id, 60)}
                          className="px-2.5 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition"
                        >
                          +1h
                        </button>
                        <button
                          type="button"
                          onClick={() => handleClearReminder(task.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => handleComplete(task.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dueDoses.length > 0 && currentView !== 'medicines' && (
              <div className="mb-5 rounded-2xl border border-coral/25 bg-coral-soft/40 p-4">
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <span className="font-display font-bold text-sm text-ink">
                    💊 {dueDoses.length} {dueDoses.length === 1 ? 'medicine' : 'medicines'} due
                  </span>
                  <button
                    onClick={() => setCurrentView('medicines')}
                    className="text-xs font-semibold text-coral hover:underline"
                  >
                    Open
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {dueDoses.map((dose) => (
                    <div
                      key={dose.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-paper border border-line rounded-xl px-3.5 py-2.5"
                    >
                      <span className="text-sm text-ink min-w-0 sm:truncate">
                        <span className="font-semibold">{dose.medicine.name}</span>
                        {dose.medicine.dosage && <span className="text-ink-soft"> · {dose.medicine.dosage}</span>}
                        <span className="text-ink-faint text-xs"> · {formatTime12(dose.time)}</span>
                      </span>
                      <div className="flex items-center justify-end gap-1.5 flex-none">
                        <button
                          type="button"
                          onClick={() => {
                            snoozeDose(dose.id, 15);
                            showToast(`Snoozed ${dose.medicine.name} for 15m`);
                          }}
                          className="px-2 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition"
                          title="Snooze 15 minutes"
                        >
                          +15m
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            snoozeDose(dose.id, 30);
                            showToast(`Snoozed ${dose.medicine.name} for 30m`);
                          }}
                          className="px-2 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition"
                          title="Snooze 30 minutes"
                        >
                          +30m
                        </button>
                        <button
                          type="button"
                          onClick={() => markDose(user, dose, 'taken')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition"
                        >
                          Mark taken
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentView === 'board' && (
              <>
                {/* Editorial Ambient Greeting Header */}
                <div className="mb-3.5 sm:mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <h1 className="font-display font-extrabold text-lg sm:text-[21px] tracking-tight text-ink leading-tight m-0 truncate">
                      {getAmbientGreeting(medicineNow)}
                      {userFirstName ? `, ${userFirstName}` : ''}
                    </h1>
                    <p className="font-mono text-[11px] text-ink-soft/90 m-0 mt-0.5">
                      {ambientDateLabel}
                      {todayTaskTotal > 0 ? ` · ${completedTodayTasks.length}/${todayTaskTotal} done today` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsBriefingOpen(true)}
                      className="board-glass inline-flex items-center gap-1.5 rounded-full border border-line/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink shadow-2xs hover:border-violet/40 transition cursor-pointer"
                      title="Open Daily Morning Briefing & notification times"
                    >
                      <Sun className="w-3.5 h-3.5 text-amber" strokeWidth={2.2} />
                      <span>Briefing</span>
                    </button>
                    {rewardsData && (
                      <button
                        type="button"
                        onClick={() => setCurrentView('rewards')}
                        className="xl:hidden board-glass inline-flex items-center gap-1.5 rounded-full border border-line/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink shadow-2xs hover:border-violet/40 transition cursor-pointer"
                        title="Open Rewards & Streak"
                      >
                        <Flame className="w-3.5 h-3.5 text-amber" strokeWidth={2.2} />
                        <span>{rewardsData.currentStreak || 0}d</span>
                        <span className="opacity-40">·</span>
                        <span className="text-violet">Lv {rewardsData.level || 1}</span>
                      </button>
                    )}
                    {skyPrefs.enabled && (
                      <span className="board-glass inline-flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-1 font-mono text-[11px] font-semibold text-ink-soft shadow-2xs">
                        {solarState.isDaytime ? (
                          <Sun className="w-3.5 h-3.5 text-amber" strokeWidth={2.2} />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-violet" strokeWidth={2.2} />
                        )}
                        <span className="text-ink">{solarState.phaseLabel}</span>
                        {skyPrefs.label && (
                          <>
                            <span className="opacity-50">·</span>
                            <span className="hidden sm:inline">{skyPrefs.label}</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className="board-glass mb-3.5 sm:mb-5 flex items-center gap-2 rounded-2xl border border-line bg-paper px-3 py-1.5 sm:p-2 shadow-2xs relative z-20">
                  <Search className="w-4 h-4 ml-1 text-ink-faint flex-none" strokeWidth={2} aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={taskSearchQuery}
                    onChange={(e) => setTaskSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        if (taskSearchQuery) setTaskSearchQuery('');
                        e.currentTarget.blur();
                      }
                    }}
                    placeholder="Search tasks, remarks, or subtasks..."
                    aria-label="Search tasks"
                    className="min-w-0 flex-1 bg-transparent px-1 py-1.5 sm:py-2 text-sm text-ink outline-none placeholder:text-ink-faint"
                  />
                  {taskSearchQuery ? (
                    <button
                      type="button"
                      onClick={() => setTaskSearchQuery('')}
                      className="rounded-xl bg-mist px-3 py-1.5 sm:py-2 text-xs font-semibold text-ink-soft transition hover:bg-line hover:text-ink"
                      aria-label="Clear task search"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowShortcutsModal(true)}
                      className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-mist/80 border border-line/70 px-2.5 py-1.5 text-[11px] font-mono text-ink-faint hover:text-ink hover:bg-line/50 transition"
                      title="Keyboard shortcuts (?)"
                      aria-label="View keyboard shortcuts"
                    >
                      <kbd className="font-bold">/</kbd>
                      <span>·</span>
                      <kbd className="font-bold">?</kbd>
                    </button>
                  )}
                  <div className="hidden sm:block">
                    <AppearancePopover
                      appearancePrefs={appearancePrefs}
                      onUpdateAppearance={handleUpdateAppearance}
                      skyPrefs={skyPrefs}
                      onUpdateSkyPrefs={handleUpdateSkyPrefs}
                      isDark={isDarkTheme}
                    />
                  </div>
                </div>

                <div className="board-glass w-full max-w-[840px] mx-auto bg-paper border border-line rounded-2xl p-1 sm:p-1.5 mb-4 sm:mb-7 shadow-2xs">
                  <div className="tab-selector relative grid grid-cols-4 gap-1.5">
                    <span
                      className="tab-slider tab-slider-lively absolute inset-y-0 left-0 rounded-xl shadow-xs pointer-events-none transition-transform duration-[340ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                      style={{
                        '--tab-index': TAB_KEYS.indexOf(activeTab),
                        backgroundColor: activeTabMeta.themeColor,
                        boxShadow: `0 6px 18px -6px ${activeTabMeta.themeColor}80`,
                      }}
                    />
                    {TAB_KEYS.map((tabKey) => {
                      const meta = COLUMN_META[tabKey];
                      const TabIcon = meta.Icon;
                      const isActive = activeTab === tabKey;
                      return (
                        <button
                          key={tabKey}
                          onClick={() => setActiveTab(tabKey)}
                          className={`relative z-10 min-w-0 py-2.5 px-1 sm:py-3 sm:px-4 rounded-xl font-body font-semibold text-xs sm:text-[13.5px] transition-colors duration-200 flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap active:scale-95 cursor-pointer ${
                            isActive ? 'font-bold text-white' : 'text-ink-soft hover:text-ink'
                          }`}
                          aria-pressed={isActive}
                        >
                          {TabIcon && <TabIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-none" strokeWidth={2.2} />}
                          <span>{meta.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="w-full max-w-[840px] mx-auto">
                  <div
                    key={activeTab}
                    className={`board-glass task-column-slide bg-paper border rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm relative ${COLUMN_ACCENT[activeTab]?.body || ''}`}
                  >
                    <div className="flex flex-col gap-3 pb-4 mb-5 sm:pb-6 sm:mb-7 border-b border-line">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display font-extrabold text-xl sm:text-[22px] text-ink truncate">
                          {activeTabMeta.title}
                        </h2>
                        <div className="flex items-center gap-2 flex-none">
                          {(activeTab === 'today' || activeTab === 'workout') && (
                            <button
                              type="button"
                              onClick={() => setShowMobileCalendar((prev) => !prev)}
                              className={`xl:hidden inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full border transition active:scale-95 whitespace-nowrap ${
                                showMobileCalendar
                                  ? 'bg-violet-soft border-violet/30 text-violet'
                                  : 'bg-mist border-line text-ink-soft hover:text-ink'
                              }`}
                              aria-expanded={showMobileCalendar}
                            >
                              <Calendar className="w-3.5 h-3.5" strokeWidth={2.1} />
                              <span>{showMobileCalendar ? 'Hide' : 'Calendar'}</span>
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setTaskToEdit(null);
                              setIsModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-white shadow-sm transition-all duration-200 transform active:scale-90 hover:shadow-md hover:brightness-105 whitespace-nowrap cursor-pointer"
                            style={{ backgroundColor: activeTabMeta.themeColor }}
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            <span>Add task</span>
                          </button>
                        </div>
                      </div>

                      {activeTab === 'workout' && (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            {daysSinceLastWorkout !== 0 && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-mono font-semibold whitespace-nowrap ${
                                  daysSinceLastWorkout === null
                                    ? 'bg-mist text-ink-soft border-line'
                                    : daysSinceLastWorkout === 1
                                      ? 'bg-teal-soft/60 text-teal-dark border-teal/25'
                                      : daysSinceLastWorkout <= 3
                                        ? 'bg-amber-soft/80 text-amber-dark border-amber/30'
                                        : 'bg-coral-soft text-coral border-coral/25'
                                }`}
                              >
                                {daysSinceLastWorkout === null
                                  ? 'No workout logged yet'
                                  : `${daysSinceLastWorkout} ${daysSinceLastWorkout === 1 ? 'day' : 'days'} since last workout`}
                              </span>
                            )}
                            <button
                              onClick={handleShiftWorkoutSchedule}
                              className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1 rounded-full bg-teal-soft text-teal-dark border border-teal/25 hover:bg-teal hover:text-white transition active:scale-95 whitespace-nowrap"
                            >
                              <span>⏩</span>
                              <span className="sm:hidden">Shift +1 day</span>
                              <span className="hidden sm:inline">Shift Workout Schedule by 1 Day</span>
                            </button>
                          </div>
                          <WorkoutSessionBanner
                            currentDate={currentDate}
                            pendingWorkouts={pendingWorkoutsToday}
                            completedWorkoutsToday={completedWorkoutsToday}
                            onStartExercise={(task) => openWorkoutLogForTask(task, currentDate)}
                          />
                        </>
                      )}
                      {(activeTab === 'today' || activeTab === 'work') && showWorkBriefing && (
                        <WorkBriefingCard
                          briefing={workBriefing}
                          onOpenTask={(t) => {
                            setTaskToEdit(t);
                            setIsModalOpen(true);
                          }}
                          onGotReply={handleWaitingGotReply}
                          onDismiss={dismissWorkBriefing}
                          onShowWork={activeTab === 'today' ? () => setActiveTab('work') : undefined}
                        />
                      )}
                      {(activeTab === 'today' || activeTab === 'workout') && showWorkoutRecap && (
                        <WeeklyWorkoutRecap recap={workoutRecap} onDismiss={dismissWorkoutRecap} />
                      )}
                      {(activeTab === 'today' || activeTab === 'workout') && (
                        <WorkoutPushCard
                          streak={workoutStreak}
                          compact={activeTab === 'today'}
                          onStartWorkout={
                            activeTab === 'today'
                              ? () => setActiveTab('workout')
                              : pendingWorkoutsToday[0]
                                ? () => openWorkoutLogForTask(pendingWorkoutsToday[0], currentDate)
                                : undefined
                          }
                          onLogMinimum={handleLogMinimumWorkout}
                        />
                      )}
                      {(activeTab === 'today' || activeTab === 'workout') && (
                        <div className="mb-3 rounded-2xl border border-line bg-mist/45 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-7 h-7 rounded-xl bg-teal-soft text-teal-dark flex items-center justify-center flex-none">
                              <Droplets className="w-3.5 h-3.5" />
                            </span>
                            <div className="text-xs leading-tight min-w-0">
                              <span className="font-bold text-ink tabular-nums">
                                {formatWaterLiters(todayNutrition.totals.waterMl)}
                              </span>
                              <span className="text-ink-faint"> / {formatWaterLiters(todayNutrition.settings.waterGoalMl)}</span>
                              <span className="mx-1.5 text-ink-faint">·</span>
                              <span className="font-semibold text-violet tabular-nums">{todayNutrition.totals.proteinG}g P</span>
                              <span className="mx-1 text-ink-faint">·</span>
                              <span className="text-ink-soft tabular-nums">{todayNutrition.totals.calories} kcal</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickAddWater(250)}
                              className="h-7 px-2.5 rounded-lg bg-teal-soft text-teal-dark hover:bg-teal hover:text-white text-[11px] font-bold transition active:scale-95 cursor-pointer"
                            >
                              +250ml
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickAddWater(500)}
                              className="h-7 px-2.5 rounded-lg bg-teal-soft text-teal-dark hover:bg-teal hover:text-white text-[11px] font-bold transition active:scale-95 cursor-pointer"
                            >
                              +500ml
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                try {
                                  localStorage.setItem(EXERCISES_TAB_KEY, 'nutrition');
                                } catch {}
                                navigateView('exercises');
                              }}
                              className="h-7 px-2.5 rounded-lg bg-paper border border-line text-ink-soft hover:text-ink text-[11px] font-semibold transition cursor-pointer"
                            >
                              Log Meal
                            </button>
                          </div>
                        </div>
                      )}

                      {activeTab === 'work' && (
                        <div className="flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div
                              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-mist p-1 border border-line/80 max-w-full"
                              role="group"
                              aria-label="Sort work tasks"
                            >
                              <span className="hidden sm:inline px-2 text-[11px] font-mono font-semibold uppercase tracking-wide text-ink-faint select-none">
                                Sort
                              </span>
                              {[
                                { id: WORK_SORT_OPTIONS.DEFAULT, label: 'Default' },
                                { id: WORK_SORT_OPTIONS.MOST_DAYS_SINCE_ACTION, label: 'Stale' },
                                { id: WORK_SORT_OPTIONS.DUE_SOONEST, label: 'Due soon' },
                                { id: WORK_SORT_OPTIONS.PRIORITY, label: 'Priority' },
                              ].map((opt) => {
                                const active = workSortBy === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setWorkSortBy(opt.id)}
                                    aria-pressed={active}
                                    className={`px-2.5 py-1 rounded-lg text-[11.5px] sm:text-xs font-semibold transition-all active:scale-95 whitespace-nowrap ${
                                      active
                                        ? opt.id === WORK_SORT_OPTIONS.DEFAULT
                                          ? 'bg-paper text-ink shadow-2xs border border-line/70'
                                          : 'bg-amber-soft text-amber-dark shadow-2xs border border-amber/30'
                                        : 'text-ink-soft hover:text-ink border border-transparent'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-2">
                            {(workAvailableTags.length > 0 || workAvailableOfficers.length > 0 || workTagFilter !== 'all' || workOfficerFilter !== 'all') && (
                              <div ref={workFiltersRef} className="relative">
                                <button
                                  type="button"
                                  onClick={() => setShowWorkFilters((prev) => !prev)}
                                  aria-expanded={showWorkFilters}
                                  aria-haspopup="dialog"
                                  className={`inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1.5 rounded-full border transition active:scale-95 ${
                                    workActiveFilterCount > 0
                                      ? 'bg-officer-soft text-officer-dark border-officer/30'
                                      : 'bg-mist text-ink-soft border-line hover:text-ink'
                                  }`}
                                >
                                  <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2.1} />
                                  <span>Filter</span>
                                  {workActiveFilterCount > 0 && (
                                    <span className="min-w-[16px] h-4 px-1 rounded-full bg-officer text-white text-[10px] font-bold flex items-center justify-center">
                                      {workActiveFilterCount}
                                    </span>
                                  )}
                                </button>
                                {showWorkFilters && (
                                  <div
                                    role="dialog"
                                    aria-label="Filter work tasks"
                                    className="absolute right-0 top-full mt-2 z-40 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-paper p-3 shadow-xl flex flex-col gap-2.5"
                                  >
                                    {workAvailableTags.length > 0 && (
                                      <label className="flex flex-col gap-1 text-[10.5px] font-mono uppercase tracking-wider font-bold text-ink-faint">
                                        Tag
                                        <select
                                          value={workTagFilter}
                                          onChange={(e) => setWorkTagFilter(e.target.value)}
                                          aria-label="Filter work tasks by tag"
                                          className="rounded-xl border border-line bg-mist/60 px-2.5 py-1.5 text-xs font-sans normal-case tracking-normal font-semibold text-ink-soft focus:border-amber focus:outline-none"
                                        >
                                          <option value="all">All tags</option>
                                          {workAvailableTags.map((tag) => (
                                            <option key={tag} value={tag}>#{tag}</option>
                                          ))}
                                        </select>
                                      </label>
                                    )}
                                    {workAvailableOfficers.length > 0 && (
                                      <label className="flex flex-col gap-1 text-[10.5px] font-mono uppercase tracking-wider font-bold text-ink-faint">
                                        Officer
                                        <select
                                          value={workOfficerFilter}
                                          onChange={(e) => setWorkOfficerFilter(e.target.value)}
                                          aria-label="Filter work tasks by linked officer"
                                          className="rounded-xl border border-officer/30 bg-officer-soft/60 px-2.5 py-1.5 text-xs font-sans normal-case tracking-normal font-semibold text-officer-dark focus:border-officer focus:outline-none"
                                        >
                                          <option value="all">All officers</option>
                                          {workAvailableOfficers.map((off) => (
                                            <option key={off.id} value={String(off.id)}>
                                              {off.name}
                                            </option>
                                          ))}
                                        </select>
                                      </label>
                                    )}
                                    <div className="flex items-center justify-between gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setWorkTagFilter('all');
                                          setWorkOfficerFilter('all');
                                        }}
                                        disabled={workActiveFilterCount === 0}
                                        className="rounded-xl bg-mist px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition disabled:opacity-40"
                                      >
                                        Clear filters
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setShowWorkFilters(false)}
                                        className="rounded-xl bg-amber px-3 py-1 text-[11px] font-semibold text-white hover:brightness-105 transition"
                                      >
                                        Done
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => setIsOutstandingExportOpen(true)}
                              className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1.5 rounded-full bg-violet-soft text-violet border border-violet/25 hover:bg-violet hover:text-white transition active:scale-95 whitespace-nowrap cursor-pointer"
                              title="Export all outstanding work tasks with steps and date-wise updates for your manager"
                            >
                              <Briefcase className="w-3.5 h-3.5" strokeWidth={2.1} />
                              <span>Manager Brief</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsAparModalOpen(true)}
                              className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-soft text-amber-dark border border-amber/30 hover:bg-amber hover:text-white transition active:scale-95 whitespace-nowrap cursor-pointer"
                              title="Export Work tasks and remarks for annual self-appraisal"
                            >
                              <FileText className="w-3.5 h-3.5" strokeWidth={2.1} />
                              <span>APAR Report</span>
                            </button>
                            </div>
                          </div>

                        </div>
                      )}
                    </div>

                    {showMobileCalendar && (activeTab === 'today' || activeTab === 'workout') && (
                      <div className="xl:hidden mb-6">
                        {activeCalendarWidget}
                      </div>
                    )}

                    {!taskSearchQuery.trim() && (
                      <QuickAddBar
                        inputRef={quickAddInputRef}
                        activeTab={activeTab}
                        themeColor={activeTabMeta.themeColor}
                        now={medicineNow}
                        onQuickAdd={handleQuickAddTask}
                        onOpenFullModal={() => {
                          setTaskToEdit(null);
                          setIsModalOpen(true);
                        }}
                      />
                    )}

                    <TaskList
                      rootTasks={visibleRootTasks}
                      sectionHeaders={workSectionHeaders}
                      sortedTasks={sortedTasks}
                      expandedTasks={expandedTasks}
                      onTaskClick={(id) => setExpandedTasks((p) => ({ ...p, [id]: !p[id] }))}
                      onComplete={handleComplete}
                      onSkip={handleSkipTask}
                      onDeferToTomorrow={handleDeferToTomorrow}
                      onMoveToToday={handleMoveToToday}
                      onEdit={(t) => {
                        setTaskToEdit(t);
                        setIsModalOpen(true);
                      }}
                      onDelete={handleDeleteTask}
                      onOpenReorder={isWorkCustomView || Boolean(taskSearchQuery.trim()) ? undefined : openReorderPanel}
                      onMoveToTop={isWorkCustomView || Boolean(taskSearchQuery.trim()) ? undefined : handleMoveToTop}
                      onReorderSubtasks={handleReorderSubtasks}
                      onAddSubtask={handleAddInlineSubtask}
                      onOpenHistory={setHistoryModalExerciseName}
                      onOpenAnalysis={setAnalysisWorkoutTask}
                      onStartFocus={setActiveFocusTask}
                      onOpenHabitLog={(t) =>
                        openHabitLogModal(t, { hours: '', date: currentDate, markComplete: false, editIndex: null })
                      }
                      onOpenHabitHistory={(t) => setHistoryModalHabitTaskId(t.id)}
                      activeFocusTaskId={activeFocusTask?.id || null}
                      onTouchTask={handleTouchTask}
                      onAddWorkNote={handleAddWorkNote}
                      onWorkFollowUp={handleWorkFollowUp}
                      onSetWaiting={handleSetWaiting}
                      onWaitingGotReply={handleWaitingGotReply}
                      onWaitingStill={handleWaitingStill}
                      onUploadTaskPdf={handleUploadTaskPdf}
                      onDownloadTaskPdf={handleDownloadTaskPdf}
                      onDeleteTaskPdf={handleDeleteTaskPdf}
                      onAssignOfficer={handleAssignOfficer}
                      officers={officersList}
                      onOpenReminder={setReminderModalTask}
                      onTagClick={
                        activeTab === 'work'
                          ? (tag) => setWorkTagFilter((curr) => (curr === tag ? 'all' : tag))
                          : undefined
                      }
                      onOfficerClick={
                        activeTab === 'work'
                          ? (offId) =>
                              setWorkOfficerFilter((curr) =>
                                String(curr) === String(offId) ? 'all' : String(offId)
                              )
                          : undefined
                      }
                      now={medicineNow}
                      accent={COLUMN_ACCENT[activeTab]}
                      isToday={activeTab === 'today'}
                      activeTab={activeTab}
                      completingTaskId={completingTaskId}
                      showCategoryBadge={Boolean(taskSearchQuery.trim())}
                      searchQuery={taskSearchQuery}
                      onClearSearch={() => setTaskSearchQuery('')}
                      autoExpandParentIds={boardMatchedSubtaskParentIds}
                      isAllDoneToday={
                        activeTab === 'today' &&
                        !taskSearchQuery.trim() &&
                        completedTodayTasks.length > 0 &&
                        todayCompletionPercent === 100
                      }
                      completedTodayCount={completedTodayTasks.length}
                    />
                  </div>
                </div>
              </>
            )}

            <ErrorBoundary variant="inline" onReset={() => setCurrentView('board')}>
              <Suspense fallback={<ViewFallback />}>
              {currentView === 'exercises' && (
                <>
                  <div className="xl:hidden w-full max-w-[840px] mx-auto mb-4">
                    <button
                      type="button"
                      onClick={() => setShowMobileCalendar((prev) => !prev)}
                      className="text-xs font-semibold px-3.5 py-2 rounded-full bg-paper border border-teal/30 text-teal-dark shadow-2xs transition active:scale-95"
                      aria-expanded={showMobileCalendar}
                    >
                      📅 {showMobileCalendar ? 'Hide Workout Calendar' : 'Show Workout Calendar'}
                    </button>
                    {showMobileCalendar && <div className="mt-3">{activeCalendarWidget}</div>}
                  </div>
                  <ExerciseManager
                    user={user}
                    tasks={tasks}
                    exercises={exercisesList}
                    bodyDocs={bodyDocs}
                    nutritionDocs={nutritionDocs}
                    bodyCheckinDue={bodyCheckin.due}
                    onBack={() => navigateView('board')}
                    onOpenAnalysis={setAnalysisWorkoutTask}
                  />
                </>
              )}

              {currentView === 'medicines' && (
                <MedicineManager
                  user={user}
                  medicines={medicines}
                  logs={medicineLogs}
                  now={medicineNow}
                  onBack={() => navigateView('board')}
                  linksAndLists={linksAndLists}
                  onAddToShoppingList={handleAddMedicineToShoppingList}
                />
              )}

              {currentView === 'habits' && (
                <RewardsDashboard
                  tasks={tasks}
                  rewardsData={rewardsData}
                  rewardEvents={rewardEvents}
                  currentDate={currentDate}
                  showLevelUp={showLevelUp}
                  showChallengeConfetti={showChallengeConfetti}
                />
              )}

              {currentView === 'links' && <LinksView user={user} linksAndLists={linksAndLists} />}

              {currentView === 'projects' && (
                <ProjectsView
                  user={user}
                  projects={projects}
                  items={projectItems}
                  loaded={projectsLoaded}
                  openProjectId={openProjectId}
                  onOpenProject={setOpenProjectId}
                  showToast={showToast}
                />
              )}

              {currentView === 'watchlist' && (
                <WatchlistView
                  user={user}
                  watchlist={watchlist}
                  pendingShareLink={pendingShareLink}
                  onConsumeShareLink={() => setPendingShareLink(null)}
                />
              )}

              {currentView === 'templates' && (
                <TemplateManager
                  user={user}
                  onBack={() => navigateView('board')}
                  onLaunchTemplate={handleLaunchTemplate}
                />
              )}
              </Suspense>
            </ErrorBoundary>

            {currentView === 'all' && (
              <div className="w-full max-w-[840px] mx-auto">
                <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
                  <div className="flex items-center gap-3.5 pb-5 mb-5 sm:pb-6 sm:mb-6 border-b border-line">
                    <span className="text-3xl p-2 bg-violet-soft/30 rounded-2xl border border-violet/20">📚</span>
                    <div>
                      <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0">
                        All Tasks Master List
                      </h2>
                      <p className="text-xs text-ink-faint font-mono mt-0.5">
                        {isAllTasksFiltered
                          ? `${allTasksFiltered.length} of ${allOpenRootTasks.length} active tasks shown`
                          : `${allOpenRootTasks.length} total active tasks tracked across categories`}
                      </p>
                    </div>
                  </div>

                  {allActiveRootTasks.length > 0 && (
                    <div className="mb-5 flex flex-col gap-3">
                      <div className="flex items-center gap-2 rounded-2xl border border-line bg-mist/45 px-3 py-1.5">
                        <span className="px-1 text-ink-faint" aria-hidden="true">⌕</span>
                        <input
                          type="search"
                          value={allTasksSearchQuery}
                          onChange={(e) => setAllTasksSearchQuery(e.target.value)}
                          placeholder="Search all tasks, remarks, or subtasks..."
                          aria-label="Search all tasks"
                          className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
                        />
                        {allTasksSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setAllTasksSearchQuery('')}
                            className="rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter all tasks by category">
                        {ALL_TASKS_CATEGORY_FILTERS.map((opt) => {
                          const isActive = allTasksCategoryFilter === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAllTasksCategoryFilter(opt.id)}
                              aria-pressed={isActive}
                              className={`rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 ${
                                isActive
                                  ? 'bg-violet text-white border-violet shadow-2xs'
                                  : 'bg-mist/70 text-ink-soft border-line hover:text-ink'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {allActiveRootTasks.length === 0 ? (
                    <div className="py-24 text-center text-ink-faint font-medium">No tasks recorded yet.</div>
                  ) : allTasksFiltered.length === 0 ? (
                    <div className="py-20 text-center text-ink-faint font-medium text-sm">
                      <p>No active tasks match your current filter.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setAllTasksSearchQuery('');
                          setAllTasksCategoryFilter('all');
                        }}
                        className="mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <TaskList
                      rootTasks={allTasksFiltered}
                      sortedTasks={sortedTasks}
                      expandedTasks={expandedTasks}
                      onTaskClick={(id) => setExpandedTasks((p) => ({ ...p, [id]: !p[id] }))}
                      onComplete={handleComplete}
                      onSkip={handleSkipTask}
                      onDeferToTomorrow={handleDeferToTomorrow}
                      onMoveToToday={handleMoveToToday}
                      onEdit={(t) => {
                        setTaskToEdit(t);
                        setIsModalOpen(true);
                      }}
                      onDelete={handleDeleteTask}
                      onOpenReorder={isAllTasksFiltered ? undefined : openReorderPanel}
                      onMoveToTop={isAllTasksFiltered ? undefined : handleMoveToTop}
                      onReorderSubtasks={handleReorderSubtasks}
                      onAddSubtask={handleAddInlineSubtask}
                      onOpenHistory={setHistoryModalExerciseName}
                      onOpenAnalysis={setAnalysisWorkoutTask}
                      onStartFocus={setActiveFocusTask}
                      onOpenHabitLog={(t) =>
                        openHabitLogModal(t, { hours: '', date: currentDate, markComplete: false, editIndex: null })
                      }
                      onOpenHabitHistory={(t) => setHistoryModalHabitTaskId(t.id)}
                      activeFocusTaskId={activeFocusTask?.id || null}
                      onTouchTask={handleTouchTask}
                      onAddWorkNote={handleAddWorkNote}
                      onWorkFollowUp={handleWorkFollowUp}
                      onSetWaiting={handleSetWaiting}
                      onWaitingGotReply={handleWaitingGotReply}
                      onWaitingStill={handleWaitingStill}
                      onUploadTaskPdf={handleUploadTaskPdf}
                      onDownloadTaskPdf={handleDownloadTaskPdf}
                      onDeleteTaskPdf={handleDeleteTaskPdf}
                      onAssignOfficer={handleAssignOfficer}
                      officers={officersList}
                      onOpenReminder={setReminderModalTask}
                      now={medicineNow}
                      accent={{ cardEdge: 'border-l-violet', freqText: 'text-violet', body: 'border-violet-soft' }}
                      isToday={false}
                      completingTaskId={completingTaskId}
                      showCategoryBadge
                      searchQuery={allTasksSearchQuery}
                      onClearSearch={() => {
                        setAllTasksSearchQuery('');
                        setAllTasksCategoryFilter('all');
                      }}
                      autoExpandParentIds={allTasksMatchedSubtaskParentIds}
                    />
                  )}
                </div>
              </div>
            )}

            {currentView === 'completed' && (
              <CompletedTasksView
                completedTasks={completedTasksList}
                allTasks={sortedTasks}
                columnMeta={COLUMN_META}
                onRestore={handleComplete}
                onDownloadTaskPdf={handleDownloadTaskPdf}
              />
            )}

            {currentView === 'history' && (
              <HistoryView
                allTasks={tasks}
                projects={projects}
                projectItems={projectItems}
                columnMeta={COLUMN_META}
                onOpenProject={(projectId) => {
                  setOpenProjectId(projectId);
                  setCurrentView('projects');
                }}
              />
            )}

            {currentView === 'trash' && (
              <TrashView
                trashedTasks={trashedTasksList}
                onRestore={handleRestoreFromTrash}
                onPermanentDelete={handlePermanentDeleteFromTrash}
                onEmptyTrash={handleEmptyTrash}
              />
            )}
          </main>
        </div>

        <ExerciseHistoryModal
          exerciseName={historyModalExerciseName}
          logs={exerciseHistoryLogs}
          onClose={() => setHistoryModalExerciseName(null)}
        />

        <WorkoutAnalysisModal
          task={analysisWorkoutTask}
          analysis={workoutAnalysis}
          onClose={() => setAnalysisWorkoutTask(null)}
        />

        <WorkoutLogModal
          task={workoutLogTask}
          logDate={workoutLogDate}
          isEditing={editingWorkoutLogIndex !== null}
          lastSessionLog={lastSessionLogForModal}
          exerciseAnalysis={workoutModalAnalysis}
          nextExerciseTask={nextWorkoutTaskForModal}
          draftRestored={workoutDraftRestored}
          workoutSets={workoutSets}
          setWorkoutSets={setWorkoutSets}
          startedAt={workoutStartedAt}
          onSubmit={saveWorkoutLogAndComplete}
          onSaveAndNext={(e, nextTask) => saveWorkoutLogAndComplete(e, { nextTask })}
          onDeleteLog={handleDeleteWorkoutLog}
          onClose={closeWorkoutLogModal}
        />

        <HabitLogModal
          task={habitLogTask}
          logDate={habitLogDate}
          setLogDate={setHabitLogDate}
          loggedHours={loggedHours}
          setLoggedHours={setLoggedHours}
          markCompleteToday={habitMarkCompleteToday}
          setMarkCompleteToday={setHabitMarkCompleteToday}
          isEditing={editingHabitLogIndex !== null}
          todayStr={currentDate}
          onSubmit={saveHabitLogAndComplete}
          onDeleteLog={
            habitLogTask && editingHabitLogIndex !== null
              ? () => handleDeleteHabitLog(habitLogTask, editingHabitLogIndex)
              : null
          }
          onClose={closeHabitLogModal}
        />

        <HabitHistoryModal
          task={historyModalHabitTask}
          onEditLog={(task, entry, index) =>
            openHabitLogModal(task, {
              hours: String(entry.hours ?? ''),
              date: entry.date || currentDate,
              markComplete: false,
              editIndex: index,
            })
          }
          onDeleteLog={handleDeleteHabitLog}
          onAddPastLog={(task) =>
            openHabitLogModal(task, {
              hours: '',
              date: currentDate,
              markComplete: false,
              editIndex: null,
            })
          }
          onClose={() => setHistoryModalHabitTaskId(null)}
        />

        <ReminderModal
          task={reminderModalTask}
          onSave={handleSetReminder}
          onClear={handleClearReminder}
          onClose={() => setReminderModalTask(null)}
          notificationPermission={notificationPermission}
          onRequestNotificationPermission={requestNotificationPermission}
        />

        {isAparModalOpen && (
          <Suspense fallback={null}>
            <AparReportModal
              isOpen={isAparModalOpen}
              onClose={() => setIsAparModalOpen(false)}
              tasks={tasks}
              currentDate={currentDate}
            />
          </Suspense>
        )}

        <Suspense fallback={null}>
          <OutstandingWorkExportModal
            isOpen={isOutstandingExportOpen}
            onClose={() => setIsOutstandingExportOpen(false)}
            tasks={sortedTasks}
            workSortBy={workSortBy}
          />
        </Suspense>

        {isModalOpen && (
          <Suspense fallback={null}>
            <AddTaskModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onAdd={handleAddTask}
              onUpdate={handleUpdateTask}
              onSaveAsTemplate={handleSaveAsTemplate}
              taskToEdit={taskToEdit ? (tasks.find((t) => t.id === taskToEdit.id) || taskToEdit) : null}
              existingSubtasks={taskToEdit ? tasks.filter((t) => t.parentId === taskToEdit.id) : []}
              existingTitles={existingTitles}
              officers={officersList}
              user={user}
              defaultCategory={activeTab}
              driveSettings={driveSettings}
              onDownloadTaskPdf={handleDownloadTaskPdf}
              onDeleteTaskPdf={handleDeleteTaskPdf}
              onSaveDriveClientId={handleSaveDriveClientId}
            />
          </Suspense>
        )}
        {isBriefingOpen && (
          <Suspense fallback={null}>
            <MorningBriefingModal
              isOpen={isBriefingOpen}
              onClose={() => setIsBriefingOpen(false)}
              briefing={morningBriefing}
              settings={briefingSettings}
              onUpdateSettings={handleUpdateBriefingSettings}
              onNavigate={(view, tab) => {
                setIsBriefingOpen(false);
                if (tab) setActiveTab(tab);
                navigateView(view || 'board');
              }}
              koshUser={koshUser}
              koshLoading={koshLoading}
              koshError={koshError}
              onConnectKosh={async () => {
                setKoshLoading(true);
                setKoshError('');
                try {
                  await connectKoshFinance();
                } catch (err) {
                  setKoshError(err?.message || 'Could not connect Kosh account');
                } finally {
                  setKoshLoading(false);
                }
              }}
              onConnectKoshEmail={async (email, password) => {
                setKoshLoading(true);
                setKoshError('');
                try {
                  await connectKoshWithEmail(email, password);
                  return true;
                } catch (err) {
                  setKoshError(err?.message || 'Invalid Kosh email or password');
                  return false;
                } finally {
                  setKoshLoading(false);
                }
              }}
              onDisconnectKosh={() => disconnectKoshFinance()}
              onRefreshKosh={refreshKoshSummary}
            />
          </Suspense>
        )}
        {reorderPanel && (
          <ReorderModal
            title="Reorder tasks"
            note={reorderPanel.items.some((i) => i.group) ? 'Tasks stay within their group.' : ''}
            items={reorderPanel.items}
            initialSelectedId={reorderPanel.selectedId}
            onSave={handleSaveTaskOrder}
            onClose={() => setReorderPanel(null)}
          />
        )}

        <ShortcutsHelpModal
          isOpen={showShortcutsModal}
          onClose={() => setShowShortcutsModal(false)}
        />

        <Toast
          toast={toast}
          onDismiss={dismissToast}
          onUndoError={() => showToast("Couldn't undo action.", { type: 'error' })}
        />
      </div>
    </div>
  );
}
