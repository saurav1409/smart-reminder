import { useEffect, useState } from 'react';
import ModalShell from './ModalShell';
import { formatLocalDate, formatLocalDateTime } from '../utils/dateUtils';
import { buildSnoozeDateTime, buildTomorrowMorningDateTime } from '../utils/taskReminderUtils';

export default function ReminderModal({
  task,
  onSave,
  onClear,
  onClose,
  notificationPermission,
  onRequestNotificationPermission,
}) {
  const [reminderAt, setReminderAt] = useState('');

  useEffect(() => {
    if (!task) return;
    setReminderAt(task.reminderAt || buildSnoozeDateTime(60));
  }, [task]);

  const setTodayEvening = () => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(18, 0, 0, 0);
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1);
    }
    setReminderAt(formatLocalDateTime(target));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!task || !reminderAt) return;
    onSave(task.id, reminderAt);
    onClose();
  };

  return (
    <ModalShell
      isOpen={Boolean(task)}
      onClose={onClose}
      ariaLabel={task ? `Set reminder for ${task.content}` : 'Set task reminder'}
      maxWidthClass="max-w-md"
    >
      {task && (
        <>
          <div className="flex justify-between items-start gap-3 pb-4 mb-4 border-b border-line">
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-violet font-bold block">
                Task Reminder
              </span>
              <h3 className="font-display font-bold text-lg text-ink m-0 truncate">{task.content}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none"
              aria-label="Close reminder modal"
            >
              ✕
            </button>
          </div>

          {notificationPermission === 'default' && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
              <p className="text-xs text-amber-800 m-0">Enable browser alerts to get notified when due.</p>
              <button
                type="button"
                onClick={onRequestNotificationPermission}
                className="flex-none rounded-xl bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600 transition active:scale-95"
              >
                Enable
              </button>
            </div>
          )}

          {notificationPermission === 'denied' && (
            <p className="mb-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-xs text-coral">
              Browser notifications are blocked. Your reminder will still appear in the top banner inside Dayboard.
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Quick presets
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setReminderAt(buildSnoozeDateTime(30))}
                  className="rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95"
                >
                  In 30 min
                </button>
                <button
                  type="button"
                  onClick={() => setReminderAt(buildSnoozeDateTime(60))}
                  className="rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95"
                >
                  In 1 hour
                </button>
                <button
                  type="button"
                  onClick={setTodayEvening}
                  className="rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95"
                >
                  Today 6:00 PM
                </button>
                <button
                  type="button"
                  onClick={() => setReminderAt(buildTomorrowMorningDateTime(9))}
                  className="rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95"
                >
                  Tomorrow 9:00 AM
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="task-reminder-datetime" className="block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5">
                Date & Time
              </label>
              <input
                id="task-reminder-datetime"
                type="datetime-local"
                value={reminderAt}
                min={`${formatLocalDate(new Date())}T00:00`}
                onChange={(e) => setReminderAt(e.target.value)}
                className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition"
                required
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-line">
              {task.reminderAt ? (
                <button
                  type="button"
                  onClick={() => {
                    onClear(task.id);
                    onClose();
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-coral-soft text-coral font-semibold text-xs hover:bg-coral hover:text-white transition active:scale-95"
                >
                  Remove
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-mist text-ink-soft rounded-xl text-xs font-semibold hover:bg-line transition active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-violet text-white rounded-xl text-xs font-semibold hover:opacity-90 transition active:scale-95"
                >
                  Save Reminder
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </ModalShell>
  );
}
