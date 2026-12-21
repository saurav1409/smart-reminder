import { db } from '../firebase';
import { collection, doc } from 'firebase/firestore';
import { commitOperationsInChunks } from './firestoreUtils';
import { getNextRoutineIndex, getRoutineListAt, normalizeRoutineLists } from '../routineUtils';
import { shiftLocalDate } from '../utils/dateUtils';
import { getReorderUpdates } from '../utils/reorderUtils';

export async function resetStaleRecurringTasks(staleTasks, allTasks, userId, staleSubtasks = []) {
  const operations = [];
  const tasksById = new Map(allTasks.map((t) => [t.id, t]));

  staleSubtasks.forEach((sub) => {
    const parent = tasksById.get(sub.parentId);
    const restoredColumn =
      (sub.previousColumn && sub.previousColumn !== 'completed' && sub.previousColumn) ||
      (parent?.previousColumn && parent.previousColumn !== 'completed' && parent.previousColumn) ||
      (parent?.column && parent.column !== 'completed' && parent.column) ||
      'today';
    operations.push((batch) =>
      batch.update(doc(db, 'tasks', sub.id), { column: restoredColumn, completedDate: null })
    );
  });

  staleTasks.forEach((t) => {
    if (t.taskType !== 'routine') {
      operations.push((batch) =>
        batch.update(doc(db, 'tasks', t.id), { column: t.previousColumn || 'today' })
      );
      return;
    }

    const routineLists = normalizeRoutineLists(t.routineLists);
    const nextRoutineIndex = Number.isInteger(t.routineNextIndex)
      ? t.routineNextIndex
      : getNextRoutineIndex(t.routineIndex, routineLists.length);
    const activeRoutine = getRoutineListAt(routineLists, nextRoutineIndex);
    if (!activeRoutine) {
      operations.push((batch) =>
        batch.update(doc(db, 'tasks', t.id), { column: t.previousColumn || 'today' })
      );
      return;
    }

    allTasks
      .filter((subTask) => subTask.parentId === t.id)
      .forEach((subTask) => {
        operations.push((batch) => batch.delete(doc(db, 'tasks', subTask.id)));
      });

    activeRoutine.list.subTasks.forEach((content, index) => {
      const subTaskRef = doc(collection(db, 'tasks'));
      operations.push((batch) =>
        batch.set(subTaskRef, {
          content,
          column: 'today',
          frequency: 'One Time',
          parentId: t.id,
          isMain: false,
          isDeleted: false,
          userId,
          order: index + 1,
          createdAt: Date.now(),
        })
      );
    });

    operations.push((batch) =>
      batch.update(doc(db, 'tasks', t.id), {
        column: t.previousColumn || 'today',
        routineIndex: activeRoutine.index,
        routineNextIndex: null,
      })
    );
  });

  await commitOperationsInChunks(operations);
}

export async function reorderTasksInDb(orderedTasks) {
  const operations = getReorderUpdates(orderedTasks).map(({ id, order }) => (batch) => {
    batch.update(doc(db, 'tasks', id), { order });
  });
  await commitOperationsInChunks(operations);
}

/** Saves the exercise sequence onto their workout tasks, so the Workout tab follows it too. */
export async function reorderExercisesInDb(orderedEntries) {
  const taskIdsByExercise = new Map(orderedEntries.map((e) => [e.exercise.id, e.taskIds]));
  const updates = getReorderUpdates(orderedEntries.map((e) => ({ id: e.exercise.id, order: e.order })));
  const operations = updates.flatMap(({ id, order }) =>
    taskIdsByExercise.get(id).map((taskId) => (batch) => {
      batch.update(doc(db, 'tasks', taskId), { order });
    })
  );
  await commitOperationsInChunks(operations);
}

export async function reorderSubtasksInDb(parentId, orderedSubtasks) {
  const operations = orderedSubtasks.map((task, index) => (batch) => {
    batch.update(doc(db, 'tasks', task.id), { order: index + 1 });
  });
  operations.push((batch) => batch.update(doc(db, 'tasks', parentId), { lastActionAt: Date.now() }));
  await commitOperationsInChunks(operations);
}

export async function addInlineSubtaskInDb(userId, parentTask, content, existingSubtasks = []) {
  const cleanContent = String(content || '').trim();
  if (!cleanContent || !parentTask?.id) return;

  const nowMs = Date.now();
  const maxOrder = existingSubtasks.reduce((max, s) => Math.max(max, Number(s.order) || 0), 0);
  const subTaskRef = doc(collection(db, 'tasks'));
  const column = parentTask.column === 'completed' ? (parentTask.previousColumn || 'today') : (parentTask.column || 'today');

  const operations = [
    (batch) =>
      batch.set(subTaskRef, {
        content: cleanContent,
        column,
        frequency: 'One Time',
        parentId: parentTask.id,
        isMain: false,
        isDeleted: false,
        userId,
        order: maxOrder + 1,
        createdAt: nowMs,
        lastActionAt: nowMs,
      }),
    (batch) => batch.update(doc(db, 'tasks', parentTask.id), { lastActionAt: nowMs }),
  ];

  await commitOperationsInChunks(operations);
}

export async function deleteDuplicateMainTasks(duplicates, allTasks) {
  const operations = [];
  duplicates.forEach((task) => {
    operations.push((batch) => batch.delete(doc(db, 'tasks', task.id)));
    allTasks
      .filter((t) => t.parentId === task.id)
      .forEach((subTask) => {
        operations.push((batch) => batch.delete(doc(db, 'tasks', subTask.id)));
      });
  });
  await commitOperationsInChunks(operations);
}

export function collectLinkedExercisesForWorkoutTasks(workoutTasks = [], exercises = []) {
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));
  const byName = new Map();
  exercises.forEach((ex) => {
    const key = (ex?.name || '').trim().toLowerCase();
    if (key && !byName.has(key)) byName.set(key, ex);
  });

  const matched = new Map();
  workoutTasks.forEach((task) => {
    if (!task) return;
    const ex =
      (task.exerciseId && byId.get(task.exerciseId)) ||
      byName.get((task.content || '').trim().toLowerCase());
    if (ex && !matched.has(ex.id)) {
      matched.set(ex.id, { exercise: ex, fallbackStartDate: task.startDate });
    }
  });
  return Array.from(matched.values());
}

export async function shiftWorkoutTaskSchedules(workoutTasks, deltaDays = 1, exercises = []) {
  const operations = workoutTasks.map((t) => (batch) => {
    batch.update(doc(db, 'tasks', t.id), { startDate: shiftLocalDate(t.startDate, deltaDays) });
  });

  const linkedExercises = collectLinkedExercisesForWorkoutTasks(workoutTasks, exercises);
  linkedExercises.forEach(({ exercise, fallbackStartDate }) => {
    const baseDate = exercise.startDate || fallbackStartDate;
    if (!baseDate) return;
    operations.push((batch) => {
      batch.update(doc(db, 'exercises', exercise.id), {
        startDate: shiftLocalDate(baseDate, deltaDays),
      });
    });
  });

  await commitOperationsInChunks(operations);
  return {
    previousTaskDates: workoutTasks.map((t) => ({ id: t.id, startDate: t.startDate })),
    previousExerciseDates: linkedExercises
      .filter(({ exercise }) => Boolean(exercise.startDate))
      .map(({ exercise }) => ({ id: exercise.id, startDate: exercise.startDate })),
  };
}

export async function restoreWorkoutScheduleDates({ previousTaskDates = [], previousExerciseDates = [] }) {
  const operations = [
    ...previousTaskDates.map(({ id, startDate }) => (batch) => {
      batch.update(doc(db, 'tasks', id), { startDate });
    }),
    ...previousExerciseDates.map(({ id, startDate }) => (batch) => {
      batch.update(doc(db, 'exercises', id), { startDate });
    }),
  ];
  await commitOperationsInChunks(operations);
}

export async function softDeleteTaskWithSubtasks(taskId, allTasks) {
  const taskIdsToDelete = new Set([taskId]);
  allTasks.forEach((candidate) => {
    if (!candidate.isDeleted && candidate.parentId === taskId) {
      taskIdsToDelete.add(candidate.id);
    }
  });

  const ids = Array.from(taskIdsToDelete);
  try {
    await commitOperationsInChunks(
      ids.map((id) => (batch) => batch.update(doc(db, 'tasks', id), { isDeleted: true }))
    );
  } catch (err) {
    console.error('Soft delete failed, falling back to hard delete:', err);
    await commitOperationsInChunks(ids.map((id) => (batch) => batch.delete(doc(db, 'tasks', id))));
  }
  return ids;
}

export async function restoreTaskWithSubtasks(task, allTasks = []) {
  const nowMs = Date.now();
  const childrenToRestore = allTasks.filter(
    (candidate) => candidate.isDeleted && candidate.parentId === task.id
  );
  // A completed task (e.g. a recurring task finished today) must stay completed
  // after restore, otherwise it disappears from both Completed and the board.
  const keepCompleted = task.column === 'completed' && Boolean(task.completedDate);
  const restoredParentColumn = keepCompleted
    ? 'completed'
    : task.column && task.column !== 'completed'
      ? task.column
      : task.previousColumn && task.previousColumn !== 'completed'
        ? task.previousColumn
        : 'today';

  const operations = [
    (batch) =>
      batch.update(doc(db, 'tasks', task.id), {
        isDeleted: false,
        column: restoredParentColumn,
        lastActionAt: nowMs,
      }),
    ...childrenToRestore.map((sub) => (batch) => {
      batch.update(doc(db, 'tasks', sub.id), {
        isDeleted: false,
        lastActionAt: nowMs,
      });
    }),
  ];

  await commitOperationsInChunks(operations);
  return 1 + childrenToRestore.length;
}

export async function permanentlyDeleteTaskWithSubtasks(taskId, allTasks = []) {
  const ids = new Set([taskId]);
  allTasks.forEach((candidate) => {
    if (candidate.parentId === taskId) {
      ids.add(candidate.id);
    }
  });
  await commitOperationsInChunks(
    Array.from(ids).map((id) => (batch) => batch.delete(doc(db, 'tasks', id)))
  );
}

export async function emptyTrashTasks(trashedTasks) {
  const operations = trashedTasks.map((task) => (batch) => {
    batch.delete(doc(db, 'tasks', task.id));
  });
  await commitOperationsInChunks(operations);
}

export async function createTaskWithSubtasks(userId, newTaskData) {
  const operations = [];
  const mainTaskRef = doc(collection(db, 'tasks'));
  const exerciseRef = newTaskData.category === 'workout' ? doc(collection(db, 'exercises')) : null;
  const nowMs = Date.now();

  if (exerciseRef) {
    operations.push((batch) =>
      batch.set(exerciseRef, {
        name: newTaskData.title,
        type: newTaskData.workoutType || 'bodyweight',
        targetMuscle: '',
        frequency: newTaskData.frequency,
        recurrenceData: newTaskData.recurrenceData || null,
        startDate: newTaskData.startDate,
        userId,
        createdAt: nowMs,
      })
    );
  }

  operations.push((batch) =>
    batch.set(mainTaskRef, {
      content: newTaskData.title,
      column: newTaskData.category,
      frequency: newTaskData.frequency,
      taskType: newTaskData.taskType || null,
      routineLists: newTaskData.routineLists,
      routineIndex: newTaskData.routineIndex,
      routineNextIndex: newTaskData.routineNextIndex,
      priority: newTaskData.priority,
      remarks: newTaskData.remarks || '',
      reminderAt: newTaskData.reminderAt || null,
      workoutType: newTaskData.workoutType || null,
      recurrenceData: newTaskData.recurrenceData || null,
      startDate: newTaskData.startDate,
      dueDate: newTaskData.dueDate || null,
      tags: Array.isArray(newTaskData.tags) && newTaskData.tags.length > 0 ? newTaskData.tags : null,
      officerId: Number.isInteger(newTaskData.officerId) ? newTaskData.officerId : null,
      officerName: newTaskData.officerName || null,
      officerFileNo: newTaskData.officerFileNo || null,
      targetHours: newTaskData.targetHours || null,
      targetDate: newTaskData.targetDate || null,
      ...(Array.isArray(newTaskData.attachments) && newTaskData.attachments.length > 0
        ? { attachments: newTaskData.attachments }
        : {}),
      isMain: true,
      isDeleted: false,
      userId,
      order: nowMs,
      createdAt: nowMs,
      lastActionAt: nowMs,
      ...(exerciseRef ? { exerciseId: exerciseRef.id } : {}),
    })
  );

  (newTaskData.subTasks || [])
    .filter((subTask) => subTask.trim())
    .forEach((subTask, index) => {
      const subTaskRef = doc(collection(db, 'tasks'));
      operations.push((batch) =>
        batch.set(subTaskRef, {
          content: subTask.trim(),
          column: newTaskData.category,
          frequency: 'One Time',
          parentId: mainTaskRef.id,
          isMain: false,
          isDeleted: false,
          userId,
          order: index + 1,
          createdAt: nowMs,
          lastActionAt: nowMs,
        })
      );
    });

  await commitOperationsInChunks(operations);
  return mainTaskRef.id;
}

export async function updateTaskWithSubtasks(
  userId,
  taskId,
  existingTask,
  existingSubtasks,
  data,
  subTasks,
  exercises = []
) {
  const operations = [];
  const nowMs = Date.now();

  operations.push((batch) =>
    batch.update(doc(db, 'tasks', taskId), {
      content: data.title,
      column: existingTask?.column === 'completed' ? 'completed' : data.category,
      ...(existingTask?.column === 'completed' && data.taskType !== 'routine'
        ? { previousColumn: data.category }
        : {}),
      frequency: data.frequency,
      taskType: data.taskType || null,
      routineLists: data.taskType === 'routine' ? data.routineLists : null,
      routineIndex: data.taskType === 'routine' ? data.routineIndex : null,
      routineNextIndex: data.taskType === 'routine' ? data.routineNextIndex : null,
      priority: data.priority,
      remarks: data.remarks,
      reminderAt: data.reminderAt || null,
      lastActionAt: nowMs,
      workoutType: data.workoutType || null,
      recurrenceData: data.recurrenceData,
      startDate: data.startDate,
      dueDate: data.dueDate || null,
      tags: Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : null,
      officerId: Number.isInteger(data.officerId) ? data.officerId : null,
      officerName: data.officerName || null,
      officerFileNo: data.officerFileNo || null,
      targetHours: data.targetHours || null,
      targetDate: data.targetDate || null,
      ...(data.attachments !== undefined
        ? {
            attachments:
              Array.isArray(data.attachments) && data.attachments.length > 0
                ? data.attachments
                : null,
          }
        : {}),
    })
  );

  // Keep linked exercise library entry in sync when a workout task is edited from the board.
  if (data.category === 'workout' && existingTask) {
    const linked = collectLinkedExercisesForWorkoutTasks([existingTask], exercises);
    linked.forEach(({ exercise }) => {
      operations.push((batch) =>
        batch.update(doc(db, 'exercises', exercise.id), {
          name: data.title,
          type: data.workoutType || exercise.type || 'bodyweight',
          frequency: data.frequency,
          recurrenceData: data.recurrenceData || null,
          startDate: data.startDate,
        })
      );
    });
  }

  const submittedEntries = (subTasks || [])
    .map((subTask) => (typeof subTask === 'string' ? { content: subTask } : subTask))
    .map((subTask) => ({ id: subTask.id, content: String(subTask.content || '').trim() }))
    .filter((subTask) => subTask.content);

  const submittedIds = new Set(submittedEntries.filter((s) => s.id).map((s) => s.id));

  existingSubtasks.forEach((subTask) => {
    if (!submittedIds.has(subTask.id)) {
      operations.push((batch) => batch.delete(doc(db, 'tasks', subTask.id)));
    }
  });

  submittedEntries.forEach(({ id, content }, index) => {
    if (id) {
      operations.push((batch) => batch.update(doc(db, 'tasks', id), { content, order: index + 1 }));
      return;
    }

    const subTaskRef = doc(collection(db, 'tasks'));
    operations.push((batch) =>
      batch.set(subTaskRef, {
        content,
        column: data.category === 'completed' ? 'today' : data.category,
        frequency: 'One Time',
        parentId: taskId,
        isMain: false,
        isDeleted: false,
        userId,
        order: index + 1,
        createdAt: Date.now(),
      })
    );
  });

  await commitOperationsInChunks(operations);
}
