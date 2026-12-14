import {
  formatLocalDate,
  formatLocalDateTime,
  parseLocalDate,
  shiftLocalDate,
} from './dateUtils.js';
import { buildSnoozeDateTime } from './taskReminderUtils.js';

const pad = (n) => String(n).padStart(2, '0');

const CATEGORY_MAP = {
  today: 'today',
  work: 'work',
  workout: 'workout',
  habit: 'habit',
  skill: 'habit',
  skills: 'habit',
};

const PRIORITY_MAP = {
  high: 'High',
  h: 'High',
  low: 'Low',
  l: 'Low',
  normal: 'Normal',
  med: 'Normal',
  medium: 'Normal',
};

/**
 * Parses a time token such as "9am", "6:30pm", "18:00", or "09:15".
 * Returns `{ hours, minutes, hhmm }` or `null`.
 */
export function parseTimeToken(token) {
  if (!token || typeof token !== 'string') return null;
  const match = token.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] !== undefined ? parseInt(match[2], 10) : 0;
  const meridiem = match[3] || null;

  // Bare integers without ":" or am/pm (e.g. "2026" or "5") are ambiguous — require ":" or am/pm.
  if (match[2] === undefined && !meridiem) return null;
  if (minutes < 0 || minutes > 59) return null;

  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'pm' && hours !== 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return { hours, minutes, hhmm: `${pad(hours)}:${pad(minutes)}` };
}

/**
 * Parses inline quick-add shorthand:
 * - Priority: `!high`, `!h`, `!low`, `!l`, `!normal`
 * - Category: `#today`, `#work`, `#workout`, `#skills` / `#habit`
 * - Recurrence: `@daily`
 * - Relative reminder: `@+30m`, `@+1h`, `@+2hr`
 * - Date + optional time: `@today [9am]`, `@tomorrow [9:30am]`, `@tmrw [18:00]`, `@YYYY-MM-DD [time]`
 * - Time-only reminder: `@9am`, `@6:30pm`, `@18:00` (schedules today, or tomorrow if already passed)
 */
export function parseQuickAddInput(rawInput, { defaultCategory = 'today', now = new Date() } = {}) {
  const input = String(rawInput || '').trim();
  const todayStr = formatLocalDate(now);
  const safeDefaultCategory = ['today', 'work', 'workout', 'habit'].includes(defaultCategory)
    ? defaultCategory
    : 'today';

  let category = safeDefaultCategory;
  let priority = 'Normal';
  let frequency = 'One Time';
  let startDate = todayStr;
  let dueDate = null;
  let reminderAt = null;
  let explicitDate = false;
  let explicitCategory = false;
  const tags = [];
  const seenTags = new Set();

  const tokens = input.split(/\s+/).filter(Boolean);
  const keptTokens = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const lower = token.toLowerCase();

    // Priority: !high, !low, !normal
    if (lower.startsWith('!') && lower.length > 1) {
      const mapped = PRIORITY_MAP[lower.slice(1)];
      if (mapped) {
        priority = mapped;
        continue;
      }
    }

    // Category or tag: #today, #work, #workout, #skills OR #customTag
    if (lower.startsWith('#') && lower.length > 1) {
      const rawTag = token.slice(1);
      const mapped = CATEGORY_MAP[lower.slice(1)];
      if (mapped) {
        category = mapped;
        explicitCategory = true;
        continue;
      }
      if (/^[a-zA-Z0-9_-]{1,32}$/.test(rawTag) && tags.length < 20) {
        const tagKey = rawTag.toLowerCase();
        if (!seenTags.has(tagKey)) {
          seenTags.add(tagKey);
          tags.push(rawTag);
        }
        continue;
      }
    }

    // Due date token: due:today, due:tomorrow, due:tmrw, due:YYYY-MM-DD
    if (lower.startsWith('due:') && lower.length > 4) {
      const dueVal = lower.slice(4);
      if (dueVal === 'today') {
        dueDate = todayStr;
        continue;
      }
      if (dueVal === 'tomorrow' || dueVal === 'tmrw') {
        dueDate = shiftLocalDate(todayStr, 1);
        continue;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(dueVal) && parseLocalDate(dueVal)) {
        dueDate = dueVal;
        continue;
      }
    }

    // Schedule / reminder tokens starting with @
    if (lower.startsWith('@') && lower.length > 1) {
      const body = lower.slice(1);

      if (body === 'daily') {
        frequency = 'Daily';
        continue;
      }

      // Relative snooze: @+30m, @+1h, @+2hr, @+45min
      const relMatch = body.match(/^\+(\d+)(m|min|mins|h|hr|hrs)$/);
      if (relMatch) {
        const amount = parseInt(relMatch[1], 10);
        const unit = relMatch[2];
        if (amount > 0 && amount <= 10080) {
          const minutes = unit.startsWith('h') ? amount * 60 : amount;
          reminderAt = buildSnoozeDateTime(minutes, now);
          continue;
        }
      }

      // Date keyword or ISO date: @today, @tomorrow, @tmrw, @2026-12-15
      let resolvedDate = null;
      if (body === 'today') {
        resolvedDate = todayStr;
      } else if (body === 'tomorrow' || body === 'tmrw') {
        resolvedDate = shiftLocalDate(todayStr, 1);
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(body) && parseLocalDate(body)) {
        resolvedDate = body;
      }

      if (resolvedDate) {
        startDate = resolvedDate;
        explicitDate = true;
        // Consume an immediately following time token if present (e.g. "@tomorrow 9am")
        const nextTime = i + 1 < tokens.length ? parseTimeToken(tokens[i + 1]) : null;
        if (nextTime) {
          reminderAt = `${resolvedDate}T${nextTime.hhmm}`;
          i += 1;
        }
        continue;
      }

      // Time-only reminder: @9am, @6:30pm, @18:00
      const parsedTime = parseTimeToken(body);
      if (parsedTime) {
        const candidate = new Date(now);
        candidate.setHours(parsedTime.hours, parsedTime.minutes, 0, 0);
        if (candidate.getTime() <= now.getTime()) {
          candidate.setDate(candidate.getDate() + 1);
        }
        reminderAt = formatLocalDateTime(candidate);
        continue;
      }
    }

    keptTokens.push(token);
  }

  const title = keptTokens.join(' ').trim();

  return {
    title,
    category,
    explicitCategory,
    priority,
    frequency,
    recurrenceData: null,
    startDate,
    dueDate,
    tags,
    explicitDate,
    remarks: '',
    reminderAt,
    targetHours: category === 'habit' ? 1 : null,
    targetDate: null,
    workoutType: category === 'workout' ? 'bodyweight' : null,
    taskType: null,
    routineLists: null,
    routineIndex: null,
    routineNextIndex: null,
    subTasks: [],
  };
}
