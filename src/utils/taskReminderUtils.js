import {
  formatLocalDate,
  formatLocalDateTime,
  localDayDiff,
  parseLocalDate,
  parseLocalDateTime,
  shiftLocalDate,
} from './dateUtils.js';

/**
 * Resolves the most recent action timestamp (ms) for a task, falling back cleanly
 * for legacy tasks that predate `lastActionAt`.
 */
export function getLastActionTimestamp(task, subtasks = []) {
  const candidates = [];

  if (Number.isFinite(task?.lastActionAt)) candidates.push(task.lastActionAt);
  if (Number.isFinite(task?.createdAt)) candidates.push(task.createdAt);

  if (task?.completedDate) {
    const parsedCompleted = parseLocalDate(task.completedDate);
    if (parsedCompleted) candidates.push(parsedCompleted.getTime());
  }

  subtasks.forEach((sub) => {
    if (Number.isFinite(sub?.lastActionAt)) candidates.push(sub.lastActionAt);
    if (Number.isFinite(sub?.createdAt)) candidates.push(sub.createdAt);
  });

  if (candidates.length === 0 && task?.startDate) {
    const parsedStart = parseLocalDate(task.startDate);
    if (parsedStart) candidates.push(parsedStart.getTime());
  }

  return candidates.length > 0 ? Math.max(...candidates) : null;
}

/**
 * Number of local calendar days since the last recorded action on a task.
 */
export function getDaysSinceLastAction(task, subtasks = [], now = new Date()) {
  const lastMs = getLastActionTimestamp(task, subtasks);
  return localDayDiff(lastMs, now);
}

/**
 * Finds Work tasks that are High priority or due soon/overdue and have had no
 * recorded action/progress note for at least `staleDays` local calendar days.
 */
export function getStaleWorkTasks(
  workTasks = [],
  allTasks = [],
  todayKey = formatLocalDate(new Date()),
  staleDays = 7
) {
  const dueSoonCutoff = shiftLocalDate(todayKey, 3);
  const refDate = parseLocalDate(todayKey) || new Date();
  const subtasksByParent = new Map();

  for (const item of allTasks) {
    if (!item || !item.parentId || item.isDeleted) continue;
    const list = subtasksByParent.get(item.parentId) || [];
    list.push(item);
    subtasksByParent.set(item.parentId, list);
  }

  return workTasks
    .map((task) => {
      const isHigh = task?.priority === 'High';
      const isDueSoonOrOverdue = Boolean(task?.dueDate && task.dueDate <= dueSoonCutoff);
      if (!isHigh && !isDueSoonOrOverdue) return null;

      const subs = subtasksByParent.get(task.id) || [];
      const daysSinceAction = getDaysSinceLastAction(task, subs, refDate);
      if (daysSinceAction === null || daysSinceAction < staleDays) return null;

      return {
        task,
        daysSinceAction,
        isHigh,
        isDueSoonOrOverdue,
        isOverdue: Boolean(task?.dueDate && task.dueDate < todayKey),
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
      if (a.isDueSoonOrOverdue !== b.isDueSoonOrOverdue) return a.isDueSoonOrOverdue ? -1 : 1;
      if (a.isHigh !== b.isHigh) return a.isHigh ? -1 : 1;
      return b.daysSinceAction - a.daysSinceAction;
    });
}

export const WORK_SORT_OPTIONS = {
  DEFAULT: 'default',
  MOST_DAYS_SINCE_ACTION: 'days_since_action',
  DUE_SOONEST: 'due_soonest',
  PRIORITY: 'priority',
};

const PRIORITY_RANK = { High: 0, Normal: 1, Low: 2 };

/**
 * Normalizes a tag list or comma-separated string into clean, unique lowercase-deduped labels.
 */
export function normalizeTags(input) {
  const rawList = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];
  const seen = new Set();
  const result = [];
  for (const item of rawList) {
    const clean = String(item || '')
      .trim()
      .replace(/^#+/, '')
      .replace(/\s+/g, ' ')
      .slice(0, 40);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= 20) break;
  }
  return result;
}

/**
 * Computes human-friendly due date status relative to `todayStr` (`YYYY-MM-DD`).
 */
export function getDueDateStatus(dueDateStr, todayStr = formatLocalDate(new Date())) {
  if (!dueDateStr || typeof dueDateStr !== 'string') return null;
  const due = parseLocalDate(dueDateStr);
  const today = parseLocalDate(todayStr);
  if (!due || !today) return null;

  const daysDiff = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return { state: 'overdue', daysDiff, label: `Overdue ${overdueDays}d` };
  }
  if (daysDiff === 0) {
    return { state: 'today', daysDiff: 0, label: 'Due today' };
  }
  if (daysDiff === 1) {
    return { state: 'soon', daysDiff: 1, label: 'Due tomorrow' };
  }
  const shortLabel = due.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return {
    state: daysDiff <= 3 ? 'soon' : 'upcoming',
    daysDiff,
    label: `Due ${shortLabel}`,
  };
}

/**
 * Sorts work tasks by default manual order, most days since last action,
 * due soonest (overdue first), or priority (High → Normal → Low).
 * Ties preserve default `order`.
 */
export function sortWorkTasks(
  workTasks,
  allTasks = [],
  sortBy = WORK_SORT_OPTIONS.DEFAULT,
  now = new Date()
) {
  if (sortBy === WORK_SORT_OPTIONS.DUE_SOONEST) {
    return [...workTasks].sort((a, b) => {
      const aDue = a?.dueDate || '';
      const bDue = b?.dueDate || '';
      if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue);
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }

  if (sortBy === WORK_SORT_OPTIONS.PRIORITY) {
    return [...workTasks].sort((a, b) => {
      const aRank = PRIORITY_RANK[a?.priority] ?? PRIORITY_RANK.Normal;
      const bRank = PRIORITY_RANK[b?.priority] ?? PRIORITY_RANK.Normal;
      if (aRank !== bRank) return aRank - bRank;
      const aDue = a?.dueDate || '';
      const bDue = b?.dueDate || '';
      if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue);
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }

  if (sortBy !== WORK_SORT_OPTIONS.MOST_DAYS_SINCE_ACTION) {
    return [...workTasks].sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  const subtasksByParent = new Map();
  allTasks.forEach((task) => {
    if (!task || task.isDeleted || !task.parentId) return;
    const list = subtasksByParent.get(task.parentId);
    if (list) {
      list.push(task);
    } else {
      subtasksByParent.set(task.parentId, [task]);
    }
  });

  const daysById = new Map();
  workTasks.forEach((task) => {
    const subtasks = subtasksByParent.get(task.id) || [];
    daysById.set(task.id, getDaysSinceLastAction(task, subtasks, now));
  });

  return [...workTasks].sort((a, b) => {
    const aDays = daysById.get(a.id);
    const bDays = daysById.get(b.id);
    const aScore = aDays === null || aDays === undefined ? -1 : aDays;
    const bScore = bDays === null || bDays === undefined ? -1 : bDays;
    if (bScore !== aScore) return bScore - aScore;
    return (a.order || 0) - (b.order || 0);
  });
}

export const MAX_REMARKS_LENGTH = 2000;

/**
 * Appends a dated progress note (`[YYYY-MM-DD] ...`) to existing task remarks
 * while enforcing Firestore's 2000-character limit.
 */
export function appendDatedRemark(existingRemarks = '', noteText = '', dateStr = formatLocalDate(new Date())) {
  const cleanNote = String(noteText || '').trim();
  if (!cleanNote) {
    return { ok: false, error: 'Please enter a progress note.' };
  }
  const datedEntry = `[${dateStr}] ${cleanNote}`;
  const cleanExisting = String(existingRemarks || '').trimEnd();
  const combined = cleanExisting ? `${cleanExisting}\n${datedEntry}` : datedEntry;
  if (combined.length > MAX_REMARKS_LENGTH) {
    const overflow = combined.length - MAX_REMARKS_LENGTH;
    return {
      ok: false,
      error: `Remarks exceed the ${MAX_REMARKS_LENGTH}-character limit by ${overflow} character${overflow === 1 ? '' : 's'}.`,
    };
  }
  return { ok: true, value: combined };
}

export const MAX_PROGRESS_NOTE_LENGTH = 1000;
export const MAX_PROGRESS_NOTES = 1000;

/**
 * Builds a dated progress-note entry for the task's `progressNotes` list.
 * Notes live in their own list, so they no longer count against the 2000-char remarks cap.
 */
export function buildProgressNote(noteText = '', dateStr = formatLocalDate(new Date()), nowMs = Date.now(), existingNotes = []) {
  const cleanNote = String(noteText || '').trim();
  if (!cleanNote) {
    return { ok: false, error: 'Please enter a progress note.' };
  }
  if (cleanNote.length > MAX_PROGRESS_NOTE_LENGTH) {
    const overflow = cleanNote.length - MAX_PROGRESS_NOTE_LENGTH;
    return {
      ok: false,
      error: `Note is ${overflow} character${overflow === 1 ? '' : 's'} over the ${MAX_PROGRESS_NOTE_LENGTH}-character limit.`,
    };
  }
  if (Array.isArray(existingNotes) && existingNotes.length >= MAX_PROGRESS_NOTES) {
    return { ok: false, error: `This task already has ${MAX_PROGRESS_NOTES} progress notes.` };
  }
  return { ok: true, value: { date: dateStr, text: cleanNote, at: nowMs } };
}

/**
 * Returns valid progress notes sorted oldest first (by date, then time added).
 */
export function normalizeProgressNotes(notes) {
  if (!Array.isArray(notes)) return [];
  return notes
    .filter(
      (n) =>
        n &&
        typeof n.text === 'string' &&
        n.text.trim() &&
        typeof n.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(n.date)
    )
    .map((n) => ({ date: n.date, text: n.text.trim(), at: Number(n.at) || 0 }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
}

/**
 * Checks whether a task has an active reminder that is currently due.
 */
export function isTaskReminderDue(task, now = new Date()) {
  if (!task || task.isDeleted || task.column === 'completed' || !task.reminderAt) return false;
  const dueDate = parseLocalDateTime(task.reminderAt);
  if (!dueDate) return false;
  return dueDate.getTime() <= now.getTime();
}

/**
 * Formats a `YYYY-MM-DDTHH:MM` reminder string into a human-friendly label like
 * "Today, 4:30 PM", "Tomorrow, 9:00 AM", or "Dec 8, 2:15 PM".
 */
export function formatReminderLabel(reminderAt, now = new Date()) {
  const dt = parseLocalDateTime(reminderAt);
  if (!dt) return '';

  const timeStr = dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateStr = formatLocalDate(dt);
  const todayStr = formatLocalDate(now);

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatLocalDate(tomorrow);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);

  if (dateStr === todayStr) return `Today, ${timeStr}`;
  if (dateStr === tomorrowStr) return `Tomorrow, ${timeStr}`;
  if (dateStr === yesterdayStr) return `Yesterday, ${timeStr}`;

  const shortDate = dt.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${shortDate}, ${timeStr}`;
}

/**
 * Computes a snoozed local datetime string `YYYY-MM-DDTHH:MM`.
 */
export function buildSnoozeDateTime(minutesFromNow, now = new Date()) {
  const target = new Date(now.getTime() + minutesFromNow * 60_000);
  target.setSeconds(0, 0);
  return formatLocalDateTime(target);
}

export function buildTomorrowMorningDateTime(hour = 9, now = new Date()) {
  const target = new Date(now);
  target.setDate(target.getDate() + 1);
  target.setHours(hour, 0, 0, 0);
  return formatLocalDateTime(target);
}

/**
 * Computes a follow-up local datetime string `YYYY-MM-DDTHH:MM` N days from `now`.
 * Preserves a valid `HH:MM` time when provided (e.g. from an existing reminder),
 * otherwise defaults to 10:00.
 */
export function buildFollowUpReminderAt(days = 3, now = new Date(), preferredTime = '10:00') {
  const rawDays = Number(days);
  const safeDays = Number.isFinite(rawDays) ? Math.max(1, Math.round(rawDays)) : 3;
  const target = new Date(now);
  target.setDate(target.getDate() + safeDays);
  const match = typeof preferredTime === 'string' ? /^([01]\d|2[0-3]):([0-5]\d)$/.exec(preferredTime.trim()) : null;
  const hour = match ? Number(match[1]) : 10;
  const minute = match ? Number(match[2]) : 0;
  target.setHours(hour, minute, 0, 0);
  return formatLocalDateTime(target);
}

export async function showTaskReminderNotification(task, isRepeat = false) {
  const waiting = isWaitingOnReply(task);
  const waitingText = waiting ? getTaskReminderText(task) : null;
  const title = waiting
    ? waitingText.title
    : `🔔 ${isRepeat ? 'Reminder still due: ' : 'Reminder: '}${task.content}`;
  const baseOptions = {
    body: waiting
      ? waitingText.body
      : task.remarks ? task.remarks.slice(0, 120) : `Scheduled for ${formatReminderLabel(task.reminderAt)}`,
    icon: '/icons/icon-192.svg',
    badge: '/icons/icon-192.svg',
    tag: `task-reminder-${task.id}`,
    renotify: true,
    data: {
      kind: 'task',
      taskId: task.id,
      reminderAt: task.reminderAt || null,
    },
  };
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      return await reg.showNotification(title, {
        ...baseOptions,
        actions: [
          { action: 'done', title: '✓ Done' },
          { action: 'snooze_60', title: '⏰ +1h' },
        ],
      });
    }
  } catch {
    // Fall through to Notification constructor
  }
  try {
    new Notification(title, baseOptions);
  } catch {
    // Notifications unsupported in this context
  }
}

// ---------------------------------------------------------------------------
// Work urgency + "waiting on reply"
// ---------------------------------------------------------------------------

const URGENCY_RANK = { overdue: 0, today: 1, soon: 2 };
export const MAX_WAITING_ON_LENGTH = 200;
export const WAITING_CHECK_TIME = '10:00';

/**
 * 'overdue' | 'today' | 'soon' (due within 3 days) for an open task with a due date, else null.
 */
export function getWorkUrgency(task, todayStr = formatLocalDate(new Date())) {
  if (!task || task.isDeleted || task.column === 'completed' || !task.dueDate) return null;
  const status = getDueDateStatus(task.dueDate, todayStr);
  return status && status.state in URGENCY_RANK ? status.state : null;
}

export const isWaitingOnReply = (task) =>
  Boolean(task) && typeof task.waitingOn === 'string' && task.waitingOn.trim() !== '';

/** True once a waiting task's check-back reminder time has arrived. */
export function isWaitingCheckDue(task, now = new Date()) {
  return isWaitingOnReply(task) && isTaskReminderDue(task, now);
}

export function normalizeWaitingOn(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_WAITING_ON_LENGTH);
}

/**
 * Splits work tasks into display sections, keeping the incoming order inside each section:
 * - check: waiting tasks whose check-back time has come ("check your email")
 * - urgent: overdue → due today → due within 3 days (incl. waiting tasks that are overdue/due today)
 * - normal: everything else
 * - waiting: waiting on a reply, check-back not yet due (soonest check first)
 */
export function arrangeWorkTasks(tasks = [], todayStr = formatLocalDate(new Date()), now = new Date()) {
  const check = [];
  const urgent = [];
  const normal = [];
  const waiting = [];
  tasks.forEach((task) => {
    const urgency = getWorkUrgency(task, todayStr);
    if (isWaitingOnReply(task)) {
      if (isTaskReminderDue(task, now)) check.push(task);
      else if (urgency === 'overdue' || urgency === 'today') urgent.push(task);
      else waiting.push(task);
      return;
    }
    if (urgency) urgent.push(task);
    else normal.push(task);
  });
  const rankOf = (t) => URGENCY_RANK[getWorkUrgency(t, todayStr)] ?? 3;
  urgent.sort((a, b) => {
    const diff = rankOf(a) - rankOf(b);
    if (diff !== 0) return diff;
    return String(a.dueDate || '').localeCompare(String(b.dueDate || ''));
  });
  waiting.sort((a, b) => String(a.reminderAt || '9999').localeCompare(String(b.reminderAt || '9999')));
  return { check, urgent, normal, waiting };
}

/** Notification title/body for a task reminder; waiting tasks become "check your email" nudges. */
export function getTaskReminderText(task, now = new Date()) {
  if (isWaitingOnReply(task)) {
    return {
      title: `📧 Check your email: reply from ${task.waitingOn}`,
      body: String(task.content || '').slice(0, 120),
    };
  }
  return {
    title: `Reminder: ${task?.content || 'Task'}`,
    body: task?.remarks
      ? String(task.remarks).slice(0, 120)
      : `Scheduled for ${formatReminderLabel(task?.reminderAt, now)}`,
  };
}

// ---------------------------------------------------------------------------
// Morning work briefing (card at the top of the Work / Today tabs)
// ---------------------------------------------------------------------------

export const WORK_BRIEFING_DISMISS_KEY = 'dayboard_work_briefing_dismissed_v1';

/**
 * What needs attention at the desk today, from open root Work tasks:
 * - replies: waiting-on-reply tasks whose check-back date is today or earlier
 * - overdue: deadline passed (oldest first)
 * - dueToday: deadline is today
 * - soonCount: due in the next 1-3 days (shown as a footnote only)
 * A waiting task appears only under replies, so nothing is listed twice.
 */
export function buildWorkBriefing(tasks = [], todayStr = formatLocalDate(new Date())) {
  const replies = [];
  const overdue = [];
  const dueToday = [];
  let soonCount = 0;
  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId || task.column !== 'work') return;
    if (isWaitingOnReply(task)) {
      const checkDate = typeof task.reminderAt === 'string' ? task.reminderAt.slice(0, 10) : '';
      if (checkDate && checkDate <= todayStr) replies.push(task);
      return;
    }
    const urgency = getWorkUrgency(task, todayStr);
    if (urgency === 'overdue') overdue.push(task);
    else if (urgency === 'today') dueToday.push(task);
    else if (urgency === 'soon') soonCount += 1;
  });
  overdue.sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  replies.sort((a, b) => String(a.reminderAt).localeCompare(String(b.reminderAt)));
  return {
    todayStr,
    replies,
    overdue,
    dueToday,
    soonCount,
    total: replies.length + overdue.length + dueToday.length,
  };
}
