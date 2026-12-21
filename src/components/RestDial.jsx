import { useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../utils/androidWidgetBridge';

export const REST_DIAL_MAX_SEC = 300;
const SNAP_SEC = 5;
const SIZE = 148;
const CENTER = SIZE / 2;
const RADIUS = 58;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const snap = (sec, min) =>
  Math.max(min, Math.min(REST_DIAL_MAX_SEC, Math.round(sec / SNAP_SEC) * SNAP_SEC));

const formatClock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/**
 * Round dial for the rest between sets. Slide around the ring to set the time (a full turn is
 * 5 minutes); while resting, the ring drains smoothly and can still be slid to change what's left.
 *
 * getEndsAtMs is read on every frame while running so the ring moves continuously rather than
 * once a second.
 */
export default function RestDial({ seconds, minSeconds, running, completed, getEndsAtMs, onSet, onToggle, buttonLabel }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [dragSec, setDragSec] = useState(null);
  const [liveSec, setLiveSec] = useState(null);
  const dragging = dragSec !== null;

  useEffect(() => {
    if (!running) {
      setLiveSec(null);
      return undefined;
    }
    let frame;
    const loop = () => {
      setLiveSec(Math.max(0, (getEndsAtMs() - Date.now()) / 1000));
      frame = window.requestAnimationFrame(loop);
    };
    loop();
    return () => window.cancelAnimationFrame(frame);
    // getEndsAtMs reads a ref, so its identity doesn't matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const angleSec = (e) => {
    const box = svgRef.current.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    const turn = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
    return turn * REST_DIAL_MAX_SEC;
  };

  const showDrag = (raw) => {
    const clamped = Math.max(minSeconds, Math.min(REST_DIAL_MAX_SEC, raw));
    const snapped = snap(clamped, minSeconds);
    if (dragRef.current.snapped !== snapped) {
      if (snapped % 15 === 0) triggerHaptic('light');
      dragRef.current.snapped = snapped;
    }
    setDragSec(clamped);
  };

  const handlePointerDown = (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    let raw = angleSec(e);
    // Grabbing the knob near 12 o'clock when it is at a full turn must not drop it to zero.
    const shown = Math.min(liveSec ?? seconds, REST_DIAL_MAX_SEC);
    if (shown > REST_DIAL_MAX_SEC * 0.9 && raw < REST_DIAL_MAX_SEC * 0.05) raw += REST_DIAL_MAX_SEC;
    dragRef.current = { raw, lastAngle: angleSec(e), snapped: null };
    showDrag(raw);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const angle = angleSec(e);
    let delta = angle - drag.lastAngle;
    // Take the short way round, so passing 12 o'clock stops at the end instead of jumping.
    if (delta > REST_DIAL_MAX_SEC / 2) delta -= REST_DIAL_MAX_SEC;
    if (delta < -REST_DIAL_MAX_SEC / 2) delta += REST_DIAL_MAX_SEC;
    drag.raw += delta;
    drag.lastAngle = angle;
    showDrag(drag.raw);
  };

  const finishDrag = (commit) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragSec(null);
    if (commit) onSet(drag.snapped);
  };

  const handleKeyDown = (e) => {
    const step = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 30, PageDown: -30 }[e.key];
    if (!step) return;
    e.preventDefault();
    onSet(Math.max(minSeconds, Math.min(REST_DIAL_MAX_SEC, seconds + step)));
  };

  const shownSec = dragging ? dragSec : completed ? 0 : (liveSec ?? seconds);
  const turn = Math.min(1, shownSec / REST_DIAL_MAX_SEC);
  const labelSec = dragging ? snap(dragSec, minSeconds) : running ? Math.ceil(shownSec) : seconds;
  const knobAngle = turn * 2 * Math.PI;
  const glide = dragging || running ? 'none' : 'stroke-dashoffset 260ms ease-out';

  return (
    <div className="relative flex-none select-none" style={{ width: SIZE, height: SIZE }}>
      <svg ref={svgRef} width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="block">
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" strokeWidth="10" className="stroke-line" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * 2 * Math.PI;
          return (
            <circle
              key={i}
              cx={CENTER + Math.sin(a) * (RADIUS - 12)}
              cy={CENTER - Math.cos(a) * (RADIUS - 12)}
              r={i % 2 === 0 ? 1.7 : 1}
              className="fill-ink-faint"
            />
          );
        })}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - turn)}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
          className="stroke-teal"
          style={{ transition: glide, opacity: turn > 0 ? 1 : 0 }}
        />
        <circle
          cx={CENTER + Math.sin(knobAngle) * RADIUS}
          cy={CENTER - Math.cos(knobAngle) * RADIUS}
          r={dragging ? 11 : 9}
          strokeWidth="4"
          className="fill-white stroke-teal"
          style={{ transition: 'r 120ms ease-out' }}
        />
      </svg>
      {/* Takes the finger around the ring; the button sits above it in the middle. This is a div
          because browsers ignore touch-action on SVG shapes, and the page would scroll instead. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Rest time"
        aria-valuemin={minSeconds}
        aria-valuemax={REST_DIAL_MAX_SEC}
        aria-valuenow={Math.min(labelSec, REST_DIAL_MAX_SEC)}
        aria-valuetext={formatClock(labelSec)}
        className="absolute inset-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
        style={{ touchAction: 'none', cursor: dragging ? 'grabbing' : 'grab' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => finishDrag(true)}
        onPointerCancel={() => finishDrag(false)}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute inset-0 m-auto w-[76px] h-[76px] rounded-full flex flex-col items-center justify-center cursor-pointer transition active:scale-95 hover:bg-paper"
      >
        <span className={`font-mono text-xl leading-none font-extrabold tabular-nums ${completed && !dragging ? 'text-emerald-600' : 'text-ink'}`}>
          {completed && !dragging ? '✓' : formatClock(labelSec)}
        </span>
        <span className="mt-1 text-[11px] font-bold text-teal-dark">{buttonLabel}</span>
      </button>
    </div>
  );
}
