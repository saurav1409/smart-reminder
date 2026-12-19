import { useEffect, useRef, useState } from 'react';
import CountUp from './CountUp';

function useSideRailShift() {
  const [shift, setShift] = useState(0);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;
      previousScrollY = currentScrollY;

      if (Math.abs(scrollDelta) < 1) return;

      setShift(scrollDelta > 0 ? 14 : -6);
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => setShift(0), 260);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  return shift;
}

export default function SideRails({
  currentStreak,
  level,
  todayCompletionPercent,
  completedTodayCount,
  todayTaskTotal,
  activeTabTitle,
  upNextTasks,
  dailyQuote,
  calendarWidget = null,
}) {
  const sideRailShift = useSideRailShift();
  const railStyle = { transform: `translateY(${sideRailShift}px)` };

  return (
    <>
      {/* Left column: Quick Glance on top + Floating Calendar below (matching width) */}
      <div
        className="dashboard-left side-rail-motion hidden xl:flex sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar flex-col items-stretch justify-start gap-4 py-2 pointer-events-none"
        style={railStyle}
      >
        <div className="pointer-events-auto w-full">
          <div className="board-glass border border-line/80 rounded-2xl p-4 shadow-xs w-full">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-line/60">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold">Quick Glance</span>
              <span className="text-base streak-flame">🔥</span>
            </div>

            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs text-ink-soft font-medium">Streak</span>
              <span className="text-sm font-bold text-ink"><CountUp value={currentStreak || 0} /> days</span>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-ink-soft font-medium">Level</span>
              <span className="text-sm font-bold text-violet"><CountUp value={level || 1} /></span>
            </div>

            <div className="pt-3 mb-4 border-t border-line/60">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold">Today's progress</span>
                <span className="font-display text-lg font-bold text-violet"><CountUp value={todayCompletionPercent} suffix="%" /></span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-line/70" aria-label={`${todayCompletionPercent}% of today's tasks completed`}>
                <div
                  className="xp-fill h-full rounded-full bg-gradient-to-r from-violet to-teal transition-all duration-500"
                  style={{ width: `${todayCompletionPercent}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] font-mono text-ink-faint">
                <span>{completedTodayCount} completed</span>
                <span>{todayTaskTotal} total</span>
              </div>
            </div>

            <div className="pt-3 border-t border-line/60">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold block mb-2.5">
                Up next · {activeTabTitle}
              </span>
              {upNextTasks.length === 0 ? (
                <p className="text-xs text-ink-faint italic">Nothing queued</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {upNextTasks.slice(0, 3).map(t => (
                    <div key={t.id} className="text-xs text-ink font-medium truncate flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-violet/50 flex-none" />
                      {t.content}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {calendarWidget && (
          <div className="pointer-events-auto w-full">
            {calendarWidget}
          </div>
        )}
      </div>

      {/* Right column: Dayboard vertical branding next to main column + inspiring quote on the rightmost */}
      <div
        className="dashboard-right side-rail-motion hidden xl:flex sticky top-0 h-screen items-center justify-start gap-3 pointer-events-none"
        style={railStyle}
      >
        <div className="group/brand pointer-events-auto flex-none flex flex-col items-center gap-3">
          <span className="w-1.5 h-1.5 rounded-full bg-violet/70 group-hover/brand:bg-violet group-hover/brand:shadow-[0_0_10px_rgba(108,92,231,0.6)] transition-all duration-300" />
          <div
            className="flex items-center justify-center select-none cursor-default"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {"DAYBOARD".split('').map((letter, i) => (
              <span
                key={i}
                className="inline-block font-sans font-black text-ink/25 group-hover/brand:text-violet transition-all duration-300 ease-out"
                style={{
                  fontSize: 'clamp(2rem, 2.6vw, 3.1rem)',
                  letterSpacing: '0.06em',
                  transitionDelay: `${i * 35}ms`,
                }}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-0 flex items-center justify-center group cursor-default">
          <div className="dashboard-quote pointer-events-auto transition-all duration-500 ease-out opacity-20 group-hover:opacity-100 rotate-[-6deg] group-hover:rotate-0 scale-105 group-hover:scale-100 text-center px-1">
            <p
              className="font-sans font-black uppercase italic text-violet leading-[1.08] tracking-tight break-normal"
              style={{
                fontSize: 'clamp(1.15rem, 1.45vw, 1.85rem)',
                textShadow: '2px 2px 0 rgba(108,92,231,0.15)',
                overflowWrap: 'normal',
                wordBreak: 'normal',
                hyphens: 'none',
                textWrap: 'balance',
              }}
            >
              "{dailyQuote.quote}"
            </p>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.25em] text-violet/70 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-150">
              — {dailyQuote.author}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
