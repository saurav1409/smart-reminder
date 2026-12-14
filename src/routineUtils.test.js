import assert from 'node:assert/strict';
import test from 'node:test';
import { getNextRoutineIndex, getRoutineListAt, normalizeRoutineLists } from './routineUtils.js';

test('normalizes routine list names and removes empty subtasks and lists', () => {
  assert.deepEqual(normalizeRoutineLists([
    { name: ' Morning ', subTasks: [' Cleanser ', '', 'Moisturiser'] },
    { name: 'Empty', subTasks: ['  '] },
    { subTasks: ['Retinol'] },
  ]), [
    { name: 'Morning', subTasks: ['Cleanser', 'Moisturiser'] },
    { name: 'List 3', subTasks: ['Retinol'] },
  ]);
});

test('cycles forward and wraps the active routine list', () => {
  const lists = [
    { name: 'A', subTasks: ['Cleanser'] },
    { name: 'B', subTasks: ['Retinol'] },
    { name: 'C', subTasks: ['Mask'] },
  ];

  assert.equal(getNextRoutineIndex(0, lists.length), 1);
  assert.equal(getNextRoutineIndex(2, lists.length), 0);
  assert.deepEqual(getRoutineListAt(lists, 4), {
    index: 1,
    list: { name: 'B', subTasks: ['Retinol'] },
  });
});
