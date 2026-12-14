import { getTimes } from 'suncalc';

export const SKY_STORAGE_KEY = 'dayboard_sky_prefs_v1';

export const SAVED_CITIES = [
  { id: 'new_delhi', name: 'New Delhi', lat: 28.61, lon: 77.21 },
  { id: 'mumbai', name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { id: 'bengaluru', name: 'Bengaluru', lat: 12.97, lon: 77.59 },
  { id: 'hyderabad', name: 'Hyderabad', lat: 17.39, lon: 78.49 },
  { id: 'chennai', name: 'Chennai', lat: 13.08, lon: 80.27 },
  { id: 'kolkata', name: 'Kolkata', lat: 22.57, lon: 88.36 },
  { id: 'pune', name: 'Pune', lat: 18.52, lon: 73.86 },
  { id: 'dubai', name: 'Dubai', lat: 25.2, lon: 55.27 },
  { id: 'singapore', name: 'Singapore', lat: 1.35, lon: 103.82 },
  { id: 'london', name: 'London', lat: 51.51, lon: -0.13 },
  { id: 'new_york', name: 'New York', lat: 40.71, lon: -74.01 },
  { id: 'san_francisco', name: 'San Francisco', lat: 37.77, lon: -122.42 },
  { id: 'tokyo', name: 'Tokyo', lat: 35.68, lon: 139.65 },
  { id: 'sydney', name: 'Sydney', lat: -33.87, lon: 151.21 },
];

const TIMEZONE_CITY_MAP = {
  'Asia/Kolkata': 'new_delhi',
  'Asia/Calcutta': 'new_delhi',
  'Asia/Dubai': 'dubai',
  'Asia/Singapore': 'singapore',
  'Europe/London': 'london',
  'America/New_York': 'new_york',
  'America/Toronto': 'new_york',
  'America/Los_Angeles': 'san_francisco',
  'Asia/Tokyo': 'tokyo',
  'Australia/Sydney': 'sydney',
};

export function getDefaultCityForTimeZone(timeZone) {
  let tz = timeZone;
  if (!tz) {
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      tz = '';
    }
  }
  const cityId = TIMEZONE_CITY_MAP[tz] || 'new_delhi';
  return SAVED_CITIES.find((c) => c.id === cityId) || SAVED_CITIES[0];
}

export function loadSkyPreferences() {
  const fallbackCity = getDefaultCityForTimeZone();
  const defaults = {
    enabled: true,
    mode: 'city', // 'city' | 'geo'
    cityId: fallbackCity.id,
    lat: fallbackCity.lat,
    lon: fallbackCity.lon,
    label: fallbackCity.name,
  };

  try {
    const raw = localStorage.getItem(SKY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const enabled = typeof parsed.enabled === 'boolean' ? parsed.enabled : true;
    if (parsed.mode === 'geo' && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lon)) {
      return {
        enabled,
        mode: 'geo',
        cityId: null,
        lat: parsed.lat,
        lon: parsed.lon,
        label: parsed.label || 'My Location',
      };
    }

    const matchedCity = SAVED_CITIES.find((c) => c.id === parsed.cityId) || fallbackCity;
    return {
      enabled,
      mode: 'city',
      cityId: matchedCity.id,
      lat: matchedCity.lat,
      lon: matchedCity.lon,
      label: matchedCity.name,
    };
  } catch {
    return defaults;
  }
}

export function saveSkyPreferences(prefs) {
  try {
    localStorage.setItem(SKY_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage write failures
  }
}

const isValidDate = (d) => d instanceof Date && Number.isFinite(d.getTime());

const fallbackTime = (baseDate, hours, minutes = 0) => {
  const d = new Date(baseDate);
  d.setHours(hours, minutes, 0, 0);
  return d;
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * Evaluates a point on the gentle sky quadratic Bezier arc in viewBox="0 0 1440 420".
 * t = 0 is the left horizon (sunrise/moonrise), t = 0.5 is peak (solar noon/midnight),
 * t = 1 is the right horizon (sunset/moonset).
 */
export const SKY_ARC = {
  x0: 90,
  y0: 300,
  cx: 720,
  cy: -60,
  x1: 1350,
  y1: 300,
};

export const SKY_VIEWBOX = { width: 1440, height: 440 };

export function getSkyArcPoint(t, arc = SKY_ARC) {
  const u = clamp01(t);
  const inv = 1 - u;
  const x = inv * inv * arc.x0 + 2 * inv * u * arc.cx + u * u * arc.x1;
  const y = inv * inv * arc.y0 + 2 * inv * u * arc.cy + u * u * arc.y1;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

/**
 * The sky SVG uses preserveAspectRatio="xMidYMin slice", so on narrow screens only the
 * middle of the 1440-wide viewBox is visible. This squeezes the arc into that visible
 * window so sunrise, sunset and the whole path stay on screen on phones and tablets.
 */
export function getResponsiveSkyArc(svgWidth, svgHeight) {
  if (!(svgWidth > 0) || !(svgHeight > 0)) return SKY_ARC;
  const scale = Math.max(svgWidth / SKY_VIEWBOX.width, svgHeight / SKY_VIEWBOX.height);
  const visibleWidth = svgWidth / scale;
  if (visibleWidth >= SKY_VIEWBOX.width) return SKY_ARC;

  const centerX = SKY_VIEWBOX.width / 2;
  const margin = Math.max(36, visibleWidth * 0.1);
  const halfSpan = Math.max(60, visibleWidth / 2 - margin);
  return {
    x0: Math.round(centerX - halfSpan),
    y0: SKY_ARC.y0,
    cx: centerX,
    cy: SKY_ARC.cy,
    x1: Math.round(centerX + halfSpan),
    y1: SKY_ARC.y1,
  };
}

export const SKY_PHASE_PALETTES = {
  dawn: {
    label: 'Sunrise',
    gradient:
      'linear-gradient(180deg, rgba(249, 115, 22, 0.36) 0%, rgba(251, 113, 133, 0.28) 32%, rgba(196, 181, 253, 0.20) 62%, rgba(254, 243, 199, 0.08) 100%)',
    arcStroke: 'rgba(234, 88, 12, 0.38)',
    sunCore: '#FB923C',
    sunGlow: 'rgba(251, 146, 60, 0.58)',
    horizonGlow: 'rgba(253, 186, 116, 0.44)',
    cloudTop: 'rgba(255, 247, 237, 0.86)',
    cloudBottom: 'rgba(254, 215, 170, 0.52)',
  },
  morning: {
    label: 'Morning',
    gradient:
      'linear-gradient(180deg, rgba(56, 189, 248, 0.34) 0%, rgba(125, 211, 252, 0.24) 36%, rgba(254, 240, 138, 0.16) 68%, rgba(255, 255, 255, 0) 100%)',
    arcStroke: 'rgba(245, 158, 11, 0.36)',
    sunCore: '#FBBF24',
    sunGlow: 'rgba(251, 191, 36, 0.54)',
    horizonGlow: 'rgba(254, 240, 138, 0.36)',
    cloudTop: 'rgba(255, 255, 255, 0.88)',
    cloudBottom: 'rgba(224, 242, 254, 0.58)',
  },
  midday: {
    label: 'Midday',
    gradient:
      'linear-gradient(180deg, rgba(59, 130, 246, 0.32) 0%, rgba(125, 211, 252, 0.22) 38%, rgba(224, 242, 254, 0.12) 72%, rgba(255, 255, 255, 0) 100%)',
    arcStroke: 'rgba(14, 165, 233, 0.36)',
    sunCore: '#F59E0B',
    sunGlow: 'rgba(251, 191, 36, 0.52)',
    horizonGlow: 'rgba(186, 230, 253, 0.34)',
    cloudTop: 'rgba(255, 255, 255, 0.90)',
    cloudBottom: 'rgba(224, 242, 254, 0.56)',
  },
  sunset: {
    label: 'Sunset',
    gradient:
      'linear-gradient(180deg, rgba(245, 158, 11, 0.38) 0%, rgba(244, 63, 94, 0.30) 34%, rgba(139, 92, 246, 0.22) 66%, rgba(254, 215, 170, 0.08) 100%)',
    arcStroke: 'rgba(244, 63, 94, 0.40)',
    sunCore: '#F97316',
    sunGlow: 'rgba(251, 113, 133, 0.58)',
    horizonGlow: 'rgba(251, 146, 60, 0.46)',
    cloudTop: 'rgba(255, 241, 242, 0.82)',
    cloudBottom: 'rgba(253, 186, 116, 0.48)',
  },
  dusk: {
    label: 'Twilight',
    gradient:
      'linear-gradient(180deg, rgba(79, 70, 229, 0.36) 0%, rgba(139, 92, 246, 0.26) 38%, rgba(244, 114, 182, 0.16) 70%, rgba(224, 231, 255, 0.06) 100%)',
    arcStroke: 'rgba(129, 140, 248, 0.40)',
    sunCore: '#818CF8',
    sunGlow: 'rgba(129, 140, 248, 0.50)',
    horizonGlow: 'rgba(244, 114, 182, 0.28)',
    cloudTop: 'rgba(238, 242, 255, 0.54)',
    cloudBottom: 'rgba(196, 181, 253, 0.30)',
  },
  night: {
    label: 'Night',
    gradient:
      'linear-gradient(180deg, rgba(30, 27, 75, 0.73) 0%, rgba(49, 46, 129, 0.53) 34%, rgba(67, 56, 202, 0.30) 66%, rgba(99, 102, 241, 0.11) 100%)',
    arcStroke: 'rgba(199, 210, 254, 0.42)',
    moonCore: '#F8FAFC',
    moonGlow: 'rgba(199, 210, 254, 0.62)',
    horizonGlow: 'rgba(129, 140, 248, 0.26)',
    cloudTop: 'rgba(224, 231, 255, 0.36)',
    cloudBottom: 'rgba(165, 180, 252, 0.16)',
  },
};

export function formatShortClock(date) {
  if (!isValidDate(date)) return '';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/**
 * Computes sun/moon position, sky phase, and sunrise/solarNoon/sunset times via SunCalc.
 */
export function getSolarSkyState(now = new Date(), { lat = 28.61, lon = 77.21 } = {}) {
  const safeNow = isValidDate(now) ? now : new Date();
  const nowMs = safeNow.getTime();

  const raw = getTimes(safeNow, lat, lon);
  const sunrise = isValidDate(raw.sunrise) ? raw.sunrise : fallbackTime(safeNow, 6, 30);
  const sunset = isValidDate(raw.sunset) ? raw.sunset : fallbackTime(safeNow, 18, 0);
  const solarNoon = isValidDate(raw.solarNoon)
    ? raw.solarNoon
    : new Date((sunrise.getTime() + sunset.getTime()) / 2);
  const dawn = isValidDate(raw.dawn) ? raw.dawn : new Date(sunrise.getTime() - 30 * 60_000);
  const dusk = isValidDate(raw.dusk) ? raw.dusk : new Date(sunset.getTime() + 30 * 60_000);
  const goldenHour = isValidDate(raw.goldenHour)
    ? raw.goldenHour
    : new Date(sunset.getTime() - 60 * 60_000);

  const sunriseMs = sunrise.getTime();
  const solarNoonMs = solarNoon.getTime();
  const sunsetMs = sunset.getTime();
  const isDaytime = nowMs >= sunriseMs && nowMs <= sunsetMs;

  let progress = 0.5;
  if (isDaytime) {
    if (nowMs <= solarNoonMs) {
      const span = Math.max(1, solarNoonMs - sunriseMs);
      progress = 0.5 * clamp01((nowMs - sunriseMs) / span);
    } else {
      const span = Math.max(1, sunsetMs - solarNoonMs);
      progress = 0.5 + 0.5 * clamp01((nowMs - solarNoonMs) / span);
    }
  } else if (nowMs > sunsetMs) {
    const tomorrow = new Date(safeNow.getTime() + 86_400_000);
    const tomorrowRaw = getTimes(tomorrow, lat, lon);
    const nextSunrise = isValidDate(tomorrowRaw.sunrise)
      ? tomorrowRaw.sunrise
      : fallbackTime(tomorrow, 6, 30);
    const span = Math.max(1, nextSunrise.getTime() - sunsetMs);
    progress = clamp01((nowMs - sunsetMs) / span);
  } else {
    const yesterday = new Date(safeNow.getTime() - 86_400_000);
    const yesterdayRaw = getTimes(yesterday, lat, lon);
    const prevSunset = isValidDate(yesterdayRaw.sunset)
      ? yesterdayRaw.sunset
      : fallbackTime(yesterday, 18, 0);
    const span = Math.max(1, sunriseMs - prevSunset.getTime());
    progress = clamp01((nowMs - prevSunset.getTime()) / span);
  }

  let phase = 'night';
  const morningStartMs = sunriseMs + 40 * 60_000;
  const middayStartMs = solarNoonMs - 90 * 60_000;
  const sunsetStartMs = Math.min(goldenHour.getTime(), sunsetMs - 45 * 60_000);
  const duskStartMs = sunsetMs + 20 * 60_000;
  const nightStartMs = Math.max(dusk.getTime() + 15 * 60_000, sunsetMs + 45 * 60_000);

  if (nowMs >= dawn.getTime() && nowMs < morningStartMs) {
    phase = 'dawn';
  } else if (nowMs >= morningStartMs && nowMs < middayStartMs) {
    phase = 'morning';
  } else if (nowMs >= middayStartMs && nowMs < sunsetStartMs) {
    phase = 'midday';
  } else if (nowMs >= sunsetStartMs && nowMs < duskStartMs) {
    phase = 'sunset';
  } else if (nowMs >= duskStartMs && nowMs < nightStartMs) {
    phase = 'dusk';
  } else {
    phase = 'night';
  }

  const point = getSkyArcPoint(progress);
  const palette = SKY_PHASE_PALETTES[phase];

  return {
    isDaytime,
    showStars: !isDaytime || phase === 'dusk',
    phase,
    phaseLabel: palette.label,
    palette,
    progress,
    point,
    sunrise,
    solarNoon,
    sunset,
    sunriseLabel: formatShortClock(sunrise),
    solarNoonLabel: formatShortClock(solarNoon),
    sunsetLabel: formatShortClock(sunset),
  };
}
