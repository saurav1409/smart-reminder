import { useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Dumbbell,
  Flame,
  HeartPulse,
  RefreshCw,
  Sun,
  Tv,
  Wallet,
} from 'lucide-react';
import ModalShell from './ModalShell';

const formatCurrency = (amount, symbol, indianGrouping) => {
  const num = Number(amount) || 0;
  try {
    return `${symbol}${num.toLocaleString(indianGrouping ? 'en-IN' : 'en-US', {
      maximumFractionDigits: 0,
    })}`;
  } catch {
    return `${symbol}${Math.round(num)}`;
  }
};

export default function MorningBriefingModal({
  isOpen,
  onClose,
  briefing,
  settings,
  onUpdateSettings,
  onNavigate,
  koshUser,
  koshLoading,
  koshError,
  onConnectKosh,
  onConnectKoshEmail,
  onDisconnectKosh,
  onRefreshKosh,
}) {
  const [showKoshForm, setShowKoshForm] = useState(false);
  const [koshEmail, setKoshEmail] = useState('');
  const [koshPassword, setKoshPassword] = useState('');

  if (!isOpen || !briefing) return null;

  const todayDisplay = (() => {
    const [y, m, d] = String(briefing.todayKey || '').split('-').map(Number);
    if (!y || !m || !d) return 'Today';
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  })();

  const finance = briefing.financeSummary;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Daily Morning Briefing"
      maxWidthClass="max-w-lg"
    >
      <div className="flex flex-col max-h-[84vh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-line/70 flex-none">
          <div>
            <div className="flex items-center gap-2 text-amber-dark font-mono text-[11px] font-bold uppercase tracking-wider">
              <Sun className="w-3.5 h-3.5" />
              <span>Daily Morning Briefing</span>
            </div>
            <h2 className="font-display font-bold text-xl text-ink m-0 mt-0.5">{todayDisplay}</h2>
          </div>
          <div className="flex items-center gap-1.5 pr-7">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft border border-amber/30 px-2.5 py-1 text-xs font-bold text-amber-dark">
              <Flame className="w-3.5 h-3.5 fill-current" />
              {briefing.streak}d streak
            </span>
          </div>
        </div>

        {/* Scrollable Summary Cards */}
        <div className="overflow-y-auto py-3.5 space-y-2.5 pr-0.5 flex-1">
          {/* Today & Work Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('board', 'today')}
              className="text-left rounded-2xl border border-line bg-mist/45 hover:bg-mist/80 p-3.5 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Today &amp; Skills
                </span>
                <span className="font-mono text-xs font-extrabold text-ink">
                  {briefing.todayTasks.length}
                </span>
              </div>
              {briefing.todayTasks.length === 0 ? (
                <p className="text-xs text-ink-faint m-0">No pending tasks for today.</p>
              ) : (
                <ul className="m-0 pl-3.5 text-xs text-ink-soft space-y-0.5">
                  {briefing.todayTasks.slice(0, 3).map((t) => (
                    <li key={t.id} className="truncate">
                      {t.content}
                    </li>
                  ))}
                  {briefing.todayTasks.length > 3 && (
                    <li className="text-[11px] text-ink-faint list-none">
                      +{briefing.todayTasks.length - 3} more
                    </li>
                  )}
                </ul>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('board', 'work')}
              className="text-left rounded-2xl border border-line bg-mist/45 hover:bg-mist/80 p-3.5 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-dark">
                  <Briefcase className="w-3.5 h-3.5" />
                  Work
                </span>
                <span className="font-mono text-xs font-extrabold text-ink">
                  {briefing.workTasks.length}
                </span>
              </div>
              {briefing.workTasks.length === 0 ? (
                <p className="text-xs text-ink-faint m-0">All work tasks clear.</p>
              ) : (
                <div className="space-y-1">
                  {(briefing.overdueWork.length > 0 || briefing.dueTodayWork.length > 0 || (briefing.staleWork?.length || 0) > 0 || (briefing.replyChecks?.length || 0) > 0) && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {briefing.overdueWork.length > 0 && (
                        <span className="rounded-md bg-coral-soft px-1.5 py-0.5 text-[10.5px] font-bold text-coral">
                          {briefing.overdueWork.length} overdue
                        </span>
                      )}
                      {briefing.dueTodayWork.length > 0 && (
                        <span className="rounded-md bg-amber-soft px-1.5 py-0.5 text-[10.5px] font-bold text-amber-dark">
                          {briefing.dueTodayWork.length} due today
                        </span>
                      )}
                      {(briefing.replyChecks?.length || 0) > 0 && (
                        <span className="rounded-md bg-teal-soft px-1.5 py-0.5 text-[10.5px] font-bold text-teal-dark">
                          {briefing.replyChecks.length} {briefing.replyChecks.length === 1 ? 'reply' : 'replies'} to check
                        </span>
                      )}
                      {(briefing.staleWork?.length || 0) > 0 && (
                        <span className="rounded-md bg-coral-soft/80 border border-coral/25 px-1.5 py-0.5 text-[10.5px] font-bold text-coral">
                          {briefing.staleWork.length} stale (7d+)
                        </span>
                      )}
                    </div>
                  )}
                  {briefing.staleWork?.length > 0 ? (
                    <p className="text-xs text-coral m-0 truncate font-medium">
                      Needs nudge ({briefing.staleWork[0].daysSinceAction}d): {briefing.staleWork[0].task?.content}
                    </p>
                  ) : (
                    <p className="text-xs text-ink-soft m-0 truncate">
                      Top: {briefing.workTasks[0]?.content}
                    </p>
                  )}
                </div>
              )}
            </button>
          </div>

          {/* Workout, Habits & Medicines */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('board', 'workout')}
              className="text-left rounded-2xl border border-line bg-mist/45 hover:bg-mist/80 p-3.5 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Dumbbell className="w-3.5 h-3.5 text-violet" />
                  Workout &amp; Habits
                </span>
                <span className="font-mono text-xs font-extrabold text-ink">
                  {briefing.workoutCount} / {briefing.habitsPending.length}h
                </span>
              </div>
              <p className="text-xs text-ink-soft m-0">
                {briefing.workoutCount > 0
                  ? `${briefing.workoutCount} workout item${briefing.workoutCount === 1 ? '' : 's'} scheduled`
                  : 'Rest day or workout logged'}
                {briefing.habitsPending.length > 0
                  ? ` · ${briefing.habitsPending.length} habit${briefing.habitsPending.length === 1 ? '' : 's'} left`
                  : ''}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="text-left rounded-2xl border border-line bg-mist/45 hover:bg-mist/80 p-3.5 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-coral">
                  <HeartPulse className="w-3.5 h-3.5" />
                  Medicines
                </span>
                <span className="font-mono text-xs font-extrabold text-ink">
                  {briefing.pendingDoses.length}/{briefing.dosesTotal}
                </span>
              </div>
              <p className="text-xs text-ink-soft m-0">
                {briefing.dosesTotal === 0
                  ? 'No doses scheduled today'
                  : briefing.pendingDoses.length === 0
                    ? 'All doses taken today!'
                    : `${briefing.pendingDoses.length} dose${briefing.pendingDoses.length === 1 ? '' : 's'} pending today`}
              </p>
            </button>
          </div>

          {/* Yesterday's Expenditure (Kosh Finance) */}
          <div className="rounded-2xl border border-line bg-mist/45 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                Yesterday&apos;s Spend (Kosh)
              </span>
              {koshUser ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onRefreshKosh}
                    disabled={koshLoading}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${koshLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={onDisconnectKosh}
                    className="text-[11px] font-semibold text-ink-faint hover:text-coral cursor-pointer"
                  >
                    Unlink
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowKoshForm((prev) => !prev)}
                  disabled={koshLoading}
                  className="rounded-lg bg-violet px-2.5 py-1 text-[11px] font-semibold text-white hover:brightness-105 transition cursor-pointer disabled:opacity-60"
                >
                  {showKoshForm ? 'Close' : 'Connect Kosh'}
                </button>
              )}
            </div>

            {koshError && <p className="text-xs text-coral m-0 mb-1.5">{koshError}</p>}

            {!koshUser && showKoshForm && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await onConnectKoshEmail(koshEmail, koshPassword);
                  if (ok) {
                    setKoshPassword('');
                    setShowKoshForm(false);
                  }
                }}
                className="mb-2 rounded-xl border border-line bg-paper p-2.5 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    value={koshEmail}
                    onChange={(e) => setKoshEmail(e.target.value)}
                    placeholder="Kosh Email"
                    className="rounded-lg border border-line bg-mist px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-violet"
                    required
                  />
                  <input
                    type="password"
                    value={koshPassword}
                    onChange={(e) => setKoshPassword(e.target.value)}
                    placeholder="Kosh Password"
                    className="rounded-lg border border-line bg-mist px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-violet"
                    required
                  />
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="submit"
                    disabled={koshLoading}
                    className="rounded-lg bg-violet px-3 py-1.5 text-[11px] font-semibold text-white hover:brightness-105 transition cursor-pointer disabled:opacity-60"
                  >
                    {koshLoading ? 'Signing in...' : 'Sign in to Kosh'}
                  </button>
                  <button
                    type="button"
                    onClick={onConnectKosh}
                    disabled={koshLoading}
                    className="text-[11px] font-semibold text-violet hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Or try Google Popup
                  </button>
                </div>
              </form>
            )}

            {!koshUser ? (
              <p className="text-xs text-ink-faint m-0">
                Link your Kosh account once to automatically include yesterday&apos;s expenses here.
              </p>
            ) : koshLoading && !finance ? (
              <p className="text-xs text-ink-faint m-0">Loading yesterday&apos;s expenses...</p>
            ) : !finance?.currencies?.length ? (
              <p className="text-xs text-ink-soft m-0">
                No expenses recorded for {briefing.yesterdayKey}.
              </p>
            ) : (
              <div className="space-y-1.5">
                {finance.currencies.map((cur) => (
                  <div key={cur.code} className="flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-base font-extrabold text-ink">
                        {formatCurrency(cur.totalExpense, cur.symbol, cur.indianGrouping)}
                      </span>
                      <span className="text-[11px] text-ink-faint">
                        {cur.count} expense{cur.count === 1 ? '' : 's'} ({cur.code})
                      </span>
                    </div>
                    {cur.topCategories?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {cur.topCategories.map((c) => (
                          <span
                            key={c.category}
                            className="rounded-md bg-paper border border-line px-2 py-0.5 text-[11px] text-ink-soft"
                          >
                            {c.category}:{' '}
                            <strong className="text-ink">
                              {formatCurrency(c.amount, cur.symbol, cur.indianGrouping)}
                            </strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Watchlist */}
          <button
            type="button"
            onClick={() => onNavigate('watchlist')}
            className="w-full text-left rounded-2xl border border-line bg-mist/45 hover:bg-mist/80 p-3.5 transition cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                <Tv className="w-3.5 h-3.5 text-teal" />
                Watchlist &amp; Reading
              </span>
              <span className="font-mono text-[11px] font-bold text-ink-soft">
                {briefing.watchingCount} watching · {briefing.readingCount} reading ·{' '}
                {briefing.toReadCount} to read
              </span>
            </div>
            {briefing.showNotices?.length > 0 ? (
              <p className="text-xs text-violet font-medium m-0 truncate">
                {briefing.showNotices[0].message || briefing.showNotices[0].title}
              </p>
            ) : (
              <p className="text-xs text-ink-faint m-0">
                Tap to open Movies, Shows &amp; Books watchlist.
              </p>
            )}
          </button>

          {/* Notification Schedule Settings */}
          <div className="rounded-2xl border border-line bg-paper p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Bell className="w-3.5 h-3.5 text-violet" />
              <span>Daily Notification Schedule</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.morningEnabled)}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, morningEnabled: e.target.checked })
                  }
                />
                Morning Briefing alert
              </label>
              <input
                type="time"
                value={settings.morningTime || '08:00'}
                disabled={!settings.morningEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, morningTime: e.target.value || '08:00' })
                }
                aria-label="Morning briefing time"
                className="rounded-lg border border-line bg-mist px-2.5 py-1 text-xs font-mono text-ink disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.workoutEnabled)}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, workoutEnabled: e.target.checked })
                  }
                />
                Workout start reminder
              </label>
              <input
                type="time"
                value={settings.workoutTime || '07:00'}
                disabled={!settings.workoutEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, workoutTime: e.target.value || '07:00' })
                }
                aria-label="Workout reminder time"
                className="rounded-lg border border-line bg-mist px-2.5 py-1 text-xs font-mono text-ink disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-line/70 flex justify-end flex-none">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-violet text-white text-sm font-semibold hover:brightness-105 transition cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
