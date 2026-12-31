import { formatLocalDate } from './dateUtils.js';
import {
  getDaysSinceLastAction,
  getWorkUrgency,
  normalizeProgressNotes,
  normalizeWaitingOn,
} from './taskReminderUtils.js';

const DATED_LINE_RE = /^(\d{4}-\d{2}-\d{2})\s*[:\-–—]\s*(.+)$/;

const isWorkRootTask = (task) =>
  Boolean(task) &&
  !task.isDeleted &&
  !task.parentId &&
  task.isMain !== false &&
  task.column !== 'completed' &&
  (task.column === 'work' || task.previousColumn === 'work');

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function extractDateWiseUpdates(task) {
  const notes = normalizeProgressNotes(task?.progressNotes);
  const seen = new Set(notes.map((n) => `${n.date}|${n.text}`));
  const updates = notes.map((n) => ({ date: n.date, text: n.text }));

  const rawRemarks = String(task?.remarks || '').trim();
  if (rawRemarks) {
    rawRemarks
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const match = line.match(DATED_LINE_RE);
        if (match) {
          const date = match[1];
          const text = match[2].trim();
          const key = `${date}|${text}`;
          if (text && !seen.has(key)) {
            seen.add(key);
            updates.push({ date, text });
          }
        } else {
          const fallbackDate = task?.startDate || (task?.createdAt ? formatLocalDate(new Date(task.createdAt)) : '');
          const key = `${fallbackDate}|${line}`;
          if (!seen.has(key)) {
            seen.add(key);
            updates.push({ date: fallbackDate || 'Note', text: line });
          }
        }
      });
  }

  return updates.sort((a, b) => {
    if (a.date === 'Note' && b.date !== 'Note') return 1;
    if (b.date === 'Note' && a.date !== 'Note') return -1;
    return a.date.localeCompare(b.date);
  });
}

export function buildOutstandingWorkReport(
  tasks = [],
  todayStr = formatLocalDate(new Date()),
  { includeWaiting = true, officerFilter = 'all' } = {}
) {
  const activeTasks = tasks.filter((t) => !t.isDeleted);
  const subtasksByParent = new Map();

  activeTasks.forEach((t) => {
    if (t.parentId) {
      const list = subtasksByParent.get(t.parentId) || [];
      list.push(t);
      subtasksByParent.set(t.parentId, list);
    }
  });

  const roots = activeTasks.filter((t) => {
    if (!isWorkRootTask(t)) return false;
    if (!includeWaiting && normalizeWaitingOn(t.waitingOn)) return false;
    if (officerFilter && officerFilter !== 'all') {
      const name = String(t.officerName || '').trim();
      if (name !== officerFilter) return false;
    }
    return true;
  });

  const items = roots.map((task) => {
    const rawSubs = (subtasksByParent.get(task.id) || []).sort(
      (a, b) => (Number(a.order) || Number(a.createdAt) || 0) - (Number(b.order) || Number(b.createdAt) || 0)
    );
    const steps = rawSubs.map((s) => ({
      id: s.id,
      content: String(s.content || '').replace(/^\s*↳\s*/, '').trim(),
      done: s.column === 'completed',
      completedDate: s.completedDate || '',
    }));
    const doneSteps = steps.filter((s) => s.done).length;
    const totalSteps = steps.length;

    const updates = extractDateWiseUpdates(task);
    const latestUpdate = updates.length > 0 ? updates[updates.length - 1] : null;
    const urgency = getWorkUrgency(task, todayStr);
    const waitingOn = normalizeWaitingOn(task.waitingOn);
    const daysSinceAction = getDaysSinceLastAction(task, rawSubs, todayStr);

    let statusLabel = 'In Progress';
    if (urgency === 'overdue') statusLabel = 'Overdue';
    else if (urgency === 'today') statusLabel = 'Due Today';
    else if (urgency === 'soon') statusLabel = 'Due Soon';
    else if (waitingOn) statusLabel = `Waiting on ${waitingOn}`;

    const attachments = Array.isArray(task.attachments) ? task.attachments : [];

    return {
      id: task.id,
      title: String(task.content || '').trim(),
      officerName: String(task.officerName || '').trim(),
      officerFileNo: String(task.officerFileNo || '').trim(),
      priority: task.priority || 'Normal',
      dueDate: task.dueDate || '',
      tags: Array.isArray(task.tags) ? task.tags : [],
      waitingOn,
      waitingSince: task.waitingSince || '',
      urgency,
      statusLabel,
      daysSinceAction,
      steps,
      doneSteps,
      totalSteps,
      updates,
      latestUpdate,
      attachmentsCount: attachments.length,
      onTodayBoard: task.column === 'today',
    };
  });

  // Sort: overdue -> today -> soon -> active (by priority & days stale) -> waiting
  const rankItem = (item) => {
    if (item.urgency === 'overdue') return 0;
    if (item.urgency === 'today') return 1;
    if (item.urgency === 'soon') return 2;
    if (item.waitingOn) return 4;
    return 3;
  };
  const priorityRank = { High: 0, Normal: 1, Low: 2 };

  items.sort((a, b) => {
    const rDiff = rankItem(a) - rankItem(b);
    if (rDiff !== 0) return rDiff;
    if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    const pDiff = (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
    if (pDiff !== 0) return pDiff;
    return (b.daysSinceAction ?? 0) - (a.daysSinceAction ?? 0);
  });

  const stats = {
    total: items.length,
    overdue: items.filter((i) => i.urgency === 'overdue').length,
    dueToday: items.filter((i) => i.urgency === 'today').length,
    waiting: items.filter((i) => Boolean(i.waitingOn)).length,
    withUpdates: items.filter((i) => i.updates.length > 0).length,
    totalSteps: items.reduce((sum, i) => sum + i.totalSteps, 0),
    pendingSteps: items.reduce((sum, i) => sum + (i.totalSteps - i.doneSteps), 0),
  };

  return { items, stats, generatedDate: todayStr };
}

export function buildOutstandingWorkExcelRows(report) {
  const { items = [] } = report || {};
  const taskRows = [];

  items.forEach((item, idx) => {
    taskRows.push({
      'S.No': idx + 1,
      'Task / Subject': item.title,
      Status: item.statusLabel,
      Priority: item.priority,
      Officer: item.officerName || '—',
      'File No.': item.officerFileNo || '—',
      'Due Date': item.dueDate || '—',
      'Days Since Action': item.daysSinceAction ?? 0,
      'Waiting On': item.waitingOn
        ? `${item.waitingOn}${item.waitingSince ? ` (since ${item.waitingSince})` : ''}`
        : '—',
      'Steps Progress': item.totalSteps > 0 ? `${item.doneSteps}/${item.totalSteps} done` : 'No steps',
      'Date-wise Updates': item.updates.length
        ? item.updates.map((u) => `${u.date}: ${u.text}`).join('\n')
        : '—',
      'Latest Update': item.latestUpdate ? `${item.latestUpdate.date}: ${item.latestUpdate.text}` : '—',
      Tags: item.tags.join(', ') || '—',
      'PDFs Attached': item.attachmentsCount || 0,
    });

    item.steps.forEach((step) => {
      taskRows.push({
        'S.No': '',
        'Task / Subject': `   ↳ ${step.content}`,
        Status: step.done ? (step.completedDate ? `Done (${step.completedDate})` : 'Done') : 'Pending',
        Priority: '',
        Officer: '',
        'File No.': '',
        'Due Date': '',
        'Days Since Action': '',
        'Waiting On': '',
        'Steps Progress': '',
        'Date-wise Updates': '',
        'Latest Update': '',
        Tags: '',
        'PDFs Attached': '',
      });
    });
  });

  return taskRows;
}

export async function exportOutstandingWorkToExcel(report) {
  const XLSX = await import('xlsx');
  const workbook = XLSX.utils.book_new();
  const { items, stats, generatedDate } = report;

  const summaryRows = [
    { Metric: 'Report', Value: 'Outstanding Work Tasks — Manager Briefing' },
    { Metric: 'Generated Date', Value: generatedDate },
    { Metric: 'Total Outstanding Tasks', Value: stats.total },
    { Metric: 'Overdue Tasks', Value: stats.overdue },
    { Metric: 'Due Today', Value: stats.dueToday },
    { Metric: 'Waiting on Reply', Value: stats.waiting },
    { Metric: 'Tasks with Date-wise Updates', Value: stats.withUpdates },
    { Metric: 'Pending Steps / Subtasks', Value: `${stats.pendingSteps} pending of ${stats.totalSteps} total` },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 28 }, { wch: 44 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Executive Summary');

  const taskRows = buildOutstandingWorkExcelRows(report);

  const tasksSheet = XLSX.utils.json_to_sheet(
    taskRows.length > 0
      ? taskRows
      : [{ 'S.No': '', 'Task / Subject': 'No outstanding work tasks.' }]
  );
  tasksSheet['!cols'] = [
    { wch: 6 },
    { wch: 38 },
    { wch: 20 },
    { wch: 10 },
    { wch: 22 },
    { wch: 18 },
    { wch: 12 },
    { wch: 16 },
    { wch: 24 },
    { wch: 15 },
    { wch: 52 },
    { wch: 38 },
    { wch: 18 },
    { wch: 13 },
  ];
  XLSX.utils.book_append_sheet(workbook, tasksSheet, 'Outstanding Tasks');

  const updateRows = [];
  items.forEach((item) => {
    if (item.updates.length === 0) return;
    item.updates.forEach((u) => {
      updateRows.push({
        'Update Date': u.date,
        'Task / Subject': item.title,
        Officer: item.officerName || '—',
        'File No.': item.officerFileNo || '—',
        Status: item.statusLabel,
        Update: u.text,
      });
    });
  });
  updateRows.sort((a, b) => b['Update Date'].localeCompare(a['Update Date']));

  const updatesSheet = XLSX.utils.json_to_sheet(
    updateRows.length > 0
      ? updateRows
      : [{ 'Update Date': '', 'Task / Subject': 'No date-wise updates recorded yet.', Officer: '', 'File No.': '', Status: '', Update: '' }]
  );
  updatesSheet['!cols'] = [
    { wch: 14 },
    { wch: 36 },
    { wch: 22 },
    { wch: 18 },
    { wch: 18 },
    { wch: 56 },
  ];
  XLSX.utils.book_append_sheet(workbook, updatesSheet, 'Date-wise Updates Log');

  XLSX.writeFile(workbook, `Outstanding_Work_Tasks_${generatedDate}.xlsx`);
}

export function buildOutstandingWorkWordHtml(report) {
  const { items, stats, generatedDate } = report;

  const badgeColors = (item) => {
    if (item.urgency === 'overdue') return 'background:#fee2e2;color:#b91c1c;';
    if (item.urgency === 'today') return 'background:#fef3c7;color:#b45309;';
    if (item.urgency === 'soon') return 'background:#fef9c3;color:#a16207;';
    if (item.waitingOn) return 'background:#ede9fe;color:#6d28d9;';
    return 'background:#e0f2fe;color:#0369a1;';
  };

  const cardsHtml = items
    .map((item, idx) => {
      const meta = [
        item.officerName ? `Officer: ${escapeHtml(item.officerName)}` : null,
        item.officerFileNo ? `File: ${escapeHtml(item.officerFileNo)}` : null,
        item.dueDate ? `Due: ${escapeHtml(item.dueDate)}` : null,
        `Priority: ${escapeHtml(item.priority)}`,
        item.daysSinceAction !== null ? `Last action: ${item.daysSinceAction}d ago` : null,
      ]
        .filter(Boolean)
        .join(' &nbsp;|&nbsp; ');

      const stepsHtml = item.steps.length
        ? `<div style="margin-top:8px;">
            <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;margin-bottom:4px;">Steps (${item.doneSteps}/${item.totalSteps} completed)</div>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;color:#1e293b;">
              ${item.steps
                .map(
                  (s) =>
                    `<li style="margin-bottom:2px;">${s.done ? '&#9745;' : '&#9744;'} <span style="${s.done ? 'text-decoration:line-through;color:#64748b;' : ''}">${escapeHtml(s.content)}</span></li>`
                )
                .join('')}
            </ul>
          </div>`
        : '';

      const updatesHtml = item.updates.length
        ? `<div style="margin-top:8px;">
            <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;margin-bottom:4px;">Date-wise Updates</div>
            <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
              ${item.updates
                .map(
                  (u) =>
                    `<tr>
                      <td style="width:96px;vertical-align:top;padding:3px 8px 3px 0;font-weight:700;color:#0f766e;white-space:nowrap;">${escapeHtml(u.date)}</td>
                      <td style="vertical-align:top;padding:3px 0;color:#1e293b;">${escapeHtml(u.text)}</td>
                    </tr>`
                )
                .join('')}
            </table>
          </div>`
        : '';

      return `<div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;margin-bottom:12px;page-break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div style="font-size:14.5px;font-weight:700;color:#0f172a;">${idx + 1}. ${escapeHtml(item.title)}</div>
          <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;${badgeColors(item)}">${escapeHtml(item.statusLabel)}</span>
        </div>
        <div style="font-size:12px;color:#475569;margin-top:4px;">${meta}</div>
        ${stepsHtml}
        ${updatesHtml}
      </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head>
  <meta charset="utf-8" />
  <title>Outstanding Work Tasks — ${escapeHtml(generatedDate)}</title>
</head>
<body style="font-family:Calibri,Arial,sans-serif;color:#0f172a;max-width:780px;margin:24px auto;line-height:1.45;">
  <h1 style="margin:0 0 4px 0;font-size:20px;color:#0f172a;">Outstanding Work Tasks — Status Briefing</h1>
  <p style="margin:0 0 16px 0;font-size:12.5px;color:#475569;">Generated on ${escapeHtml(generatedDate)}</p>
  <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:12.5px;">
    <tr>
      <td style="border:1px solid #cbd5e1;padding:8px 10px;background:#f8fafc;"><strong>Total Outstanding:</strong> ${stats.total}</td>
      <td style="border:1px solid #cbd5e1;padding:8px 10px;background:#fef2f2;"><strong>Overdue:</strong> ${stats.overdue}</td>
      <td style="border:1px solid #cbd5e1;padding:8px 10px;background:#fffbeb;"><strong>Due Today:</strong> ${stats.dueToday}</td>
      <td style="border:1px solid #cbd5e1;padding:8px 10px;background:#f5f3ff;"><strong>Waiting on Reply:</strong> ${stats.waiting}</td>
      <td style="border:1px solid #cbd5e1;padding:8px 10px;background:#f0fdfa;"><strong>Pending Steps:</strong> ${stats.pendingSteps}/${stats.totalSteps}</td>
    </tr>
  </table>
  ${cardsHtml || '<p>No outstanding work tasks found.</p>'}
</body>
</html>`;
}

export function exportOutstandingWorkToWord(report) {
  const html = buildOutstandingWorkWordHtml(report);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Outstanding_Work_Brief_${report.generatedDate}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildOutstandingWorkText(report) {
  const { items, stats, generatedDate } = report;
  const lines = [
    `OUTSTANDING WORK TASKS BRIEFING (${generatedDate})`,
    `Total: ${stats.total} | Overdue: ${stats.overdue} | Due Today: ${stats.dueToday} | Waiting: ${stats.waiting} | Pending Steps: ${stats.pendingSteps}/${stats.totalSteps}`,
    '',
  ];

  if (items.length === 0) {
    lines.push('No outstanding work tasks.');
    return lines.join('\n');
  }

  items.forEach((item, idx) => {
    const meta = [
      item.statusLabel,
      item.officerName ? `Officer: ${item.officerName}` : null,
      item.officerFileNo ? `File: ${item.officerFileNo}` : null,
      item.dueDate ? `Due: ${item.dueDate}` : null,
    ]
      .filter(Boolean)
      .join(' | ');
    lines.push(`${idx + 1}. ${item.title} [${meta}]`);

    if (item.steps.length > 0) {
      lines.push(`   Steps (${item.doneSteps}/${item.totalSteps} done):`);
      item.steps.forEach((s) => {
        lines.push(`     ${s.done ? '[x]' : '[ ]'} ${s.content}`);
      });
    }
    if (item.updates.length > 0) {
      lines.push('   Date-wise Updates:');
      item.updates.forEach((u) => {
        lines.push(`     - ${u.date}: ${u.text}`);
      });
    }
    lines.push('');
  });

  return lines.join('\n').trim();
}
