const orderOf = (item) => Number(item?.order) || 0;

/**
 * Works out new `order` values after a list is rearranged.
 *
 * The list on screen is often only part of the full list (e.g. the workouts due today), so the
 * existing order values are dealt out again in the new sequence instead of renumbering from 1.
 * That way items that weren't on screen keep their place. Equal values are spread apart so the
 * chosen sequence always holds.
 *
 * Returns only the items whose value changed: [{ id, order }].
 */
export function getReorderUpdates(orderedItems = []) {
  const values = orderedItems.map(orderOf).sort((a, b) => a - b);
  const slots = [];
  for (let i = 0; i < values.length; ) {
    let end = i;
    while (end < values.length && values[end] === values[i]) end += 1;
    const gap = end < values.length ? values[end] - values[i] : 1;
    for (let k = i; k < end; k += 1) {
      slots.push(values[i] + (gap * (k - i)) / (end - i));
    }
    i = end;
  }
  return orderedItems
    .map((item, index) => ({ id: item.id, order: slots[index], changed: item.order !== slots[index] }))
    .filter((u) => u.changed)
    .map(({ id, order }) => ({ id, order }));
}

/** Range [start, end] of the group the item at `index` belongs to. Items only move inside it. */
export function getGroupRange(items, index) {
  const group = items[index]?.group || '';
  let start = index;
  let end = index;
  while (start > 0 && (items[start - 1].group || '') === group) start -= 1;
  while (end < items.length - 1 && (items[end + 1].group || '') === group) end += 1;
  return [start, end];
}

/** Moves the item with `id` to `targetIndex`, kept inside its own group. */
export function moveItem(items, id, targetIndex) {
  const from = items.findIndex((i) => i.id === id);
  if (from === -1) return items;
  const [start, end] = getGroupRange(items, from);
  const to = Math.max(start, Math.min(end, targetIndex));
  if (to === from) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Workout tasks behind an exercise. Their order decides where the exercise is listed. */
export function getLinkedWorkoutTasks(exercise, tasks = []) {
  return tasks.filter(
    (t) =>
      !t.isDeleted &&
      !t.parentId &&
      (t.exerciseId === exercise.id ||
        ((t.column === 'workout' || t.previousColumn === 'workout') && t.content === exercise.name))
  );
}

/** Exercises in the same sequence as the Workout tab; any without a workout task go last. */
export function sortExercisesByTaskOrder(exercises = [], tasks = []) {
  return exercises
    .map((exercise) => {
      const taskIds = [];
      let order = Infinity;
      getLinkedWorkoutTasks(exercise, tasks).forEach((t) => {
        taskIds.push(t.id);
        order = Math.min(order, orderOf(t));
      });
      return { exercise, taskIds, order };
    })
    .sort((a, b) => (a.order === b.order ? 0 : a.order - b.order));
}
