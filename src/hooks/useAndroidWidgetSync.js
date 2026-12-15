import { useEffect, useMemo, useRef } from 'react';
import { isTaskActiveOnDate } from '../recurrence';
import { parseLocalDate } from '../utils/dateUtils';
import { formatTime12 } from '../medicineUtils';
import {
  consumeAndroidWidgetActions,
  isAndroidWidgetAvailable,
  pushWidgetSnapshot,
  subscribeToAndroidWidgetEvents,
} from '../utils/androidWidgetBridge';

const WIDGET_TABS = ['today', 'work', 'workout', 'habit'];
const MAX_TASKS_PER_TAB = 25;

function isTaskActiveForWidgetTab(task, tabId, todayDate) {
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
}

function formatTaskMeta(task, currentDate) {
  const parts = [];
  if (task.priority && task.priority !== 'Normal') {
    parts.push(task.priority);
  }
  if (task.dueDate) {
    if (task.dueDate < currentDate) {
      parts.push('Overdue');
    } else if (task.dueDate === currentDate) {
      parts.push('Due today');
    } else {
      parts.push(`Due ${task.dueDate.slice(5)}`);
    }
  }
  if (task.reminderAt && String(task.reminderAt).includes('T')) {
    const [, hhmm] = String(task.reminderAt).split('T');
    if (hhmm) parts.push(`⏰ ${formatTime12(hhmm)}`);
  }
  if (task.column === 'workout') {
    parts.push(task.workoutType === 'weighted' ? 'Weighted · Tap to log' : 'Tap to log');
  } else if (task.column === 'habit') {
    parts.push(task.targetHours ? `${task.targetHours}h goal · Tap to log` : 'Tap to log');
  } else if (task.frequency && task.frequency !== 'One Time') {
    parts.push(task.frequency);
  }
  return parts.join(' · ');
}

export function buildWidgetSnapshot({
  allActiveRootTasks,
  todayDate,
  currentDate,
  completedTodayCount,
  todayTaskTotal,
  todayCompletionPercent,
  dueDoses,
  rewardsData,
}) {
  const tabs = {};
  WIDGET_TABS.forEach((tabId) => {
    const list = (allActiveRootTasks || [])
      .filter((task) => isTaskActiveForWidgetTab(task, tabId, todayDate))
      .slice(0, MAX_TASKS_PER_TAB)
      .map((task) => ({
        id: task.id,
        title: String(task.content || '').trim(),
        meta: formatTaskMeta(task, currentDate),
        priority: task.priority || 'Normal',
        column: tabId,
        interactiveComplete: tabId === 'today' || tabId === 'work',
      }));
    tabs[tabId] = list;
  });

  const firstDue = Array.isArray(dueDoses) && dueDoses.length > 0 ? dueDoses[0] : null;
  const nextMedicineLabel = firstDue
    ? `${firstDue.medicine?.name || firstDue.medicineName || 'Medicine'} · ${formatTime12(firstDue.time)}`
    : '';

  return {
    date: currentDate,
    updatedAt: Date.now(),
    streak: Number(rewardsData?.currentStreak || 0),
    level: Number(rewardsData?.level || 1),
    completedCount: Number(completedTodayCount || 0),
    totalCount: Number(todayTaskTotal || 0),
    completionPercent: Number(todayCompletionPercent || 0),
    dueMedicinesCount: Array.isArray(dueDoses) ? dueDoses.length : 0,
    nextMedicineLabel,
    tabs,
  };
}

export function useAndroidWidgetSync({
  user,
  tasks,
  tasksLoaded,
  allActiveRootTasks,
  todayDate,
  currentDate,
  completedTodayCount,
  todayTaskTotal,
  todayCompletionPercent,
  dueDoses,
  rewardsData,
  onCompleteTaskFromWidget,
  onWidgetLaunchAction,
}) {
  const tasksRef = useRef(tasks);
  const tasksLoadedRef = useRef(Boolean(tasksLoaded));
  const completeRef = useRef(onCompleteTaskFromWidget);
  const launchRef = useRef(onWidgetLaunchAction);
  const lastPayloadHashRef = useRef('');

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    tasksLoadedRef.current = Boolean(tasksLoaded);
  }, [tasksLoaded]);

  useEffect(() => {
    completeRef.current = onCompleteTaskFromWidget;
  }, [onCompleteTaskFromWidget]);

  useEffect(() => {
    launchRef.current = onWidgetLaunchAction;
  }, [onWidgetLaunchAction]);

  const snapshot = useMemo(
    () =>
      buildWidgetSnapshot({
        allActiveRootTasks,
        todayDate,
        currentDate,
        completedTodayCount,
        todayTaskTotal,
        todayCompletionPercent,
        dueDoses,
        rewardsData,
      }),
    [
      allActiveRootTasks,
      todayDate,
      currentDate,
      completedTodayCount,
      todayTaskTotal,
      todayCompletionPercent,
      dueDoses,
      rewardsData,
    ]
  );

  const snapshotRef = useRef(snapshot);
  const drainedRef = useRef(false);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  // Push live snapshot to Android widget whenever Dayboard data changes.
  useEffect(() => {
    if (!user || !tasksLoaded || !drainedRef.current || !isAndroidWidgetAvailable()) return;
    const comparable = JSON.stringify({ ...snapshot, updatedAt: 0 });
    if (comparable === lastPayloadHashRef.current) return;
    lastPayloadHashRef.current = comparable;
    pushWidgetSnapshot(snapshot);
  }, [user, tasksLoaded, snapshot]);

  // Drain completions & navigation intents triggered from the Android home screen widget.
  useEffect(() => {
    if (!user || !isAndroidWidgetAvailable()) return;

    const drainPending = async () => {
      const canConsumeCompletions = tasksLoadedRef.current;
      const { pendingCompletions, launchAction } = await consumeAndroidWidgetActions({
        includeCompletions: canConsumeCompletions,
      });

      let triggeredCompletion = false;
      if (canConsumeCompletions && pendingCompletions.length > 0 && typeof completeRef.current === 'function') {
        const currentTasks = tasksRef.current || [];
        for (const taskId of pendingCompletions) {
          const match = currentTasks.find(
            (t) => t.id === taskId && !t.isDeleted && t.column !== 'completed'
          );
          if (match) {
            triggeredCompletion = true;
            await completeRef.current(taskId);
          }
        }
      }

      if (canConsumeCompletions) {
        drainedRef.current = true;
        // Push immediately if no completion animation/write is currently in flight.
        if (!triggeredCompletion) {
          const currentSnap = snapshotRef.current;
          lastPayloadHashRef.current = JSON.stringify({ ...currentSnap, updatedAt: 0 });
          pushWidgetSnapshot(currentSnap);
        }
      }

      if (launchAction && typeof launchRef.current === 'function') {
        launchRef.current(launchAction);
      }
    };

    drainPending();

    const onVisibility = () => {
      if (document.hidden) {
        if (tasksLoadedRef.current && drainedRef.current) {
          pushWidgetSnapshot(snapshotRef.current);
        }
      } else {
        drainPending();
      }
    };
    window.addEventListener('focus', drainPending);
    document.addEventListener('visibilitychange', onVisibility);
    const unsubEvents = subscribeToAndroidWidgetEvents(() => {
      drainPending();
    });

    return () => {
      window.removeEventListener('focus', drainPending);
      document.removeEventListener('visibilitychange', onVisibility);
      unsubEvents();
    };
  }, [user, tasksLoaded]);
}
