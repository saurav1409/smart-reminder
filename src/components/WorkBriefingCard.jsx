import { useState } from 'react';
import { getDueDateStatus } from '../utils/taskReminderUtils';

const MAX_ROWS = 4;

function BriefingGroup({ title, tone, items, renderMeta, onOpenTask, action }) {
  const [expanded, setExpanded] = useState(false);
  if (items.length === 0) return null;
  const shown = expanded ? items : items.slice(0, MAX_ROWS);
  return (
    <div className="min-w-0">
      <p className={`mb-1 text-[11px] font-bold uppercase tracking-wide ${tone}`}>
        {title} ({items.length})
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {shown.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-2 rounded-xl bg-paper/80 px-2.5 py-1.5 text-xs"
          >
            <button
              type="button"
              onClick={() => onOpenTask?.(task)}
              className="min-w-0 flex-1 truncate text-left font-medium text-ink hover:underline cursor-pointer"
              title="Open task"
            >
              {task.content}
            </button>
            <span className="flex-none font-mono text-[10.5px] text-ink-soft">{renderMeta(task)}</span>
            {action && (
              <button
                type="button"
                onClick={() => action.onClick(task)}
                className="flex-none rounded-full border border-teal/30 px-2 py-0.5 text-[10.5px] font-bold text-teal-dark transition hover:bg-teal hover:text-white active:scale-95"
              >
                {action.label}
              </button>
            )}
          </li>
        ))}
      </ul>
      {items.length > MAX_ROWS && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-[11px] font-semibold text-ink-soft hover:text-ink cursor-pointer"
        >
          {expanded ? 'Show less' : `+${items.length - MAX_ROWS} more`}
        </button>
      )}
    </div>
  );
}

/**
 * Morning work briefing: due today, replies to check, overdue. Dismissed once per day.
 * Hidden when nothing needs attention.
 */
export default function WorkBriefingCard({ briefing, onOpenTask, onGotReply, onDismiss, onShowWork }) {
  if (!briefing || briefing.total === 0) return null;
  const { replies, overdue, dueToday, soonCount } = briefing;

  const summary = [
    dueToday.length > 0 && `${dueToday.length} due today`,
    replies.length > 0 && `${replies.length} ${replies.length === 1 ? 'reply' : 'replies'} to check`,
    overdue.length > 0 && `${overdue.length} overdue`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="board-glass-card rounded-2xl border border-amber/35 bg-amber-soft/70 px-3.5 py-3 text-ink">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold leading-snug">☀️ Today&apos;s work briefing</p>
          <p className="text-xs text-ink-soft">{summary}</p>
        </div>
        <div className="flex flex-none items-center gap-1.5">
          {onShowWork && (
            <button
              type="button"
              onClick={onShowWork}
              className="rounded-full border border-line bg-paper/80 px-3 py-1 text-[11px] font-bold text-ink-soft transition hover:text-ink active:scale-95"
            >
              Open Work
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-full bg-amber-dark px-3 py-1 text-[11px] font-bold text-white transition hover:brightness-105 active:scale-95"
          >
            Got it
          </button>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
        <BriefingGroup
          title="Due today"
          tone="text-amber-dark"
          items={dueToday}
          renderMeta={(t) => t.officerName || ''}
          onOpenTask={onOpenTask}
        />
        <BriefingGroup
          title="Replies to check"
          tone="text-teal-dark"
          items={replies}
          renderMeta={(t) => `from ${t.waitingOn}`}
          onOpenTask={onOpenTask}
          action={onGotReply ? { label: 'Got reply', onClick: onGotReply } : null}
        />
        <BriefingGroup
          title="Overdue"
          tone="text-coral"
          items={overdue}
          renderMeta={(t) => getDueDateStatus(t.dueDate, briefing.todayStr)?.label || ''}
          onOpenTask={onOpenTask}
        />
      </div>

      {soonCount > 0 && (
        <p className="mt-2 text-[11px] text-ink-soft">
          Coming up: {soonCount} more due in the next 3 days.
        </p>
      )}
    </div>
  );
}
