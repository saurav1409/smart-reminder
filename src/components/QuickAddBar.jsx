import { useMemo, useState } from 'react';
import { parseQuickAddInput } from '../utils/quickAddParser';
import { formatReminderLabel } from '../utils/taskReminderUtils';

const CATEGORY_LABELS = {
  today: '☀️ Today',
  work: '💼 Work',
  workout: '⚡ Workout',
  habit: '🎯 Skills',
};

export default function QuickAddBar({
  inputRef,
  activeTab,
  themeColor,
  now,
  onQuickAdd,
  onOpenFullModal,
}) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parsed = useMemo(
    () => parseQuickAddInput(value, { defaultCategory: activeTab, now: now || new Date() }),
    [value, activeTab, now]
  );

  const previewChips = useMemo(() => {
    if (!value.trim()) return [];
    const chips = [];
    if (parsed.explicitCategory && parsed.category !== activeTab) {
      chips.push({
        key: 'cat',
        label: CATEGORY_LABELS[parsed.category] || parsed.category,
        tone: 'bg-violet-soft/80 text-violet border-violet/25',
      });
    }
    if (parsed.priority === 'High') {
      chips.push({
        key: 'prio',
        label: '▲ High priority',
        tone: 'bg-prio-high/12 text-prio-high border-prio-high/35',
      });
    } else if (parsed.priority === 'Low') {
      chips.push({
        key: 'prio',
        label: '▼ Low priority',
        tone: 'bg-prio-low/12 text-prio-low border-prio-low/35',
      });
    }
    if (parsed.frequency !== 'One Time') {
      chips.push({
        key: 'freq',
        label: `↻ ${parsed.frequency}`,
        tone: 'bg-teal-soft/70 text-teal-dark border-teal/25',
      });
    }
    if (parsed.reminderAt) {
      chips.push({
        key: 'rem',
        label: `🔔 ${formatReminderLabel(parsed.reminderAt, now || new Date())}`,
        tone: 'bg-violet-soft/80 text-violet border-violet/25',
      });
    } else if (parsed.explicitDate) {
      chips.push({
        key: 'date',
        label: `📅 ${parsed.startDate}`,
        tone: 'bg-amber-soft/80 text-amber-dark border-amber/30',
      });
    }
    if (parsed.dueDate) {
      chips.push({
        key: 'due',
        label: `⏳ Due ${parsed.dueDate}`,
        tone: 'bg-coral-soft text-coral border-coral/25',
      });
    }
    if (Array.isArray(parsed.tags) && parsed.tags.length > 0) {
      parsed.tags.forEach((tag) => {
        chips.push({
          key: `tag-${tag}`,
          label: `#${tag}`,
          tone: 'bg-amber-soft/80 text-amber-dark border-amber/30',
        });
      });
    }
    return chips;
  }, [value, parsed, activeTab, now]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!parsed.title || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onQuickAdd(parsed);
      setValue('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-4 sm:mb-5">
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 rounded-2xl border bg-mist/45 px-3 py-1.5 transition ${
          isFocused ? 'border-violet bg-paper shadow-2xs' : 'border-line/90 hover:border-line'
        }`}
      >
        <span className="text-base font-bold text-ink-faint pl-1 select-none" aria-hidden="true">
          +
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.currentTarget.blur();
            }
          }}
          placeholder="Quick add task… (e.g. Call vendor !high @tmrw 9am)"
          aria-label="Quick add task"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base sm:text-sm text-ink outline-none placeholder:text-ink-faint"
        />
        {value.trim() ? (
          <button
            type="submit"
            disabled={!parsed.title || isSubmitting}
            className="flex-none rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition active:scale-95 disabled:opacity-45"
            style={{ backgroundColor: themeColor }}
          >
            {isSubmitting ? 'Adding…' : 'Add'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenFullModal}
            className="hidden sm:inline-flex flex-none items-center gap-1 rounded-xl bg-paper border border-line px-2.5 py-1 text-[11px] font-mono text-ink-faint hover:text-ink hover:border-violet/40 transition"
            title="Open full task form (N)"
          >
            <span>More options</span>
            <kbd className="rounded bg-mist px-1 py-0.25 text-[10px] font-bold">N</kbd>
          </button>
        )}
      </form>

      {previewChips.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1 animate-fade-in">
          {previewChips.map((chip) => (
            <span
              key={chip.key}
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-semibold ${chip.tone}`}
            >
              {chip.label}
            </span>
          ))}
        </div>
      )}

      {isFocused && !value.trim() && (
        <p className="mt-1.5 px-1 text-[11px] font-mono text-ink-faint m-0 animate-fade-in">
          Shortcuts: <span className="text-ink-soft">!high</span> ·{' '}
          <span className="text-ink-soft">#work</span> ·{' '}
          <span className="text-ink-soft">#tag</span> ·{' '}
          <span className="text-ink-soft">due:tmrw</span> ·{' '}
          <span className="text-ink-soft">@tmrw 9am</span> ·{' '}
          <span className="text-ink-soft">@+1h</span>
        </p>
      )}
    </div>
  );
}
