export const APPEARANCE_STORAGE_KEY = 'dayboard_appearance_v1';

export const MIN_COLUMN_OPACITY = 35;
export const MAX_COLUMN_OPACITY = 100;
export const DEFAULT_COLUMN_OPACITY = 88;

export const MIN_SKY_BRIGHTNESS = 50;
export const MAX_SKY_BRIGHTNESS = 150;
export const DEFAULT_SKY_BRIGHTNESS = 100;

export const MIN_CELESTIAL_GLOW = 40;
export const MAX_CELESTIAL_GLOW = 200;
export const DEFAULT_CELESTIAL_GLOW = 100;

export const MOTION_MODES = ['lively', 'calm', 'off'];
export const DEFAULT_MOTION_MODE = 'lively';

export const THEME_MODES = ['auto', 'light', 'dark'];
export const DEFAULT_THEME_MODE = 'auto';

export const ACCENT_THEMES = {
  violet: {
    id: 'violet',
    label: 'Violet',
    primary: '#6C5CE7',
    soft: '#ECE9FE',
    darkSoft: 'rgba(139, 92, 246, 0.22)',
  },
  ocean: {
    id: 'ocean',
    label: 'Ocean',
    primary: '#0284C7',
    soft: '#E0F2FE',
    darkSoft: 'rgba(56, 189, 248, 0.20)',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    primary: '#059669',
    soft: '#D1FAE5',
    darkSoft: 'rgba(16, 185, 129, 0.20)',
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    primary: '#E11D48',
    soft: '#FFE4E6',
    darkSoft: 'rgba(251, 113, 133, 0.20)',
  },
  slate: {
    id: 'slate',
    label: 'Slate',
    primary: '#475569',
    soft: '#E2E8F0',
    darkSoft: 'rgba(148, 163, 184, 0.22)',
  },
};

export const DEFAULT_ACCENT_THEME = 'violet';

export const GLASS_PRESETS = [
  { id: 'clear', label: 'Clear', opacity: 52 },
  { id: 'frosted', label: 'Frosted', opacity: 78 },
  { id: 'solid', label: 'Solid', opacity: 100 },
];

export function clampColumnOpacity(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_COLUMN_OPACITY;
  return Math.round(Math.max(MIN_COLUMN_OPACITY, Math.min(MAX_COLUMN_OPACITY, num)));
}

export function clampSkyBrightness(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_SKY_BRIGHTNESS;
  return Math.round(Math.max(MIN_SKY_BRIGHTNESS, Math.min(MAX_SKY_BRIGHTNESS, num)));
}

export function clampCelestialGlow(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_CELESTIAL_GLOW;
  return Math.round(Math.max(MIN_CELESTIAL_GLOW, Math.min(MAX_CELESTIAL_GLOW, num)));
}

/**
 * Derives smooth visual tuning parameters for SkyBackdrop from user sky sliders.
 */
export function getSkyVisualParams(
  skyBrightness = DEFAULT_SKY_BRIGHTNESS,
  celestialGlow = DEFAULT_CELESTIAL_GLOW,
  isDaytime = true
) {
  const brightness = clampSkyBrightness(skyBrightness);
  const glow = clampCelestialGlow(celestialGlow);
  const glowRatio = glow / 100; // 0.4 .. 2.0

  // Brightness below 100 darkens with an atmospheric shade veil; above 100 lifts luminosity
  const darkenAlpha =
    brightness < 100 ? Math.round(((100 - brightness) / 50) * 0.56 * 1000) / 1000 : 0;
  const lightenAlpha =
    brightness > 100
      ? Math.round(((brightness - 100) / 50) * (isDaytime ? 0.28 : 0.26) * 1000) / 1000
      : 0;
  const gradientFilter =
    brightness === 100
      ? undefined
      : `brightness(${Math.round((0.72 + (brightness / 100) * 0.28) * 100) / 100}) saturate(${
          brightness < 100 ? 1.08 : 1.04
        })`;

  const horizonScale = Math.round((0.62 + 0.42 * glowRatio) * 1000) / 1000;
  const horizonOpacity = Math.round(Math.min(1, 0.28 + 0.72 * glowRatio) * 1000) / 1000;
  const auraScale = Math.round((0.64 + 0.44 * glowRatio) * 1000) / 1000;
  const auraOpacity = Math.round(Math.min(1, 0.35 + 0.65 * glowRatio) * 1000) / 1000;
  const bloomOpacity =
    glow > 100 ? Math.round(Math.min(0.85, ((glow - 100) / 100) * 0.72) * 1000) / 1000 : 0;
  const bloomScale = Math.round((0.9 + 0.55 * glowRatio) * 1000) / 1000;
  const starOpacity = Math.round(Math.min(1, 0.55 + 0.45 * Math.min(1.4, glowRatio)) * 1000) / 1000;

  return {
    brightness,
    glow,
    glowRatio,
    darkenAlpha,
    lightenAlpha,
    gradientFilter,
    horizonScale,
    horizonOpacity,
    auraScale,
    auraOpacity,
    bloomOpacity,
    bloomScale,
    starOpacity,
  };
}

export function normalizeMotionMode(mode) {
  return MOTION_MODES.includes(mode) ? mode : DEFAULT_MOTION_MODE;
}

export function normalizeThemeMode(mode) {
  return THEME_MODES.includes(mode) ? mode : DEFAULT_THEME_MODE;
}

export function normalizeAccentTheme(themeId) {
  return Object.prototype.hasOwnProperty.call(ACCENT_THEMES, themeId)
    ? themeId
    : DEFAULT_ACCENT_THEME;
}

/**
 * Resolves whether dark smoked-glass mode should be active.
 * In 'auto' mode, dark mode follows the Living Sky and turns on at night.
 */
export function resolveDarkMode(themeMode = DEFAULT_THEME_MODE, solarPhase = 'midday', skyEnabled = true) {
  const mode = normalizeThemeMode(themeMode);
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return Boolean(skyEnabled) && solarPhase === 'night';
}

export function getAmbientGreeting(date = new Date()) {
  const d = date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date();
  const hour = d.getHours();
  if (hour < 5) return 'Quiet night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

export function loadAppearancePreferences() {
  const defaults = {
    columnOpacity: DEFAULT_COLUMN_OPACITY,
    motionMode: DEFAULT_MOTION_MODE,
    themeMode: DEFAULT_THEME_MODE,
    accentTheme: DEFAULT_ACCENT_THEME,
    skyBrightness: DEFAULT_SKY_BRIGHTNESS,
    celestialGlow: DEFAULT_CELESTIAL_GLOW,
  };

  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      columnOpacity: clampColumnOpacity(parsed.columnOpacity),
      motionMode: normalizeMotionMode(parsed.motionMode),
      themeMode: normalizeThemeMode(parsed.themeMode),
      accentTheme: normalizeAccentTheme(parsed.accentTheme),
      skyBrightness: clampSkyBrightness(parsed.skyBrightness),
      celestialGlow: clampCelestialGlow(parsed.celestialGlow),
    };
  } catch {
    return defaults;
  }
}

export function saveAppearancePreferences(prefs) {
  try {
    localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify({
        columnOpacity: clampColumnOpacity(prefs?.columnOpacity),
        motionMode: normalizeMotionMode(prefs?.motionMode),
        themeMode: normalizeThemeMode(prefs?.themeMode),
        accentTheme: normalizeAccentTheme(prefs?.accentTheme),
        skyBrightness: clampSkyBrightness(prefs?.skyBrightness),
        celestialGlow: clampCelestialGlow(prefs?.celestialGlow),
      })
    );
  } catch {
    // Ignore storage write errors
  }
}

/**
 * Computes CSS custom properties for frosted-glass (light or smoked dark) columns, cards & accent theme.
 */
export function getBoardGlassVars(
  columnOpacity = DEFAULT_COLUMN_OPACITY,
  { isDark = false, accentTheme = DEFAULT_ACCENT_THEME } = {}
) {
  const pct = clampColumnOpacity(columnOpacity);
  const surfaceAlpha = Math.round((pct / 100) * 1000) / 1000;
  const translucency = (100 - pct) / (100 - MIN_COLUMN_OPACITY); // 0 at solid, 1 at max glass
  const cardAlpha =
    pct >= 100
      ? 1
      : Math.round(Math.min(0.98, surfaceAlpha + 0.08 + translucency * 0.06) * 1000) / 1000;
  const blurPx = pct >= 100 ? 0 : Math.round((4 + translucency * 14) * 10) / 10;
  const highlightAlpha =
    pct >= 100
      ? 0
      : isDark
        ? Math.round((0.08 + translucency * 0.1) * 100) / 100
        : Math.round((0.35 + translucency * 0.35) * 100) / 100;
  const borderAlpha = pct >= 100 ? 1 : Math.round((0.85 - translucency * 0.25) * 100) / 100;

  const accent = ACCENT_THEMES[normalizeAccentTheme(accentTheme)] || ACCENT_THEMES.violet;

  return {
    '--board-surface-rgb': isDark ? '15, 23, 42' : '255, 255, 255',
    '--board-card-rgb': isDark ? '30, 41, 59' : '255, 255, 255',
    '--board-surface-alpha': String(surfaceAlpha),
    '--board-card-alpha': String(cardAlpha),
    '--board-blur': `${blurPx}px`,
    '--board-highlight-alpha': String(highlightAlpha),
    '--board-border-alpha': String(borderAlpha),
    '--color-violet': accent.primary,
    '--color-violet-soft': isDark ? accent.darkSoft : accent.soft,
  };
}
