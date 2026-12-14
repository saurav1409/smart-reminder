import { db } from "../firebase";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  updateDoc,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore';
import { formatLocalDate } from '../utils/dateUtils';
import {
  computeLevelFromXp,
  computeStreakUpdate,
  hasTaskBeenAwardedToday,
} from '../utils/rewardsUtils';

const buildInitialRewards = (userId, todayStr) => ({
  userId,
  xp: 0,
  level: 1,
  totalXp: 0,
  dailyXp: 0,
  dailyXpDate: todayStr,
  currentStreak: 0,
  longestStreak: 0,
  streakFreezes: 0,
  lastFreezeEarnedStreak: 0,
  lastFreezeUsedDate: null,
  awardedTaskIds: [],
  awardedTaskIdsDate: todayStr,
  lastActivityDate: null,
  achievements: [],
  dailyChallenges: {
    date: todayStr,
    completedCount: 0,
    target: 3,
    claimed: false,
  },
  updatedAt: serverTimestamp(),
});

/**
 * Ensures a user_rewards document exists upon login/startup and syncs derived level.
 */
export async function initializeUserRewards(userId) {
  const rewardRef = doc(db, 'user_rewards', userId);
  const snap = await getDoc(rewardRef);
  const todayStr = formatLocalDate(new Date());

  if (!snap.exists()) {
    const initialData = buildInitialRewards(userId, todayStr);
    await setDoc(rewardRef, initialData);
    return initialData;
  }

  const data = snap.data();
  const computedLevel = computeLevelFromXp(data.totalXp ?? data.xp ?? 0);
  if ((data.level || 1) < computedLevel) {
    await updateDoc(rewardRef, {
      level: computedLevel,
      updatedAt: serverTimestamp(),
    });
    return { ...data, level: computedLevel };
  }
  return data;
}

/**
 * Updates the user's daily streak based on task completion activity (local calendar days),
 * automatically applying or awarding Streak Freezes.
 */
export async function updateStreak(userId) {
  const userRewardRef = doc(db, 'user_rewards', userId);
  const todayStr = formatLocalDate(new Date());

  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    if (!snap.exists()) return { changed: false };

    const data = snap.data();
    const outcome = computeStreakUpdate(data, todayStr);
    if (!outcome.changed) return outcome;

    transaction.update(userRewardRef, {
      ...outcome.patch,
      updatedAt: serverTimestamp(),
    });
    return outcome;
  });
}

/**
 * Records an immutable reward event and updates XP, level, and today's XP atomically.
 * When `dedupeTaskId` is true (used for `task_complete`), each taskId can only earn XP
 * once per local calendar day — preventing complete/undo XP farming.
 */
export async function awardUserXP(
  userId,
  type,
  xpAmount,
  sourceTaskId = null,
  { dedupeTaskId = false } = {}
) {
  const amount = Math.max(0, Math.round(Number(xpAmount) || 0));
  if (amount <= 0) return { awarded: false };

  const todayStr = formatLocalDate(new Date());
  const userRewardRef = doc(db, 'user_rewards', userId);
  const eventRef = doc(collection(db, 'reward_events'));

  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    const existing = snap.exists() ? snap.data() : buildInitialRewards(userId, todayStr);

    if (dedupeTaskId && sourceTaskId && hasTaskBeenAwardedToday(existing, sourceTaskId, todayStr)) {
      return { awarded: false };
    }

    const nextXp = (existing.xp || 0) + amount;
    const nextTotalXp = (existing.totalXp ?? existing.xp ?? 0) + amount;
    const nextLevel = computeLevelFromXp(nextTotalXp);
    const nextDailyXp = (existing.dailyXpDate === todayStr ? (existing.dailyXp || 0) : 0) + amount;

    const currentAwardedIds =
      existing.awardedTaskIdsDate === todayStr && Array.isArray(existing.awardedTaskIds)
        ? existing.awardedTaskIds
        : [];
    const nextAwardedIds =
      dedupeTaskId && sourceTaskId && currentAwardedIds.length < 500
        ? [...currentAwardedIds, sourceTaskId]
        : currentAwardedIds;

    transaction.set(eventRef, {
      userId,
      type,
      xp: amount,
      sourceTaskId: sourceTaskId || null,
      date: todayStr,
      createdAt: serverTimestamp(),
    });

    const patch = {
      xp: nextXp,
      totalXp: nextTotalXp,
      level: nextLevel,
      dailyXp: nextDailyXp,
      dailyXpDate: todayStr,
      ...(dedupeTaskId
        ? { awardedTaskIds: nextAwardedIds, awardedTaskIdsDate: todayStr }
        : {}),
      updatedAt: serverTimestamp(),
    };

    if (snap.exists()) {
      transaction.update(userRewardRef, patch);
    } else {
      transaction.set(userRewardRef, { ...existing, ...patch });
    }
    return { awarded: true };
  });
}

/**
 * Updates daily challenge progress when a task is completed.
 */
export async function incrementDailyChallenge(userId) {
  const userRewardRef = doc(db, 'user_rewards', userId);
  const todayStr = formatLocalDate(new Date());

  const shouldAwardBonus = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    if (!snap.exists()) return false;

    const data = snap.data();
    const existing = data.dailyChallenges;
    let challenges = (!existing || existing.date !== todayStr)
      ? { date: todayStr, completedCount: 0, target: existing?.target || 3, claimed: false }
      : { ...existing };

    if (challenges.completedCount >= challenges.target) return false;

    challenges.completedCount += 1;
    let bonusEarned = false;
    if (challenges.completedCount >= challenges.target && !challenges.claimed) {
      challenges.claimed = true;
      bonusEarned = true;
    }

    transaction.update(userRewardRef, {
      dailyChallenges: challenges,
      updatedAt: serverTimestamp(),
    });
    return bonusEarned;
  });

  if (shouldAwardBonus) {
    await awardUserXP(userId, 'daily_challenge_bonus', 50);
  }
}
