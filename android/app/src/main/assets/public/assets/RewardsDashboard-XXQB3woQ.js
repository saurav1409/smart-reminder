import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { f as formatLocalDate, q as getDaysSinceLastWorkout, t as parseLocalDate, v as buildActivitySeries, w as getWorkoutLogs, x as getEffectiveDailyChallenge, y as getEffectiveDailyXp, C as CountUp, X as XP_PER_LEVEL, z as MAX_STREAK_FREEZES } from "./index-BsatbKzl.js";
import "./firebase-vendor-DC1CDvxu.js";
const getLevelTitle = (lvl) => {
  if (lvl >= 20) return "Productivity Grandmaster";
  if (lvl >= 15) return "Elite Taskmaster";
  if (lvl >= 10) return "Productivity Warrior";
  if (lvl >= 5) return "Focused Achiever";
  return "Novice Starter";
};
const MILESTONES = [3, 7, 14, 30, 60, 100];
const getNextMilestone = (currentStreak) => {
  for (const m of MILESTONES) {
    if (currentStreak < m) return m;
  }
  return MILESTONES[MILESTONES.length - 1];
};
const CONFETTI_PIECES = [
  { tx: "-60px", ty: "-50px", rot: "120deg", color: "#F59E0B", delay: 0 },
  { tx: "10px", ty: "-70px", rot: "-90deg", color: "#6C5CE7", delay: 40 },
  { tx: "60px", ty: "-40px", rot: "200deg", color: "#14B8A6", delay: 80 },
  { tx: "-40px", ty: "30px", rot: "-140deg", color: "#EF4444", delay: 60 },
  { tx: "45px", ty: "35px", rot: "160deg", color: "#8B5CF6", delay: 20 },
  { tx: "0px", ty: "-90px", rot: "80deg", color: "#10B981", delay: 100 },
  { tx: "-70px", ty: "5px", rot: "-60deg", color: "#F59E0B", delay: 120 },
  { tx: "70px", ty: "-10px", rot: "40deg", color: "#6C5CE7", delay: 30 }
];
function getPerSessionText(habit, loggedForThis, target) {
  const targetDateValue = habit.targetDate;
  if (!targetDateValue) return "No deadline";
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const targetDay = /* @__PURE__ */ new Date(`${targetDateValue}T00:00:00`);
  const remainingDays = Math.max(0, Math.ceil((targetDay - today) / 864e5) + 1);
  const frequency = habit.frequency || "Daily";
  let sessionCount = 1;
  if (frequency === "Daily") {
    sessionCount = Math.max(1, remainingDays);
  } else if (frequency === "Day of Week") {
    const selected = Array.isArray(habit.recurrenceData) ? habit.recurrenceData : habit.recurrenceData ? [habit.recurrenceData] : [];
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const chosen = selected.length ? selected : ["Monday"];
    let count = 0;
    for (let d = new Date(today); d <= targetDay; d.setDate(d.getDate() + 1)) {
      if (chosen.includes(days[d.getDay()])) count += 1;
    }
    sessionCount = Math.max(1, count);
  } else if (frequency === "Day of Month") {
    const dayOfMonth = parseInt(habit.recurrenceData, 10) || targetDay.getDate();
    let count = 0;
    const cursor = new Date(today);
    while (cursor <= targetDay) {
      if (cursor.getDate() === dayOfMonth) count += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    sessionCount = Math.max(1, count);
  } else if (frequency === "In X Days") {
    const interval = Math.max(1, parseInt(habit.recurrenceData, 10) || 1);
    sessionCount = Math.max(1, Math.floor(remainingDays / interval) + 1);
  } else {
    sessionCount = Math.max(1, remainingDays);
  }
  const remainingHours = Math.max(target - loggedForThis, 0);
  const perSession = remainingHours / sessionCount;
  const unit = frequency === "Daily" ? "/ day" : frequency === "Day of Week" ? "/ session" : frequency === "Day of Month" ? "/ scheduled day" : frequency === "In X Days" ? "/ interval" : "/ session";
  return `${perSession.toFixed(1)} hrs${unit}`;
}
function RewardsDashboard({
  tasks,
  rewardsData,
  rewardEvents = [],
  currentDate,
  showLevelUp,
  showChallengeConfetti
}) {
  const [activityRange, setActivityRange] = reactExports.useState(7);
  const todayStr = currentDate || formatLocalDate(/* @__PURE__ */ new Date());
  const daysSinceLastWorkout = reactExports.useMemo(
    () => getDaysSinceLastWorkout(tasks, parseLocalDate(todayStr) || /* @__PURE__ */ new Date()),
    [tasks, todayStr]
  );
  const activitySeries = reactExports.useMemo(
    () => buildActivitySeries(tasks, rewardEvents, todayStr, activityRange),
    [tasks, rewardEvents, todayStr, activityRange]
  );
  const analytics = reactExports.useMemo(() => {
    const habitTasks = tasks.filter((t) => !t.isDeleted && t.column === "habit");
    const completedHabitTasks = tasks.filter((t) => !t.isDeleted && t.habitLogs && t.habitLogs.length > 0);
    const completedWorkoutTasks = tasks.filter(
      (t) => !t.isDeleted && (t.workoutLogs && t.workoutLogs.length > 0 || t.workoutMetrics)
    );
    const allCompletedTasks = tasks.filter((t) => !t.isDeleted && !t.parentId && t.column === "completed");
    let totalFocusHours = 0;
    completedHabitTasks.forEach((h) => {
      h.habitLogs.forEach((l) => {
        totalFocusHours += Number(l.hours) || 0;
      });
    });
    let totalSetsLogged = 0;
    let heaviestLift = 0;
    let workoutSessions = 0;
    const workoutDates = /* @__PURE__ */ new Set();
    const exerciseStatsMap = /* @__PURE__ */ new Map();
    completedWorkoutTasks.forEach((task) => {
      const name = (task.content || "").trim() || "Workout";
      const existing = exerciseStatsMap.get(name) || {
        name,
        sessions: 0,
        totalSets: 0,
        totalReps: 0,
        maxWeight: 0,
        lastLogged: ""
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
        const logDate = log.date || "";
        if (!existing.lastLogged || logDate && logDate > existing.lastLogged) {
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
      (sum, h) => sum + (h.habitLogs || []).filter((l) => l.date === todayStr).reduce((acc, l) => acc + (Number(l.hours) || 0), 0),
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
      todayFocusLog
    };
  }, [tasks, todayStr]);
  const totalXp = rewardsData.totalXp ?? rewardsData.xp ?? 0;
  const currentLevel = rewardsData.level || 1;
  const currentLevelXP = totalXp % XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - currentLevelXP;
  const progressPct = Math.min(100, Math.round(currentLevelXP / XP_PER_LEVEL * 100));
  const levelTitle = getLevelTitle(currentLevel);
  const habitStreak = rewardsData.currentStreak || 0;
  const nextMilestone = getNextMilestone(habitStreak);
  const streakRemaining = Math.max(0, nextMilestone - habitStreak);
  const streakPct = nextMilestone > 0 ? Math.min(100, Math.round(habitStreak / nextMilestone * 100)) : 0;
  const dailyChallenge = getEffectiveDailyChallenge(rewardsData.dailyChallenges, todayStr);
  const challengePct = dailyChallenge.target > 0 ? Math.min(100, Math.round(dailyChallenge.completedCount / dailyChallenge.target * 100)) : 0;
  const estimatedTodayXp = analytics.todayCompletedTasks.length * 10 + analytics.todayWorkoutCount * 30 + Math.round(analytics.todayFocusLog * 25) + (dailyChallenge.claimed ? 50 : 0);
  const recordedTodayXp = getEffectiveDailyXp(rewardsData, todayStr);
  const todayXpEarned = recordedTodayXp > 0 ? recordedTodayXp : estimatedTodayXp;
  const achievementsList = [
    {
      title: "First Blood",
      icon: "🏅",
      desc: "Complete your first task",
      unlocked: analytics.allCompletedTasks.length > 0 || totalXp > 0
    },
    { title: "On Fire", icon: "🔥", desc: "7-day streak", unlocked: habitStreak >= 7 },
    { title: "Beast Mode", icon: "💪", desc: "10 workouts", unlocked: analytics.workoutSessions >= 10 },
    { title: "Deep Worker", icon: "📚", desc: "50 focus hours", unlocked: analytics.totalFocusHours >= 50 },
    { title: "Consistency King", icon: "👑", desc: "30-day streak", unlocked: habitStreak >= 30 }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-purple-200 rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm relative", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl p-2 bg-purple-100 rounded-2xl border border-purple-200", children: "🎯" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0", children: "Rewards & Analytics Dashboard" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-mono mt-0.5", children: "Track deep work hours, fitness milestones, and skill progression" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gradient-to-br from-purple-900 to-violet-800 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-md relative overflow-hidden", children: [
      showLevelUp && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-black/20 animate-level-glow pointer-events-none", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "animate-level-pop font-display font-black text-3xl sm:text-4xl text-white tracking-widest drop-shadow-[0_0_18px_rgba(236,72,153,0.9)]", children: "LEVEL UP!" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs uppercase tracking-widest text-purple-300 font-bold", children: [
            "LEVEL ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: currentLevel })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-2xl sm:text-3xl text-white mt-0.5", children: levelTitle })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl streak-flame", children: "🔥" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono text-purple-200 font-bold block", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: habitStreak }),
              " day streak"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-mono text-white/80", children: [
              "+",
              xpToNext,
              " XP to next level"
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs font-mono text-purple-200 mb-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "XP Progress (",
          totalXp.toLocaleString(),
          " total)"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-white", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: currentLevelXP }),
          " / ",
          XP_PER_LEVEL,
          " XP"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-white/20 h-3.5 rounded-full overflow-hidden p-0.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "xp-fill bg-gradient-to-r from-pink-400 to-purple-400 h-full rounded-full transition-all duration-500 shadow-sm",
          style: { width: `${progressPct}%` }
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gradient-to-br from-violet-50/60 to-paper border border-violet/20 rounded-3xl p-6 shadow-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center mb-4 pb-3 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-lg text-ink m-0", children: "TODAY" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono font-bold text-violet bg-violet-soft px-3 py-1 rounded-full", children: [
            "+",
            /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: todayXpEarned }),
            " XP today"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 text-sm font-medium text-ink", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "✓" }),
              " Completed ",
              analytics.todayCompletedTasks.length,
              " tasks"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs font-bold text-emerald-600", children: [
              "+",
              analytics.todayCompletedTasks.length * 10
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "🏋" }),
              " ",
              analytics.todayWorkoutCount > 0 ? `${analytics.todayWorkoutCount} workout${analytics.todayWorkoutCount > 1 ? "s" : ""} logged` : daysSinceLastWorkout === null ? "No workout logged yet" : `No workout today (${daysSinceLastWorkout}d since last)`
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs font-bold text-teal-dark", children: analytics.todayWorkoutCount > 0 ? `+${analytics.todayWorkoutCount * 30}` : "0" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "📚" }),
              " ",
              analytics.todayFocusLog,
              "h focused"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs font-bold text-purple-600", children: [
              "+",
              Math.round(analytics.todayFocusLog * 25)
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gradient-to-br from-amber-50/60 to-paper border border-amber-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden", children: [
        showChallengeConfetti && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-none absolute inset-0 z-10", children: CONFETTI_PIECES.map((piece, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "confetti-piece",
            style: {
              "--tx": piece.tx,
              "--ty": piece.ty,
              "--rot": piece.rot,
              backgroundColor: piece.color,
              animationDelay: `${piece.delay}ms`
            }
          },
          i
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center mb-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-lg text-ink m-0", children: "Daily Challenge" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono font-bold text-amber-700 bg-amber-100 px-3 py-1 rounded-full", children: "+50 XP" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium text-ink-soft mb-3", children: [
            "Complete ",
            dailyChallenge.target,
            " tasks"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "w-full h-2.5 rounded-full bg-amber-100/90 overflow-hidden mb-2",
              role: "progressbar",
              "aria-valuenow": challengePct,
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-label": "Daily challenge progress",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "xp-fill h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500",
                  style: { width: `${challengePct}%` }
                }
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs font-mono text-ink-faint", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              dailyChallenge.completedCount,
              "/",
              dailyChallenge.target,
              " completed"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-amber-700", children: dailyChallenge.completedCount >= dailyChallenge.target ? "Completed! 🎉" : "In Progress" })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gradient-to-br from-amber-500/10 via-paper to-amber-500/5 border border-amber-500/30 rounded-3xl p-6 sm:p-8 mb-8 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl streak-flame", children: "🔥" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-3xl sm:text-4xl text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: habitStreak }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs uppercase tracking-widest font-bold text-amber-600 bg-amber-100 px-3 py-1 rounded-full", children: "Day Streak" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-ink-soft", children: habitStreak === 0 ? "Start your streak by completing a task today!" : `You've completed your routine ${habitStreak} days in a row.` })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper border border-amber-500/20 px-4 py-3 rounded-2xl text-center shadow-2xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-amber-700 font-bold block", children: "Next Milestone" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-extrabold text-lg text-ink", children: [
            "🔥 ",
            nextMilestone,
            "-day milestone"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "w-full h-3 rounded-full bg-amber-100/90 overflow-hidden mb-2.5",
          role: "progressbar",
          "aria-valuenow": streakPct,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-label": "Streak milestone progress",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "xp-fill h-full rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 transition-all duration-500",
              style: { width: `${streakPct}%` }
            }
          )
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ink-faint", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          streakRemaining,
          " more days → 🔥 ",
          nextMilestone,
          "-day milestone"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "❄️" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            rewardsData.streakFreezes || 0,
            "/",
            MAX_STREAK_FREEZES,
            " Streak Freezes"
          ] })
        ] })
      ] }),
      rewardsData.lastFreezeUsedDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-[11px] font-medium text-sky-700 m-0", children: [
        "❄️ A Streak Freeze automatically protected your streak on ",
        rewardsData.lastFreezeUsedDate,
        ". Earn +1 freeze every 7-day streak."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 mb-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-extrabold text-lg text-ink m-0 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "📈" }),
            " Activity & XP Trend"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-mono text-ink-faint mt-0.5 m-0", children: [
            activitySeries.activeDays,
            "/",
            activityRange,
            " active days ·",
            " ",
            activitySeries.totalXp.toLocaleString(),
            " XP earned"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "inline-flex rounded-xl bg-mist p-1 border border-line/80 text-xs font-semibold", children: [7, 30].map((days) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setActivityRange(days),
            "aria-pressed": activityRange === days,
            className: `px-3 py-1 rounded-lg transition ${activityRange === days ? "bg-paper text-violet shadow-2xs border border-line/70" : "text-ink-soft hover:text-ink"}`,
            children: [
              days,
              "d"
            ]
          },
          days
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-end gap-1 sm:gap-2 h-36 pt-4", children: activitySeries.points.map((pt, idx) => {
        const heightPct = pt.xp > 0 ? Math.max(8, Math.round(pt.xp / activitySeries.maxXp * 100)) : 4;
        const showLabel = activityRange <= 7 || idx === 0 || idx === activitySeries.points.length - 1 || idx % 5 === 0;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "group relative flex-1 min-w-0 h-full flex flex-col items-center justify-end outline-none",
            tabIndex: 0,
            "aria-label": `${pt.date}: ${pt.xp} XP`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] font-mono font-bold text-white opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition z-10 shadow-md", children: [
                pt.date,
                ": ",
                pt.xp,
                " XP"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full flex-1 flex items-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: `w-full rounded-t-lg transition-all duration-300 ${pt.xp > 0 ? pt.date === todayStr ? "bg-gradient-to-t from-violet to-purple-400" : "bg-violet/70 group-hover:bg-violet" : "bg-mist border border-line/60"}`,
                  style: { height: `${heightPct}%` }
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-1.5 h-3.5 text-[9.5px] font-mono text-ink-faint truncate", children: showLabel ? pt.label : "" })
            ]
          },
          pt.date
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-extrabold text-lg text-ink mb-5 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "🏆" }),
        " Achievements"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: achievementsList.map((ach) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `hover-lift border rounded-2xl p-4 flex items-center justify-between transition-all ${ach.unlocked ? "bg-purple-50/50 border-purple-200 shadow-2xs" : "bg-mist/30 border-line opacity-70"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-2xl p-2 bg-paper rounded-xl border border-line shadow-2xs", children: ach.icon }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-bold text-sm text-ink m-0", children: ach.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-medium m-0 mt-0.5", children: ach.desc })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `text-sm font-mono font-bold px-3 py-1 rounded-xl ${ach.unlocked ? "bg-purple-100 text-purple-700" : "bg-line/60 text-ink-faint"}`,
                children: ach.unlocked ? "✓" : "🔒"
              }
            )
          ]
        },
        ach.title
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper border border-line rounded-3xl p-6 sm:p-8 mb-8 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-extrabold text-lg text-ink m-0 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "💪" }),
          " Workout Breakdown"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono uppercase tracking-wider text-ink-faint", children: "By exercise" })
      ] }),
      analytics.exerciseStats.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-8 text-center text-ink-faint text-sm", children: "No workout data logged yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4", children: analytics.exerciseStats.map((exercise) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hover-lift border border-line rounded-2xl p-4 bg-mist/30 shadow-2xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-bold text-sm text-ink truncate", children: exercise.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono px-2 py-1 rounded-full bg-teal-soft text-teal-dark", children: [
            exercise.sessions,
            "x"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-xs text-ink-soft", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Sets" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: exercise.totalSets }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Reps" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: exercise.totalReps }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Best lift" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-ink", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: exercise.maxWeight || 0 }),
              " kg"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Last logged" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-ink", children: exercise.lastLogged || "—" })
          ] })
        ] })
      ] }, exercise.name)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hover-lift bg-gradient-to-br from-teal-50 to-paper border border-teal/20 rounded-2xl p-5 shadow-2xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-teal-dark font-semibold block mb-2", children: "Workout sessions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-3xl text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: analytics.workoutSessions }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hover-lift bg-gradient-to-br from-violet-50 to-paper border border-violet-200 rounded-2xl p-5 shadow-2xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-violet-700 font-semibold block mb-2", children: "Best lift" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-extrabold text-3xl text-ink", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: analytics.heaviestLift }),
          " kg"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hover-lift bg-gradient-to-br from-blue-50 to-paper border border-blue-200 rounded-2xl p-5 shadow-2xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-blue-600 font-semibold block mb-2", children: "Total sets" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-3xl text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: analytics.totalSetsLogged }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hover-lift bg-gradient-to-br from-amber-50 to-paper border border-amber-200 rounded-2xl p-5 shadow-2xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-amber-700 font-semibold block mb-2", children: "Workout days" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-3xl text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: analytics.workoutDays }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-ink mb-4", children: "Active Skills & Progress" }),
    analytics.habitTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-8 text-center bg-mist/40 rounded-2xl border border-dashed border-line mb-8", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-ink-faint mb-2 font-medium", children: "No skills/habits configured yet." }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-4 mb-8", children: analytics.habitTasks.map((habit) => {
      const logs = habit.habitLogs || [];
      const loggedForThis = logs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
      const target = parseFloat(habit.targetHours) || 1;
      const pct = Math.min(100, Math.round(loggedForThis / target * 100));
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "hover-lift bg-paper border border-line rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-base text-ink flex-1", children: habit.content }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-xl", children: [
              "Logged: ",
              logs.length,
              " ",
              logs.length === 1 ? "Day" : "Days"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full sm:w-48 flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono text-ink-faint uppercase text-right", children: [
                pct,
                "% of ",
                target,
                " hrs"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-mono text-purple-700 text-right", children: habit.targetDate ? getPerSessionText(habit, loggedForThis, target) : "No target date" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-line/60 h-2.5 rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "xp-fill bg-purple-600 h-full rounded-full transition-all duration-500",
                  style: { width: `${pct}%` }
                }
              ) })
            ] })
          ]
        },
        habit.id
      );
    }) })
  ] }) });
}
export {
  RewardsDashboard as default
};
