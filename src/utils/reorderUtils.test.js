import test from 'node:test';
import assert from 'node:assert/strict';
import { getReorderUpdates, moveItem, sortExercisesByTaskOrder } from './reorderUtils.js';

const applyAndSort = (all, updates) => {
  const byId = new Map(updates.map((u) => [u.id, u.order]));
  return all
    .map((t) => ({ ...t, order: byId.get(t.id) ?? t.order }))
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((t) => t.id)
    .join('');
};

test('reordering part of a list leaves the hidden items in place', () => {
  const all = ['a', 'x', 'b', 'y', 'c'].map((id, i) => ({ id, order: i + 1 }));
  const pick = (id) => all.find((t) => t.id === id);
  const updates = getReorderUpdates([pick('c'), pick('a'), pick('b')]);
  assert.equal(applyAndSort(all, updates), 'cxayb');
});

test('equal or missing order values still give the chosen sequence', () => {
  const all = [{ id: 'a', order: 1 }, { id: 'b', order: 1 }, { id: 'c' }, { id: 'd', order: 1700000000000 }];
  const chosen = [all[3], all[1], all[2], all[0]];
  const updates = getReorderUpdates(chosen);
  assert.equal(applyAndSort(all, updates), 'dbca');
  assert.ok(updates.every((u) => u.order >= 0));
});

test('an unchanged list writes nothing', () => {
  assert.deepEqual(getReorderUpdates([{ id: 'a', order: 1 }, { id: 'b', order: 5 }]), []);
});

test('items stay inside their own group', () => {
  const items = [
    { id: 'a', group: 'Urgent' },
    { id: 'b', group: 'Urgent' },
    { id: 'c', group: 'Other' },
    { id: 'd', group: 'Other' },
  ];
  assert.equal(moveItem(items, 'd', 0).map((i) => i.id).join(''), 'abdc');
  assert.equal(moveItem(items, 'a', 3).map((i) => i.id).join(''), 'bacd');
  assert.equal(moveItem(items, 'a', 0), items);
});

test('exercises follow the Workout tab sequence', () => {
  const exercises = [{ id: 'e1', name: 'Squat' }, { id: 'e2', name: 'Row' }, { id: 'e3', name: 'Orphan' }];
  const tasks = [
    { id: 't1', exerciseId: 'e1', column: 'workout', content: 'Squat', order: 9 },
    { id: 't2', column: 'completed', previousColumn: 'workout', content: 'Row', order: 2 },
    { id: 't3', exerciseId: 'e3', column: 'workout', content: 'Orphan', order: 1, isDeleted: true },
  ];
  const sorted = sortExercisesByTaskOrder(exercises, tasks);
  assert.deepEqual(sorted.map((s) => s.exercise.id), ['e2', 'e1', 'e3']);
  assert.deepEqual(sorted[2].taskIds, []);
});
