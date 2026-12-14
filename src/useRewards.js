import { useState, useEffect } from 'react';
import { db } from "./firebase";
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { computeLevelFromXp } from './utils/rewardsUtils';

const DEFAULT_REWARDS = {
  xp: 0,
  level: 1,
  totalXp: 0,
  dailyXp: 0,
  dailyXpDate: null,
  currentStreak: 0,
  longestStreak: 0,
  streakFreezes: 0,
  lastFreezeEarnedStreak: 0,
  lastFreezeUsedDate: null,
  achievements: [],
  dailyChallenges: { date: null, completedCount: 0, target: 3, claimed: false }
};

export function useRewards(user) {
  const [rewardsData, setRewardsData] = useState(DEFAULT_REWARDS);
  const [rewardEvents, setRewardEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRewardsData(DEFAULT_REWARDS);
      setRewardEvents([]);
      setLoading(false);
      return;
    }

    const rewardRef = doc(db, 'user_rewards', user.uid);
    const unsubscribe = onSnapshot(rewardRef, (docSnap) => {
      if (docSnap.exists()) {
        const raw = docSnap.data();
        const derivedLevel = computeLevelFromXp(raw.totalXp ?? raw.xp ?? 0);
        setRewardsData({
          ...DEFAULT_REWARDS,
          ...raw,
          level: Math.max(raw.level || 1, derivedLevel),
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching user rewards:", error);
      setLoading(false);
    });

    const unsubEvents = onSnapshot(
      query(collection(db, 'reward_events'), where('userId', '==', user.uid)),
      (snap) => {
        setRewardEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        console.error("Error fetching reward events:", error);
      }
    );

    return () => {
      unsubscribe();
      unsubEvents();
    };
  }, [user]);

  return { rewardsData, rewardEvents, loading };
}
