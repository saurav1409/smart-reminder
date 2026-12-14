import { useMemo, useState } from 'react';
import CountUp from './CountUp';
import { formatLocalDate, parseLocalDate } from '../utils/dateUtils';
import { getDaysSinceLastWorkout, getWorkoutLogs } from '../utils/workoutUtils';
import {
  MAX_STREAK_FREEZES,
  XP_PER_LEVEL,
  buildActivitySeries,
  getEffectiveDailyChallenge,
  getEffectiveDailyXp,
} from '../utils/rewardsUtils';

const getLevelTitle = (lvl) => {
  if (lvl >= 20) return 'Productivity Grandmaster';
  if (lvl >= 15) return 'Elite Taskmaster';
  if (lvl >= 10) return 'Productivity Warrior';
  if (lvl >= 5) return 'Focused Achiever';
  return 'Novice Starter';
};

const MILESTONES = [3, 7, 14, 30, 60, 100];
const getNextMilestone = (currentStreak) => {
  for (const m of MILESTONES) {
    if (currentStreak < m) return m;
  }
  return MILESTONES[MILESTONES.length - 1];
};

const CONFETTI_PIECES = [
  { tx: '-60px', ty: '-50px', rot: '120deg', color: '#F59E0B', delay: 0 },
  { tx: '10px', ty: '-70px', rot: '-90deg', color: '#6C5CE7', delay: 40 },
  { tx: '60px', ty: '-40px', rot: '200deg', color: '#14B8A6', delay: 80 },
  { tx: '-40px', ty: '30px', rot: '-140deg', color: '#EF4444', delay: 60 },
  { tx: '45px', ty: '35px', rot: '160deg', color: '#8B5CF6', delay: 20 },
  { tx: '0px', ty: '-90px', rot: '80deg', color: '#10B981', delay: 100 },
  { tx: '-70px', ty: '5px', rot: '-60deg', color: '#F59E0B', delay: 120 },
  { tx: '70px', ty: '-10px', rot: '40deg', color: '#6C5CE7', delay: 30 },
];

function getPerSessionText(habit, loggedForThis, target) {
  const targetDateValue = habit.targetDate;
  if (!targetDateValue) return 'No deadline';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetDay = new Date(`${targetDateValue}T00:00:00`);
  const remainingDays = Math.max(0, Math.ceil((targetDay - today) / 86400000) + 1);
  const frequency = habit.frequency || 'Daily';

  let sessionCount = 1;
  if (frequency === 'Daily') {
    sessionCount = Math.max(1, remainingDays);
  } else if (frequency === 'Day of Week') {
    const selected = Array.isArray(habit.recurrenceData)
      ? habit.recurrenceData
      : habit.recurrenceData ? [habit.recurrenceData] : [];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const chosen = selected.length ? selected : ['Monday'];
    let count = 0;
    for (let d = new Date(today); d <= targetDay; d.setDate(d.getDate() + 1)) {
      if (chosen.includes(days[d.getDay()])) count += 1;
    }
    sessionCount = Math.max(1, count);
  } else if (frequency === 'Day of Month') {
    const dayOfMonth = parseInt(habit.recurrenceData, 10) || targetDay.getDate();
    let count = 0;
    const cursor = new Date(today);
    while (cursor <= targetDay) {
      if (cursor.getDate() === dayOfMonth) count += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    sessionCount = Math.max(1, count);
  } else if (frequency === 'In X Days') {
    const interval = Math.max(1, parseInt(habit.recurrenceData, 10) || 1);
    sessionCount = Math.max(1, Math.floor(remainingDays / interval) + 1);
  } else {
    sessionCount = Math.max(1, remainingDays);
  }

  const remainingHours = Math.max(target - loggedForThis, 0);
  const perSession = remainingHours / sessionCount;
  const unit =
    frequency === 'Daily' ? '/ day'
      : frequency === 'Day of Week' ? '/ session'
      : frequency === 'Day of Month' ? '/ scheduled day'
      : frequency === 'In X Days' ? '/ interval'
      : '/ session';

  return `${perSession.toFixed(1)} hrs${unit}`;
}

export default function RewardsDashboard({
  tasks,
  rewardsData,
  rewardEvents = [],
  currentDate,
  showLevelUp,
  showChallengeConfetti,
}) {
  const [activityRange, setActivityRange] = useState(7);
  const todayStr = currentDate || formatLocalDate(new Date());
  const daysSinceLastWorkout = useMemo(
    () => getDaysSinceLastWorkout(tasks, parseLocalDate(todayStr) || new Date()),
    [tasks, todayStr]
  );

  const activitySeries = useMemo(
    () => buildActivitySeries(tasks, rewardEvents, todayStr, activityRange),
    [tasks, rewardEvents, todayStr, activityRange]
  );

  const analytics = useMemo(() => {
    const habitTasks = tasks.filter((t) => !t.isDeleted && t.column === 'habit');
    const completedHabitTasks = tasks.filter((t) => !t.isDeleted && t.habitLogs && t.habitLogs.length > 0);
    const completedWorkoutTasks = tasks.filter(
      (t) => !t.isDeleted && ((t.workoutLogs && t.workoutLogs.length > 0) || t.workoutMetrics)
    );
    const allCompletedTasks = tasks.filter((t) => !t.isDeleted && !t.parentId && t.column === 'completed');

    let totalFocusHours = 0;
    completedHabitTasks.forEach((h) => {
      h.habitLogs.forEach((l) => {
        totalFocusHours += Number(l.hours) || 0;
      });
    });

    let totalSetsLogged = 0;
    let heaviestLift = 0;
    let workoutSessions = 0;
    const workoutDates = new Set();

    const exerciseStatsMap = new Map();
    completedWorkoutTasks.forEach((task) => {
      const name = (task.content || '').trim() || 'Workout';
      const existing = exerciseStatsMap.get(name) || {
        name,
        sessions: 0,
        totalSets: 0,
        totalReps: 0,
        maxWeight: 0,
        lastLogged: '',
      };

      getWorkoutLogs(task).forEach((log) => {
        workoutSessions += 1;
        const setsArray = log.setsData || [];
        if (log.date) workoutDates.add(log.date);
        totalSetsLogged += setsArray.length;

        existing.sessions += 1;
        existing.totalSets += setsArray.length;
        existing.totalReps += setsArray.reduce((sum, set) => sum + (parseInt(set.reps, 10) || 0), 0);

        setsArray.forEach((s) => {
          const wVal = parseFloat(s.weight) || 0;
          heaviestLift = Math.max(heaviestLift, wVal);
          existing.maxWeight = Math.max(existing.maxWeight, wVal);
        });

        const logDate = log.date || '';
        if (!existing.lastLogged || (logDate && logDate > existing.lastLogged)) {
          existing.lastLogged = logDate;
        }
      });

      exerciseStatsMap.set(name, existing);
    });

    const exerciseStats = Array.from(exerciseStatsMap.values()).sort(
      (a, b) => b.totalReps - a.totalReps || b.maxWeight - a.maxWeight
    );

    const todayCompletedTasks = allCompletedTasks.filter((t) => t.completedDate === todayStr);
    const todayWorkoutCount = completedWorkoutTasks.reduce(
      (count, w) => count + getWorkoutLogs(w).filter((log) => log.date === todayStr).length,
      0
    );
    const todayFocusLog = completedHabitTasks.reduce(
      (sum, h) =>
        sum +
        (h.habitLogs || [])
          .filter((l) => l.date === todayStr)
          .reduce((acc, l) => acc + (Number(l.hours) || 0), 0),
      0
    );

    return {
      habitTasks,
      allCompletedTasks,
      totalFocusHours,
      totalSetsLogged,
      heaviestLift,
      workoutSessions,
      workoutDays: workoutDates.size,
      exerciseStats,
      todayCompletedTasks,
      todayWorkoutCount,
      todayFocusLog,
    };
  }, [tasks, todayStr]);

  const totalXp = rewardsData.totalXp ?? rewardsData.xp ?? 0;
  const currentLevel = rewardsData.level || 1;
  const currentLevelXP = totalXp % XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - currentLevelXP;
  const progressPct = Math.min(100, Math.round((currentLevelXP / XP_PER_LEVEL) * 100));
  const levelTitle = getLevelTitle(currentLevel);

  const habitStreak = rewardsData.currentStreak || 0;
  const nextMilestone = getNextMilestone(habitStreak);
  const streakRemaining = Math.max(0, nextMilestone - habitStreak);
  const streakPct = nextMilestone > 0 ? Math.min(100, Math.round((habitStreak / nextMilestone) * 100)) : 0;

  const dailyChallenge = getEffectiveDailyChallenge(rewardsData.dailyChallenges, todayStr);
  const challengePct =
    dailyChallenge.target > 0
      ? Math.min(100, Math.round((dailyChallenge.completedCount / dailyChallenge.target) * 100))
      : 0;

  const estimatedTodayXp =
    analytics.todayCompletedTasks.length * 10 +
    analytics.todayWorkoutCount * 30 +
    Math.round(analytics.todayFocusLog * 25) +
    (dailyChallenge.claimed ? 50 : 0);
  const recordedTodayXp = getEffectiveDailyXp(rewardsData, todayStr);
  const todayXpEarned = recordedTodayXp > 0 ? recordedTodayXp : estimatedTodayXp;

  const achievementsList = [
    {
      title: 'First Blood',
      icon: '🏅',
      desc: 'Complete your first task',
      unlocked: analytics.allCompletedTasks.length > 0 || totalXp > 0,
    },
    { title: 'On Fire', icon: '🔥', desc: '7-day streak', unlocked: habitStreak >= 7 },
    { title: 'Beast Mode', icon: '💪', desc: '10 workouts', unlocked: analytics.workoutSessions >= 10 },
    { title: 'Deep Worker', icon: '📚', desc: '50 focus hours', unlocked: analytics.totalFocusHours >= 50 },
    { title: 'Consistency King', icon: '👑', desc: '30-day streak', unlocked: habitStreak >= 30 },
  ];

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-purple-200 rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm relative">
        <div className="flex items-center gap-3.5 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line">
          <span className="text-3xl p-2 bg-purple-100 rounded-2xl border border-purple-200">🎯</span>
          <div>
            <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0">
              Rewards & Analytics Dashboard
            </h2>
            <p className="text-xs text-ink-faint font-mono mt-0.5">
              Track deep work hours, fitness milestones, and skill progression
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-900 to-violet-800 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-md relative overflow-hidden">
          {showLevelUp && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-black/20 animate-level-glow pointer-events-none">
              <span className="animate-level-pop font-display font-black text-3xl sm:text-4xl text-white tracking-widest drop-shadow-[0_0_18px_rgba(236,72,153,0.9)]">
                LEVEL UP!
              </span>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-purple-300 font-bold">
                LEVEL <CountUp value={currentLevel} />
              </span>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white mt-0.5">{levelTitle}</h3>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10">
              <span className="text-2xl streak-flame">🔥</span>
              <div>
                <span className="text-xs font-mono text-purple-200 font-bold block">
                  <CountUp value={habitStreak} /> day streak
                </span>
                <span className="text-[11px] font-mono text-white/80">+{xpToNext} XP to next level</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs font-mono text-purple-200 mb-2">
            <span>XP Progress ({totalXp.toLocaleString()} total)</span>
            <span className="font-bold text-white">
              <CountUp value={currentLevelXP} /> / {XP_PER_LEVEL} XP
            </span>
          </div>
          <div className="w-full bg-white/20 h-3.5 rounded-full overflow-hidden p-0.5">
            <div
              className="xp-fill bg-gradient-to-r from-pink-400 to-purple-400 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-br from-violet-50/60 to-paper border border-violet/20 rounded-3xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-line">
              <h3 className="font-display font-extrabold text-lg text-ink m-0">TODAY</h3>
              <span className="text-xs font-mono font-bold text-violet bg-violet-soft px-3 py-1 rounded-full">
                +<CountUp value={todayXpEarned} /> XP today
              </span>
            </div>
            <div className="flex flex-col gap-3 text-sm font-medium text-ink">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span>✓</span> Completed {analytics.todayCompletedTasks.length} tasks
                </span>
                <span className="font-mono text-xs font-bold text-emerald-600">
                  +{analytics.todayCompletedTasks.length * 10}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span>🏋</span>{' '}
                  {analytics.todayWorkoutCount > 0
                    ? `${analytics.todayWorkoutCount} workout${analytics.todayWorkoutCount > 1 ? 's' : ''} logged`
                    : daysSinceLastWorkout === null
                      ? 'No workout logged yet'
                      : `No workout today (${daysSinceLastWorkout}d since last)`}
                </span>
                <span className="font-mono text-xs font-bold text-teal-dark">
                  {analytics.todayWorkoutCount > 0 ? `+${analytics.todayWorkoutCount * 30}` : '0'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <span>📚</span> {analytics.todayFocusLog}h focused
                </span>
                <span className="font-mono text-xs font-bold text-purple-600">
                  +{Math.round(analytics.todayFocusLog * 25)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50/60 to-paper border border-amber-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
            {showChallengeConfetti && (
              <div className="pointer-events-none absolute inset-0 z-10">
                {CONFETTI_PIECES.map((piece, i) => (
                  <span
                    key={i}
                    className="confetti-piece"
                    style={{
                      '--tx': piece.tx,
                      '--ty': piece.ty,
                      '--rot': piece.rot,
                      backgroundColor: piece.color,
                      animationDelay: `${piece.delay}ms`,
                    }}
                  />
                ))}
              </div>
            )}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-display font-extrabold text-lg text-ink m-0">Daily Challenge</h3>
                <span className="text-xs font-mono font-bold text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
                  +50 XP
                </span>
              </div>
              <p className="text-sm font-medium text-ink-soft mb-3">
                Complete {dailyChallenge.target} tasks
              </p>
            </div>
            <div>
              <div
                className="w-full h-2.5 rounded-full bg-amber-100/90 overflow-hidden mb-2"
                role="progressbar"
                aria-valuenow={challengePct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily challenge progress"
              >
                <div
                  className="xp-fill h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
                  style={{ width: `${challengePct}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-xs font-mono text-ink-faint">
                <span>
                  {dailyChallenge.completedCount}/{dailyChallenge.target} completed
                </span>
                <span className="font-bold text-amber-700">
                  {dailyChallenge.completedCount >= dailyChallenge.target ? 'Completed! 🎉' : 'In Progress'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500/10 via-paper to-amber-500/5 border border-amber-500/30 rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-3xl streak-flame">🔥</span>
                <span className="font-display font-extrabold text-3xl sm:text-4xl text-ink">
                  <CountUp value={habitStreak} />
                </span>
                <span className="font-mono text-xs uppercase tracking-widest font-bold text-amber-600 bg-amber-100 px-3 py-1 rounded-full">
                  Day Streak
                </span>
              </div>
              <p className="text-sm font-medium text-ink-soft">
                {habitStreak === 0
                  ? 'Start your streak by completing a task today!'
                  : `You've completed your routine ${habitStreak} days in a row.`}
              </p>
            </div>
            <div className="bg-paper border border-amber-500/20 px-4 py-3 rounded-2xl text-center shadow-2xs">
              <span className="text-xs font-mono text-amber-700 font-bold block">Next Milestone</span>
              <span className="font-display font-extrabold text-lg text-ink">
                🔥 {nextMilestone}-day milestone
              </span>
            </div>
          </div>

          <div
            className="w-full h-3 rounded-full bg-amber-100/90 overflow-hidden mb-2.5"
            role="progressbar"
            aria-valuenow={streakPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Streak milestone progress"
          >
            <div
              className="xp-fill h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 transition-all duration-500"
              style={{ width: `${streakPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ink-faint">
            <span>{streakRemaining} more days → 🔥 {nextMilestone}-day milestone</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
              <span>❄️</span>
              <span>
                {rewardsData.streakFreezes || 0}/{MAX_STREAK_FREEZES} Streak Freezes
              </span>
            </span>
          </div>
          {rewardsData.lastFreezeUsedDate && (
            <p className="mt-2 text-[11px] font-medium text-sky-700 m-0">
              ❄️ A Streak Freeze automatically protected your streak on {rewardsData.lastFreezeUsedDate}. Earn +1 freeze every 7-day streak.
            </p>
          )}
        </div>

        {/* 7 / 30-Day Activity & XP Chart */}
        <div className="bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display font-extrabold text-lg text-ink m-0 flex items-center gap-2">
                <span>📈</span> Activity &amp; XP Trend
              </h3>
              <p className="text-xs font-mono text-ink-faint mt-0.5 m-0">
                {activitySeries.activeDays}/{activityRange} active days ·{' '}
                {activitySeries.totalXp.toLocaleString()} XP earned
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-mist p-1 border border-line/80 text-xs font-semibold">
              {[7, 30].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setActivityRange(days)}
                  aria-pressed={activityRange === days}
                  className={`px-3 py-1 rounded-lg transition ${
                    activityRange === days
                      ? 'bg-paper text-violet shadow-2xs border border-line/70'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end gap-1 sm:gap-2 h-36 pt-4">
            {activitySeries.points.map((pt, idx) => {
              const heightPct =
                pt.xp > 0 ? Math.max(8, Math.round((pt.xp / activitySeries.maxXp) * 100)) : 4;
              const showLabel =
                activityRange <= 7 || idx === 0 || idx === activitySeries.points.length - 1 || idx % 5 === 0;
              return (
                <div
                  key={pt.date}
                  className="group relative flex-1 min-w-0 h-full flex flex-col items-center justify-end outline-none"
                  tabIndex={0}
                  aria-label={`${pt.date}: ${pt.xp} XP`}
                >
                  <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-mono font-bold text-white opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition z-10 shadow-md">
                    {pt.date}: {pt.xp} XP
                  </div>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        pt.xp > 0
                          ? pt.date === todayStr
                            ? 'bg-gradient-to-t from-violet to-purple-400'
                            : 'bg-violet/70 group-hover:bg-violet'
                          : 'bg-mist border border-line/60'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="mt-1.5 h-3.5 text-[9.5px] font-mono text-ink-faint truncate">
                    {showLabel ? pt.label : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
          <h3 className="font-display font-extrabold text-lg text-ink mb-5 flex items-center gap-2">
            <span>🏆</span> Achievements
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievementsList.map((ach) => (
              <div
                key={ach.title}
                className={`hover-lift border rounded-2xl p-4 flex items-center justify-between transition-all ${
                  ach.unlocked
                    ? 'bg-purple-50/50 border-purple-200 shadow-2xs'
                    : 'bg-mist/30 border-line opacity-70'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl p-2 bg-paper rounded-xl border border-line shadow-2xs">{ach.icon}</span>
                  <div>
                    <h4 className="font-bold text-sm text-ink m-0">{ach.title}</h4>
                    <p className="text-xs text-ink-faint font-medium m-0 mt-0.5">{ach.desc}</p>
                  </div>
                </div>
                <span
                  className={`text-sm font-mono font-bold px-3 py-1 rounded-xl ${
                    ach.unlocked ? 'bg-purple-100 text-purple-700' : 'bg-line/60 text-ink-faint'
                  }`}
                >
                  {ach.unlocked ? '✓' : '🔒'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h3 className="font-display font-extrabold text-lg text-ink m-0 flex items-center gap-2">
              <span>💪</span> Workout Breakdown
            </h3>
            <span className="text-xs font-mono uppercase tracking-wider text-ink-faint">By exercise</span>
          </div>

          {analytics.exerciseStats.length === 0 ? (
            <div className="py-8 text-center text-ink-faint text-sm">No workout data logged yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {analytics.exerciseStats.map((exercise) => (
                <div key={exercise.name} className="hover-lift border border-line rounded-2xl p-4 bg-mist/30 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="font-bold text-sm text-ink truncate">{exercise.name}</h4>
                    <span className="text-[10px] font-mono px-2 py-1 rounded-full bg-teal-soft text-teal-dark">
                      {exercise.sessions}x
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-ink-soft">
                    <div className="flex justify-between">
                      <span>Sets</span>
                      <span className="font-bold text-ink">
                        <CountUp value={exercise.totalSets} />
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Reps</span>
                      <span className="font-bold text-ink">
                        <CountUp value={exercise.totalReps} />
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Best lift</span>
                      <span className="font-bold text-ink">
                        <CountUp value={exercise.maxWeight || 0} /> kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last logged</span>
                      <span className="font-bold text-ink">{exercise.lastLogged || '—'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <div className="hover-lift bg-gradient-to-br from-teal-50 to-paper border border-teal/20 rounded-2xl p-5 shadow-2xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-teal-dark font-semibold block mb-2">
              Workout sessions
            </span>
            <span className="font-display font-extrabold text-3xl text-ink">
              <CountUp value={analytics.workoutSessions} />
            </span>
          </div>

          <div className="hover-lift bg-gradient-to-br from-violet-50 to-paper border border-violet-200 rounded-2xl p-5 shadow-2xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-violet-700 font-semibold block mb-2">
              Best lift
            </span>
            <span className="font-display font-extrabold text-3xl text-ink">
              <CountUp value={analytics.heaviestLift} /> kg
            </span>
          </div>

          <div className="hover-lift bg-gradient-to-br from-blue-50 to-paper border border-blue-200 rounded-2xl p-5 shadow-2xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-blue-600 font-semibold block mb-2">
              Total sets
            </span>
            <span className="font-display font-extrabold text-3xl text-ink">
              <CountUp value={analytics.totalSetsLogged} />
            </span>
          </div>

          <div className="hover-lift bg-gradient-to-br from-amber-50 to-paper border border-amber-200 rounded-2xl p-5 shadow-2xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-700 font-semibold block mb-2">
              Workout days
            </span>
            <span className="font-display font-extrabold text-3xl text-ink">
              <CountUp value={analytics.workoutDays} />
            </span>
          </div>
        </div>

        <h3 className="font-bold text-sm text-ink mb-4">Active Skills & Progress</h3>
        {analytics.habitTasks.length === 0 ? (
          <div className="py-8 text-center bg-mist/40 rounded-2xl border border-dashed border-line mb-8">
            <p className="text-sm text-ink-faint mb-2 font-medium">No skills/habits configured yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 mb-8">
            {analytics.habitTasks.map((habit) => {
              const logs = habit.habitLogs || [];
              const loggedForThis = logs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
              const target = parseFloat(habit.targetHours) || 1;
              const pct = Math.min(100, Math.round((loggedForThis / target) * 100));

              return (
                <div
                  key={habit.id}
                  className="hover-lift bg-paper border border-line rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <span className="font-bold text-base text-ink flex-1">{habit.content}</span>
                  <span className="text-xs font-mono font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-xl">
                    Logged: {logs.length} {logs.length === 1 ? 'Day' : 'Days'}
                  </span>
                  <div className="w-full sm:w-48 flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono text-ink-faint uppercase text-right">
                      {pct}% of {target} hrs
                    </span>
                    <span className="text-[10px] font-mono text-purple-700 text-right">
                      {habit.targetDate ? getPerSessionText(habit, loggedForThis, target) : 'No target date'}
                    </span>
                    <div className="w-full bg-line/60 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="xp-fill bg-purple-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
