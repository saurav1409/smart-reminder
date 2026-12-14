import { formatLocalDate, parseLocalDate } from './dateUtils.js';

export const XP_PER_LEVEL = 1000;
export const MAX_STREAK_FREEZES = 3;
export const STREAK_FREEZE_MILESTONE_STEP = 7;

export const computeLevelFromXp = (totalXp) => {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0;
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
};

export const getEffectiveDailyChallenge = (dailyChallenges, todayStr) => {
  const target = dailyChallenges?.target || 3;
  if (!dailyChallenges || dailyChallenges.date !== todayStr) {
    return { date: todayStr, completedCount: 0, target, claimed: false };
  }
  return {
    date: dailyChallenges.date,
    completedCount: dailyChallenges.completedCount || 0,
    target,
    claimed: Boolean(dailyChallenges.claimed),
  };
};

export const getEffectiveDailyXp = (rewardsData, todayStr) => {
  if (!rewardsData || rewardsData.dailyXpDate !== todayStr) return 0;
  return rewardsData.dailyXp || 0;
};

/**
 * Computes the next streak & Streak Freeze state for a new activity on `todayStr`.
 * - Same-day activity: no change.
 * - Consecutive day (1-day diff): increments streak.
 * - Missed exactly 1 day (2-day diff) with `streakFreezes > 0`: consumes 1 freeze and keeps streak growing!
 * - Larger gap (or no freeze): resets streak to 1.
 * - Earns +1 Streak Freeze (up to `MAX_STREAK_FREEZES`) at every 7-day milestone (`7, 14, 21...`).
 */
export function computeStreakUpdate(existing = {}, todayStr = formatLocalDate(new Date())) {
  if (existing.lastActivityDate === todayStr) {
    return { changed: false };
  }

  const todayDate = parseLocalDate(todayStr);
  const lastDate = existing.lastActivityDate ? parseLocalDate(existing.lastActivityDate) : null;
  const gapDays =
    todayDate && lastDate
      ? Math.round((todayDate.getTime() - lastDate.getTime()) / 86_400_000)
      : null;

  let streakFreezes = Math.max(0, Math.min(MAX_STREAK_FREEZES, Number(existing.streakFreezes) || 0));
  let lastFreezeEarnedStreak = Number(existing.lastFreezeEarnedStreak) || 0;
  let lastFreezeUsedDate = existing.lastFreezeUsedDate || null;
  let freezeConsumed = false;
  let freezeEarned = false;

  let currentStreak = 1;
  if (gapDays === 1) {
    currentStreak = (existing.currentStreak || 0) + 1;
  } else if (gapDays === 2 && (existing.currentStreak || 0) > 0 && streakFreezes > 0) {
    currentStreak = (existing.currentStreak || 0) + 1;
    streakFreezes -= 1;
    lastFreezeUsedDate = todayStr;
    freezeConsumed = true;
  } else {
    currentStreak = 1;
    // Reset milestone tracker when streak restarts so future 7-day streaks earn freezes again
    lastFreezeEarnedStreak = 0;
  }

  if (
    currentStreak >= STREAK_FREEZE_MILESTONE_STEP &&
    currentStreak % STREAK_FREEZE_MILESTONE_STEP === 0 &&
    currentStreak > lastFreezeEarnedStreak
  ) {
    lastFreezeEarnedStreak = currentStreak;
    if (streakFreezes < MAX_STREAK_FREEZES) {
      streakFreezes += 1;
      freezeEarned = true;
    }
  }

  const longestStreak = Math.max(existing.longestStreak || 0, currentStreak);

  return {
    changed: true,
    freezeConsumed,
    freezeEarned,
    patch: {
      currentStreak,
      longestStreak,
      lastActivityDate: todayStr,
      streakFreezes,
      lastFreezeEarnedStreak,
      lastFreezeUsedDate,
    },
  };
}

/**
 * Checks whether a task ID has already been rewarded on `todayStr` (prevents complete/undo XP farming).
 */
export function hasTaskBeenAwardedToday(rewardsData = {}, taskId, todayStr) {
  if (!rewardsData || !taskId || !todayStr) return false;
  if (rewardsData.awardedTaskIdsDate !== todayStr) return false;
  return Array.isArray(rewardsData.awardedTaskIds) && rewardsData.awardedTaskIds.includes(taskId);
}

/**
 * Builds a daily activity series (`rangeDays` days ending on `todayStr`) combining
 * `reward_events` XP with task/workout/habit logs for the 7/30-day chart.
 */
export function buildActivitySeries(
  tasks = [],
  rewardEvents = [],
  todayStr = formatLocalDate(new Date()),
  rangeDays = 7
) {
  const daysCount = Math.max(1, Number(rangeDays) || 7);
  const end = parseLocalDate(todayStr) || new Date();
  const byDate = new Map();
  const orderedDates = [];

  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const ds = formatLocalDate(d);
    orderedDates.push(ds);
    byDate.set(ds, {
      date: ds,
      label: daysCount <= 7
        ? d.toLocaleDateString(undefined, { weekday: 'short' })
        : ds.slice(5),
      xp: 0,
      tasksCount: 0,
      workoutsCount: 0,
      focusHours: 0,
    });
  }

  rewardEvents.forEach((ev) => {
    const bucket = ev?.date ? byDate.get(ev.date) : null;
    if (bucket) {
      bucket.xp += Number(ev.xp) || 0;
    }
  });

  tasks.forEach((t) => {
    if (!t || t.isDeleted || t.parentId) return;
    const completedSet = new Set(
      [
        ...(Array.isArray(t.completedDates) ? t.completedDates : []),
        ...(t.completedDate ? [t.completedDate] : []),
      ].filter(Boolean)
    );
    completedSet.forEach((ds) => {
      const bucket = byDate.get(ds);
      if (bucket) bucket.tasksCount += 1;
    });

    const wLogs = t.workoutLogs || (t.workoutMetrics ? [t.workoutMetrics] : []);
    wLogs.forEach((log) => {
      const bucket = log?.date ? byDate.get(log.date) : null;
      if (bucket) bucket.workoutsCount += 1;
    });

    (t.habitLogs || []).forEach((log) => {
      const bucket = log?.date ? byDate.get(log.date) : null;
      if (bucket) bucket.focusHours += Number(log.hours) || 0;
    });
  });

  const points = orderedDates.map((ds) => {
    const b = byDate.get(ds);
    const estimatedXp =
      b.tasksCount * 10 + b.workoutsCount * 30 + Math.round(b.focusHours * 25);
    const effectiveXp = b.xp > 0 ? b.xp : estimatedXp;
    return {
      ...b,
      focusHours: Math.round(b.focusHours * 100) / 100,
      xp: effectiveXp,
      active: effectiveXp > 0 || b.tasksCount > 0 || b.workoutsCount > 0 || b.focusHours > 0,
    };
  });

  const totalXp = points.reduce((sum, p) => sum + p.xp, 0);
  const activeDays = points.filter((p) => p.active).length;
  const maxXp = Math.max(...points.map((p) => p.xp), 1);

  return { points, totalXp, activeDays, maxXp };
}
