import { useEffect, useRef, useState } from 'react';

export function useCountUp(value, duration = 500) {
  const numericValue = typeof value === 'number' && !Number.isNaN(value) ? value : 0;
  const [display, setDisplay] = useState(numericValue);
  const prevRef = useRef(numericValue);
  const rafRef = useRef(null);

  useEffect(() => {
    const start = prevRef.current;
    const end = numericValue;
    if (start === end) return;

    const startTime = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(start + (end - start) * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [numericValue, duration]);

  return display;
}

export default function CountUp({ value, decimals = 0, suffix = '' }) {
  const animated = useCountUp(value);
  const rounded = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated).toLocaleString();
  return <>{rounded}{suffix}</>;
}
