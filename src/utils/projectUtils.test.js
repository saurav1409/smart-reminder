import assert from 'node:assert/strict';
import test from 'node:test';
import { remapImportedCollections } from './excelSerialization.js';
import { buildHistoryEntries, searchHistory } from './historyUtils.js';
import {
  getProjectStats,
  getUrlHost,
  groupProjectItems,
  parseChecklistLines,
  sortProjects,
  splitTextAndUrl,
} from './projectUtils.js';

const projects = [
  { id: 'flat', name: 'Our new flat', createdAt: 100, updatedAt: 100 },
  { id: 'trip', name: 'Japan trip', createdAt: 200, updatedAt: 200 },
];
const at = (y, m, d) => new Date(y, m - 1, d, 12).getTime();
const items = [
  { id: 'i1', projectId: 'flat', kind: 'idea', text: 'Cane pendant lamp', url: 'https://shop.com/lamp', createdAt: at(2026, 12, 1) },
  { id: 'c1', projectId: 'flat', kind: 'check', text: 'Check water pressure', done: true, doneDate: '2026-12-10', createdAt: at(2026, 12, 2) },
  { id: 'c2', projectId: 'flat', kind: 'check', text: 'Collect possession letter', done: false, createdAt: at(2026, 12, 3) },
  { id: 'l1', projectId: 'flat', kind: 'link', text: 'Tile catalogue', url: 'https://tiles.in', createdAt: at(2026, 12, 4) },
  { id: 'orphan', projectId: 'gone', kind: 'idea', text: 'Lost', createdAt: at(2026, 12, 5) },
];

test('splitTextAndUrl lifts the first link out of the text', () => {
  assert.deepEqual(splitTextAndUrl('Cane lamp https://shop.com/x?a=1, for the hall'), {
    text: 'Cane lamp, for the hall',
    url: 'https://shop.com/x?a=1',
  });
  assert.deepEqual(splitTextAndUrl('www.ikea.com/in'), { text: 'ikea.com', url: 'https://www.ikea.com/in' });
  assert.deepEqual(splitTextAndUrl('White walls'), { text: 'White walls', url: '' });
  assert.deepEqual(splitTextAndUrl('javascript:alert(1)'), { text: 'javascript:alert(1)', url: '' });
  assert.equal(getUrlHost('not a url'), '');
});

test('parseChecklistLines strips bullets and numbering but keeps real leading numbers', () => {
  assert.deepEqual(parseChecklistLines('- Taps\n2) Switches\n\n[ ] Windows\n• Doors\n3 keys per door\r\n☐ Lift'), [
    'Taps',
    'Switches',
    'Windows',
    'Doors',
    '3 keys per door',
    'Lift',
  ]);
});

test('project items are grouped with open checks first, and counted', () => {
  const { ideas, checks, links } = groupProjectItems(items, 'flat');
  assert.deepEqual([ideas.length, links.length], [1, 1]);
  assert.deepEqual(checks.map((c) => c.id), ['c2', 'c1']);
  assert.deepEqual(getProjectStats(items, 'flat'), { ideas: 1, checks: 2, done: 1, links: 1, percent: 50 });
  assert.equal(getProjectStats([], 'flat').percent, 0);
  assert.deepEqual(sortProjects(projects, items).map((p) => p.id), ['flat', 'trip']);
});

test('history includes project items, findable by text, project name and link', () => {
  const entries = buildHistoryEntries([], projects, items);
  assert.equal(entries.length, 4); // the item without a project is left out
  assert.equal(entries.find((e) => e.taskId === 'c1').date, '2026-12-10');
  assert.equal(entries.find((e) => e.taskId === 'c2').date, '2026-12-03');
  assert.deepEqual(searchHistory(entries, { query: 'flat lamp' }).map((e) => e.taskId), ['i1']);
  assert.deepEqual(searchHistory(entries, { query: 'tiles.in', kind: 'project' }).map((e) => e.taskId), ['l1']);
});

test('Excel import keeps project items linked to their project', () => {
  let n = 0;
  const out = remapImportedCollections({ projects, projectItems: items }, (c) => `${c}-${++n}`, 'u1');
  assert.equal(out.project_items.length, 4);
  assert.ok(out.project_items.every((i) => i.data.projectId === out.projects[0].id && i.data.userId === 'u1'));
});
