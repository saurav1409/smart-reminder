import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOutstandingWorkExcelRows,
  buildOutstandingWorkReport,
  buildOutstandingWorkText,
  buildOutstandingWorkWordHtml,
} from './outstandingWorkExport.js';

test('buildOutstandingWorkReport aggregates steps, date-wise updates, and excludes completed/deleted tasks', () => {
  const tasks = [
    {
      id: 'w1',
      content: 'Baggage issue',
      column: 'today',
      previousColumn: 'work',
      isMain: true,
      isDeleted: false,
      priority: 'High',
      dueDate: '2026-12-31',
      officerName: 'Mr K. Vijay Shankar',
      officerFileNo: 'F-101',
      progressNotes: [
        { date: '2026-12-21', text: 'Requested quote', at: 1 },
        { date: '2026-12-31', text: 'Email sent to packer', at: 2 },
      ],
      remarks: '2026-12-25: Followed up on phone',
      waitingOn: 'Packer',
      waitingSince: '2026-12-31',
    },
    {
      id: 's1',
      parentId: 'w1',
      isMain: false,
      isDeleted: false,
      column: 'completed',
      content: 'Get JS AD approval',
      order: 1,
    },
    {
      id: 's2',
      parentId: 'w1',
      isDeleted: false,
      column: 'work',
      content: '↳ Receive revised invoice',
      order: 2,
    },
    {
      id: 'done1',
      content: 'Already finished',
      column: 'completed',
      previousColumn: 'work',
      isMain: true,
      isDeleted: false,
    },
    {
      id: 't1',
      content: 'Personal errand',
      column: 'today',
      isMain: true,
      isDeleted: false,
    },
  ];

  const report = buildOutstandingWorkReport(tasks, '2026-12-31');
  assert.equal(report.stats.total, 1);
  assert.equal(report.stats.dueToday, 1);
  assert.equal(report.stats.waiting, 1);
  assert.equal(report.stats.totalSteps, 2);
  assert.equal(report.stats.pendingSteps, 1);

  const item = report.items[0];
  assert.equal(item.title, 'Baggage issue');
  assert.equal(item.updates.length, 3);
  assert.equal(item.updates[0].date, '2026-12-21');
  assert.equal(item.updates[1].date, '2026-12-25');
  assert.equal(item.updates[2].date, '2026-12-31');
  assert.equal(item.doneSteps, 1);

  const txt = buildOutstandingWorkText(report);
  assert.equal(txt.includes('Baggage issue'), true);
  assert.equal(txt.includes('[x] Get JS AD approval'), true);
  assert.equal(txt.includes('[ ] Receive revised invoice'), true);
  assert.equal(txt.includes('2026-12-25: Followed up on phone'), true);

  const html = buildOutstandingWorkWordHtml(report);
  assert.equal(html.includes('Outstanding Work Tasks'), true);
  assert.equal(html.includes('Baggage issue'), true);

  const excelRows = buildOutstandingWorkExcelRows(report);
  assert.equal(excelRows.length, 3);
  assert.deepEqual(Object.keys(excelRows[0]), [
    'S.No',
    'Task / Subject',
    'Status',
    'Date-wise Updates',
    'Priority',
    'Tags',
    'PDFs Attached',
  ]);
  assert.equal(excelRows[0]['S.No'], 1);
  assert.equal(excelRows[0]['Task / Subject'], 'Baggage issue');
  assert.equal(excelRows[0]['Date-wise Updates'].includes('2026-12-31: Email sent to packer'), true);
  assert.equal(excelRows[1]['S.No'], '');
  assert.equal(excelRows[1]['Task / Subject'], '   ↳ Get JS AD approval');
  assert.equal(excelRows[1].Status, 'Done');
  assert.equal(excelRows[2]['Task / Subject'], '   ↳ Receive revised invoice');
  assert.equal(excelRows[2].Status, 'Pending');
});
