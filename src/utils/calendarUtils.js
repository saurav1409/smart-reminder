import { isTaskScheduledOnDate } from '../recurrence.js';
import { formatLocalDate, parseLocalDate } from './dateUtils.js';
import { getWorkoutLogs } from './workoutUtils.js';

export const getTaskCategoryLabel = (task) => {
  const col = task?.column === 'completed' ? (task?.previousColumn || 'today') : (task?.column || 'today');
  if (col === 'work') return 'Work';
  if (col === 'workout') return 'Workout';
  if (col === 'habit') return 'Skills';
  return 'Today';
};

export const isRecurringTask = (task) =>
  Boolean(
    task &&
    !task.isDeleted &&
    !task.parentId &&
    task.frequency &&
    task.frequency.toLowerCase() !== 'one time'
  );

/**
 * Summarizes a date for the Home (Today) calendar widget:
 * - Future dates (`dateStr > todayStr`): only scheduled recurring tasks for that date.
 * - Today & past dates (`dateStr <= todayStr`): all completed tasks, logged skills/habits, and logged workouts on that date.
 */
export function getHomeCalendarDaySummary(tasks = [], dateStr, todayStr = formatLocalDate(new Date())) {
  const date = parseLocalDate(dateStr);
  const isFuture = dateStr > todayStr;

  if (!date) {
    return {
      dateStr,
      isFuture,
      recurringTasks: [],
      completedTasks: [],
      completedWorkouts: [],
      completedHabits: [],
      totalCount: 0,
    };
  }

  if (isFuture) {
    const recurringTasks = tasks
      .filter((task) => isRecurringTask(task) && isTaskScheduledOnDate(task, date))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    return {
      dateStr,
      isFuture: true,
      recurringTasks,
      completedTasks: [],
      completedWorkouts: [],
      completedHabits: [],
      totalCount: recurringTasks.length,
    };
  }

  const completedWorkouts = [];
  const completedHabits = [];
  const completedTasks = [];
  const coveredTaskIds = new Set();

  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId) return;

    const workoutLogs = getWorkoutLogs(task);
    workoutLogs.forEach((log, logIndex) => {
      if (log?.date === dateStr) {
        completedWorkouts.push({ task, log, logIndex });
        coveredTaskIds.add(task.id);
      }
    });

    const habitLogs = Array.isArray(task.habitLogs) ? task.habitLogs : [];
    habitLogs.forEach((log, logIndex) => {
      if (log?.date === dateStr) {
        completedHabits.push({ task, log, logIndex });
        coveredTaskIds.add(task.id);
      }
    });
  });

  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId || coveredTaskIds.has(task.id)) return;
    const completedViaHistory =
      Array.isArray(task.completedDates) && task.completedDates.includes(dateStr);
    const completedViaDate = task.completedDate === dateStr;
    if (completedViaHistory || completedViaDate) {
      completedTasks.push(task);
    }
  });

  return {
    dateStr,
    isFuture: false,
    recurringTasks: [],
    completedTasks,
    completedWorkouts,
    completedHabits,
    totalCount: completedTasks.length + completedWorkouts.length + completedHabits.length,
  };
}
