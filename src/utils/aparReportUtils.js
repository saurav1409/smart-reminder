import { formatLocalDate } from './dateUtils.js';
import { getLastActionTimestamp, normalizeProgressNotes } from './taskReminderUtils.js';

const toLocalDateFromMsOrStr = (value) => {
  if (!value) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) ? formatLocalDate(new Date(parsed)) : '';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return formatLocalDate(new Date(value));
  }
  if (typeof value?.toDate === 'function') {
    return formatLocalDate(value.toDate());
  }
  if (typeof value?.seconds === 'number') {
    return formatLocalDate(new Date(value.seconds * 1000));
  }
  return '';
};

/**
 * Returns dynamic period presets suited for APAR (including Apr–Mar Financial Years).
 */
export function getAparPeriodPresets(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 3 = Apr
  const fyStartYear = month >= 3 ? year : year - 1;
  const prevFyStartYear = fyStartYear - 1;

  const shortEnd = (y) => String(y + 1).slice(-2);

  return [
    {
      id: 'all',
      label: 'All Time',
      fromDate: null,
      toDate: null,
    },
    {
      id: 'current_fy',
      label: `FY ${fyStartYear}–${shortEnd(fyStartYear)}`,
      fromDate: `${fyStartYear}-04-01`,
      toDate: `${fyStartYear + 1}-03-31`,
    },
    {
      id: 'prev_fy',
      label: `FY ${prevFyStartYear}–${shortEnd(prevFyStartYear)}`,
      fromDate: `${prevFyStartYear}-04-01`,
      toDate: `${prevFyStartYear + 1}-03-31`,
    },
    {
      id: 'current_year',
      label: `Year ${year}`,
      fromDate: `${year}-01-01`,
      toDate: `${year}-12-31`,
    },
    {
      id: 'custom',
      label: 'Custom',
      fromDate: null,
      toDate: null,
    },
  ];
}

const isDateInRange = (dateStr, fromDate, toDate) => {
  if (!dateStr) return false;
  if (fromDate && dateStr < fromDate) return false;
  if (toDate && dateStr > toDate) return false;
  return true;
};

/**
 * Extracts and structures all non-deleted Work tasks (active + completed)
 * with their remarks, subtasks, and clean dates for an APAR Report.
 */
export function buildAparReportData(
  tasks = [],
  {
    fromDate = null,
    toDate = null,
    statusFilter = 'all',
    tagFilter = 'all',
    officerFilter = 'all',
  } = {}
) {
  const subtasksByParent = new Map();
  tasks.forEach((task) => {
    if (!task || task.isDeleted || !task.parentId) return;
    const list = subtasksByParent.get(task.parentId);
    if (list) {
      list.push(task);
    } else {
      subtasksByParent.set(task.parentId, [task]);
    }
  });

  subtasksByParent.forEach((list) => {
    list.sort((a, b) => (a.order || 0) - (b.order || 0));
  });

  const hasRangeFilter = Boolean(fromDate || toDate);
  const normalizedTagFilter =
    tagFilter && tagFilter !== 'all' ? String(tagFilter).trim().toLowerCase() : null;
  const normalizedOfficerFilter =
    officerFilter && officerFilter !== 'all' ? String(officerFilter) : null;

  const allWorkMapped = tasks
    .filter((task) => {
      if (!task || task.isDeleted || task.parentId) return false;
      const isActiveWork = task.column === 'work';
      const isCompletedWork = task.column === 'completed' && task.previousColumn === 'work';
      return isActiveWork || isCompletedWork;
    })
    .map((task) => {
      const subtasks = subtasksByParent.get(task.id) || [];
      const isCompleted = task.column === 'completed';
      const status = isCompleted ? 'Completed' : 'In Progress';
      const createdDate =
        toLocalDateFromMsOrStr(task.createdAt) || toLocalDateFromMsOrStr(task.startDate);
      const completedDates = Array.isArray(task.completedDates)
        ? task.completedDates.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()
        : [];
      const completedDate =
        toLocalDateFromMsOrStr(task.completedDate) ||
        (completedDates.length > 0 ? completedDates[completedDates.length - 1] : '');
      const lastActionMs = getLastActionTimestamp(task, subtasks);
      const lastActionDate = toLocalDateFromMsOrStr(lastActionMs);
      const tags = Array.isArray(task.tags)
        ? task.tags.map((t) => String(t || '').trim()).filter(Boolean)
        : [];

      return {
        id: task.id,
        title: String(task.content || '').trim(),
        status,
        isCompleted,
        priority: task.priority || 'Normal',
        remarks: String(task.remarks || '').trim(),
        progressNotes: normalizeProgressNotes(task.progressNotes),
        frequency: task.frequency || 'One Time',
        dueDate: task.dueDate || '',
        tags,
        officerId:
          task.officerId !== '' && task.officerId != null && Number.isFinite(Number(task.officerId))
            ? Number(task.officerId)
            : null,
        officerName: String(task.officerName || '').trim(),
        officerFileNo: String(task.officerFileNo || '').trim(),
        createdDate,
        completedDate,
        lastActionDate,
        completedDates,
        order: task.order || 0,
        subtasks: subtasks.map((sub) => ({
          id: sub.id,
          content: String(sub.content || '').trim(),
          completed: sub.column === 'completed',
        })),
      };
    });

  // Collect available tags & officers across all work tasks for modal filter chips
  const availableTagsMap = new Map();
  const availableOfficersMap = new Map();
  allWorkMapped.forEach((item) => {
    item.tags.forEach((t) => {
      const key = t.toLowerCase();
      if (!availableTagsMap.has(key)) availableTagsMap.set(key, t);
    });
    if (item.officerId != null && item.officerName) {
      const key = String(item.officerId);
      if (!availableOfficersMap.has(key)) {
        availableOfficersMap.set(key, {
          id: item.officerId,
          name: item.officerName,
          fileNo: item.officerFileNo,
        });
      }
    }
  });

  const items = allWorkMapped
    .filter((item) => {
      if (statusFilter === 'completed' && !item.isCompleted) return false;
      if (statusFilter === 'in_progress' && item.isCompleted) return false;

      if (normalizedTagFilter) {
        if (normalizedTagFilter === '__untagged__') {
          if (item.tags.length > 0) return false;
        } else if (!item.tags.some((t) => t.toLowerCase() === normalizedTagFilter)) {
          return false;
        }
      }

      if (normalizedOfficerFilter) {
        if (normalizedOfficerFilter === '__unlinked__') {
          if (item.officerId != null) return false;
        } else if (String(item.officerId) !== normalizedOfficerFilter) {
          return false;
        }
      }

      if (!hasRangeFilter) return true;
      const candidateDates = [
        item.completedDate,
        item.lastActionDate,
        item.createdDate,
        ...item.completedDates,
        ...item.progressNotes.map((n) => n.date),
      ].filter(Boolean);
      return candidateDates.some((d) => isDateInRange(d, fromDate, toDate));
    })
    // Only report the progress notes logged inside the selected period.
    .map((item) =>
      hasRangeFilter
        ? { ...item, progressNotes: item.progressNotes.filter((n) => isDateInRange(n.date, fromDate, toDate)) }
        : item
    )
    .sort((a, b) => {
      // Completed tasks first (newest completed first), then In Progress (most recent activity first)
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1;
      const aDate = a.isCompleted ? a.completedDate || a.lastActionDate : a.lastActionDate || a.createdDate;
      const bDate = b.isCompleted ? b.completedDate || b.lastActionDate : b.lastActionDate || b.createdDate;
      if (aDate !== bDate) return (bDate || '').localeCompare(aDate || '');
      return a.order - b.order;
    });

  const completedCount = items.filter((i) => i.isCompleted).length;
  const inProgressCount = items.length - completedCount;
  const withRemarksCount = items.filter((i) => Boolean(i.remarks) || i.progressNotes.length > 0).length;

  return {
    items,
    availableTags: Array.from(availableTagsMap.values()).sort((a, b) => a.localeCompare(b)),
    availableOfficers: Array.from(availableOfficersMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    stats: {
      total: items.length,
      completed: completedCount,
      inProgress: inProgressCount,
      withRemarks: withRemarksCount,
    },
  };
}

/**
 * Formats APAR report items into clean, spreadsheet-ready rows.
 */
export function formatAparExcelRows(items = []) {
  return items.map((item, idx) => ({
    'S.No': idx + 1,
    Task: item.title,
    Officer: item.officerName || '—',
    'File No.': item.officerFileNo || '—',
    Tags: item.tags?.length > 0 ? item.tags.join(', ') : '—',
    Status: item.status,
    Priority: item.priority,
    'Due Date': item.dueDate || '—',
    Remarks: item.remarks || '—',
    'Progress Notes':
      item.progressNotes?.length > 0
        ? item.progressNotes.map((n) => `[${n.date}] ${n.text}`).join('\n')
        : '—',
    Subtasks:
      item.subtasks.length > 0
        ? item.subtasks.map((s) => `${s.completed ? '[Done]' : '[Pending]'} ${s.content}`).join('\n')
        : '—',
    Frequency: item.frequency,
    'Created Date': item.createdDate || '—',
    'Last Action Date': item.lastActionDate || '—',
    'Completed Date': item.completedDate || '—',
  }));
}

/**
 * Formats APAR report data as clean, copy-ready Markdown for self-appraisal drafting.
 * Supports grouping by `'status'` (default), `'tag'`, or `'officer'`.
 */
export function formatAparMarkdown(
  reportData,
  { periodLabel = 'All Time', generatedDate = formatLocalDate(new Date()), groupBy = 'status' } = {}
) {
  const { items = [], stats } = reportData || { items: [], stats: { total: 0, completed: 0, inProgress: 0 } };

  const lines = [
    '# APAR Report — Work Tasks & Remarks',
    '',
    `- **Period:** ${periodLabel}`,
    `- **Generated:** ${generatedDate}`,
    `- **Summary:** ${stats.total} total tasks (${stats.completed} completed, ${stats.inProgress} in progress)`,
    '',
  ];

  const renderSection = (heading, sectionItems) => {
    if (sectionItems.length === 0) return;
    lines.push(`## ${heading} (${sectionItems.length})`, '');
    sectionItems.forEach((item, index) => {
      const dateMeta = item.isCompleted
        ? item.completedDate
          ? `Completed: ${item.completedDate}`
          : ''
        : item.lastActionDate
          ? `Last action: ${item.lastActionDate}`
          : '';
      const officerMeta = item.officerName
        ? `Officer: ${item.officerName}${item.officerFileNo ? ` (${item.officerFileNo})` : ''}`
        : '';
      const tagMeta = item.tags?.length > 0 ? item.tags.map((t) => `#${t}`).join(' ') : '';
      const dueMeta = item.dueDate ? `Due: ${item.dueDate}` : '';
      const statusMeta = groupBy !== 'status' ? item.status : '';
      const metaParts = [
        statusMeta,
        item.priority !== 'Normal' ? `Priority: ${item.priority}` : '',
        officerMeta,
        tagMeta,
        dueMeta,
        dateMeta,
      ].filter(Boolean);
      const metaSuffix = metaParts.length > 0 ? ` _(${metaParts.join(' · ')})_` : '';

      lines.push(`${index + 1}. **${item.title}**${metaSuffix}`);
      if (item.remarks) {
        lines.push(`   - **Remarks:** ${item.remarks}`);
      }
      if (item.progressNotes?.length > 0) {
        lines.push('   - **Progress notes:**');
        item.progressNotes.forEach((n) => {
          lines.push(`     - ${n.date}: ${n.text}`);
        });
      }
      if (item.subtasks.length > 0) {
        lines.push('   - **Subtasks:**');
        item.subtasks.forEach((sub) => {
          lines.push(`     - [${sub.completed ? 'x' : ' '}] ${sub.content}`);
        });
      }
      lines.push('');
    });
  };

  if (items.length === 0) {
    lines.push('_No work tasks found for the selected period and filter._', '');
  } else if (groupBy === 'tag') {
    const groups = new Map();
    items.forEach((item) => {
      const groupKeys = item.tags?.length > 0 ? item.tags : ['Untagged'];
      groupKeys.forEach((key) => {
        const list = groups.get(key) || [];
        list.push(item);
        groups.set(key, list);
      });
    });
    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      if (a === 'Untagged') return 1;
      if (b === 'Untagged') return -1;
      return a.localeCompare(b);
    });
    sortedKeys.forEach((key) => renderSection(key === 'Untagged' ? 'General / Untagged' : `#${key}`, groups.get(key)));
  } else if (groupBy === 'officer') {
    const groups = new Map();
    items.forEach((item) => {
      const label = item.officerName
        ? `${item.officerName}${item.officerFileNo ? ` (${item.officerFileNo})` : ''}`
        : 'General / Unlinked';
      const list = groups.get(label) || [];
      list.push(item);
      groups.set(label, list);
    });
    const sortedKeys = Array.from(groups.keys()).sort((a, b) => {
      if (a === 'General / Unlinked') return 1;
      if (b === 'General / Unlinked') return -1;
      return a.localeCompare(b);
    });
    sortedKeys.forEach((key) => renderSection(key, groups.get(key)));
  } else {
    const completedItems = items.filter((i) => i.isCompleted);
    const inProgressItems = items.filter((i) => !i.isCompleted);
    renderSection('Completed Work Tasks', completedItems);
    renderSection('In Progress Work Tasks', inProgressItems);
  }

  return lines.join('\n').trim() + '\n';
}
