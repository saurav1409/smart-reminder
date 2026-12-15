import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getResponsiveSkyArc,
  getSkyArcPoint,
  getSolarSkyState,
  SKY_VIEWBOX,
} from '../utils/skyUtils';
import {
  DEFAULT_CELESTIAL_GLOW,
  DEFAULT_SKY_BRIGHTNESS,
  getSkyVisualParams,
} from '../utils/appearanceUtils';

// Stars placed across the full sky, including the central mobile viewport band (x: 520..920)
// so night sky sparkles visibly on phones as well as desktop wings.
const STARS = [
  { x: 68, y: 42, r: 2.0, delay: '0s', opacity: 0.85, sparkle: true },
  { x: 142, y: 98, r: 1.5, delay: '1.1s', opacity: 0.72 },
  { x: 215, y: 38, r: 2.2, delay: '2.3s', opacity: 0.88, sparkle: true },
  { x: 288, y: 146, r: 1.4, delay: '0.6s', opacity: 0.65 },
  { x: 112, y: 182, r: 1.6, delay: '2.9s', opacity: 0.62 },
  { x: 245, y: 218, r: 1.3, delay: '1.6s', opacity: 0.55 },
  { x: 356, y: 66, r: 1.8, delay: '1.8s', opacity: 0.78 },
  { x: 468, y: 34, r: 1.5, delay: '2.7s', opacity: 0.68 },
  { x: 540, y: 108, r: 1.9, delay: '0.7s', opacity: 0.84, sparkle: true },
  { x: 585, y: 48, r: 1.8, delay: '0.4s', opacity: 0.78 },
  { x: 622, y: 174, r: 1.5, delay: '2.0s', opacity: 0.72 },
  { x: 668, y: 84, r: 2.1, delay: '1.2s', opacity: 0.9, sparkle: true },
  { x: 718, y: 32, r: 2.1, delay: '1.5s', opacity: 0.86, sparkle: true },
  { x: 762, y: 132, r: 1.6, delay: '0.2s', opacity: 0.76 },
  { x: 804, y: 214, r: 1.5, delay: '2.6s', opacity: 0.7 },
  { x: 842, y: 64, r: 1.9, delay: '2.1s', opacity: 0.84, sparkle: true },
  { x: 896, y: 148, r: 1.6, delay: '1.0s', opacity: 0.74 },
  { x: 604, y: 276, r: 1.4, delay: '1.9s', opacity: 0.62 },
  { x: 744, y: 264, r: 1.7, delay: '0.5s', opacity: 0.68 },
  { x: 878, y: 288, r: 1.4, delay: '2.8s', opacity: 0.6 },
  { x: 968, y: 40, r: 1.8, delay: '0.9s', opacity: 0.76 },
  { x: 1084, y: 118, r: 1.5, delay: '2.5s', opacity: 0.72 },
  { x: 1168, y: 48, r: 2.2, delay: '1.3s', opacity: 0.9, sparkle: true },
  { x: 1246, y: 94, r: 1.6, delay: '0.3s', opacity: 0.75 },
  { x: 1344, y: 46, r: 2.0, delay: '1.9s', opacity: 0.86, sparkle: true },
  { x: 1382, y: 148, r: 1.5, delay: '1.4s', opacity: 0.65 },
  { x: 1296, y: 198, r: 1.4, delay: '2.2s', opacity: 0.58 },
  { x: 1192, y: 172, r: 1.3, delay: '0.8s', opacity: 0.56 },
  { x: 168, y: 256, r: 1.2, delay: '3.1s', opacity: 0.48 },
  { x: 1264, y: 252, r: 1.2, delay: '1.7s', opacity: 0.48 },
];

// Layered parallax clouds gliding smoothly from left to right across the full sky.
// Negative delays stagger initial positions so clouds are immediately visible on both mobile and desktop.
const CLOUDS = [
  { y: 84, scale: 1.15, duration: '68s', delay: '-32s', staticX: '640px', opacity: 0.92, variant: 'wide' },
  { y: 158, scale: 0.85, duration: '96s', delay: '-52s', staticX: '820px', opacity: 0.80, variant: 'puff' },
  { y: 54, scale: 0.72, duration: '118s', delay: '-88s', staticX: '880px', opacity: 0.68, variant: 'wide' },
  { y: 232, scale: 1.0, duration: '78s', delay: '-38s', staticX: '580px', opacity: 0.74, variant: 'puff' },
  { y: 122, scale: 0.92, duration: '84s', delay: '-68s', staticX: '1240px', opacity: 0.82, variant: 'wide' },
];

// Subtle occasional meteors across both desktop wings and the central mobile sky
const SHOOTING_STARS = [
  { x: 180, y: 58, duration: '13s', delay: '2s' },
  { x: 560, y: 68, duration: '15s', delay: '4.5s' },
  { x: 960, y: 42, duration: '17s', delay: '8.5s' },
];

// Soft phase-matched distant ridge colors along the bottom horizon
const HORIZON_PALETTES = {
  dawn: { far: 'rgba(251, 146, 60, 0.14)', near: 'rgba(139, 92, 246, 0.12)' },
  morning: { far: 'rgba(56, 189, 248, 0.12)', near: 'rgba(14, 165, 233, 0.10)' },
  midday: { far: 'rgba(59, 130, 246, 0.10)', near: 'rgba(99, 102, 241, 0.08)' },
  sunset: { far: 'rgba(244, 63, 94, 0.15)', near: 'rgba(124, 58, 237, 0.14)' },
  dusk: { far: 'rgba(99, 102, 241, 0.18)', near: 'rgba(49, 46, 129, 0.20)' },
  night: { far: 'rgba(67, 56, 202, 0.24)', near: 'rgba(15, 23, 42, 0.45)' },
};

// Sun and moon are drawn at 1.5x so they stay visible beside the main board columns.
const CELESTIAL_SCALE = 1.5;

const arcPath = (arc) => `M ${arc.x0} ${arc.y0} Q ${arc.cx} ${arc.cy} ${arc.x1} ${arc.y1}`;

// Tracks the rendered size of the sky SVG so the arc can fit narrow screens.
function useElementSize(ref, active) {
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : SKY_VIEWBOX.width,
    height: SKY_VIEWBOX.height,
  }));

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        Math.round(prev.width) === Math.round(width) && Math.round(prev.height) === Math.round(height)
          ? prev
          : { width, height }
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, active]);

  return size;
}

const CloudShape = ({ variant }) =>
  variant === 'wide' ? (
    <>
      <ellipse cx="0" cy="18" rx="68" ry="18" />
      <ellipse cx="-32" cy="10" rx="34" ry="18" />
      <ellipse cx="8" cy="4" rx="40" ry="24" />
      <ellipse cx="42" cy="12" rx="28" ry="16" />
    </>
  ) : (
    <>
      <ellipse cx="0" cy="15" rx="52" ry="16" />
      <ellipse cx="-20" cy="8" rx="28" ry="16" />
      <ellipse cx="16" cy="5" rx="32" ry="19" />
    </>
  );

export default function SkyBackdrop({
  now,
  skyPrefs,
  skyBrightness = DEFAULT_SKY_BRIGHTNESS,
  celestialGlow = DEFAULT_CELESTIAL_GLOW,
  fullWidth = true,
}) {
  const solar = useMemo(
    () => getSolarSkyState(now, { lat: skyPrefs?.lat, lon: skyPrefs?.lon }),
    [now, skyPrefs?.lat, skyPrefs?.lon]
  );

  const svgRef = useRef(null);
  const svgSize = useElementSize(svgRef, Boolean(skyPrefs?.enabled));
  const arc = useMemo(
    () => getResponsiveSkyArc(svgSize.width, svgSize.height),
    [svgSize.width, svgSize.height]
  );
  const point = useMemo(() => getSkyArcPoint(solar.progress, arc), [solar.progress, arc]);

  if (!skyPrefs?.enabled) return null;

  const { isDaytime, showStars, phase, palette, sunriseLabel, sunsetLabel } = solar;
  const horizonColors = HORIZON_PALETTES[phase] || HORIZON_PALETTES.midday;
  const skyVis = getSkyVisualParams(skyBrightness, celestialGlow, isDaytime);

  return (
    <div
      className={`fixed ${fullWidth ? 'inset-0' : 'inset-y-0 left-0 sm:left-20 right-0'} pointer-events-none overflow-hidden z-0 select-none`}
      aria-hidden="true"
    >
      {/* Rich full-viewport ambient sky gradient */}
      <div
        className="sky-gradient-layer absolute inset-0 transition-[background,filter] duration-500"
        style={{
          background: palette.gradient,
          filter: skyVis.gradientFilter,
        }}
      />

      {/* User-controlled sky darken / lighten atmospheric veil */}
      {skyVis.darkenAlpha > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: isDaytime
              ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.72) 100%)'
              : 'linear-gradient(180deg, rgba(2, 6, 23, 0.96) 0%, rgba(9, 14, 30, 0.85) 100%)',
            opacity: skyVis.darkenAlpha,
          }}
        />
      )}
      {skyVis.lightenAlpha > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: isDaytime
              ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(254, 249, 195, 0.55) 100%)'
              : 'linear-gradient(180deg, rgba(129, 140, 248, 0.75) 0%, rgba(165, 180, 252, 0.40) 100%)',
            opacity: skyVis.lightenAlpha,
          }}
        />
      )}

      {/* Fixed SVG solar/lunar arc + parallax clouds layer.
          overflow-visible lets the soft glows fade out on their own instead of being
          cut off at the bottom of the SVG box (which drew a hard horizontal line). */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SKY_VIEWBOX.width} ${SKY_VIEWBOX.height}`}
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 w-full h-[420px] sm:h-[480px] overflow-visible"
      >
        <defs>
          <radialGradient id="dayboard-sun-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.sunCore || '#FBBF24'} stopOpacity="0.65" />
            <stop offset="40%" stopColor={palette.sunGlow || 'rgba(251,191,36,0.45)'} stopOpacity="0.34" />
            <stop offset="100%" stopColor={palette.sunCore || '#FBBF24'} stopOpacity="0" />
          </radialGradient>

          <radialGradient id="dayboard-moon-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="42%" stopColor="#A5B4FC" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="dayboard-horizon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.horizonGlow} stopOpacity="0.95" />
            <stop offset="100%" stopColor={palette.horizonGlow} stopOpacity="0" />
          </radialGradient>

          <linearGradient id="dayboard-cloud-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.cloudTop || 'rgba(255,255,255,0.85)'} />
            <stop offset="100%" stopColor={palette.cloudBottom || 'rgba(224,242,254,0.5)'} />
          </linearGradient>

          <filter id="dayboard-cloud-soft" x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>

          <linearGradient id="dayboard-meteor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="70%" stopColor="#E0E7FF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>

          <mask id="dayboard-crescent-mask">
            <rect x="-32" y="-32" width="64" height="64" fill="white" />
            <circle cx="9" cy="-6" r="18" fill="black" />
          </mask>
        </defs>

        {/* Soft ambient sky glow tracking the sun or moon */}
        <ellipse
          cx={point.x}
          cy={isDaytime ? Math.min(340, point.y + 65) : point.y}
          rx={Math.round(420 * skyVis.horizonScale)}
          ry={Math.round(165 * skyVis.horizonScale)}
          fill="url(#dayboard-horizon-glow)"
          opacity={skyVis.horizonOpacity}
          className="sky-celestial-move"
        />

        {/* Luminous stars after sunset / twilight */}
        {showStars && (
          <g style={{ opacity: (phase === 'dusk' ? 0.6 : 1) * skyVis.starOpacity }}>
            {STARS.map((star, idx) =>
              star.sparkle ? (
                <g
                  key={idx}
                  transform={`translate(${star.x}, ${star.y})`}
                  className="sky-star-twinkle"
                  style={{ animationDelay: star.delay }}
                >
                  <path
                    d="M 0 -5.5 L 1.2 -1.2 L 5.5 0 L 1.2 1.2 L 0 5.5 L -1.2 1.2 L -5.5 0 L -1.2 -1.2 Z"
                    fill="#FFFFFF"
                    fillOpacity={star.opacity}
                  />
                </g>
              ) : (
                <circle
                  key={idx}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#EEF2FF"
                  fillOpacity={star.opacity}
                  className="sky-star-twinkle"
                  style={{ animationDelay: star.delay }}
                />
              )
            )}
            {SHOOTING_STARS.map((meteor, idx) => (
              <g key={`meteor-${idx}`} transform={`translate(${meteor.x}, ${meteor.y})`}>
                <g
                  className="sky-shooting-star"
                  style={{ animationDuration: meteor.duration, animationDelay: meteor.delay }}
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="78"
                    y2="34"
                    stroke="url(#dayboard-meteor)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="78" cy="34" r="1.8" fill="#FFFFFF" />
                </g>
              </g>
            ))}
          </g>
        )}

        {/* Gentle dashed celestial path arc */}
        <path
          d={arcPath(arc)}
          fill="none"
          stroke={palette.arcStroke}
          strokeWidth="2"
          strokeDasharray="6 9"
          strokeLinecap="round"
        />

        {/* Sunrise / Sunset horizon anchors */}
        <circle cx={arc.x0} cy={arc.y0} r="4" fill={palette.arcStroke} />
        <circle cx={arc.x1} cy={arc.y1} r="4" fill={palette.arcStroke} />

        {/* Celestial body (Sun during daytime, Crescent Moon at night) */}
        <g transform={`translate(${point.x}, ${point.y})`} className="sky-celestial-move">
          <g transform={`scale(${CELESTIAL_SCALE})`}>
          {isDaytime ? (
            <g className="sky-celestial-pulse">
              {skyVis.bloomOpacity > 0 && (
                <circle
                  cx="0"
                  cy="0"
                  r={Math.round(165 * skyVis.bloomScale)}
                  fill="url(#dayboard-sun-aura)"
                  opacity={skyVis.bloomOpacity}
                />
              )}
              <circle
                cx="0"
                cy="0"
                r={Math.round(108 * skyVis.auraScale)}
                fill="url(#dayboard-sun-aura)"
                opacity={skyVis.auraOpacity}
              />
              <circle
                cx="0"
                cy="0"
                r={Math.round(38 * (0.75 + 0.25 * skyVis.auraScale))}
                fill={palette.sunGlow}
                fillOpacity={Math.min(0.85, 0.52 * skyVis.auraOpacity)}
              />
              <circle cx="0" cy="0" r="22" fill={palette.sunCore} fillOpacity="0.92" />
              <circle cx="0" cy="0" r="14" fill="#FEF9C3" fillOpacity={Math.min(0.95, 0.55 * skyVis.auraOpacity)} />
            </g>
          ) : (
            <g className="sky-celestial-pulse">
              {skyVis.bloomOpacity > 0 && (
                <circle
                  cx="0"
                  cy="0"
                  r={Math.round(150 * skyVis.bloomScale)}
                  fill="url(#dayboard-moon-aura)"
                  opacity={skyVis.bloomOpacity}
                />
              )}
              <circle
                cx="0"
                cy="0"
                r={Math.round(92 * skyVis.auraScale)}
                fill="url(#dayboard-moon-aura)"
                opacity={skyVis.auraOpacity}
              />
              <circle
                cx="0"
                cy="0"
                r={Math.round(36 * (0.75 + 0.25 * skyVis.auraScale))}
                fill="rgba(199, 210, 254, 0.35)"
                opacity={skyVis.auraOpacity}
              />
              <circle
                cx="0"
                cy="0"
                r="21"
                fill={palette.moonCore || '#F8FAFC'}
                fillOpacity="0.95"
                mask="url(#dayboard-crescent-mask)"
              />
            </g>
          )}
          </g>
        </g>

        {/* Continuously gliding parallax clouds tinted by time of day */}
        <g fill="url(#dayboard-cloud-fill)" filter="url(#dayboard-cloud-soft)">
          {CLOUDS.map((cloud, idx) => (
            <g key={idx} transform={`translate(0, ${cloud.y})`} opacity={cloud.opacity}>
              <g
                className="sky-cloud-glide"
                style={{
                  animationDuration: cloud.duration,
                  animationDelay: cloud.delay,
                  '--cloud-static-x': cloud.staticX,
                }}
              >
                <g transform={`scale(${cloud.scale})`}>
                  <CloudShape variant={cloud.variant} />
                </g>
              </g>
            </g>
          ))}
        </g>
      </svg>

      {/* Soft distant layered mountain / horizon silhouette along bottom edge */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 w-full h-[110px] sm:h-[155px] transition-opacity duration-1000"
      >
        <path
          d="M0 160 L0 108 Q180 54 390 88 T820 74 T1220 96 Q1350 72 1440 86 L1440 160 Z"
          fill={horizonColors.far}
        />
        <path
          d="M0 160 L0 126 Q240 88 510 116 T1040 102 T1440 122 L1440 160 Z"
          fill={horizonColors.near}
        />
      </svg>

      {/* Subtle sunrise/sunset readout on large desktops */}
      <div className="hidden xl:flex fixed bottom-4 right-5 items-center gap-2 rounded-full board-glass border border-line/80 px-3.5 py-1.5 font-mono text-[10.5px] text-ink-soft shadow-2xs">
        <span>{isDaytime ? '☀' : '🌙'}</span>
        <span className="font-semibold text-ink">{solar.phaseLabel}</span>
        <span>·</span>
        <span>↑ {sunriseLabel}</span>
        <span>↓ {sunsetLabel}</span>
        {skyPrefs.label && (
          <>
            <span>·</span>
            <span>{skyPrefs.label}</span>
          </>
        )}
      </div>
    </div>
  );
}
