const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/AddTaskModal-CffpfMhq.js","assets/react-vendor-CciThgMB.js","assets/firebase-vendor-DC1CDvxu.js","assets/TemplateManager-35rymqQO.js","assets/ExerciseManager-qa8qx7Wc.js","assets/MedicineManager-hhRAK2ux.js","assets/RewardsDashboard-DXMUl_Oc.js","assets/LinksView-Y_WnxViE.js","assets/WatchlistView-BOFrgRz5.js","assets/AparReportModal-BXbzJY6s.js","assets/excelBackup-BYB52bOU.js"])))=>i.map(i=>d[i]);
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { r as reactExports, j as jsxRuntimeExports, c as client, R as React } from "./react-vendor-CciThgMB.js";
import { i as initializeApp, g as getAuth, G as GoogleAuthProvider, a as initializeFirestore, p as persistentLocalCache, b as persistentMultipleTabManager, c as getFirestore, d as createUserWithEmailAndPassword, u as updateProfile, s as signInWithEmailAndPassword, e as sendPasswordResetEmail, f as signInWithPopup, h as signInAnonymously, l as linkWithPopup, w as writeBatch, j as doc, k as collection, m as getDoc, n as setDoc, o as updateDoc, q as serverTimestamp, r as runTransaction, t as onSnapshot, v as query, x as where, y as deleteDoc, z as arrayUnion, A as arrayRemove, B as addDoc, C as onAuthStateChanged } from "./firebase-vendor-DC1CDvxu.js";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const firebaseConfig = {
  apiKey: "AIzaSyAK89PRihAFmmJZ8jYpjGGDWQSduSrnKPU",
  authDomain: "smart-reminder-85c20.firebaseapp.com",
  projectId: "smart-reminder-85c20",
  storageBucket: "smart-reminder-85c20.firebasestorage.app",
  messagingSenderId: "487086920026",
  appId: "1:487086920026:web:458c814dd07b6076a86363",
  measurementId: "G-G6046QH4VQ"
};
const app = initializeApp(firebaseConfig);
function initDb() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
      })
    });
  } catch {
    return getFirestore(app);
  }
}
const db = initDb();
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
function formatAuthError(error) {
  const code = (error == null ? void 0 : error.code) || "";
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your details and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment or reset your password.";
    case "auth/operation-not-allowed":
      return "Email & password sign-in is not enabled in Firebase Console yet.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "";
    default:
      return "Something went wrong. Please try again.";
  }
}
function validateEmailPasswordInput({ email, password, isSignUp }) {
  const trimmedEmail = String(email || "").trim();
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return "Please enter a valid email address.";
  }
  if (!password) {
    return "Please enter your password.";
  }
  if (isSignUp && password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  return "";
}
const { PI, sin, cos, asin, atan2: atan, acos, sqrt, abs, round } = Math;
const rad = PI / 180;
const dayMs = 1e3 * 60 * 60 * 24;
const J1970 = 2440588;
const J2000 = 2451545;
function fromJulian(j) {
  return new Date((j + 0.5 - J1970) * dayMs);
}
function toDays(date) {
  return date.valueOf() / dayMs - 0.5 + J1970 - J2000;
}
function deltaT(d) {
  const y = 2e3 + d / 365.2425;
  let t;
  if (y < 1920) {
    t = y - 1900;
    return -2.79 + t * (1.494119 + t * (-0.0598939 + t * (61966e-7 - t * 197e-6)));
  }
  if (y < 1941) {
    t = y - 1920;
    return 21.2 + t * (0.84493 + t * (-0.0761 + t * 20936e-7));
  }
  if (y < 1961) {
    t = y - 1950;
    return 29.07 + t * (0.407 + t * (-1 / 233 + t / 2547));
  }
  if (y < 1986) {
    t = y - 1975;
    return 45.45 + t * (1.067 + t * (-1 / 260 - t / 718));
  }
  if (y < 2005) {
    t = y - 2e3;
    return 63.86 + t * (0.3345 + t * (-0.060374 + t * (17275e-7 + t * (651814e-9 + t * 2373599e-11))));
  }
  if (y < 2050) {
    t = y - 2e3;
    return 62.92 + t * (0.32217 + t * 5589e-6);
  }
  t = (y - 1820) / 100;
  return -20 + 32 * t * t - 0.5628 * (2150 - y);
}
function toDaysTT(d) {
  return d + deltaT(d) / 86400;
}
function altitude(H, phi, dec) {
  return asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H));
}
function siderealTime(d, lw) {
  return rad * (280.46061837 + 360.98564736629 * d) - lw;
}
function sunCoords(d) {
  const t = d / 36525;
  const L0 = rad * (280.46646 + t * (36000.76983 + t * 3032e-7));
  const M = rad * (357.52911 + t * (35999.05029 - t * 1537e-7));
  const sinM = sin(M);
  const cosM = cos(M);
  const C = rad * ((1.914602 - t * (4817e-6 + t * 14e-6)) * sinM + // equation of center
  (0.019993 - 101e-6 * t) * 2 * sinM * cosM + 289e-6 * sinM * (3 - 4 * sinM * sinM));
  const Om = rad * (125.04 - 1934.136 * t);
  const L = L0 + C - rad * (569e-5 + 478e-5 * sin(Om));
  const e = rad * (23.439291 - t * (0.0130042 + t * (16e-8 - t * 504e-9))) + rad * 256e-5 * cos(Om);
  return {
    ra: atan(cos(e) * sin(L), cos(L)),
    // 25.6
    dec: asin(sin(e) * sin(L)),
    // 25.7
    lon: L
  };
}
const times = [
  [-0.833, "sunrise", "sunset"],
  [-0.3, "sunriseEnd", "sunsetStart"],
  [-6, "dawn", "dusk"],
  [-12, "nauticalDawn", "nauticalDusk"],
  [-18, "nightEnd", "night"],
  [6, "goldenHourEnd", "goldenHour"]
];
const J0 = 9e-4;
function observerAngle(height) {
  return -2.076 * sqrt(height) / 60;
}
function wrapPi(a) {
  return a - 2 * PI * round(a / (2 * PI));
}
function solarTransit(dt, lw) {
  for (let i = 0; i < 3; i++) {
    const H = wrapPi(siderealTime(dt, lw) - sunCoords(toDaysTT(dt)).ra);
    dt -= H / (2 * PI);
  }
  return dt;
}
function getSetJ(h0, a, b, sa, sb, dt, lw, phi, decT) {
  const s0 = sin(h0);
  const rising = sa < sb;
  if (!((sa - s0) * (sb - s0) <= 0)) return NaN;
  const cosH0 = (s0 - sin(phi) * sin(decT)) / (cos(phi) * cos(decT));
  const H0 = cosH0 <= -1 ? PI : cosH0 >= 1 ? 0 : acos(cosH0);
  let d = dt + (rising ? -H0 : H0) / (2 * PI);
  let dx = b - a;
  for (; ; ) {
    const c = sunCoords(toDaysTT(d));
    const H = siderealTime(d, lw) - c.ra;
    const k = cos(phi) * cos(c.dec);
    const f = sin(phi) * sin(c.dec) + k * cos(H) - s0;
    if (f < 0 === rising) a = d;
    else b = d;
    const step = f / (2 * PI * k * sin(H));
    if (d + step > a && d + step < b && abs(step) <= abs(dx) / 2) {
      dx = step;
      d += step;
      if (abs(step) < 1e-5) return d;
    } else {
      dx = (b - a) / 2;
      d = a + dx;
      if (b - a < 1e-8) return d;
    }
  }
}
function solarDayTransit(date, lw, utcOffset) {
  const anchor = date.valueOf();
  const lon = J0 + lw / (2 * PI);
  return solarTransit(round(toDays(anchor) - lon) + lon, lw);
}
function getTimes(date, lat, lng, height = 0, utcOffset) {
  const lw = rad * -lng;
  const phi = rad * lat;
  const dh = observerAngle(height);
  const dt = solarDayTransit(date, lw);
  const dec = sunCoords(toDaysTT(dt)).dec;
  const sNoon = cos(phi - dec);
  const sNadir1 = -cos(phi + sunCoords(toDaysTT(dt - 0.5)).dec);
  const sNadir2 = -cos(phi + sunCoords(toDaysTT(dt + 0.5)).dec);
  const start = dt - 0.5;
  const end = start + 1;
  const prev = start < dt - 0.5;
  const next = end > dt + 0.5;
  const dt2 = prev ? solarTransit(dt - 1, lw) : next ? solarTransit(dt + 1, lw) : dt;
  const dec2 = dt2 === dt ? dec : sunCoords(toDaysTT(dt2)).dec;
  const sNoon2 = cos(phi - dec2);
  const result = {
    solarNoon: fromJulian(dt + J2000),
    nadir: fromJulian((next && dt2 - 0.5 < end ? dt2 : dt) - 0.5 + J2000)
  };
  for (const [angle, riseName, setName] of times) {
    const h0 = (angle + dh) * rad;
    let jrise = getSetJ(h0, dt - 0.5, dt, sNadir1, sNoon, dt, lw, phi, dec);
    let jset = getSetJ(h0, dt, dt + 0.5, sNoon, sNadir2, dt, lw, phi, dec);
    if (next && !(jrise >= start)) jrise = getSetJ(h0, dt + 0.5, dt2, sNadir2, sNoon2, dt2, lw, phi, dec2);
    if (prev && !(jset < end)) jset = getSetJ(h0, dt2, dt - 0.5, sNoon2, sNadir1, dt2, lw, phi, dec2);
    result[riseName] = jrise >= start && jrise < end ? fromJulian(jrise + J2000) : null;
    result[setName] = jset >= start && jset < end ? fromJulian(jset + J2000) : null;
  }
  if (result.sunrise === null && result.sunset === null) {
    const noonAlt = altitude(0, phi, dec);
    const riseSetAlt = (times[0][0] + dh) * rad;
    result.alwaysUp = noonAlt > riseSetAlt;
    result.alwaysDown = noonAlt <= riseSetAlt;
  }
  return result;
}
const SKY_STORAGE_KEY = "dayboard_sky_prefs_v1";
const SAVED_CITIES = [
  { id: "new_delhi", name: "New Delhi", lat: 28.61, lon: 77.21 },
  { id: "mumbai", name: "Mumbai", lat: 19.08, lon: 72.88 },
  { id: "bengaluru", name: "Bengaluru", lat: 12.97, lon: 77.59 },
  { id: "hyderabad", name: "Hyderabad", lat: 17.39, lon: 78.49 },
  { id: "chennai", name: "Chennai", lat: 13.08, lon: 80.27 },
  { id: "kolkata", name: "Kolkata", lat: 22.57, lon: 88.36 },
  { id: "pune", name: "Pune", lat: 18.52, lon: 73.86 },
  { id: "dubai", name: "Dubai", lat: 25.2, lon: 55.27 },
  { id: "singapore", name: "Singapore", lat: 1.35, lon: 103.82 },
  { id: "london", name: "London", lat: 51.51, lon: -0.13 },
  { id: "new_york", name: "New York", lat: 40.71, lon: -74.01 },
  { id: "san_francisco", name: "San Francisco", lat: 37.77, lon: -122.42 },
  { id: "tokyo", name: "Tokyo", lat: 35.68, lon: 139.65 },
  { id: "sydney", name: "Sydney", lat: -33.87, lon: 151.21 }
];
const TIMEZONE_CITY_MAP = {
  "Asia/Kolkata": "new_delhi",
  "Asia/Calcutta": "new_delhi",
  "Asia/Dubai": "dubai",
  "Asia/Singapore": "singapore",
  "Europe/London": "london",
  "America/New_York": "new_york",
  "America/Toronto": "new_york",
  "America/Los_Angeles": "san_francisco",
  "Asia/Tokyo": "tokyo",
  "Australia/Sydney": "sydney"
};
function getDefaultCityForTimeZone(timeZone) {
  let tz = timeZone;
  if (!tz) {
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      tz = "";
    }
  }
  const cityId = TIMEZONE_CITY_MAP[tz] || "new_delhi";
  return SAVED_CITIES.find((c) => c.id === cityId) || SAVED_CITIES[0];
}
function loadSkyPreferences() {
  const fallbackCity = getDefaultCityForTimeZone();
  const defaults = {
    enabled: true,
    mode: "city",
    // 'city' | 'geo'
    cityId: fallbackCity.id,
    lat: fallbackCity.lat,
    lon: fallbackCity.lon,
    label: fallbackCity.name
  };
  try {
    const raw = localStorage.getItem(SKY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;
    const enabled = typeof parsed.enabled === "boolean" ? parsed.enabled : true;
    if (parsed.mode === "geo" && Number.isFinite(parsed.lat) && Number.isFinite(parsed.lon)) {
      return {
        enabled,
        mode: "geo",
        cityId: null,
        lat: parsed.lat,
        lon: parsed.lon,
        label: parsed.label || "My Location"
      };
    }
    const matchedCity = SAVED_CITIES.find((c) => c.id === parsed.cityId) || fallbackCity;
    return {
      enabled,
      mode: "city",
      cityId: matchedCity.id,
      lat: matchedCity.lat,
      lon: matchedCity.lon,
      label: matchedCity.name
    };
  } catch {
    return defaults;
  }
}
function saveSkyPreferences(prefs) {
  try {
    localStorage.setItem(SKY_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
  }
}
const isValidDate = (d) => d instanceof Date && Number.isFinite(d.getTime());
const fallbackTime = (baseDate, hours, minutes = 0) => {
  const d = new Date(baseDate);
  d.setHours(hours, minutes, 0, 0);
  return d;
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const SKY_ARC = {
  x0: 90,
  y0: 300,
  cx: 720,
  cy: -60,
  x1: 1350,
  y1: 300
};
const SKY_VIEWBOX = { width: 1440, height: 440 };
function getSkyArcPoint(t, arc = SKY_ARC) {
  const u = clamp01(t);
  const inv = 1 - u;
  const x = inv * inv * arc.x0 + 2 * inv * u * arc.cx + u * u * arc.x1;
  const y = inv * inv * arc.y0 + 2 * inv * u * arc.cy + u * u * arc.y1;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
function getResponsiveSkyArc(svgWidth, svgHeight) {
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
    y1: SKY_ARC.y1
  };
}
const SKY_PHASE_PALETTES = {
  dawn: {
    label: "Sunrise",
    gradient: "linear-gradient(180deg, rgba(249, 115, 22, 0.36) 0%, rgba(251, 113, 133, 0.28) 32%, rgba(196, 181, 253, 0.20) 62%, rgba(254, 243, 199, 0.08) 100%)",
    arcStroke: "rgba(234, 88, 12, 0.38)",
    sunCore: "#FB923C",
    sunGlow: "rgba(251, 146, 60, 0.58)",
    horizonGlow: "rgba(253, 186, 116, 0.44)",
    cloudTop: "rgba(255, 247, 237, 0.86)",
    cloudBottom: "rgba(254, 215, 170, 0.52)"
  },
  morning: {
    label: "Morning",
    gradient: "linear-gradient(180deg, rgba(56, 189, 248, 0.34) 0%, rgba(125, 211, 252, 0.24) 36%, rgba(254, 240, 138, 0.16) 68%, rgba(255, 255, 255, 0) 100%)",
    arcStroke: "rgba(245, 158, 11, 0.36)",
    sunCore: "#FBBF24",
    sunGlow: "rgba(251, 191, 36, 0.54)",
    horizonGlow: "rgba(254, 240, 138, 0.36)",
    cloudTop: "rgba(255, 255, 255, 0.88)",
    cloudBottom: "rgba(224, 242, 254, 0.58)"
  },
  midday: {
    label: "Midday",
    gradient: "linear-gradient(180deg, rgba(59, 130, 246, 0.32) 0%, rgba(125, 211, 252, 0.22) 38%, rgba(224, 242, 254, 0.12) 72%, rgba(255, 255, 255, 0) 100%)",
    arcStroke: "rgba(14, 165, 233, 0.36)",
    sunCore: "#F59E0B",
    sunGlow: "rgba(251, 191, 36, 0.52)",
    horizonGlow: "rgba(186, 230, 253, 0.34)",
    cloudTop: "rgba(255, 255, 255, 0.90)",
    cloudBottom: "rgba(224, 242, 254, 0.56)"
  },
  sunset: {
    label: "Sunset",
    gradient: "linear-gradient(180deg, rgba(245, 158, 11, 0.38) 0%, rgba(244, 63, 94, 0.30) 34%, rgba(139, 92, 246, 0.22) 66%, rgba(254, 215, 170, 0.08) 100%)",
    arcStroke: "rgba(244, 63, 94, 0.40)",
    sunCore: "#F97316",
    sunGlow: "rgba(251, 113, 133, 0.58)",
    horizonGlow: "rgba(251, 146, 60, 0.46)",
    cloudTop: "rgba(255, 241, 242, 0.82)",
    cloudBottom: "rgba(253, 186, 116, 0.48)"
  },
  dusk: {
    label: "Twilight",
    gradient: "linear-gradient(180deg, rgba(79, 70, 229, 0.36) 0%, rgba(139, 92, 246, 0.26) 38%, rgba(244, 114, 182, 0.16) 70%, rgba(224, 231, 255, 0.06) 100%)",
    arcStroke: "rgba(129, 140, 248, 0.40)",
    sunCore: "#818CF8",
    sunGlow: "rgba(129, 140, 248, 0.50)",
    horizonGlow: "rgba(244, 114, 182, 0.28)",
    cloudTop: "rgba(238, 242, 255, 0.54)",
    cloudBottom: "rgba(196, 181, 253, 0.30)"
  },
  night: {
    label: "Night",
    gradient: "linear-gradient(180deg, rgba(30, 27, 75, 0.73) 0%, rgba(49, 46, 129, 0.53) 34%, rgba(67, 56, 202, 0.30) 66%, rgba(99, 102, 241, 0.11) 100%)",
    arcStroke: "rgba(199, 210, 254, 0.42)",
    moonCore: "#F8FAFC",
    moonGlow: "rgba(199, 210, 254, 0.62)",
    horizonGlow: "rgba(129, 140, 248, 0.26)",
    cloudTop: "rgba(224, 231, 255, 0.36)",
    cloudBottom: "rgba(165, 180, 252, 0.16)"
  }
};
function formatShortClock(date) {
  if (!isValidDate(date)) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
function getSolarSkyState(now = /* @__PURE__ */ new Date(), { lat = 28.61, lon = 77.21 } = {}) {
  const safeNow = isValidDate(now) ? now : /* @__PURE__ */ new Date();
  const nowMs = safeNow.getTime();
  const raw = getTimes(safeNow, lat, lon);
  const sunrise = isValidDate(raw.sunrise) ? raw.sunrise : fallbackTime(safeNow, 6, 30);
  const sunset = isValidDate(raw.sunset) ? raw.sunset : fallbackTime(safeNow, 18, 0);
  const solarNoon = isValidDate(raw.solarNoon) ? raw.solarNoon : new Date((sunrise.getTime() + sunset.getTime()) / 2);
  const dawn = isValidDate(raw.dawn) ? raw.dawn : new Date(sunrise.getTime() - 30 * 6e4);
  const dusk = isValidDate(raw.dusk) ? raw.dusk : new Date(sunset.getTime() + 30 * 6e4);
  const goldenHour = isValidDate(raw.goldenHour) ? raw.goldenHour : new Date(sunset.getTime() - 60 * 6e4);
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
    const tomorrow = new Date(safeNow.getTime() + 864e5);
    const tomorrowRaw = getTimes(tomorrow, lat, lon);
    const nextSunrise = isValidDate(tomorrowRaw.sunrise) ? tomorrowRaw.sunrise : fallbackTime(tomorrow, 6, 30);
    const span = Math.max(1, nextSunrise.getTime() - sunsetMs);
    progress = clamp01((nowMs - sunsetMs) / span);
  } else {
    const yesterday = new Date(safeNow.getTime() - 864e5);
    const yesterdayRaw = getTimes(yesterday, lat, lon);
    const prevSunset = isValidDate(yesterdayRaw.sunset) ? yesterdayRaw.sunset : fallbackTime(yesterday, 18, 0);
    const span = Math.max(1, sunriseMs - prevSunset.getTime());
    progress = clamp01((nowMs - prevSunset.getTime()) / span);
  }
  let phase = "night";
  const morningStartMs = sunriseMs + 40 * 6e4;
  const middayStartMs = solarNoonMs - 90 * 6e4;
  const sunsetStartMs = Math.min(goldenHour.getTime(), sunsetMs - 45 * 6e4);
  const duskStartMs = sunsetMs + 20 * 6e4;
  const nightStartMs = Math.max(dusk.getTime() + 15 * 6e4, sunsetMs + 45 * 6e4);
  if (nowMs >= dawn.getTime() && nowMs < morningStartMs) {
    phase = "dawn";
  } else if (nowMs >= morningStartMs && nowMs < middayStartMs) {
    phase = "morning";
  } else if (nowMs >= middayStartMs && nowMs < sunsetStartMs) {
    phase = "midday";
  } else if (nowMs >= sunsetStartMs && nowMs < duskStartMs) {
    phase = "sunset";
  } else if (nowMs >= duskStartMs && nowMs < nightStartMs) {
    phase = "dusk";
  } else {
    phase = "night";
  }
  const point = getSkyArcPoint(progress);
  const palette = SKY_PHASE_PALETTES[phase];
  return {
    isDaytime,
    showStars: !isDaytime || phase === "dusk",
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
    sunsetLabel: formatShortClock(sunset)
  };
}
const APPEARANCE_STORAGE_KEY = "dayboard_appearance_v1";
const MIN_COLUMN_OPACITY = 35;
const MAX_COLUMN_OPACITY = 100;
const DEFAULT_COLUMN_OPACITY = 88;
const MIN_SKY_BRIGHTNESS = 50;
const MAX_SKY_BRIGHTNESS = 150;
const DEFAULT_SKY_BRIGHTNESS = 100;
const MIN_CELESTIAL_GLOW = 40;
const MAX_CELESTIAL_GLOW = 200;
const DEFAULT_CELESTIAL_GLOW = 100;
const MOTION_MODES = ["lively", "calm", "off"];
const DEFAULT_MOTION_MODE = "lively";
const THEME_MODES = ["auto", "light", "dark"];
const DEFAULT_THEME_MODE = "auto";
const ACCENT_THEMES = {
  violet: {
    id: "violet",
    label: "Violet",
    primary: "#6C5CE7",
    soft: "#ECE9FE",
    darkSoft: "rgba(139, 92, 246, 0.22)"
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    primary: "#0284C7",
    soft: "#E0F2FE",
    darkSoft: "rgba(56, 189, 248, 0.20)"
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    primary: "#059669",
    soft: "#D1FAE5",
    darkSoft: "rgba(16, 185, 129, 0.20)"
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    primary: "#E11D48",
    soft: "#FFE4E6",
    darkSoft: "rgba(251, 113, 133, 0.20)"
  },
  slate: {
    id: "slate",
    label: "Slate",
    primary: "#475569",
    soft: "#E2E8F0",
    darkSoft: "rgba(148, 163, 184, 0.22)"
  }
};
const DEFAULT_ACCENT_THEME = "violet";
const GLASS_PRESETS = [
  { id: "clear", label: "Clear", opacity: 52 },
  { id: "frosted", label: "Frosted", opacity: 78 },
  { id: "solid", label: "Solid", opacity: 100 }
];
function clampColumnOpacity(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_COLUMN_OPACITY;
  return Math.round(Math.max(MIN_COLUMN_OPACITY, Math.min(MAX_COLUMN_OPACITY, num)));
}
function clampSkyBrightness(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_SKY_BRIGHTNESS;
  return Math.round(Math.max(MIN_SKY_BRIGHTNESS, Math.min(MAX_SKY_BRIGHTNESS, num)));
}
function clampCelestialGlow(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_CELESTIAL_GLOW;
  return Math.round(Math.max(MIN_CELESTIAL_GLOW, Math.min(MAX_CELESTIAL_GLOW, num)));
}
function getSkyVisualParams(skyBrightness = DEFAULT_SKY_BRIGHTNESS, celestialGlow = DEFAULT_CELESTIAL_GLOW, isDaytime = true) {
  const brightness = clampSkyBrightness(skyBrightness);
  const glow = clampCelestialGlow(celestialGlow);
  const glowRatio = glow / 100;
  const darkenAlpha = brightness < 100 ? Math.round((100 - brightness) / 50 * 0.56 * 1e3) / 1e3 : 0;
  const lightenAlpha = brightness > 100 ? Math.round((brightness - 100) / 50 * (isDaytime ? 0.28 : 0.26) * 1e3) / 1e3 : 0;
  const gradientFilter = brightness === 100 ? void 0 : `brightness(${Math.round((0.72 + brightness / 100 * 0.28) * 100) / 100}) saturate(${brightness < 100 ? 1.08 : 1.04})`;
  const horizonScale = Math.round((0.62 + 0.42 * glowRatio) * 1e3) / 1e3;
  const horizonOpacity = Math.round(Math.min(1, 0.28 + 0.72 * glowRatio) * 1e3) / 1e3;
  const auraScale = Math.round((0.64 + 0.44 * glowRatio) * 1e3) / 1e3;
  const auraOpacity = Math.round(Math.min(1, 0.35 + 0.65 * glowRatio) * 1e3) / 1e3;
  const bloomOpacity = glow > 100 ? Math.round(Math.min(0.85, (glow - 100) / 100 * 0.72) * 1e3) / 1e3 : 0;
  const bloomScale = Math.round((0.9 + 0.55 * glowRatio) * 1e3) / 1e3;
  const starOpacity = Math.round(Math.min(1, 0.55 + 0.45 * Math.min(1.4, glowRatio)) * 1e3) / 1e3;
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
    starOpacity
  };
}
function normalizeMotionMode(mode) {
  return MOTION_MODES.includes(mode) ? mode : DEFAULT_MOTION_MODE;
}
function normalizeThemeMode(mode) {
  return THEME_MODES.includes(mode) ? mode : DEFAULT_THEME_MODE;
}
function normalizeAccentTheme(themeId) {
  return Object.prototype.hasOwnProperty.call(ACCENT_THEMES, themeId) ? themeId : DEFAULT_ACCENT_THEME;
}
function resolveDarkMode(themeMode = DEFAULT_THEME_MODE, solarPhase = "midday", skyEnabled = true) {
  const mode = normalizeThemeMode(themeMode);
  if (mode === "dark") return true;
  if (mode === "light") return false;
  return Boolean(skyEnabled) && solarPhase === "night";
}
function getAmbientGreeting(date = /* @__PURE__ */ new Date()) {
  const d = date instanceof Date && Number.isFinite(date.getTime()) ? date : /* @__PURE__ */ new Date();
  const hour = d.getHours();
  if (hour < 5) return "Quiet night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}
function loadAppearancePreferences() {
  const defaults = {
    columnOpacity: DEFAULT_COLUMN_OPACITY,
    motionMode: DEFAULT_MOTION_MODE,
    themeMode: DEFAULT_THEME_MODE,
    accentTheme: DEFAULT_ACCENT_THEME,
    skyBrightness: DEFAULT_SKY_BRIGHTNESS,
    celestialGlow: DEFAULT_CELESTIAL_GLOW
  };
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaults;
    return {
      columnOpacity: clampColumnOpacity(parsed.columnOpacity),
      motionMode: normalizeMotionMode(parsed.motionMode),
      themeMode: normalizeThemeMode(parsed.themeMode),
      accentTheme: normalizeAccentTheme(parsed.accentTheme),
      skyBrightness: clampSkyBrightness(parsed.skyBrightness),
      celestialGlow: clampCelestialGlow(parsed.celestialGlow)
    };
  } catch {
    return defaults;
  }
}
function saveAppearancePreferences(prefs) {
  try {
    localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify({
        columnOpacity: clampColumnOpacity(prefs == null ? void 0 : prefs.columnOpacity),
        motionMode: normalizeMotionMode(prefs == null ? void 0 : prefs.motionMode),
        themeMode: normalizeThemeMode(prefs == null ? void 0 : prefs.themeMode),
        accentTheme: normalizeAccentTheme(prefs == null ? void 0 : prefs.accentTheme),
        skyBrightness: clampSkyBrightness(prefs == null ? void 0 : prefs.skyBrightness),
        celestialGlow: clampCelestialGlow(prefs == null ? void 0 : prefs.celestialGlow)
      })
    );
  } catch {
  }
}
function getBoardGlassVars(columnOpacity = DEFAULT_COLUMN_OPACITY, { isDark = false, accentTheme = DEFAULT_ACCENT_THEME } = {}) {
  const pct = clampColumnOpacity(columnOpacity);
  const surfaceAlpha = Math.round(pct / 100 * 1e3) / 1e3;
  const translucency = (100 - pct) / (100 - MIN_COLUMN_OPACITY);
  const cardAlpha = pct >= 100 ? 1 : Math.round(Math.min(0.98, surfaceAlpha + 0.08 + translucency * 0.06) * 1e3) / 1e3;
  const blurPx = pct >= 100 ? 0 : Math.round((4 + translucency * 14) * 10) / 10;
  const highlightAlpha = pct >= 100 ? 0 : isDark ? Math.round((0.08 + translucency * 0.1) * 100) / 100 : Math.round((0.35 + translucency * 0.35) * 100) / 100;
  const borderAlpha = pct >= 100 ? 1 : Math.round((0.85 - translucency * 0.25) * 100) / 100;
  const accent = ACCENT_THEMES[normalizeAccentTheme(accentTheme)] || ACCENT_THEMES.violet;
  return {
    "--board-surface-rgb": isDark ? "15, 23, 42" : "255, 255, 255",
    "--board-card-rgb": isDark ? "30, 41, 59" : "255, 255, 255",
    "--board-surface-alpha": String(surfaceAlpha),
    "--board-card-alpha": String(cardAlpha),
    "--board-blur": `${blurPx}px`,
    "--board-highlight-alpha": String(highlightAlpha),
    "--board-border-alpha": String(borderAlpha),
    "--color-violet": accent.primary,
    "--color-violet-soft": isDark ? accent.darkSoft : accent.soft
  };
}
const STARS = [
  { x: 68, y: 42, r: 2, delay: "0s", opacity: 0.85, sparkle: true },
  { x: 142, y: 98, r: 1.5, delay: "1.1s", opacity: 0.72 },
  { x: 215, y: 38, r: 2.2, delay: "2.3s", opacity: 0.88, sparkle: true },
  { x: 288, y: 146, r: 1.4, delay: "0.6s", opacity: 0.65 },
  { x: 112, y: 182, r: 1.6, delay: "2.9s", opacity: 0.62 },
  { x: 245, y: 218, r: 1.3, delay: "1.6s", opacity: 0.55 },
  { x: 356, y: 66, r: 1.8, delay: "1.8s", opacity: 0.78 },
  { x: 468, y: 34, r: 1.5, delay: "2.7s", opacity: 0.68 },
  { x: 540, y: 108, r: 1.9, delay: "0.7s", opacity: 0.84, sparkle: true },
  { x: 585, y: 48, r: 1.8, delay: "0.4s", opacity: 0.78 },
  { x: 622, y: 174, r: 1.5, delay: "2.0s", opacity: 0.72 },
  { x: 668, y: 84, r: 2.1, delay: "1.2s", opacity: 0.9, sparkle: true },
  { x: 718, y: 32, r: 2.1, delay: "1.5s", opacity: 0.86, sparkle: true },
  { x: 762, y: 132, r: 1.6, delay: "0.2s", opacity: 0.76 },
  { x: 804, y: 214, r: 1.5, delay: "2.6s", opacity: 0.7 },
  { x: 842, y: 64, r: 1.9, delay: "2.1s", opacity: 0.84, sparkle: true },
  { x: 896, y: 148, r: 1.6, delay: "1.0s", opacity: 0.74 },
  { x: 604, y: 276, r: 1.4, delay: "1.9s", opacity: 0.62 },
  { x: 744, y: 264, r: 1.7, delay: "0.5s", opacity: 0.68 },
  { x: 878, y: 288, r: 1.4, delay: "2.8s", opacity: 0.6 },
  { x: 968, y: 40, r: 1.8, delay: "0.9s", opacity: 0.76 },
  { x: 1084, y: 118, r: 1.5, delay: "2.5s", opacity: 0.72 },
  { x: 1168, y: 48, r: 2.2, delay: "1.3s", opacity: 0.9, sparkle: true },
  { x: 1246, y: 94, r: 1.6, delay: "0.3s", opacity: 0.75 },
  { x: 1344, y: 46, r: 2, delay: "1.9s", opacity: 0.86, sparkle: true },
  { x: 1382, y: 148, r: 1.5, delay: "1.4s", opacity: 0.65 },
  { x: 1296, y: 198, r: 1.4, delay: "2.2s", opacity: 0.58 },
  { x: 1192, y: 172, r: 1.3, delay: "0.8s", opacity: 0.56 },
  { x: 168, y: 256, r: 1.2, delay: "3.1s", opacity: 0.48 },
  { x: 1264, y: 252, r: 1.2, delay: "1.7s", opacity: 0.48 }
];
const CLOUDS = [
  { y: 84, scale: 1.15, duration: "68s", delay: "-32s", staticX: "640px", opacity: 0.92, variant: "wide" },
  { y: 158, scale: 0.85, duration: "96s", delay: "-52s", staticX: "820px", opacity: 0.8, variant: "puff" },
  { y: 54, scale: 0.72, duration: "118s", delay: "-88s", staticX: "880px", opacity: 0.68, variant: "wide" },
  { y: 232, scale: 1, duration: "78s", delay: "-38s", staticX: "580px", opacity: 0.74, variant: "puff" },
  { y: 122, scale: 0.92, duration: "84s", delay: "-68s", staticX: "1240px", opacity: 0.82, variant: "wide" }
];
const SHOOTING_STARS = [
  { x: 180, y: 58, duration: "13s", delay: "2s" },
  { x: 560, y: 68, duration: "15s", delay: "4.5s" },
  { x: 960, y: 42, duration: "17s", delay: "8.5s" }
];
const HORIZON_PALETTES = {
  dawn: { far: "rgba(251, 146, 60, 0.14)", near: "rgba(139, 92, 246, 0.12)" },
  morning: { far: "rgba(56, 189, 248, 0.12)", near: "rgba(14, 165, 233, 0.10)" },
  midday: { far: "rgba(59, 130, 246, 0.10)", near: "rgba(99, 102, 241, 0.08)" },
  sunset: { far: "rgba(244, 63, 94, 0.15)", near: "rgba(124, 58, 237, 0.14)" },
  dusk: { far: "rgba(99, 102, 241, 0.18)", near: "rgba(49, 46, 129, 0.20)" },
  night: { far: "rgba(67, 56, 202, 0.24)", near: "rgba(15, 23, 42, 0.45)" }
};
const CELESTIAL_SCALE = 1.5;
const arcPath = (arc) => `M ${arc.x0} ${arc.y0} Q ${arc.cx} ${arc.cy} ${arc.x1} ${arc.y1}`;
function useElementSize(ref, active) {
  const [size, setSize] = reactExports.useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : SKY_VIEWBOX.width,
    height: SKY_VIEWBOX.height
  }));
  reactExports.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return void 0;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize(
        (prev) => Math.round(prev.width) === Math.round(width) && Math.round(prev.height) === Math.round(height) ? prev : { width, height }
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, active]);
  return size;
}
const CloudShape = ({ variant }) => variant === "wide" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "0", cy: "18", rx: "68", ry: "18" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "-32", cy: "10", rx: "34", ry: "18" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "8", cy: "4", rx: "40", ry: "24" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "42", cy: "12", rx: "28", ry: "16" })
] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "0", cy: "15", rx: "52", ry: "16" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "-20", cy: "8", rx: "28", ry: "16" }),
  /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "16", cy: "5", rx: "32", ry: "19" })
] });
function SkyBackdrop({
  now,
  skyPrefs,
  skyBrightness = DEFAULT_SKY_BRIGHTNESS,
  celestialGlow = DEFAULT_CELESTIAL_GLOW,
  fullWidth = true
}) {
  const solar = reactExports.useMemo(
    () => getSolarSkyState(now, { lat: skyPrefs == null ? void 0 : skyPrefs.lat, lon: skyPrefs == null ? void 0 : skyPrefs.lon }),
    [now, skyPrefs == null ? void 0 : skyPrefs.lat, skyPrefs == null ? void 0 : skyPrefs.lon]
  );
  const svgRef = reactExports.useRef(null);
  const svgSize = useElementSize(svgRef, Boolean(skyPrefs == null ? void 0 : skyPrefs.enabled));
  const arc = reactExports.useMemo(
    () => getResponsiveSkyArc(svgSize.width, svgSize.height),
    [svgSize.width, svgSize.height]
  );
  const point = reactExports.useMemo(() => getSkyArcPoint(solar.progress, arc), [solar.progress, arc]);
  if (!(skyPrefs == null ? void 0 : skyPrefs.enabled)) return null;
  const { isDaytime, showStars, phase, palette, sunriseLabel, sunsetLabel } = solar;
  const horizonColors = HORIZON_PALETTES[phase] || HORIZON_PALETTES.midday;
  const skyVis = getSkyVisualParams(skyBrightness, celestialGlow, isDaytime);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `fixed ${fullWidth ? "inset-0" : "inset-y-0 left-0 sm:left-20 right-0"} pointer-events-none overflow-hidden z-0 select-none`,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "sky-gradient-layer absolute inset-0 transition-[background,filter] duration-500",
            style: {
              background: palette.gradient,
              filter: skyVis.gradientFilter
            }
          }
        ),
        skyVis.darkenAlpha > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute inset-0 transition-opacity duration-300",
            style: {
              background: isDaytime ? "linear-gradient(180deg, rgba(15, 23, 42, 0.92) 0%, rgba(30, 41, 59, 0.72) 100%)" : "linear-gradient(180deg, rgba(2, 6, 23, 0.96) 0%, rgba(9, 14, 30, 0.85) 100%)",
              opacity: skyVis.darkenAlpha
            }
          }
        ),
        skyVis.lightenAlpha > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute inset-0 transition-opacity duration-300",
            style: {
              background: isDaytime ? "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(254, 249, 195, 0.55) 100%)" : "linear-gradient(180deg, rgba(129, 140, 248, 0.75) 0%, rgba(165, 180, 252, 0.40) 100%)",
              opacity: skyVis.lightenAlpha
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "svg",
          {
            ref: svgRef,
            viewBox: `0 0 ${SKY_VIEWBOX.width} ${SKY_VIEWBOX.height}`,
            preserveAspectRatio: "xMidYMin slice",
            className: "absolute inset-x-0 top-0 w-full h-[420px] sm:h-[480px] overflow-visible",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("defs", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: "dayboard-sun-aura", cx: "50%", cy: "50%", r: "50%", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: palette.sunCore || "#FBBF24", stopOpacity: "0.65" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "40%", stopColor: palette.sunGlow || "rgba(251,191,36,0.45)", stopOpacity: "0.34" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: palette.sunCore || "#FBBF24", stopOpacity: "0" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: "dayboard-moon-aura", cx: "50%", cy: "50%", r: "50%", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: "#FFFFFF", stopOpacity: "0.58" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "42%", stopColor: "#A5B4FC", stopOpacity: "0.28" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#6366F1", stopOpacity: "0" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: "dayboard-horizon-glow", cx: "50%", cy: "50%", r: "50%", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: palette.horizonGlow, stopOpacity: "0.95" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: palette.horizonGlow, stopOpacity: "0" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "dayboard-cloud-fill", x1: "0", y1: "0", x2: "0", y2: "1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: palette.cloudTop || "rgba(255,255,255,0.85)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: palette.cloudBottom || "rgba(224,242,254,0.5)" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("filter", { id: "dayboard-cloud-soft", x: "-15%", y: "-25%", width: "130%", height: "150%", children: /* @__PURE__ */ jsxRuntimeExports.jsx("feGaussianBlur", { stdDeviation: "2.2" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "dayboard-meteor", x1: "0", y1: "0", x2: "1", y2: "0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: "#FFFFFF", stopOpacity: "0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "70%", stopColor: "#E0E7FF", stopOpacity: "0.65" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#FFFFFF", stopOpacity: "1" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("mask", { id: "dayboard-crescent-mask", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "-32", y: "-32", width: "64", height: "64", fill: "white" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "9", cy: "-6", r: "18", fill: "black" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "ellipse",
                {
                  cx: point.x,
                  cy: isDaytime ? Math.min(340, point.y + 65) : point.y,
                  rx: Math.round(420 * skyVis.horizonScale),
                  ry: Math.round(165 * skyVis.horizonScale),
                  fill: "url(#dayboard-horizon-glow)",
                  opacity: skyVis.horizonOpacity,
                  className: "sky-celestial-move"
                }
              ),
              showStars && /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { style: { opacity: (phase === "dusk" ? 0.6 : 1) * skyVis.starOpacity }, children: [
                STARS.map(
                  (star, idx) => star.sparkle ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "g",
                    {
                      transform: `translate(${star.x}, ${star.y})`,
                      className: "sky-star-twinkle",
                      style: { animationDelay: star.delay },
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "path",
                        {
                          d: "M 0 -5.5 L 1.2 -1.2 L 5.5 0 L 1.2 1.2 L 0 5.5 L -1.2 1.2 L -5.5 0 L -1.2 -1.2 Z",
                          fill: "#FFFFFF",
                          fillOpacity: star.opacity
                        }
                      )
                    },
                    idx
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "circle",
                    {
                      cx: star.x,
                      cy: star.y,
                      r: star.r,
                      fill: "#EEF2FF",
                      fillOpacity: star.opacity,
                      className: "sky-star-twinkle",
                      style: { animationDelay: star.delay }
                    },
                    idx
                  )
                ),
                SHOOTING_STARS.map((meteor, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("g", { transform: `translate(${meteor.x}, ${meteor.y})`, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "g",
                  {
                    className: "sky-shooting-star",
                    style: { animationDuration: meteor.duration, animationDelay: meteor.delay },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "line",
                        {
                          x1: "0",
                          y1: "0",
                          x2: "78",
                          y2: "34",
                          stroke: "url(#dayboard-meteor)",
                          strokeWidth: "1.8",
                          strokeLinecap: "round"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "78", cy: "34", r: "1.8", fill: "#FFFFFF" })
                    ]
                  }
                ) }, `meteor-${idx}`))
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "path",
                {
                  d: arcPath(arc),
                  fill: "none",
                  stroke: palette.arcStroke,
                  strokeWidth: "2",
                  strokeDasharray: "6 9",
                  strokeLinecap: "round"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: arc.x0, cy: arc.y0, r: "4", fill: palette.arcStroke }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: arc.x1, cy: arc.y1, r: "4", fill: palette.arcStroke }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("g", { transform: `translate(${point.x}, ${point.y})`, className: "sky-celestial-move", children: /* @__PURE__ */ jsxRuntimeExports.jsx("g", { transform: `scale(${CELESTIAL_SCALE})`, children: isDaytime ? /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "sky-celestial-pulse", children: [
                skyVis.bloomOpacity > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(165 * skyVis.bloomScale),
                    fill: "url(#dayboard-sun-aura)",
                    opacity: skyVis.bloomOpacity
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(108 * skyVis.auraScale),
                    fill: "url(#dayboard-sun-aura)",
                    opacity: skyVis.auraOpacity
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(38 * (0.75 + 0.25 * skyVis.auraScale)),
                    fill: palette.sunGlow,
                    fillOpacity: Math.min(0.85, 0.52 * skyVis.auraOpacity)
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "0", cy: "0", r: "22", fill: palette.sunCore, fillOpacity: "0.92" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "0", cy: "0", r: "14", fill: "#FEF9C3", fillOpacity: Math.min(0.95, 0.55 * skyVis.auraOpacity) })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "sky-celestial-pulse", children: [
                skyVis.bloomOpacity > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(150 * skyVis.bloomScale),
                    fill: "url(#dayboard-moon-aura)",
                    opacity: skyVis.bloomOpacity
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(92 * skyVis.auraScale),
                    fill: "url(#dayboard-moon-aura)",
                    opacity: skyVis.auraOpacity
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: Math.round(36 * (0.75 + 0.25 * skyVis.auraScale)),
                    fill: "rgba(199, 210, 254, 0.35)",
                    opacity: skyVis.auraOpacity
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "circle",
                  {
                    cx: "0",
                    cy: "0",
                    r: "21",
                    fill: palette.moonCore || "#F8FAFC",
                    fillOpacity: "0.95",
                    mask: "url(#dayboard-crescent-mask)"
                  }
                )
              ] }) }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("g", { fill: "url(#dayboard-cloud-fill)", filter: "url(#dayboard-cloud-soft)", children: CLOUDS.map((cloud, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("g", { transform: `translate(0, ${cloud.y})`, opacity: cloud.opacity, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "g",
                {
                  className: "sky-cloud-glide",
                  style: {
                    animationDuration: cloud.duration,
                    animationDelay: cloud.delay,
                    "--cloud-static-x": cloud.staticX
                  },
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx("g", { transform: `scale(${cloud.scale})`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(CloudShape, { variant: cloud.variant }) })
                }
              ) }, idx)) })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "svg",
          {
            viewBox: "0 0 1440 160",
            preserveAspectRatio: "none",
            className: "absolute inset-x-0 bottom-0 w-full h-[110px] sm:h-[155px] transition-opacity duration-1000",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "path",
                {
                  d: "M0 160 L0 108 Q180 54 390 88 T820 74 T1220 96 Q1350 72 1440 86 L1440 160 Z",
                  fill: horizonColors.far
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "path",
                {
                  d: "M0 160 L0 126 Q240 88 510 116 T1040 102 T1440 122 L1440 160 Z",
                  fill: horizonColors.near
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden xl:flex fixed bottom-4 right-5 items-center gap-2 rounded-full board-glass border border-line/80 px-3.5 py-1.5 font-mono text-[10.5px] text-ink-soft shadow-2xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isDaytime ? "☀" : "🌙" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-ink", children: solar.phaseLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "·" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "↑ ",
            sunriseLabel
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "↓ ",
            sunsetLabel
          ] }),
          skyPrefs.label && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "·" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: skyPrefs.label })
          ] })
        ] })
      ]
    }
  );
}
function Login() {
  const [skyPrefs] = reactExports.useState(loadSkyPreferences);
  const [now, setNow] = reactExports.useState(() => /* @__PURE__ */ new Date());
  const [authMode, setAuthMode] = reactExports.useState("signin");
  reactExports.useEffect(() => {
    const id = window.setInterval(() => setNow(/* @__PURE__ */ new Date()), 6e4);
    return () => window.clearInterval(id);
  }, []);
  const [name, setName] = reactExports.useState("");
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [showPassword, setShowPassword] = reactExports.useState(false);
  const [busyMode, setBusyMode] = reactExports.useState(null);
  const [errorMessage, setErrorMessage] = reactExports.useState("");
  const [statusMessage, setStatusMessage] = reactExports.useState("");
  const isSignUp = authMode === "signup";
  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setErrorMessage("");
    setStatusMessage("");
  };
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");
    const validationError = validateEmailPasswordInput({ email, password, isSignUp });
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    const trimmedEmail = email.trim();
    setBusyMode("email");
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const trimmedName = name.trim();
        if (trimmedName) {
          await updateProfile(credential.user, { displayName: trimmedName }).catch(() => {
          });
        }
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
    } catch (error) {
      console.error("Email auth error:", error);
      setErrorMessage(formatAuthError(error));
    } finally {
      setBusyMode(null);
    }
  };
  const handlePasswordReset = async () => {
    setErrorMessage("");
    setStatusMessage("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Enter your email address above first, then click Forgot password.");
      return;
    }
    setBusyMode("reset");
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setStatusMessage(`Password reset link sent to ${trimmedEmail}. Check your inbox (and spam folder).`);
    } catch (error) {
      console.error("Password reset error:", error);
      setErrorMessage(formatAuthError(error));
    } finally {
      setBusyMode(null);
    }
  };
  const handleGoogleSignIn = async () => {
    setBusyMode("google");
    setErrorMessage("");
    setStatusMessage("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google:", error);
      const friendly = formatAuthError(error);
      if (friendly) setErrorMessage(friendly);
    } finally {
      setBusyMode(null);
    }
  };
  const handleGuestSignIn = async () => {
    setBusyMode("guest");
    setErrorMessage("");
    setStatusMessage("");
    try {
      await signInAnonymously(auth);
    } catch (error) {
      console.error("Unable to start a guest session:", error);
      setErrorMessage("Guest access is not enabled for this project. Please sign in with email or Google.");
    } finally {
      setBusyMode(null);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-mist flex items-center justify-center p-4 font-body text-ink antialiased relative overflow-hidden isolate", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SkyBackdrop, { now, skyPrefs, fullWidth: true }),
    !skyPrefs.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-0 right-0 w-[48vw] h-[72vh] bg-gradient-to-br from-violet/15 to-teal/10 pointer-events-none -z-10 blur-3xl" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute bottom-0 left-0 w-[44vw] h-[48vh] bg-gradient-to-tr from-violet/10 to-transparent pointer-events-none -z-10 blur-3xl" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper/95 backdrop-blur-xs border border-line rounded-[28px] sm:rounded-[32px] p-6 sm:p-10 max-w-md w-full shadow-[0_20px_50px_rgba(0,0,0,0.10)] relative z-10", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-2xl bg-violet text-white font-display font-black text-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-violet/20", children: "☀️" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-extrabold text-2xl sm:text-[26px] text-ink tracking-tight mb-1.5", children: "Welcome to Dayboard" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-ink-soft mb-6 leading-relaxed", children: "Your private workspace for daily tasks, work priorities, workouts, and habits." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-1 rounded-2xl bg-mist p-1 border border-line/80 mb-5", role: "tablist", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": !isSignUp,
            onClick: () => switchMode("signin"),
            className: `py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${!isSignUp ? "bg-paper text-ink shadow-2xs border border-line/70" : "text-ink-soft hover:text-ink border border-transparent"}`,
            children: "Sign In"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": isSignUp,
            onClick: () => switchMode("signup"),
            className: `py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSignUp ? "bg-paper text-ink shadow-2xs border border-line/70" : "text-ink-soft hover:text-ink border border-transparent"}`,
            children: "Create Account"
          }
        )
      ] }),
      errorMessage && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 rounded-xl bg-coral-soft border border-coral/20 px-3.5 py-2.5 text-xs text-coral font-medium", role: "alert", children: errorMessage }),
      statusMessage && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-700 font-medium", role: "status", children: statusMessage }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleEmailSubmit, className: "flex flex-col gap-3.5 text-left", noValidate: true, children: [
        isSignUp && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { htmlFor: "auth-name", className: "block text-xs font-semibold text-ink-soft mb-1.5", children: [
            "Name ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-faint font-normal", children: "(optional)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "auth-name",
              type: "text",
              autoComplete: "name",
              value: name,
              onChange: (e) => setName(e.target.value),
              placeholder: "Your name",
              className: "w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "auth-email", className: "block text-xs font-semibold text-ink-soft mb-1.5", children: "Email" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "auth-email",
              type: "email",
              inputMode: "email",
              autoComplete: "email",
              required: true,
              value: email,
              onChange: (e) => setEmail(e.target.value),
              placeholder: "you@example.com",
              className: "w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "auth-password", className: "block text-xs font-semibold text-ink-soft", children: "Password" }),
            !isSignUp && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handlePasswordReset,
                disabled: busyMode !== null,
                className: "text-[11.5px] font-semibold text-violet hover:underline disabled:opacity-50 cursor-pointer",
                children: busyMode === "reset" ? "Sending..." : "Forgot password?"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "auth-password",
                type: showPassword ? "text" : "password",
                autoComplete: isSignUp ? "new-password" : "current-password",
                required: true,
                minLength: 6,
                value: password,
                onChange: (e) => setPassword(e.target.value),
                placeholder: isSignUp ? "At least 6 characters" : "Enter your password",
                className: "w-full rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 pr-14 text-base sm:text-sm text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowPassword((prev) => !prev),
                className: "absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-faint hover:text-ink transition cursor-pointer",
                "aria-label": showPassword ? "Hide password" : "Show password",
                children: showPassword ? "Hide" : "Show"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            disabled: busyMode !== null,
            className: "mt-1 w-full py-3 px-6 rounded-2xl bg-violet text-white font-semibold text-sm hover:opacity-95 transition shadow-sm active:scale-95 disabled:opacity-60 cursor-pointer",
            children: busyMode === "email" ? isSignUp ? "Creating account..." : "Signing in..." : isSignUp ? "Create Account" : "Sign In"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "my-5 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-px flex-1 bg-line" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[11px] uppercase tracking-wider text-ink-faint", children: "or" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-px flex-1 bg-line" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleGoogleSignIn,
            disabled: busyMode !== null,
            className: "w-full py-2.5 px-5 rounded-2xl bg-paper border border-line text-ink font-semibold text-sm hover:bg-mist transition shadow-2xs active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2.5 cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { className: "w-4 h-4 fill-current text-violet", viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M12.24 10.285V14h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.584s3.344-7.584 7.439-7.584c2.333 0 3.894.99 4.786 1.842l3.251-3.142C18.17 1.157 15.479 0 12.24 0 5.48 0 0 5.48 0 12.24s5.48 12.24 12.24 12.24c7.058 0 11.74-4.965 11.74-11.96 0-.828-.088-1.458-.196-2.035H12.24z" }) }),
              busyMode === "google" ? "Signing in..." : "Continue with Google"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleGuestSignIn,
            disabled: busyMode !== null,
            className: "w-full py-2.5 px-5 rounded-2xl bg-mist text-ink-soft font-semibold text-xs sm:text-sm hover:text-ink hover:bg-line/50 transition active:scale-95 disabled:opacity-60 cursor-pointer",
            children: busyMode === "guest" ? "Starting guest session..." : "Continue as Guest"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-center font-mono text-[10.5px] text-ink-faint uppercase tracking-widest mt-6", children: "Private per-user workspace · Firebase Auth" })
    ] })
  ] });
}
const scriptRel = "modulepreload";
const assetsURL = function(dep) {
  return "/" + dep;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector(
      "meta[property=csp-nonce]"
    );
    const cspNonce = (cspNonceMeta == null ? void 0 : cspNonceMeta.nonce) || (cspNonceMeta == null ? void 0 : cspNonceMeta.getAttribute("nonce"));
    promise = Promise.allSettled(
      deps.map((dep) => {
        dep = assetsURL(dep);
        if (dep in seen) return;
        seen[dep] = true;
        const isCss = dep.endsWith(".css");
        const cssSelector = isCss ? '[rel="stylesheet"]' : "";
        if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
          return;
        }
        const link = document.createElement("link");
        link.rel = isCss ? "stylesheet" : scriptRel;
        if (!isCss) {
          link.as = "script";
        }
        link.crossOrigin = "";
        link.href = dep;
        if (cspNonce) {
          link.setAttribute("nonce", cspNonce);
        }
        document.head.appendChild(link);
        if (isCss) {
          return new Promise((res, rej) => {
            link.addEventListener("load", res);
            link.addEventListener(
              "error",
              () => rej(new Error(`Unable to preload CSS for ${dep}`))
            );
          });
        }
      })
    );
  }
  function handlePreloadError(err) {
    const e = new Event("vite:preloadError", {
      cancelable: true
    });
    e.payload = err;
    window.dispatchEvent(e);
    if (!e.defaultPrevented) {
      throw err;
    }
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
const toKebabCase = (value) => (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function toLucideIconData(iconName, iconNode, aliases = []) {
  if (iconNode == null) {
    throw new Error("[lucide]: iconNode is required when icon name is used");
  }
  return {
    name: toKebabCase(iconName),
    size: 24,
    node: iconNode,
    ...aliases.length > 0 ? { aliases } : {}
  };
}
const toCamelCase = (string) => {
  let out = "";
  let upperNext = false;
  for (const ch of string) {
    if (ch === "-" || ch === "_" || ch <= " ") {
      upperNext = out.length > 0;
      continue;
    }
    if (out.length === 0) {
      out += ch.toLowerCase();
    } else {
      out += upperNext ? ch.toUpperCase() : ch;
    }
    upperNext = false;
  }
  return out;
};
const toPascalCase = (string) => {
  const camelCase = toCamelCase(string);
  return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
const mergeClasses = (...classes) => {
  const tokens = /* @__PURE__ */ new Set();
  for (const cls of classes) {
    if (typeof cls !== "string") continue;
    for (const token of cls.split(/\s+/)) {
      if (token) tokens.add(token);
    }
  }
  return [...tokens].join(" ");
};
const defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
function isDefined(value) {
  return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
  var _a, _b;
  const attributeNames = params.attributeNames ?? {};
  const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
  const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
  const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
  const aliasClassNames = ((_a = icon.aliases) == null ? void 0 : _a.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`)) ?? [];
  const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
  const classNamesFromClassName = ((_b = params.className) == null ? void 0 : _b.split(" ").filter(Boolean)) ?? [];
  const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
  let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
  if (params.absoluteStrokeWidth) {
    const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
    if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
  }
  const attributes = {
    ...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
      attrs[getAttributeName(attrName)] = value;
      return attrs;
    }, {}),
    ..."color" in params && params.color && {
      [getAttributeName("stroke")]: params.color
    },
    ..."size" in params && isDefined(params.size) && {
      [getAttributeName("width")]: params.size,
      [getAttributeName("height")]: params.size
    },
    ..."width" in params && isDefined(params.width) && {
      [getAttributeName("width")]: params.width
    },
    ..."height" in params && isDefined(params.height) && {
      [getAttributeName("height")]: params.height
    },
    [getAttributeName("stroke-width")]: calculatedStrokeWidth,
    ...className && {
      [getAttributeName("class")]: className
    },
    [getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
    ...params.hasA11yProp === false ? {
      [getAttributeName("aria-hidden")]: "true"
    } : {},
    ..."attributes" in params && params.attributes
  };
  return [
    "svg",
    attributes,
    icon.node.map((child) => {
      const [name, attrs, children] = child;
      const nextAttrs = params.nonScalingStroke ? { [getAttributeName("vector-effect")]: "non-scaling-stroke", ...attrs } : attrs;
      return children ? [name, nextAttrs, children] : [name, nextAttrs];
    })
  ];
}
function buildLucideIconForReact(icon, params = {}) {
  return buildLucideIconNode(icon, {
    ...params,
    attributeNames: {
      ...params.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const hasA11yProp = (props) => {
  if (props == null || typeof props !== "object") {
    return false;
  }
  for (const prop in props) {
    if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) {
      return true;
    }
  }
  return false;
};
const LucideContext = reactExports.createContext({});
const useLucideContext = () => reactExports.useContext(LucideContext);
const Icon = reactExports.forwardRef(
  ({
    color,
    size,
    width,
    height,
    strokeWidth,
    absoluteStrokeWidth,
    nonScalingStroke,
    className = "",
    children,
    iconNode = [],
    icon = {
      node: iconNode,
      aliases: [],
      size: 24
    },
    ...rest
  }, ref) => {
    const {
      size: contextSize = 24,
      strokeWidth: contextStrokeWidth = 2,
      absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
      nonScalingStroke: contextNonScalingStroke = false,
      color: contextColor = "currentColor",
      className: contextClass = ""
    } = useLucideContext() ?? {};
    const hasAccessibleProp = hasA11yProp(rest);
    const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
      color: color ?? contextColor,
      width: width ?? size ?? contextSize,
      height: height ?? size ?? contextSize,
      strokeWidth: strokeWidth ?? contextStrokeWidth,
      absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
      nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
      className: mergeClasses(contextClass, className),
      hasA11yProp: hasAccessibleProp,
      attributes: rest
    });
    return reactExports.createElement(
      name,
      {
        ref,
        ...svgAttributes
      },
      [
        ...builtIconNode.map(([tag, attrs]) => reactExports.createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
  const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
  const Component = reactExports.forwardRef(
    ({ className, ...props }, ref) => reactExports.createElement(Icon, {
      ref,
      icon: iconData,
      className,
      ...props
    })
  );
  if (iconData.name) {
    Component.displayName = toPascalCase(iconData.name);
  }
  return Component;
}
const __iconData$u = {
  name: "bell",
  size: 24,
  node: [
    ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }],
    [
      "path",
      {
        d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
        key: "11g9vi"
      }
    ]
  ]
};
__iconData$u.node;
const Bell = createLucideIcon(__iconData$u);
const __iconData$t = {
  name: "bookmark",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z",
        key: "oz39mx"
      }
    ]
  ]
};
__iconData$t.node;
const Bookmark = createLucideIcon(__iconData$t);
const __iconData$s = {
  name: "briefcase",
  size: 24,
  node: [
    ["path", { d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16", key: "jecpp" }],
    ["rect", { width: "20", height: "14", x: "2", y: "6", rx: "2", key: "i6l2r4" }]
  ]
};
__iconData$s.node;
const Briefcase = createLucideIcon(__iconData$s);
const __iconData$r = {
  name: "calendar",
  size: 24,
  node: [
    ["path", { d: "M8 2v3", key: "1ioesn" }],
    ["path", { d: "M16 2v3", key: "otl347" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }],
    ["path", { d: "M3 9h18", key: "1pudct" }]
  ]
};
__iconData$r.node;
const Calendar = createLucideIcon(__iconData$r);
const __iconData$q = {
  name: "chart-column",
  size: 24,
  node: [
    ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
    ["path", { d: "M18 17V9", key: "2bz60n" }],
    ["path", { d: "M13 17V5", key: "1frdt8" }],
    ["path", { d: "M8 17v-3", key: "17ska0" }]
  ],
  aliases: ["bar-chart-3"]
};
__iconData$q.node;
const ChartColumn = createLucideIcon(__iconData$q);
const __iconData$p = {
  name: "circle-check",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
  ],
  aliases: ["check-circle-2"]
};
__iconData$p.node;
const CircleCheck = createLucideIcon(__iconData$p);
const __iconData$o = {
  name: "clapperboard",
  size: 24,
  node: [
    ["path", { d: "m12.296 3.464 3.02 3.956", key: "qash78" }],
    [
      "path",
      {
        d: "M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z",
        key: "1h7j8b"
      }
    ],
    ["path", { d: "M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", key: "4lm6w1" }],
    ["path", { d: "m6.18 5.276 3.1 3.899", key: "zjj9t3" }]
  ]
};
__iconData$o.node;
const Clapperboard = createLucideIcon(__iconData$o);
const __iconData$n = {
  name: "download",
  size: 24,
  node: [
    ["path", { d: "M12 15V3", key: "m9g1x1" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
    ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
  ]
};
__iconData$n.node;
const Download = createLucideIcon(__iconData$n);
const __iconData$m = {
  name: "dumbbell",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z",
        key: "9m4mmf"
      }
    ],
    ["path", { d: "m2.5 21.5 1.4-1.4", key: "17g3f0" }],
    ["path", { d: "m20.1 3.9 1.4-1.4", key: "1qn309" }],
    [
      "path",
      {
        d: "M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z",
        key: "1t2c92"
      }
    ],
    ["path", { d: "m9.6 14.4 4.8-4.8", key: "6umqxw" }]
  ]
};
__iconData$m.node;
const Dumbbell = createLucideIcon(__iconData$m);
const __iconData$l = {
  name: "file-text",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        key: "1oefj6"
      }
    ],
    ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
    ["path", { d: "M10 9H8", key: "b1mrlr" }],
    ["path", { d: "M16 13H8", key: "t4e002" }],
    ["path", { d: "M16 17H8", key: "z1uh3a" }]
  ]
};
__iconData$l.node;
const FileText = createLucideIcon(__iconData$l);
const __iconData$k = {
  name: "flame",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
        key: "1slcih"
      }
    ]
  ]
};
__iconData$k.node;
const Flame = createLucideIcon(__iconData$k);
const __iconData$j = {
  name: "grip-vertical",
  size: 24,
  node: [
    ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
    ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
    ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
    ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
    ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
    ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }]
  ]
};
__iconData$j.node;
const GripVertical = createLucideIcon(__iconData$j);
const __iconData$i = {
  name: "layers",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
        key: "zw3jo"
      }
    ],
    [
      "path",
      {
        d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
        key: "1wduqc"
      }
    ],
    [
      "path",
      {
        d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
        key: "kqbvx6"
      }
    ]
  ],
  aliases: ["layers-3"]
};
__iconData$i.node;
const Layers = createLucideIcon(__iconData$i);
const __iconData$h = {
  name: "layout-grid",
  size: 24,
  node: [
    ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }],
    ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }],
    ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }],
    ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }]
  ]
};
__iconData$h.node;
const LayoutGrid = createLucideIcon(__iconData$h);
const __iconData$g = {
  name: "layout-template",
  size: 24,
  node: [
    ["rect", { width: "18", height: "7", x: "3", y: "3", rx: "1", key: "f1a2em" }],
    ["rect", { width: "9", height: "7", x: "3", y: "14", rx: "1", key: "jqznyg" }],
    ["rect", { width: "5", height: "7", x: "16", y: "14", rx: "1", key: "q5h2i8" }]
  ]
};
__iconData$g.node;
const LayoutTemplate = createLucideIcon(__iconData$g);
const __iconData$f = {
  name: "menu",
  size: 24,
  node: [
    ["path", { d: "M4 5h16", key: "1tepv9" }],
    ["path", { d: "M4 12h16", key: "1lakjw" }],
    ["path", { d: "M4 19h16", key: "1djgab" }]
  ]
};
__iconData$f.node;
const Menu = createLucideIcon(__iconData$f);
const __iconData$e = {
  name: "moon",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
        key: "kfwtm"
      }
    ]
  ]
};
__iconData$e.node;
const Moon = createLucideIcon(__iconData$e);
const __iconData$d = {
  name: "pill",
  size: 24,
  node: [
    [
      "path",
      { d: "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7", key: "65s0o" }
    ],
    ["path", { d: "m8.5 8.5 7 7", key: "rvfmvr" }]
  ]
};
__iconData$d.node;
const Pill = createLucideIcon(__iconData$d);
const __iconData$c = {
  name: "play",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
        key: "10ikf1"
      }
    ]
  ]
};
__iconData$c.node;
const Play = createLucideIcon(__iconData$c);
const __iconData$b = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
__iconData$b.node;
const Plus = createLucideIcon(__iconData$b);
const __iconData$a = {
  name: "search",
  size: 24,
  node: [
    ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
    ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
  ]
};
__iconData$a.node;
const Search = createLucideIcon(__iconData$a);
const __iconData$9 = {
  name: "sliders-horizontal",
  size: 24,
  node: [
    ["path", { d: "M10 5H3", key: "1qgfaw" }],
    ["path", { d: "M12 19H3", key: "yhmn1j" }],
    ["path", { d: "M14 3v4", key: "1sua03" }],
    ["path", { d: "M16 17v4", key: "1q0r14" }],
    ["path", { d: "M21 12h-9", key: "1o4lsq" }],
    ["path", { d: "M21 19h-5", key: "1rlt1p" }],
    ["path", { d: "M21 5h-7", key: "1oszz2" }],
    ["path", { d: "M8 10v4", key: "tgpxqk" }],
    ["path", { d: "M8 12H3", key: "a7s4jb" }]
  ]
};
__iconData$9.node;
const SlidersHorizontal = createLucideIcon(__iconData$9);
const __iconData$8 = {
  name: "sparkles",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
        key: "1s2grr"
      }
    ],
    ["path", { d: "M20 2v4", key: "1rf3ol" }],
    ["path", { d: "M22 4h-4", key: "gwowj6" }],
    ["circle", { cx: "4", cy: "20", r: "2", key: "6kqj1y" }]
  ],
  aliases: ["stars"]
};
__iconData$8.node;
const Sparkles = createLucideIcon(__iconData$8);
const __iconData$7 = {
  name: "sun",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
    ["path", { d: "M12 2v2", key: "tus03m" }],
    ["path", { d: "M12 20v2", key: "1lh1kg" }],
    ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
    ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
    ["path", { d: "M2 12h2", key: "1t8f8n" }],
    ["path", { d: "M20 12h2", key: "1q8mjw" }],
    ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
    ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
  ]
};
__iconData$7.node;
const Sun = createLucideIcon(__iconData$7);
const __iconData$6 = {
  name: "target",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["circle", { cx: "12", cy: "12", r: "6", key: "1vlfrh" }],
    ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }]
  ]
};
__iconData$6.node;
const Target = createLucideIcon(__iconData$6);
const __iconData$5 = {
  name: "timer",
  size: 24,
  node: [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
    ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
  ]
};
__iconData$5.node;
const Timer = createLucideIcon(__iconData$5);
const __iconData$4 = {
  name: "trash",
  size: 24,
  node: [
    ["path", { d: "M10 11v6", key: "nco0om" }],
    ["path", { d: "M14 11v6", key: "outv1u" }],
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
    ["path", { d: "M3 6h18", key: "d0wm0j" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
  ],
  aliases: ["trash-2"]
};
__iconData$4.node;
const Trash = createLucideIcon(__iconData$4);
const __iconData$3 = {
  name: "trophy",
  size: 24,
  node: [
    ["path", { d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2", key: "pwuv1l" }],
    ["path", { d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2", key: "1y54w1" }],
    ["path", { d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3", key: "e30mpu" }],
    ["path", { d: "M4 22h16", key: "57wxv0" }],
    ["path", { d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z", key: "1mhfuq" }],
    ["path", { d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3", key: "i0yafy" }]
  ]
};
__iconData$3.node;
const Trophy = createLucideIcon(__iconData$3);
const __iconData$2 = {
  name: "upload",
  size: 24,
  node: [
    ["path", { d: "M12 3v12", key: "1x0j5s" }],
    ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
  ]
};
__iconData$2.node;
const Upload = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "x",
  size: 24,
  node: [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
  ]
};
__iconData$1.node;
const X = createLucideIcon(__iconData$1);
const __iconData = {
  name: "zap",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z",
        key: "1ozidm"
      }
    ]
  ]
};
__iconData.node;
const Zap = createLucideIcon(__iconData);
async function linkOrSignInWithGoogle(user) {
  if (!(user == null ? void 0 : user.isAnonymous)) {
    await signInWithPopup(auth, googleProvider);
    return;
  }
  try {
    await linkWithPopup(user, googleProvider);
  } catch (error) {
    console.error("Error saving guest account:", error);
    if (error.code === "auth/credential-already-in-use") {
      const shouldSwitch = window.confirm(
        "This Google account already has a saved Dayboard. Signing into it will switch away from your current guest session without merging guest tasks. Continue?"
      );
      if (shouldSwitch) {
        await signInWithPopup(auth, googleProvider);
      }
      return;
    }
    if (error.code === "auth/popup-blocked") {
      alert("Pop-up was blocked by your browser. Please allow pop-ups and try again.");
      return;
    }
    if (error.code !== "auth/popup-closed-by-user" && error.code !== "auth/cancelled-popup-request") {
      alert("Unable to save your board right now. Please try again.");
    }
  }
}
function AccountButton({
  user,
  className = "",
  showLabel = false,
  menuPlacement = "right",
  skyPrefs = null,
  onUpdateSkyPrefs = null,
  appearancePrefs = null,
  onUpdateAppearance = null,
  now = null,
  onExportExcel = null,
  onImportExcel = null,
  onRemoveDuplicates = null
}) {
  var _a, _b, _c, _d;
  const excelFileInputRef = reactExports.useRef(null);
  const hasDataActions = Boolean(onExportExcel || onImportExcel || onRemoveDuplicates);
  const runDataAction = (action) => {
    setMenuOpen(false);
    action == null ? void 0 : action();
  };
  const [isBusy, setIsBusy] = reactExports.useState(false);
  const [locating, setLocating] = reactExports.useState(false);
  const [geoError, setGeoError] = reactExports.useState("");
  const [menuOpen, setMenuOpen] = reactExports.useState(false);
  const containerRef = reactExports.useRef(null);
  const isGuest = Boolean(user == null ? void 0 : user.isAnonymous);
  const solarSummary = reactExports.useMemo(() => {
    if (!menuOpen || !(skyPrefs == null ? void 0 : skyPrefs.enabled)) return null;
    return getSolarSkyState(now || /* @__PURE__ */ new Date(), { lat: skyPrefs.lat, lon: skyPrefs.lon });
  }, [menuOpen, skyPrefs == null ? void 0 : skyPrefs.enabled, skyPrefs == null ? void 0 : skyPrefs.lat, skyPrefs == null ? void 0 : skyPrefs.lon, now]);
  const handleUseMyLocation = () => {
    if (!onUpdateSkyPrefs) return;
    if (!(navigator == null ? void 0 : navigator.geolocation)) {
      setGeoError("Geolocation is not supported in this browser.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        onUpdateSkyPrefs({
          ...skyPrefs,
          enabled: true,
          mode: "geo",
          cityId: null,
          lat,
          lon,
          label: "My Location"
        });
        setLocating(false);
      },
      () => {
        setGeoError("Location access denied. Pick a saved city instead.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8e3, maximumAge: 6e5 }
    );
  };
  reactExports.useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);
  const handleLinkGoogle = async () => {
    setIsBusy(true);
    try {
      await linkOrSignInWithGoogle(user);
      setMenuOpen(false);
    } finally {
      setIsBusy(false);
    }
  };
  const handleSignOut = async () => {
    if (isGuest && !window.confirm("Sign out of your guest session? Unsaved guest tasks will not be accessible after signing out.")) {
      return;
    }
    setIsBusy(true);
    try {
      setMenuOpen(false);
      await auth.signOut();
    } finally {
      setIsBusy(false);
    }
  };
  const initial = (((_a = user == null ? void 0 : user.displayName) == null ? void 0 : _a[0]) || ((_b = user == null ? void 0 : user.email) == null ? void 0 : _b[0]) || "U").toUpperCase();
  const shortLabel = ((_c = user == null ? void 0 : user.displayName) == null ? void 0 : _c.split(" ")[0]) || ((_d = user == null ? void 0 : user.email) == null ? void 0 : _d.split("@")[0]) || "Account";
  const popoverPositionClass = menuPlacement === "bottom-right" ? "right-0 top-full mt-2" : "left-full bottom-0 ml-3";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: containerRef, className: "relative group/account", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setMenuOpen((prev) => !prev),
        disabled: isBusy,
        className,
        title: isGuest ? "Guest mode · Sign in with Google" : (user == null ? void 0 : user.email) || "Account",
        "aria-haspopup": "menu",
        "aria-expanded": menuOpen,
        "aria-label": isGuest ? "Guest account menu" : "Account menu",
        children: isBusy ? "..." : showLabel ? isGuest ? "Guest · Sign in" : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 max-w-[110px]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: shortLabel }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-none", children: "▾" })
        ] }) : isGuest ? "G" : initial
      }
    ),
    !showLabel && !menuOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-xl opacity-0 group-hover/account:opacity-100 transition shadow-lg z-50 hidden sm:block", children: isGuest ? "Guest · Save with Google" : (user == null ? void 0 : user.email) || "Account" }),
    menuOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "menu",
        className: `absolute ${popoverPositionClass} w-64 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-line bg-paper p-3.5 shadow-xl z-50 text-left`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-2.5 mb-2.5 border-b border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-ink truncate", children: isGuest ? "Guest session" : (user == null ? void 0 : user.displayName) || "Signed in" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-ink-faint truncate mt-0.5", children: isGuest ? "Only saved in this browser" : user == null ? void 0 : user.email })
          ] }),
          skyPrefs && onUpdateSkyPrefs && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-2.5 mb-2.5 border-b border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold text-ink", children: skyPrefs.enabled ? "☀ Sky backdrop" : "Sky backdrop" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  role: "switch",
                  "aria-checked": skyPrefs.enabled,
                  onClick: () => onUpdateSkyPrefs({ ...skyPrefs, enabled: !skyPrefs.enabled }),
                  className: `relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors cursor-pointer ${skyPrefs.enabled ? "bg-violet" : "bg-line"}`,
                  "aria-label": "Toggle dynamic sky backdrop",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: `inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${skyPrefs.enabled ? "translate-x-4.5" : "translate-x-1"}`
                    }
                  )
                }
              )
            ] }),
            skyPrefs.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 flex flex-col gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "select",
                  {
                    "aria-label": "Saved city for sunrise and sunset",
                    value: skyPrefs.mode === "city" ? skyPrefs.cityId || "" : "",
                    onChange: (e) => {
                      const city = SAVED_CITIES.find((c) => c.id === e.target.value);
                      if (!city) return;
                      setGeoError("");
                      onUpdateSkyPrefs({
                        ...skyPrefs,
                        mode: "city",
                        cityId: city.id,
                        lat: city.lat,
                        lon: city.lon,
                        label: city.name
                      });
                    },
                    className: "min-w-0 flex-1 rounded-lg border border-line bg-mist/60 px-2 py-1 text-[11px] font-medium text-ink outline-none focus:border-violet",
                    children: [
                      skyPrefs.mode === "geo" && /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: "", children: [
                        "📍 ",
                        skyPrefs.label || "My Location"
                      ] }),
                      SAVED_CITIES.map((city) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: city.id, children: city.name }, city.id))
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleUseMyLocation,
                    disabled: locating,
                    title: "Use browser location for exact sunrise/sunset",
                    className: "flex-none rounded-lg border border-line bg-mist px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-line/50 transition active:scale-95 disabled:opacity-50",
                    children: locating ? "..." : "📍 GPS"
                  }
                )
              ] }),
              geoError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10.5px] text-coral m-0", children: geoError }),
              solarSummary && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono text-[10px] text-ink-faint m-0", children: [
                "↑ ",
                solarSummary.sunriseLabel,
                " · ☀ ",
                solarSummary.solarNoonLabel,
                " · ↓ ",
                solarSummary.sunsetLabel
              ] })
            ] }),
            appearancePrefs && onUpdateAppearance && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 pt-2.5 border-t border-line/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "label",
                  {
                    htmlFor: "account-column-opacity",
                    className: "text-[11px] font-semibold text-ink-soft",
                    children: "✨ Column opacity"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] font-bold text-violet", children: [
                  appearancePrefs.columnOpacity,
                  "%"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  id: "account-column-opacity",
                  type: "range",
                  min: MIN_COLUMN_OPACITY,
                  max: MAX_COLUMN_OPACITY,
                  step: 1,
                  value: appearancePrefs.columnOpacity,
                  onChange: (e) => onUpdateAppearance({
                    ...appearancePrefs,
                    columnOpacity: Number(e.target.value)
                  }),
                  className: "w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                }
              )
            ] })
          ] }),
          hasDataActions && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-2.5 mb-2.5 border-b border-line/70 flex flex-col gap-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1 pb-1 font-mono text-[10px] uppercase tracking-wider font-bold text-ink-faint", children: "Data" }),
            onExportExcel && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => runDataAction(onExportExcel),
                className: "w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5 flex-none", strokeWidth: 2 }),
                  "Export backup (Excel)"
                ]
              }
            ),
            onImportExcel && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => runDataAction(() => {
                  var _a2;
                  return (_a2 = excelFileInputRef.current) == null ? void 0 : _a2.click();
                }),
                className: "w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-3.5 h-3.5 flex-none", strokeWidth: 2 }),
                  "Import backup (Excel)"
                ]
              }
            ),
            onRemoveDuplicates && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: () => runDataAction(onRemoveDuplicates),
                className: "w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 flex-none", strokeWidth: 2 }),
                  "Remove duplicate tasks"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1.5", children: [
            isGuest && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: handleLinkGoogle,
                disabled: isBusy,
                className: "w-full rounded-xl bg-violet px-3 py-2 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 text-center",
                children: isBusy ? "Connecting..." : "Sign in with Google"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "menuitem",
                onClick: handleSignOut,
                disabled: isBusy,
                className: "w-full rounded-xl bg-coral-soft px-3 py-2 text-xs font-semibold text-coral hover:bg-coral hover:text-white transition active:scale-95 text-center",
                children: "Sign out"
              }
            )
          ] })
        ]
      }
    ),
    onImportExcel && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        type: "file",
        ref: excelFileInputRef,
        onChange: onImportExcel,
        accept: ".xlsx,.xls",
        className: "hidden"
      }
    )
  ] });
}
const NAV_ITEMS = [
  { view: "board", Icon: LayoutGrid, label: "Board" },
  { view: "exercises", Icon: Dumbbell, label: "Exercises" },
  { view: "medicines", Icon: Pill, label: "Medicines" },
  { view: "habits", Icon: Trophy, label: "Rewards" },
  { view: "completed", Icon: CircleCheck, label: "Completed" },
  { view: "all", Icon: Layers, label: "All Tasks" },
  { view: "links", Icon: Bookmark, label: "Links & Shop" },
  { view: "watchlist", Icon: Clapperboard, label: "Watchlist" },
  { view: "templates", Icon: LayoutTemplate, label: "Templates" },
  { view: "trash", Icon: Trash, label: "Trash" }
];
function Sidebar({
  currentView,
  setCurrentView,
  activeTabMeta,
  linksAndLists,
  watchlistCount = 0,
  onExportExcel,
  onImportExcel,
  onRemoveDuplicates,
  user,
  dueMedicineCount = 0,
  isMobileOpen = false,
  setIsMobileOpen,
  skyPrefs = null,
  onUpdateSkyPrefs = null,
  appearancePrefs = null,
  onUpdateAppearance = null,
  now = null
}) {
  const [internalMobileOpen, setInternalMobileOpen] = reactExports.useState(false);
  const mobileOpen = setIsMobileOpen ? isMobileOpen : internalMobileOpen;
  const updateMobileOpen = setIsMobileOpen || setInternalMobileOpen;
  const handleSelectView = (view) => {
    setCurrentView(view);
    updateMobileOpen(false);
  };
  const renderNav = (labeled = false) => /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => handleSelectView("board"),
        title: "Dayboard",
        "aria-label": "Go to Dayboard",
        className: `w-11 h-11 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-sm mb-5 [@media(max-height:760px)]:mb-3 flex-none shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer ${labeled ? "ml-1" : ""}`,
        style: {
          backgroundColor: activeTabMeta.themeColor,
          boxShadow: `0 6px 16px -4px ${activeTabMeta.themeColor}88`
        },
        children: activeTabMeta.Icon ? /* @__PURE__ */ jsxRuntimeExports.jsx(activeTabMeta.Icon, { className: "w-5 h-5", strokeWidth: 2.2 }) : activeTabMeta.icon
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `flex flex-col gap-1.5 [@media(max-height:760px)]:gap-0.5 flex-1 ${labeled ? "items-stretch" : "items-center"}`, children: NAV_ITEMS.map(({ view, Icon: Icon2, label }) => {
      const isActive = currentView === view;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `relative group/nav ${labeled ? "w-full" : ""}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => handleSelectView(view),
            className: `${labeled ? "w-full h-11 px-3 justify-start gap-3" : "w-11 h-11 [@media(max-height:760px)]:w-10 [@media(max-height:760px)]:h-10 justify-center"} rounded-2xl flex items-center transition-all duration-200 relative cursor-pointer active:scale-95 ${isActive ? "bg-violet-soft text-violet shadow-xs scale-[1.03]" : "text-ink-faint hover:bg-mist/80 hover:text-ink"}`,
            "aria-label": label,
            "aria-current": isActive ? "page" : void 0,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon2, { className: "w-[19px] h-[19px] flex-none", strokeWidth: isActive ? 2.25 : 1.9 }),
              labeled && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-semibold", children: label }),
              view === "links" && linksAndLists.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `absolute w-2 h-2 rounded-full bg-coral ring-2 ring-paper ${labeled ? "right-3 top-1/2 -translate-y-1/2" : "top-2 right-2"}` }),
              view === "watchlist" && watchlistCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `absolute w-2 h-2 rounded-full bg-violet ring-2 ring-paper ${labeled ? "right-3 top-1/2 -translate-y-1/2" : "top-2 right-2"}` }),
              view === "medicines" && dueMedicineCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `absolute min-w-[17px] h-[17px] px-1 rounded-full bg-coral text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-paper ${labeled ? "right-3 top-1/2 -translate-y-1/2" : "top-1 right-1"}`, children: dueMedicineCount })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `pointer-events-none absolute left-full ml-3.5 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink text-paper text-[11px] font-semibold px-2.5 py-1 rounded-xl opacity-0 group-hover/nav:opacity-100 transition shadow-lg z-50 ${labeled ? "hidden" : "hidden sm:block"}`, children: label })
      ] }, view);
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `flex flex-col gap-1.5 [@media(max-height:760px)]:gap-0.5 pt-3 border-t border-line/70 ${labeled ? "items-stretch" : "items-center"}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      AccountButton,
      {
        user,
        skyPrefs,
        onUpdateSkyPrefs,
        appearancePrefs,
        onUpdateAppearance,
        now,
        onExportExcel,
        onImportExcel,
        onRemoveDuplicates,
        className: "w-10 h-10 rounded-full bg-mist flex items-center justify-center text-xs font-semibold text-ink-soft hover:bg-violet-soft hover:text-violet transition shadow-2xs cursor-pointer"
      }
    ) })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden sm:flex flex-none sticky top-0 h-screen py-4 pl-3.5 pr-1 z-30 pointer-events-none", children: /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "board-glass pointer-events-auto flex flex-col items-center w-[72px] py-4 [@media(max-height:760px)]:py-2.5 gap-1 rounded-[28px] border border-line/80 shadow-lg overflow-visible", children: renderNav(false) }) }),
    mobileOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:hidden fixed inset-0 z-50 flex", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "absolute inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-200",
          onClick: () => updateMobileOpen(false)
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "board-glass relative flex flex-col items-stretch w-64 max-w-[80vw] px-3 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] gap-1 border-r border-line/80 h-full overflow-y-auto shadow-2xl drawer-slide-in", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => updateMobileOpen(false),
            className: "absolute right-3 top-5 w-10 h-10 rounded-full bg-paper border border-line shadow-sm flex items-center justify-center text-ink-faint hover:text-ink active:scale-95 transition",
            "aria-label": "Close navigation menu",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
          }
        ),
        renderNav(true)
      ] })
    ] })
  ] });
}
const WEEKDAYS_MONDAY_FIRST = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];
const getSelectedWeekdays = (value) => {
  if (Array.isArray(value)) return value.filter((d) => WEEKDAYS_MONDAY_FIRST.includes(d));
  return WEEKDAYS_MONDAY_FIRST.includes(value) ? [value] : [];
};
const pad$2 = (n) => String(n).padStart(2, "0");
const formatLocalDate = (date = /* @__PURE__ */ new Date()) => `${date.getFullYear()}-${pad$2(date.getMonth() + 1)}-${pad$2(date.getDate())}`;
const parseLocalDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return null;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setHours(0, 0, 0, 0);
  return d;
};
const shiftLocalDate = (dateStr, deltaDays) => {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  parsed.setDate(parsed.getDate() + deltaDays);
  return formatLocalDate(parsed);
};
const formatLocalDateTime = (date = /* @__PURE__ */ new Date()) => `${formatLocalDate(date)}T${pad$2(date.getHours())}:${pad$2(date.getMinutes())}`;
const parseLocalDateTime = (dateTimeStr) => {
  if (!dateTimeStr || typeof dateTimeStr !== "string") return null;
  const match = dateTimeStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, y, m, d, hh, mm] = match.map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
};
const localDayDiff = (fromMs, now = /* @__PURE__ */ new Date()) => {
  if (!Number.isFinite(fromMs)) return null;
  const fromDate = new Date(fromMs);
  fromDate.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today.getTime() - fromDate.getTime()) / 864e5));
};
const getSmartDefaultTab = (date = /* @__PURE__ */ new Date(), timeZone) => {
  var _a, _b;
  let isWeekend = false;
  let hour = date.getHours();
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        weekday: "short",
        hour: "2-digit",
        hourCycle: "h23"
      }).formatToParts(date);
      const weekday = ((_a = parts.find((p) => p.type === "weekday")) == null ? void 0 : _a.value) || "";
      const hourVal = Number((_b = parts.find((p) => p.type === "hour")) == null ? void 0 : _b.value);
      isWeekend = weekday === "Sat" || weekday === "Sun";
      if (Number.isFinite(hourVal)) hour = hourVal % 24;
    } catch {
      const day = date.getDay();
      isWeekend = day === 0 || day === 6;
    }
  } else {
    const day = date.getDay();
    isWeekend = day === 0 || day === 6;
  }
  if (isWeekend) return "today";
  if (hour >= 10 && hour < 18) return "work";
  return "workout";
};
function getLastActionTimestamp(task, subtasks = []) {
  const candidates = [];
  if (Number.isFinite(task == null ? void 0 : task.lastActionAt)) candidates.push(task.lastActionAt);
  if (Number.isFinite(task == null ? void 0 : task.createdAt)) candidates.push(task.createdAt);
  if (task == null ? void 0 : task.completedDate) {
    const parsedCompleted = parseLocalDate(task.completedDate);
    if (parsedCompleted) candidates.push(parsedCompleted.getTime());
  }
  subtasks.forEach((sub) => {
    if (Number.isFinite(sub == null ? void 0 : sub.lastActionAt)) candidates.push(sub.lastActionAt);
    if (Number.isFinite(sub == null ? void 0 : sub.createdAt)) candidates.push(sub.createdAt);
  });
  if (candidates.length === 0 && (task == null ? void 0 : task.startDate)) {
    const parsedStart = parseLocalDate(task.startDate);
    if (parsedStart) candidates.push(parsedStart.getTime());
  }
  return candidates.length > 0 ? Math.max(...candidates) : null;
}
function getDaysSinceLastAction(task, subtasks = [], now = /* @__PURE__ */ new Date()) {
  const lastMs = getLastActionTimestamp(task, subtasks);
  return localDayDiff(lastMs, now);
}
const WORK_SORT_OPTIONS = {
  DEFAULT: "default",
  MOST_DAYS_SINCE_ACTION: "days_since_action",
  DUE_SOONEST: "due_soonest",
  PRIORITY: "priority"
};
const PRIORITY_RANK = { High: 0, Normal: 1, Low: 2 };
function normalizeTags(input) {
  const rawList = Array.isArray(input) ? input : typeof input === "string" ? input.split(",") : [];
  const seen2 = /* @__PURE__ */ new Set();
  const result = [];
  for (const item of rawList) {
    const clean = String(item || "").trim().replace(/^#+/, "").replace(/\s+/g, " ").slice(0, 40);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen2.has(key)) continue;
    seen2.add(key);
    result.push(clean);
    if (result.length >= 20) break;
  }
  return result;
}
function getDueDateStatus(dueDateStr, todayStr = formatLocalDate(/* @__PURE__ */ new Date())) {
  if (!dueDateStr || typeof dueDateStr !== "string") return null;
  const due = parseLocalDate(dueDateStr);
  const today = parseLocalDate(todayStr);
  if (!due || !today) return null;
  const daysDiff = Math.round((due.getTime() - today.getTime()) / 864e5);
  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return { state: "overdue", daysDiff, label: `Overdue ${overdueDays}d` };
  }
  if (daysDiff === 0) {
    return { state: "today", daysDiff: 0, label: "Due today" };
  }
  if (daysDiff === 1) {
    return { state: "soon", daysDiff: 1, label: "Due tomorrow" };
  }
  const shortLabel = due.toLocaleDateString([], { month: "short", day: "numeric" });
  return {
    state: daysDiff <= 3 ? "soon" : "upcoming",
    daysDiff,
    label: `Due ${shortLabel}`
  };
}
function sortWorkTasks(workTasks, allTasks = [], sortBy = WORK_SORT_OPTIONS.DEFAULT, now = /* @__PURE__ */ new Date()) {
  if (sortBy === WORK_SORT_OPTIONS.DUE_SOONEST) {
    return [...workTasks].sort((a, b) => {
      const aDue = (a == null ? void 0 : a.dueDate) || "";
      const bDue = (b == null ? void 0 : b.dueDate) || "";
      if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue);
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }
  if (sortBy === WORK_SORT_OPTIONS.PRIORITY) {
    return [...workTasks].sort((a, b) => {
      const aRank = PRIORITY_RANK[a == null ? void 0 : a.priority] ?? PRIORITY_RANK.Normal;
      const bRank = PRIORITY_RANK[b == null ? void 0 : b.priority] ?? PRIORITY_RANK.Normal;
      if (aRank !== bRank) return aRank - bRank;
      const aDue = (a == null ? void 0 : a.dueDate) || "";
      const bDue = (b == null ? void 0 : b.dueDate) || "";
      if (aDue && bDue && aDue !== bDue) return aDue.localeCompare(bDue);
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;
      return (a.order || 0) - (b.order || 0);
    });
  }
  if (sortBy !== WORK_SORT_OPTIONS.MOST_DAYS_SINCE_ACTION) {
    return [...workTasks].sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  const subtasksByParent = /* @__PURE__ */ new Map();
  allTasks.forEach((task) => {
    if (!task || task.isDeleted || !task.parentId) return;
    const list = subtasksByParent.get(task.parentId);
    if (list) {
      list.push(task);
    } else {
      subtasksByParent.set(task.parentId, [task]);
    }
  });
  const daysById = /* @__PURE__ */ new Map();
  workTasks.forEach((task) => {
    const subtasks = subtasksByParent.get(task.id) || [];
    daysById.set(task.id, getDaysSinceLastAction(task, subtasks, now));
  });
  return [...workTasks].sort((a, b) => {
    const aDays = daysById.get(a.id);
    const bDays = daysById.get(b.id);
    const aScore = aDays === null || aDays === void 0 ? -1 : aDays;
    const bScore = bDays === null || bDays === void 0 ? -1 : bDays;
    if (bScore !== aScore) return bScore - aScore;
    return (a.order || 0) - (b.order || 0);
  });
}
const MAX_PROGRESS_NOTE_LENGTH = 1e3;
const MAX_PROGRESS_NOTES = 1e3;
function buildProgressNote(noteText = "", dateStr = formatLocalDate(/* @__PURE__ */ new Date()), nowMs = Date.now(), existingNotes = []) {
  const cleanNote = String(noteText || "").trim();
  if (!cleanNote) {
    return { ok: false, error: "Please enter a progress note." };
  }
  if (cleanNote.length > MAX_PROGRESS_NOTE_LENGTH) {
    const overflow = cleanNote.length - MAX_PROGRESS_NOTE_LENGTH;
    return {
      ok: false,
      error: `Note is ${overflow} character${overflow === 1 ? "" : "s"} over the ${MAX_PROGRESS_NOTE_LENGTH}-character limit.`
    };
  }
  if (Array.isArray(existingNotes) && existingNotes.length >= MAX_PROGRESS_NOTES) {
    return { ok: false, error: `This task already has ${MAX_PROGRESS_NOTES} progress notes.` };
  }
  return { ok: true, value: { date: dateStr, text: cleanNote, at: nowMs } };
}
function normalizeProgressNotes(notes) {
  if (!Array.isArray(notes)) return [];
  return notes.filter(
    (n) => n && typeof n.text === "string" && n.text.trim() && typeof n.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(n.date)
  ).map((n) => ({ date: n.date, text: n.text.trim(), at: Number(n.at) || 0 })).sort((a, b) => a.date.localeCompare(b.date) || a.at - b.at);
}
function isTaskReminderDue(task, now = /* @__PURE__ */ new Date()) {
  if (!task || task.isDeleted || task.column === "completed" || !task.reminderAt) return false;
  const dueDate = parseLocalDateTime(task.reminderAt);
  if (!dueDate) return false;
  return dueDate.getTime() <= now.getTime();
}
function formatReminderLabel(reminderAt, now = /* @__PURE__ */ new Date()) {
  const dt = parseLocalDateTime(reminderAt);
  if (!dt) return "";
  const timeStr = dt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const dateStr = formatLocalDate(dt);
  const todayStr = formatLocalDate(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatLocalDate(tomorrow);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);
  if (dateStr === todayStr) return `Today, ${timeStr}`;
  if (dateStr === tomorrowStr) return `Tomorrow, ${timeStr}`;
  if (dateStr === yesterdayStr) return `Yesterday, ${timeStr}`;
  const shortDate = dt.toLocaleDateString([], { month: "short", day: "numeric" });
  return `${shortDate}, ${timeStr}`;
}
function buildSnoozeDateTime(minutesFromNow, now = /* @__PURE__ */ new Date()) {
  const target = new Date(now.getTime() + minutesFromNow * 6e4);
  target.setSeconds(0, 0);
  return formatLocalDateTime(target);
}
function buildTomorrowMorningDateTime(hour = 9, now = /* @__PURE__ */ new Date()) {
  const target = new Date(now);
  target.setDate(target.getDate() + 1);
  target.setHours(hour, 0, 0, 0);
  return formatLocalDateTime(target);
}
async function showTaskReminderNotification(task, isRepeat = false) {
  const title = `🔔 ${isRepeat ? "Reminder still due: " : "Reminder: "}${task.content}`;
  const baseOptions = {
    body: task.remarks ? task.remarks.slice(0, 120) : `Scheduled for ${formatReminderLabel(task.reminderAt)}`,
    icon: "/icons/icon-192.svg",
    badge: "/icons/icon-192.svg",
    tag: `task-reminder-${task.id}`,
    renotify: true,
    data: {
      kind: "task",
      taskId: task.id,
      reminderAt: task.reminderAt || null
    }
  };
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      return await reg.showNotification(title, {
        ...baseOptions,
        actions: [
          { action: "done", title: "✓ Done" },
          { action: "snooze_60", title: "⏰ +1h" }
        ]
      });
    }
  } catch {
  }
  try {
    new Notification(title, baseOptions);
  } catch {
  }
}
const matchesSchedule = (task, evaluationDate, startDate) => {
  const freq = task.frequency || "One Time";
  const normalizedFreq = freq.toLowerCase();
  if (normalizedFreq === "one time" || normalizedFreq === "daily") {
    return true;
  }
  if (normalizedFreq === "day of week" || normalizedFreq === "weekly") {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const selectedDays = Array.isArray(task.recurrenceData) ? task.recurrenceData : task.recurrenceData ? [task.recurrenceData] : [];
    const legacyWeeklyDay = days[startDate.getDay()];
    const scheduledDayIndexes = (selectedDays.length > 0 ? selectedDays : [legacyWeeklyDay]).map((day) => days.indexOf(day)).filter((dayIndex) => dayIndex >= 0);
    return scheduledDayIndexes.includes(evaluationDate.getDay());
  }
  if (normalizedFreq === "day of month") {
    const targetDayNum = parseInt(task.recurrenceData, 10);
    if (isNaN(targetDayNum) || targetDayNum < 1) return false;
    const lastDayOfMonth = new Date(
      evaluationDate.getFullYear(),
      evaluationDate.getMonth() + 1,
      0
    ).getDate();
    return evaluationDate.getDate() === Math.min(targetDayNum, lastDayOfMonth);
  }
  if (normalizedFreq === "in x days") {
    const intervalDays = parseInt(task.recurrenceData, 10);
    if (isNaN(intervalDays) || intervalDays <= 0) return false;
    const diffTime = evaluationDate.getTime() - startDate.getTime();
    const diffDays = Math.round(diffTime / (1e3 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays % intervalDays === 0;
  }
  return false;
};
function getDates(task, evaluationDate) {
  if (!task || !task.startDate) return null;
  const evalTime = new Date(evaluationDate);
  evalTime.setHours(0, 0, 0, 0);
  const startParts = task.startDate.split("-");
  const startDate = new Date(
    parseInt(startParts[0], 10),
    parseInt(startParts[1], 10) - 1,
    parseInt(startParts[2], 10)
  );
  startDate.setHours(0, 0, 0, 0);
  if (evalTime < startDate) return null;
  return { evalTime, startDate };
}
function isTaskScheduledOnDate(task, evaluationDate) {
  var _a;
  const dates = getDates(task, evaluationDate);
  if (!dates) return false;
  const evalDateStr = formatLocalDate(dates.evalTime);
  if ((_a = task.skippedDates) == null ? void 0 : _a.includes(evalDateStr)) return false;
  return matchesSchedule(task, dates.evalTime, dates.startDate);
}
function isTaskActiveOnDate(task, evaluationDate) {
  const dates = getDates(task, evaluationDate);
  if (!dates) return false;
  const { evalTime, startDate } = dates;
  const normalizedFreq = (task.frequency || "One Time").toLowerCase();
  if (normalizedFreq === "one time") return true;
  const completedDate = task.completedDate || null;
  const skippedDates = new Set(task.skippedDates || []);
  const candidateDate = new Date(evalTime);
  while (candidateDate >= startDate) {
    if (matchesSchedule(task, candidateDate, startDate)) {
      const candidateDateStr = formatLocalDate(candidateDate);
      if (completedDate && candidateDateStr <= completedDate) return false;
      if (!skippedDates.has(candidateDateStr)) return true;
    }
    candidateDate.setDate(candidateDate.getDate() - 1);
  }
  return false;
}
function getPendingScheduledDates(task, evaluationDate) {
  const dates = getDates(task, evaluationDate);
  if (!dates) return [];
  const { evalTime, startDate } = dates;
  const normalizedFreq = (task.frequency || "One Time").toLowerCase();
  if (normalizedFreq === "one time") {
    return [formatLocalDate(evalTime)];
  }
  const completedDate = task.completedDate || null;
  const skippedDates = new Set(task.skippedDates || []);
  const pending = [];
  const candidateDate = new Date(evalTime);
  while (candidateDate >= startDate) {
    const candidateDateStr = formatLocalDate(candidateDate);
    if (completedDate && candidateDateStr <= completedDate) break;
    if (matchesSchedule(task, candidateDate, startDate) && !skippedDates.has(candidateDateStr)) {
      pending.push(candidateDateStr);
    }
    candidateDate.setDate(candidateDate.getDate() - 1);
  }
  return pending;
}
const isRecurring = (task) => Boolean(task == null ? void 0 : task.frequency) && task.frequency.toLowerCase() !== "one time";
function getNextScheduledDate(task, afterDateStr, maxDays = 400) {
  const after = parseLocalDate(afterDateStr);
  if (!after || !isRecurring(task)) return null;
  const candidate = new Date(after);
  for (let i = 0; i < maxDays; i += 1) {
    candidate.setDate(candidate.getDate() + 1);
    if (isTaskScheduledOnDate(task, candidate)) return formatLocalDate(candidate);
  }
  return null;
}
function getNextReminderAt(task, doneOnDateStr) {
  if (!(task == null ? void 0 : task.reminderAt) || !isRecurring(task)) return null;
  const [reminderDate, reminderTime] = String(task.reminderAt).split("T");
  if (!reminderTime) return null;
  if (reminderDate > doneOnDateStr) return task.reminderAt;
  const nextDate = getNextScheduledDate(task, doneOnDateStr);
  return nextDate ? `${nextDate}T${reminderTime}` : null;
}
function getPreviousCompletedDate(task, excludeDateStr) {
  const dates = ((task == null ? void 0 : task.completedDates) || []).filter(
    (d) => typeof d === "string" && d && d !== excludeDateStr
  );
  if (dates.length === 0) return null;
  return dates.reduce((latest, d) => d > latest ? d : latest);
}
const getWorkoutLogs = (task) => (task == null ? void 0 : task.workoutLogs) || ((task == null ? void 0 : task.workoutMetrics) ? [task.workoutMetrics] : []);
const isWorkoutTask = (task) => Boolean(
  task && !task.isDeleted && !task.parentId && (task.column === "workout" || task.previousColumn === "workout")
);
function isWorkoutScheduledOnDate(task, date) {
  var _a;
  if (!isWorkoutTask(task) || !task.startDate) return false;
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const dateStr = formatLocalDate(day);
  if ((_a = task.skippedDates) == null ? void 0 : _a.includes(dateStr)) return false;
  const normalizedFreq = (task.frequency || "One Time").toLowerCase();
  if (normalizedFreq === "one time") {
    return task.startDate === dateStr;
  }
  return isTaskScheduledOnDate(task, day);
}
function getWorkoutDaySummary(tasks = [], dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) {
    return {
      dateStr,
      scheduledTasks: [],
      completedEntries: [],
      pendingScheduledTasks: [],
      status: "rest"
    };
  }
  const scheduledTasks = tasks.filter((task) => isWorkoutScheduledOnDate(task, date));
  const completedEntries = [];
  const completedTaskIds = /* @__PURE__ */ new Set();
  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId) return;
    const logs = getWorkoutLogs(task);
    logs.forEach((log, logIndex) => {
      if ((log == null ? void 0 : log.date) === dateStr) {
        completedEntries.push({ task, log, logIndex });
        completedTaskIds.add(task.id);
      }
    });
  });
  const pendingScheduledTasks = scheduledTasks.filter((task) => !completedTaskIds.has(task.id));
  let status = "rest";
  if (completedEntries.length > 0) {
    status = scheduledTasks.length > 0 && pendingScheduledTasks.length === 0 ? "all-completed" : "worked-out";
  } else if (scheduledTasks.length > 0) {
    status = "scheduled";
  }
  return {
    dateStr,
    scheduledTasks,
    completedEntries,
    pendingScheduledTasks,
    status
  };
}
function buildMonthCalendarCells(year, month) {
  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingEmpty = (firstOfMonth.getDay() + 6) % 7;
  const cells = [];
  for (let i = leadingEmpty - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: d.getDate(), inCurrentMonth: false, isSunday: d.getDay() === 0 });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: day, inCurrentMonth: true, isSunday: d.getDay() === 0 });
  }
  const trailingCount = (7 - cells.length % 7) % 7;
  for (let day = 1; day <= trailingCount; day++) {
    const d = new Date(year, month + 1, day);
    cells.push({ dateStr: formatLocalDate(d), dayNumber: day, inCurrentMonth: false, isSunday: d.getDay() === 0 });
  }
  return cells;
}
function getLastWorkoutDate(tasks = []) {
  let latest = null;
  tasks.forEach((task) => {
    if (!task || task.isDeleted) return;
    getWorkoutLogs(task).forEach((log) => {
      if (typeof (log == null ? void 0 : log.date) === "string" && /^\d{4}-\d{2}-\d{2}$/.test(log.date)) {
        if (!latest || log.date > latest) latest = log.date;
      }
    });
  });
  return latest;
}
function getDaysSinceLastWorkout(tasks = [], now = /* @__PURE__ */ new Date()) {
  const lastDateStr = getLastWorkoutDate(tasks);
  if (!lastDateStr) return null;
  const parsed = parseLocalDate(lastDateStr);
  if (!parsed) return null;
  return localDayDiff(parsed.getTime(), now);
}
function getDaysSinceExerciseLastLogged(exerciseName, tasks = [], now = /* @__PURE__ */ new Date()) {
  const target = (exerciseName || "").trim().toLowerCase();
  if (!target) return null;
  const matchingTasks = tasks.filter(
    (t) => t && !t.isDeleted && (t.content || "").trim().toLowerCase() === target
  );
  return getDaysSinceLastWorkout(matchingTasks, now);
}
function estimateOneRepMax(weight, reps) {
  const w = parseFloat(weight);
  const r = parseFloat(reps);
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) return 0;
  if (r <= 1) return Math.round(w * 10) / 10;
  return Math.round(w * (1 + r / 30) * 10) / 10;
}
const matchesExerciseTask = (task, targetName, exerciseId = null) => {
  if (!task || task.isDeleted) return false;
  if (exerciseId && task.exerciseId === exerciseId) return true;
  if (!targetName) return false;
  return (task.content || "").trim().toLowerCase() === targetName;
};
function getLastExerciseLog(exerciseName, tasks = [], { beforeDate = null, exerciseId = null } = {}) {
  const targetName = (exerciseName || "").trim().toLowerCase();
  if (!targetName && !exerciseId) return null;
  const allLogs = [];
  tasks.forEach((task) => {
    if (!matchesExerciseTask(task, targetName, exerciseId)) return;
    getWorkoutLogs(task).forEach((log, idx) => {
      if (!log || !Array.isArray(log.setsData) || log.setsData.length === 0) return;
      allLogs.push({
        date: log.date || "",
        order: idx,
        setsData: log.setsData.map((s) => ({
          weight: s.weight ?? "",
          reps: s.reps ?? ""
        }))
      });
    });
  });
  if (allLogs.length === 0) return null;
  const sortLatestFirst = (a, b) => (b.date || "").localeCompare(a.date || "") || b.order - a.order;
  if (beforeDate) {
    const prior = allLogs.filter((l) => l.date && l.date <= beforeDate).sort(sortLatestFirst);
    if (prior.length > 0) {
      return { date: prior[0].date, setsData: prior[0].setsData };
    }
  }
  allLogs.sort(sortLatestFirst);
  return { date: allLogs[0].date, setsData: allLogs[0].setsData };
}
function computeWorkoutAnalysis(exerciseName, tasks = [], exerciseId = null) {
  const targetName = (exerciseName || "").trim().toLowerCase();
  const dailyMap = /* @__PURE__ */ new Map();
  let totalSessions = 0;
  tasks.forEach((task) => {
    if (!matchesExerciseTask(task, targetName, exerciseId)) return;
    getWorkoutLogs(task).forEach((metrics) => {
      if (!(metrics == null ? void 0 : metrics.date)) return;
      totalSessions += 1;
      const day = dailyMap.get(metrics.date) || {
        date: metrics.date,
        weight: 0,
        reps: 0,
        volume: 0,
        est1RM: 0,
        bestSetReps: 0,
        setsCount: 0
      };
      (metrics.setsData || []).forEach((set) => {
        const w = parseFloat(set.weight) || 0;
        const r = parseFloat(set.reps) || 0;
        day.setsCount += 1;
        if (w > day.weight) day.weight = w;
        if (r > 0) {
          day.reps += r;
          if (r > day.bestSetReps) day.bestSetReps = r;
        }
        if (w > 0 && r > 0) {
          day.volume += w * r;
          const e1rm = estimateOneRepMax(w, r);
          if (e1rm > day.est1RM) day.est1RM = e1rm;
        }
      });
      day.volume = Math.round(day.volume * 10) / 10;
      dailyMap.set(metrics.date, day);
    });
  });
  const dailyPoints = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)).map((day) => ({ ...day, label: day.date.slice(5) }));
  const pickBest = (key) => {
    let best = null;
    dailyPoints.forEach((p) => {
      if (p[key] > 0 && (!best || p[key] > best.value)) {
        best = { value: p[key], date: p.date };
      }
    });
    return best;
  };
  const hasWeightedData = dailyPoints.some((p) => p.weight > 0);
  const latestSession = dailyPoints.length > 0 ? dailyPoints[dailyPoints.length - 1] : null;
  const previousSession = dailyPoints.length > 1 ? dailyPoints[dailyPoints.length - 2] : null;
  return {
    dailyPoints,
    hasWeightedData,
    totalSessions,
    totalDays: dailyPoints.length,
    latestSession,
    previousSession,
    prs: {
      bestWeight: pickBest("weight"),
      best1RM: pickBest("est1RM"),
      bestVolume: pickBest("volume"),
      bestReps: pickBest("reps"),
      bestSetReps: pickBest("bestSetReps")
    }
  };
}
const STANDARD_PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25];
function calculatePlateBreakdown(targetWeightKg, barWeightKg = 20, availablePlates = STANDARD_PLATES_KG) {
  const target = Number(targetWeightKg);
  const bar = Math.max(0, Number(barWeightKg) || 0);
  if (!Number.isFinite(target) || target <= 0) {
    return { perSide: [], loadedWeight: bar, remainder: 0, isBarOnly: true };
  }
  if (target <= bar) {
    return { perSide: [], loadedWeight: bar, remainder: 0, isBarOnly: true };
  }
  let remainingPerSide = (target - bar) / 2;
  const perSide = [];
  const sortedPlates = [...availablePlates].filter((p) => p > 0).sort((a, b) => b - a);
  for (const plate of sortedPlates) {
    if (remainingPerSide + 1e-6 >= plate) {
      const count = Math.floor((remainingPerSide + 1e-6) / plate);
      if (count > 0) {
        perSide.push({ plate, count });
        remainingPerSide = Math.max(0, Math.round((remainingPerSide - count * plate) * 1e3) / 1e3);
      }
    }
  }
  const platesPerSideTotal = perSide.reduce((sum, item) => sum + item.plate * item.count, 0);
  const loadedWeight = Math.round((bar + platesPerSideTotal * 2) * 100) / 100;
  const remainder = Math.round(Math.max(0, target - loadedWeight) * 100) / 100;
  return {
    perSide,
    loadedWeight,
    remainder,
    isBarOnly: perSide.length === 0
  };
}
function formatCompactWorkoutPreview(lastLog) {
  const sets = Array.isArray(lastLog == null ? void 0 : lastLog.setsData) ? lastLog.setsData : [];
  if (sets.length === 0) return "";
  const workingSets = sets.filter((s) => !(s == null ? void 0 : s.warmup));
  const active = workingSets.length > 0 ? workingSets : sets;
  const parsed = active.map((s) => ({
    w: parseFloat(s == null ? void 0 : s.weight) || 0,
    r: parseFloat(s == null ? void 0 : s.reps) || 0
  })).filter((s) => s.r > 0 || s.w > 0);
  if (parsed.length === 0) return "";
  const allSameReps = parsed.every((s) => s.r === parsed[0].r);
  const allSameWeight = parsed.every((s) => s.w === parsed[0].w);
  const maxWeight = Math.max(...parsed.map((s) => s.w));
  const totalReps = parsed.reduce((sum, s) => sum + s.r, 0);
  if (allSameReps && allSameWeight) {
    if (maxWeight > 0) {
      return `${parsed.length} × ${parsed[0].r} @ ${maxWeight}kg`;
    }
    return `${parsed.length} × ${parsed[0].r} reps`;
  }
  if (maxWeight > 0) {
    return `${parsed.length} sets · ${maxWeight}kg max · ${totalReps}r`;
  }
  return `${parsed.length} sets · ${totalReps} reps`;
}
function evaluateLiveSetProgress(setsData = [], analysis = null, lastSessionLog = null) {
  var _a, _b, _c, _d;
  const safeSets = Array.isArray(setsData) ? setsData : [];
  const nonWarmup = safeSets.filter((s) => !(s == null ? void 0 : s.warmup));
  const working = nonWarmup.length > 0 ? nonWarmup : safeSets;
  let totalReps = 0;
  let totalVolume = 0;
  let maxWeight = 0;
  let bestEst1RM = 0;
  let bestSetReps = 0;
  let completedSetsCount = 0;
  safeSets.forEach((s) => {
    if (s == null ? void 0 : s.done) completedSetsCount += 1;
  });
  working.forEach((s) => {
    const w = parseFloat(s == null ? void 0 : s.weight) || 0;
    const r = parseFloat(s == null ? void 0 : s.reps) || 0;
    if (r > 0) {
      totalReps += r;
      if (r > bestSetReps) bestSetReps = r;
    }
    if (w > maxWeight) maxWeight = w;
    if (w > 0 && r > 0) {
      totalVolume += w * r;
      const e1rm = estimateOneRepMax(w, r);
      if (e1rm > bestEst1RM) bestEst1RM = e1rm;
    }
  });
  totalVolume = Math.round(totalVolume * 10) / 10;
  let prevReps = 0;
  let prevVolume = 0;
  const prevSets = Array.isArray(lastSessionLog == null ? void 0 : lastSessionLog.setsData) ? lastSessionLog.setsData : [];
  const prevWorking = prevSets.filter((s) => !(s == null ? void 0 : s.warmup));
  const prevActive = prevWorking.length > 0 ? prevWorking : prevSets;
  prevActive.forEach((s) => {
    const w = parseFloat(s == null ? void 0 : s.weight) || 0;
    const r = parseFloat(s == null ? void 0 : s.reps) || 0;
    if (r > 0) prevReps += r;
    if (w > 0 && r > 0) prevVolume += w * r;
  });
  prevVolume = Math.round(prevVolume * 10) / 10;
  const hasHistory = Boolean(analysis && analysis.totalSessions > 0);
  const prs = (analysis == null ? void 0 : analysis.prs) || {};
  const isNewWeightPR = Boolean(hasHistory && maxWeight > 0 && ((_a = prs.bestWeight) == null ? void 0 : _a.value) > 0 && maxWeight > prs.bestWeight.value);
  const isNew1RMPR = Boolean(hasHistory && bestEst1RM > 0 && ((_b = prs.best1RM) == null ? void 0 : _b.value) > 0 && bestEst1RM > prs.best1RM.value);
  const isNewVolumePR = Boolean(hasHistory && totalVolume > 0 && ((_c = prs.bestVolume) == null ? void 0 : _c.value) > 0 && totalVolume > prs.bestVolume.value);
  const isNewRepsPR = Boolean(hasHistory && totalReps > 0 && ((_d = prs.bestReps) == null ? void 0 : _d.value) > 0 && totalReps > prs.bestReps.value);
  return {
    totalSetsCount: safeSets.length,
    workingSetsCount: working.length,
    completedSetsCount,
    totalReps,
    totalVolume,
    maxWeight,
    bestEst1RM,
    bestSetReps,
    volumeDelta: prevVolume > 0 && totalVolume > 0 ? Math.round((totalVolume - prevVolume) * 10) / 10 : null,
    repsDelta: prevReps > 0 && totalReps > 0 ? totalReps - prevReps : null,
    isNewWeightPR,
    isNew1RMPR,
    isNewVolumePR,
    isNewRepsPR
  };
}
function getNextOverloadSuggestion(lastSessionLog, isBodyweight = true) {
  const prevSets = Array.isArray(lastSessionLog == null ? void 0 : lastSessionLog.setsData) ? lastSessionLog.setsData : [];
  const working = prevSets.filter((s) => !(s == null ? void 0 : s.warmup));
  const active = working.length > 0 ? working : prevSets;
  if (active.length === 0) return "";
  const parsed = active.map((s) => ({ w: parseFloat(s == null ? void 0 : s.weight) || 0, r: parseFloat(s == null ? void 0 : s.reps) || 0 })).filter((s) => s.r > 0);
  if (parsed.length === 0) return "";
  const maxWeight = Math.max(...parsed.map((s) => s.w));
  const totalReps = parsed.reduce((sum, s) => sum + s.r, 0);
  if (!isBodyweight || maxWeight > 0) {
    const topSet = parsed.reduce((best, s) => s.w > best.w || s.w === best.w && s.r > best.r ? s : best, parsed[0]);
    const step = topSet.w >= 20 ? 2.5 : 1;
    const nextWeight = Math.round((topSet.w + step) * 10) / 10;
    return `Target: beat ${topSet.w}kg × ${topSet.r} (try ${topSet.w}kg × ${topSet.r + 1} or ${nextWeight}kg × ${topSet.r})`;
  }
  const targetReps = totalReps + Math.max(1, parsed.length);
  return `Target: beat last time's ${totalReps} total reps (aim for ${targetReps}+)`;
}
const formatOfficerName = (officer) => {
  if (!officer) return "";
  return `${officer.salutation ? `${officer.salutation} ` : ""}${officer.name || ""}`.trim();
};
const formatOfficerSub = (officer) => [officer.file_no, officer.station, officer.hq_designation].filter(Boolean).join(" · ");
function OfficerSearchSelect({
  officers = [],
  value = "",
  onChange,
  disabled = false,
  placeholder = "Select officer…",
  emptyLabel = "No officer (unlink)",
  autoOpen = false,
  ariaLabel = "Select PA-II officer",
  align = "left",
  size = "sm"
}) {
  const [isOpen, setIsOpen] = reactExports.useState(Boolean(autoOpen));
  const [query2, setQuery] = reactExports.useState("");
  const [activeIndex, setActiveIndex] = reactExports.useState(0);
  const containerRef = reactExports.useRef(null);
  const searchInputRef = reactExports.useRef(null);
  const selectedOfficer = reactExports.useMemo(
    () => value !== "" && value != null ? officers.find((o) => String(o.id) === String(value)) || null : null,
    [officers, value]
  );
  const filteredOfficers = reactExports.useMemo(() => {
    const q = query2.trim().toLowerCase();
    if (!q) return officers;
    return officers.filter((o) => {
      const hay = `${o.salutation || ""} ${o.name || ""} ${o.file_no || ""} ${o.station || ""} ${o.hq_designation || ""} ${o.mission_designation || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [officers, query2]);
  reactExports.useEffect(() => {
    setActiveIndex(0);
  }, [query2, isOpen]);
  reactExports.useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        var _a;
        return (_a = searchInputRef.current) == null ? void 0 : _a.focus();
      }, 0);
    } else {
      setQuery("");
    }
  }, [isOpen]);
  reactExports.useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);
  const selectValue = (nextIdStr) => {
    onChange == null ? void 0 : onChange(nextIdStr);
    setIsOpen(false);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(
        (prev) => filteredOfficers.length === 0 ? 0 : (prev + 1) % filteredOfficers.length
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => filteredOfficers.length === 0 ? 0 : (prev - 1 + filteredOfficers.length) % filteredOfficers.length
      );
      return;
    }
    if (e.key === "Enter" && filteredOfficers.length > 0) {
      e.preventDefault();
      const target = filteredOfficers[activeIndex] || filteredOfficers[0];
      if (target) selectValue(String(target.id));
    }
  };
  const padClass = size === "md" ? "px-3 py-2 text-sm" : "px-3 py-1.5 text-xs";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: containerRef, className: "relative min-w-0 flex-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        disabled,
        onClick: () => setIsOpen((prev) => !prev),
        "aria-label": ariaLabel,
        "aria-expanded": isOpen,
        "aria-haspopup": "listbox",
        className: `w-full flex items-center justify-between gap-2 rounded-xl border bg-paper text-left transition outline-none ${padClass} ${selectedOfficer ? "border-officer/30 text-officer-dark font-semibold" : "border-line text-ink-soft font-medium"} ${isOpen ? "border-officer ring-2 ring-officer/20" : "hover:border-officer/50"} disabled:opacity-50`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-0 truncate", children: selectedOfficer ? formatOfficerName(selectedOfficer) : placeholder }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 flex-none text-ink-faint", children: [
            selectedOfficer && !disabled && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                role: "button",
                tabIndex: -1,
                onClick: (e) => {
                  e.stopPropagation();
                  selectValue("");
                },
                title: "Unlink officer",
                className: "rounded px-1 text-[11px] font-bold text-coral hover:bg-coral-soft",
                children: "✕"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px]", "aria-hidden": "true", children: "▾" })
          ] })
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `absolute z-50 mt-1.5 w-full min-w-[260px] rounded-2xl border border-line bg-paper shadow-xl overflow-hidden ${align === "right" ? "right-0" : "left-0"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-2 border-b border-line bg-mist/40", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              ref: searchInputRef,
              type: "search",
              value: query2,
              onChange: (e) => setQuery(e.target.value),
              onKeyDown: handleKeyDown,
              placeholder: "Search officer name, File No., or station…",
              "aria-label": "Search officers",
              className: "w-full rounded-xl border border-line bg-paper px-3 py-1.5 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-officer"
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "listbox", className: "max-h-56 overflow-y-auto py-1", children: [
            value !== "" && value != null && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => selectValue(""),
                className: "w-full px-3 py-2 text-left text-xs font-semibold text-coral hover:bg-coral-soft/50 border-b border-line/60 transition",
                children: [
                  "✕ ",
                  emptyLabel
                ]
              }
            ),
            filteredOfficers.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-4 text-center text-xs text-ink-faint", children: [
              'No officers matching "',
              query2.trim(),
              '"'
            ] }) : filteredOfficers.map((officer, idx) => {
              const isSelected = String(officer.id) === String(value);
              const isActive = idx === activeIndex;
              const sub = formatOfficerSub(officer);
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  role: "option",
                  "aria-selected": isSelected,
                  onMouseEnter: () => setActiveIndex(idx),
                  onClick: () => selectValue(String(officer.id)),
                  className: `w-full px-3 py-2 text-left transition flex flex-col ${isSelected ? "bg-officer-soft text-officer-dark" : isActive ? "bg-mist/80 text-ink" : "text-ink hover:bg-mist/60"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold truncate", children: formatOfficerName(officer) }),
                    sub && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-mono text-ink-faint truncate", children: sub })
                  ]
                },
                officer.id
              );
            })
          ] })
        ]
      }
    )
  ] });
}
const COLUMN_HOVER_TINTS = {
  today: "hover:bg-[#F2F0FF]",
  // Soft violet hover
  work: "hover:bg-[#FFF7E6]",
  // Soft amber hover
  workout: "hover:bg-[#E6F8F6]",
  // Soft teal hover
  habit: "hover:bg-[#F3E8FF]"
  // Soft purple hover
};
const CATEGORY_META = {
  today: { label: "Today", icon: "☀️", badge: "bg-violet-soft/80 text-violet border-violet/20", cardEdge: "border-l-violet" },
  weekend: { label: "Today", icon: "☀️", badge: "bg-violet-soft/80 text-violet border-violet/20", cardEdge: "border-l-violet" },
  work: { label: "Work", icon: "💼", badge: "bg-amber-soft/80 text-amber-dark border-amber/30", cardEdge: "border-l-amber" },
  workout: { label: "Workout", icon: "⚡", badge: "bg-teal-soft/70 text-teal-dark border-teal/25", cardEdge: "border-l-teal" },
  habit: { label: "Skills", icon: "🎯", badge: "bg-purple-100 text-purple-700 border-purple-200", cardEdge: "border-l-purple-500" },
  completed: { label: "Completed", icon: "✔", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", cardEdge: "border-l-emerald-500" }
};
const isLongRemark = (remarks) => typeof remarks === "string" && (remarks.length > 95 || remarks.includes("\n"));
function TaskList({
  rootTasks,
  sortedTasks,
  expandedTasks,
  onTaskClick,
  onComplete,
  onSkip,
  onDeferToTomorrow,
  onMoveToToday,
  onEdit,
  onDelete,
  onReorder,
  onMoveToTop,
  onReorderSubtasks,
  onAddSubtask,
  onOpenHistory,
  onOpenAnalysis,
  onStartFocus,
  onOpenHabitLog,
  onOpenHabitHistory,
  activeFocusTaskId = null,
  onTouchTask,
  onAddWorkNote,
  onOpenReminder,
  onTagClick,
  onOfficerClick,
  onAssignOfficer,
  officers = [],
  now,
  accent,
  isToday,
  activeTab = "today",
  completingTaskId = null,
  showCategoryBadge = false,
  searchQuery = "",
  onClearSearch = null,
  autoExpandParentIds = null,
  isAllDoneToday = false,
  completedTodayCount = 0
}) {
  const [draggedId, setDraggedId] = reactExports.useState(null);
  const [xpPopIds, setXpPopIds] = reactExports.useState({});
  const [expandedRemarks, setExpandedRemarks] = reactExports.useState({});
  const [noteTaskId, setNoteTaskId] = reactExports.useState(null);
  const [noteDraft, setNoteDraft] = reactExports.useState("");
  const [noteError, setNoteError] = reactExports.useState("");
  const [savingNote, setSavingNote] = reactExports.useState(false);
  const [subtaskTaskId, setSubtaskTaskId] = reactExports.useState(null);
  const [subtaskDrafts, setSubtaskDrafts] = reactExports.useState({});
  const [savingSubtaskParentId, setSavingSubtaskParentId] = reactExports.useState(null);
  const [officerPickerTaskId, setOfficerPickerTaskId] = reactExports.useState(null);
  const [savingOfficerTaskId, setSavingOfficerTaskId] = reactExports.useState(null);
  const subtasksByParent = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    sortedTasks.forEach((t) => {
      if (!t || t.isDeleted || !t.parentId) return;
      const list = map.get(t.parentId);
      if (list) list.push(t);
      else map.set(t.parentId, [t]);
    });
    return map;
  }, [sortedTasks]);
  const openNoteEditor = (taskId) => {
    setNoteTaskId((curr) => curr === taskId ? null : taskId);
    setNoteDraft("");
    setNoteError("");
  };
  const handleSaveNote = async (e, task) => {
    e.preventDefault();
    if (!onAddWorkNote || savingNote) return;
    setSavingNote(true);
    setNoteError("");
    try {
      const result = await onAddWorkNote(task, noteDraft);
      if (result == null ? void 0 : result.ok) {
        setNoteDraft("");
        setNoteTaskId(null);
        setExpandedRemarks((prev) => ({ ...prev, [task.id]: true }));
      } else {
        setNoteError((result == null ? void 0 : result.error) || "Could not save note.");
      }
    } finally {
      setSavingNote(false);
    }
  };
  const handleSaveInlineSubtask = async (e, task, existingSubtasks) => {
    e.preventDefault();
    const draft = String(subtaskDrafts[task.id] || "").trim();
    if (!onAddSubtask || !draft || savingSubtaskParentId) return;
    setSavingSubtaskParentId(task.id);
    try {
      const ok = await onAddSubtask(task, draft, existingSubtasks);
      if (ok !== false) {
        setSubtaskDrafts((prev) => ({ ...prev, [task.id]: "" }));
        if (!expandedTasks[task.id]) {
          onTaskClick == null ? void 0 : onTaskClick(task.id);
        }
      }
    } finally {
      setSavingSubtaskParentId(null);
    }
  };
  const handleAssignOfficerInline = async (task, officerIdStr) => {
    if (!onAssignOfficer || savingOfficerTaskId) return;
    const selected = officerIdStr ? officers.find((o) => String(o.id) === String(officerIdStr)) || null : null;
    setSavingOfficerTaskId(task.id);
    try {
      await onAssignOfficer(task, selected);
      setOfficerPickerTaskId(null);
    } finally {
      setSavingOfficerTaskId(null);
    }
  };
  const triggerXpPop = (id) => {
    setXpPopIds((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setXpPopIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 900);
  };
  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.setData("text/plain", id);
  };
  const handleDragOver = (e) => {
    e.preventDefault();
  };
  const handleDrop = (e, targetId) => {
    e.preventDefault();
    if (draggedId && onReorder) {
      onReorder(draggedId, targetId);
    }
    setDraggedId(null);
  };
  if (rootTasks.length === 0) {
    const trimmedSearch = searchQuery.trim();
    if (trimmedSearch) {
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-20 text-center animate-fade-in", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-ink-soft font-medium text-sm", children: [
          "No tasks matching ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold text-ink", children: [
            '"',
            trimmedSearch,
            '"'
          ] }),
          "."
        ] }),
        onClearSearch && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onClearSearch,
            className: "mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink hover:bg-line/50 transition active:scale-95",
            children: "Clear search"
          }
        )
      ] });
    }
    if (isAllDoneToday) {
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-16 px-4 text-center animate-fade-in", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "celebrate-aura inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 mb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-8 h-8", strokeWidth: 2 }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-lg text-ink m-0", children: "All caught up for today!" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-ink-soft mt-1.5 mb-3 max-w-xs mx-auto", children: "You cleared every scheduled task for today. Take a breather or enjoy the sky." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full bg-violet-soft border border-violet/25 px-3.5 py-1 font-mono text-[11px] font-bold text-violet", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5", strokeWidth: 2.2 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            completedTodayCount,
            " ",
            completedTodayCount === 1 ? "task" : "tasks",
            " completed today"
          ] })
        ] })
      ] });
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-20 text-center text-ink-faint font-medium text-sm animate-fade-in", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "float-gentle inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-mist/70 border border-line/70 text-violet mb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5", strokeWidth: 2 }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "m-0", children: 'No tasks here yet. Click "Add task" above to get started.' })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3 sm:gap-3.5", children: rootTasks.map((task, index) => {
    var _a, _b, _c;
    const subtasks = subtasksByParent.get(task.id) || [];
    const isExpanded = Boolean(expandedTasks[task.id]) || Boolean(autoExpandParentIds && autoExpandParentIds.has(task.id));
    const isCompleted = task.column === "completed";
    const isRecurring2 = Boolean(task.frequency && task.frequency !== "One Time");
    const canAddInlineSubtask = !isCompleted && task.taskType !== "routine" && Boolean(onAddSubtask);
    const showInlineSubtaskComposer = canAddInlineSubtask && (isExpanded || subtaskTaskId === task.id);
    const isBeingDragged = draggedId === task.id;
    const isCompleting = completingTaskId === task.id;
    const hoverTintClass = COLUMN_HOVER_TINTS[activeTab] || "hover:bg-mist/30";
    const showWorkAge = !isCompleted && task.column === "work";
    const daysSinceAction = showWorkAge ? getDaysSinceLastAction(task, subtasks, now || /* @__PURE__ */ new Date()) : null;
    const showWorkoutAge = !isCompleted && task.column === "workout";
    const daysSinceExercise = showWorkoutAge ? getDaysSinceExerciseLastLogged(task.content, sortedTasks, now || /* @__PURE__ */ new Date()) : null;
    const lastWorkoutPreview = showWorkoutAge ? formatCompactWorkoutPreview(
      getLastExerciseLog(task.content, sortedTasks, { exerciseId: task.exerciseId })
    ) : null;
    const isSkillTask = !isCompleted && task.column === "habit";
    const skillLoggedHours = isSkillTask ? Math.round(
      (task.habitLogs || []).reduce((sum, l) => sum + (Number(l.hours) || 0), 0) * 100
    ) / 100 : 0;
    const skillTargetHours = isSkillTask ? parseFloat(task.targetHours) || 0 : 0;
    const hasReminder = !isCompleted && Boolean(task.reminderAt);
    const reminderIsDue = hasReminder && isTaskReminderDue(task, now || /* @__PURE__ */ new Date());
    const dueStatus = !isCompleted && task.dueDate ? getDueDateStatus(task.dueDate, formatLocalDate(now || /* @__PURE__ */ new Date())) : null;
    const taskTags = Array.isArray(task.tags) ? task.tags.filter(Boolean) : [];
    const hasOfficer = Boolean(task.officerName);
    const showHighPriority = !isCompleted && task.priority === "High";
    const categoryKey = isCompleted && task.previousColumn ? task.previousColumn : task.column;
    const categoryMeta = CATEGORY_META[categoryKey] || null;
    const showCategoryPill = showCategoryBadge && Boolean(categoryMeta);
    const cardEdgeClass = showCategoryBadge && (categoryMeta == null ? void 0 : categoryMeta.cardEdge) || (accent == null ? void 0 : accent.cardEdge) || "border-l-violet";
    const hasLongRemark = isLongRemark(task.remarks);
    const isRemarkExpanded = Boolean(expandedRemarks[task.id]);
    const toggleRemark = () => setExpandedRemarks((prev) => ({ ...prev, [task.id]: !prev[task.id] }));
    const progressNotes = normalizeProgressNotes(task.progressNotes);
    const visibleProgressNotes = isRemarkExpanded ? progressNotes : progressNotes.slice(-1);
    const workAgeBadgeClass = daysSinceAction === 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : daysSinceAction <= 2 ? "bg-mist text-ink-soft border-line" : daysSinceAction <= 6 ? "bg-amber-soft/80 text-amber-dark border-amber/30" : "bg-coral-soft text-coral border-coral/25";
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        style: { "--stagger-i": index },
        draggable: !isCompleted && !!onReorder,
        onDragStart: (e) => handleDragStart(e, task.id),
        onDragOver: handleDragOver,
        onDrop: (e) => handleDrop(e, task.id),
        className: `board-glass-card task-card-enter ${officerPickerTaskId === task.id ? "relative z-30" : ""} border border-t-line border-r-line border-b-line rounded-2xl p-3.5 sm:p-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${hoverTintClass} ${cardEdgeClass} border-l-4 ${isBeingDragged ? "opacity-40 scale-95 rotate-1 shadow-xl" : ""} ${isCompleted ? "opacity-70 bg-mist/40" : ""} ${isCompleting ? "task-completing" : ""}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 sm:gap-3 min-w-0 w-full", children: [
              !isCompleted && onReorder && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline-flex items-center text-ink-faint cursor-grab active:cursor-grabbing mt-1 select-none hover:text-ink transition-colors", children: /* @__PURE__ */ jsxRuntimeExports.jsx(GripVertical, { className: "w-3.5 h-3.5", strokeWidth: 2 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-none", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => {
                      if (!isCompleted && task.column !== "workout" && task.column !== "habit") {
                        triggerXpPop(task.id);
                      }
                      onComplete(task.id);
                    },
                    "aria-label": isCompleted ? `Mark "${task.content}" incomplete` : `Complete "${task.content}"`,
                    className: `check-btn relative before:absolute before:-inset-2.5 before:content-[''] w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-none transition-all duration-200 transform active:scale-75 mt-0.5 ${isCompleted ? "bg-emerald-500 border-emerald-500 text-white scale-105 shadow-xs" : "border-line hover:border-ink-faint hover:bg-mist/50"}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `transition-opacity duration-200 ${isCompleted ? "opacity-100" : "opacity-0"}`, children: "✓" })
                  }
                ),
                xpPopIds[task.id] && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "check-burst-ring", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "xp-float pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-xs font-bold text-emerald-500 whitespace-nowrap z-10", children: "+10 XP" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: `flex-1 min-w-0 ${subtasks.length > 0 || hasLongRemark ? "cursor-pointer" : ""}`,
                  onClick: () => {
                    if (subtasks.length > 0) {
                      onTaskClick(task.id);
                    } else if (hasLongRemark) {
                      toggleRemark();
                    }
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `font-semibold text-sm block min-w-0 flex-1 whitespace-normal [overflow-wrap:anywhere] transition-all duration-300 ${isCompleted ? "line-through text-ink-faint translate-x-0.5" : "text-ink"}`, children: task.content }),
                      task.taskType === "routine" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex-none rounded-full bg-violet-soft/70 px-2 py-1 text-[10px] font-semibold text-violet", children: [
                        "↻ ",
                        ((_b = (_a = task.routineLists) == null ? void 0 : _a[task.routineIndex]) == null ? void 0 : _b.name) || "Routine"
                      ] }),
                      subtasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-[11px] font-mono text-ink-faint flex-none select-none", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `inline-block transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`, children: "▸" }),
                        subtasks.length
                      ] })
                    ] }),
                    task.remarks && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "p",
                        {
                          className: `text-xs text-ink-soft leading-relaxed [overflow-wrap:anywhere] ${isRemarkExpanded ? "whitespace-pre-line" : "line-clamp-2"}`,
                          children: task.remarks
                        }
                      ),
                      hasLongRemark && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            e.stopPropagation();
                            toggleRemark();
                          },
                          className: "mt-0.5 text-[11px] font-semibold text-violet hover:underline",
                          "aria-expanded": isRemarkExpanded,
                          children: isRemarkExpanded ? "Show less" : "Show more"
                        }
                      )
                    ] }),
                    progressNotes.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "flex flex-col gap-0.5", "aria-label": "Progress notes", children: visibleProgressNotes.map((note) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "li",
                        {
                          className: "text-xs text-ink-soft leading-relaxed [overflow-wrap:anywhere]",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mr-1.5 font-mono text-[10.5px] font-semibold text-amber-dark", children: note.date }),
                            note.text
                          ]
                        },
                        `${note.date}-${note.at}`
                      )) }),
                      progressNotes.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            e.stopPropagation();
                            toggleRemark();
                          },
                          className: "mt-0.5 text-[11px] font-semibold text-violet hover:underline",
                          "aria-expanded": isRemarkExpanded,
                          children: isRemarkExpanded ? "Show latest only" : `Show all ${progressNotes.length} notes`
                        }
                      )
                    ] }),
                    (showCategoryPill || showHighPriority || dueStatus || hasOfficer || taskTags.length > 0 || showWorkAge || showWorkoutAge || isSkillTask || hasReminder) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex items-center gap-1.5 sm:gap-2 flex-wrap", children: [
                      showCategoryPill && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "span",
                        {
                          className: `inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badge}`,
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: categoryMeta.icon }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: categoryMeta.label })
                          ]
                        }
                      ),
                      showHighPriority && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "inline-flex items-center gap-1 rounded-full border border-coral/25 bg-coral-soft px-2 py-0.5 text-[10.5px] font-mono font-bold text-coral",
                          title: "High priority task",
                          children: "▲ High"
                        }
                      ),
                      dueStatus && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "span",
                        {
                          className: `inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-mono font-semibold ${dueStatus.state === "overdue" ? "bg-coral-soft text-coral border-coral/30" : dueStatus.state === "today" ? "bg-amber-soft text-amber-dark border-amber/35" : dueStatus.state === "soon" ? "bg-violet-soft/75 text-violet border-violet/25" : "bg-mist text-ink-soft border-line"}`,
                          title: `Due date: ${task.dueDate}`,
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "⏳" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: dueStatus.label })
                          ]
                        }
                      ),
                      hasOfficer && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            if (!onOfficerClick || task.officerId == null) return;
                            e.stopPropagation();
                            onOfficerClick(task.officerId);
                          },
                          className: `inline-flex items-center gap-1 rounded-full border border-officer/30 bg-officer-soft px-2.5 py-0.5 text-[10.5px] font-semibold text-officer-dark ${onOfficerClick && task.officerId != null ? "hover:bg-officer hover:text-white transition cursor-pointer" : "cursor-default"}`,
                          title: task.officerFileNo ? `Officer File No: ${task.officerFileNo}` : "Linked PA-II Officer",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "👤" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "max-w-[160px] truncate", children: task.officerName })
                          ]
                        }
                      ),
                      taskTags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            if (!onTagClick) return;
                            e.stopPropagation();
                            onTagClick(tag);
                          },
                          className: `inline-flex items-center rounded-full border border-line bg-mist/80 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-ink-soft ${onTagClick ? "hover:border-amber hover:bg-amber-soft hover:text-amber-dark transition cursor-pointer" : "cursor-default"}`,
                          children: [
                            "#",
                            tag
                          ]
                        },
                        tag
                      )),
                      isSkillTask && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-purple-700", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "🎯" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          skillLoggedHours,
                          "h",
                          skillTargetHours > 0 ? ` / ${skillTargetHours}h (${Math.min(100, Math.round(skillLoggedHours / skillTargetHours * 100))}%)` : " logged"
                        ] })
                      ] }),
                      showWorkoutAge && daysSinceExercise !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold ${daysSinceExercise === null ? "bg-mist text-ink-soft border-line" : daysSinceExercise <= 3 ? "bg-teal-soft/60 text-teal-dark border-teal/25" : daysSinceExercise <= 6 ? "bg-amber-soft/80 text-amber-dark border-amber/30" : "bg-coral-soft text-coral border-coral/25"}`,
                          title: "Calendar days since this exercise was last logged",
                          children: daysSinceExercise === null ? "Not logged yet" : `Last done ${daysSinceExercise}d ago`
                        }
                      ),
                      showWorkoutAge && lastWorkoutPreview && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "inline-flex items-center gap-1 rounded-full border border-teal/25 bg-teal-soft/40 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-teal-dark",
                          title: "Summary of your last logged session for this exercise",
                          children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                            "Last: ",
                            lastWorkoutPreview
                          ] })
                        }
                      ),
                      showWorkAge && daysSinceAction !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "span",
                        {
                          className: `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold ${workAgeBadgeClass}`,
                          title: "Calendar days since the last action on this work task",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: daysSinceAction === 0 ? "Action today" : `${daysSinceAction}d since action` }),
                            onTouchTask && daysSinceAction > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: (e) => {
                                  e.stopPropagation();
                                  onTouchTask(task.id);
                                },
                                className: "rounded-full bg-paper/80 px-1.5 py-0.25 text-[10px] font-sans font-bold text-ink hover:bg-paper transition active:scale-95",
                                title: "Record action taken today",
                                "aria-label": `Mark action taken today for ${task.content}`,
                                children: "↻ Today"
                              }
                            )
                          ]
                        }
                      ),
                      showWorkAge && onAddWorkNote && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            e.stopPropagation();
                            openNoteEditor(task.id);
                          },
                          className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${noteTaskId === task.id ? "bg-amber text-white border-amber" : "bg-amber-soft/75 text-amber-dark border-amber/30 hover:bg-amber hover:text-white"}`,
                          title: "Add a dated progress note (included in APAR Report)",
                          "aria-expanded": noteTaskId === task.id,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "+ Note" })
                        }
                      ),
                      showWorkAge && onAssignOfficer && officers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            e.stopPropagation();
                            setOfficerPickerTaskId((curr) => curr === task.id ? null : task.id);
                          },
                          className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition active:scale-95 ${officerPickerTaskId === task.id ? "bg-officer text-white border-officer" : "bg-officer-soft/80 text-officer-dark border-officer/30 hover:bg-officer hover:text-white"}`,
                          title: hasOfficer ? "Change linked PA-II officer" : "Tag this work task to a PA-II officer",
                          "aria-expanded": officerPickerTaskId === task.id,
                          children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: hasOfficer ? "↻ Officer" : "+ Officer" })
                        }
                      ),
                      hasReminder && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: (e) => {
                            e.stopPropagation();
                            onOpenReminder == null ? void 0 : onOpenReminder(task);
                          },
                          className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-semibold transition active:scale-95 ${reminderIsDue ? "bg-coral-soft text-coral border-coral/30 hover:bg-coral hover:text-white" : "bg-violet-soft/70 text-violet border-violet/20 hover:bg-violet hover:text-white"}`,
                          title: "Edit task reminder",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "🔔" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                              reminderIsDue ? "Due · " : "",
                              formatReminderLabel(task.reminderAt, now || /* @__PURE__ */ new Date())
                            ] })
                          ]
                        }
                      )
                    ] }),
                    isCompleted && task.workoutMetrics && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 text-xs font-mono bg-teal-soft/30 border border-teal/20 rounded-xl p-2 text-teal-dark animate-fade-in", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "Logged:" }),
                      " ",
                      task.workoutMetrics.date,
                      " |",
                      " ",
                      (_c = task.workoutMetrics.setsData) == null ? void 0 : _c.map((s, i) => `Set ${i + 1}: ${s.weight ? `${s.weight}kg × ` : ""}${s.reps}r`).join(" | ")
                    ] })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between sm:justify-end gap-2 flex-wrap w-full pt-2 border-t border-line/50", children: [
              task.column === "workout" && (!isCompleted || onOpenHistory || onOpenAnalysis) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-none", children: [
                !isCompleted && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onComplete(task.id),
                    className: "h-9 sm:h-7 px-3 rounded-full bg-teal text-white font-semibold text-[11px] hover:bg-teal-dark shadow-2xs transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1",
                    title: "Open workout logger for this exercise",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "⚡" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Log Sets" })
                    ]
                  }
                ),
                onOpenHistory && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    onClick: () => onOpenHistory(task.content),
                    className: "h-9 sm:h-7 px-2.5 rounded-full bg-violet-soft text-violet font-semibold text-[11px] hover:bg-violet hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1",
                    title: "View Exercise History",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "w-3 h-3", strokeWidth: 2.1 }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "History" })
                    ]
                  }
                ),
                onOpenAnalysis && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => onOpenAnalysis(task),
                    className: "h-9 sm:h-7 px-2.5 rounded-full bg-teal-soft text-teal-dark font-semibold text-[11px] hover:bg-teal hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center",
                    title: "View workout analysis",
                    children: "Analysis"
                  }
                )
              ] }),
              task.column === "habit" && !isCompleted && (onStartFocus || onOpenHabitLog || onOpenHabitHistory) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-none", children: [
                onStartFocus && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onStartFocus(task),
                    className: `h-9 sm:h-7 px-2.5 rounded-full font-semibold text-[11px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1 ${activeFocusTaskId === task.id ? "bg-purple-600 text-white shadow-2xs" : "bg-purple-100 text-purple-700 hover:bg-purple-600 hover:text-white"}`,
                    title: "Start Pomodoro / Stopwatch Focus Timer",
                    children: [
                      activeFocusTaskId === task.id ? /* @__PURE__ */ jsxRuntimeExports.jsx(Timer, { className: "w-3 h-3", strokeWidth: 2.2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3 h-3 fill-current", strokeWidth: 2 }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: activeFocusTaskId === task.id ? "Focusing" : "Focus" })
                    ]
                  }
                ),
                onOpenHabitLog && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onOpenHabitLog(task),
                    className: "h-9 sm:h-7 px-2.5 rounded-full bg-violet-soft text-violet font-semibold text-[11px] hover:bg-violet hover:text-white transition-all active:scale-95 whitespace-nowrap inline-flex items-center",
                    title: "Log a practice session without hiding this skill",
                    children: "+ Log"
                  }
                ),
                onOpenHabitHistory && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onOpenHabitHistory(task),
                    className: "h-9 sm:h-7 px-2.5 rounded-full bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center gap-1",
                    title: "View, edit, or backfill skill sessions",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "w-3 h-3", strokeWidth: 2.1 }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "History" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-1.5 flex-wrap sm:flex-nowrap ml-auto sm:ml-0 max-w-full", children: [
                !isCompleted && onOpenReminder && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onOpenReminder(task),
                    className: `h-9 sm:h-7 w-9 sm:w-auto sm:px-2.5 rounded-lg font-semibold text-xs transition-all active:scale-95 inline-flex items-center justify-center ${task.reminderAt ? "bg-violet-soft text-violet hover:bg-violet hover:text-white" : "bg-mist text-ink-soft hover:text-ink hover:bg-line/60"}`,
                    title: task.reminderAt ? "Edit reminder" : "Set reminder",
                    "aria-label": task.reminderAt ? `Edit reminder for ${task.content}` : `Set reminder for ${task.content}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-3.5 h-3.5", strokeWidth: 2.1 })
                  }
                ),
                !isCompleted && index > 0 && onMoveToTop && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    onClick: () => onMoveToTop(task.id),
                    className: "h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center",
                    title: "Move to top",
                    "aria-label": `Move ${task.content} to top`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: "⤒" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "⤒ Top" })
                    ]
                  }
                ),
                !isCompleted && isRecurring2 && onSkip && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => onSkip(task.id),
                    className: "h-9 sm:h-7 px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center",
                    title: "Skip this occurrence",
                    children: "Skip"
                  }
                ),
                !isCompleted && !isRecurring2 && onDeferToTomorrow && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onDeferToTomorrow(task),
                    className: "h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center",
                    title: "Defer to tomorrow",
                    "aria-label": `Defer ${task.content} to tomorrow`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: "↪ Tmrw" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "↪ Tomorrow" })
                    ]
                  }
                ),
                !isCompleted && task.column === "work" && onMoveToToday && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onMoveToToday(task),
                    className: "h-9 sm:h-7 px-2 sm:px-2.5 rounded-lg bg-violet-soft/75 text-violet hover:bg-violet hover:text-white font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center",
                    title: "Move to Today",
                    "aria-label": `Move ${task.content} to Today`,
                    children: "→ Today"
                  }
                ),
                canAddInlineSubtask && subtasks.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setSubtaskTaskId((curr) => curr === task.id ? null : task.id),
                    className: `h-9 sm:h-7 px-2 rounded-lg font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center ${subtaskTaskId === task.id ? "bg-violet text-white" : "bg-mist text-ink-soft hover:text-ink hover:bg-line/60"}`,
                    title: "Add a subtask inline",
                    "aria-label": `Add subtask to ${task.content}`,
                    "aria-expanded": subtaskTaskId === task.id,
                    children: "+ Step"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => onEdit(task),
                    className: "h-9 sm:h-7 px-2.5 rounded-lg bg-mist text-ink-soft hover:text-ink hover:bg-line/60 font-semibold text-[11.5px] transition-all active:scale-95 whitespace-nowrap inline-flex items-center justify-center",
                    children: "Edit"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    onClick: () => onDelete(task),
                    className: "h-9 sm:h-7 w-9 sm:w-auto sm:px-2.5 rounded-lg bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition-all active:scale-95 inline-flex items-center justify-center",
                    "aria-label": `Delete ${task.content}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5", strokeWidth: 2.3 })
                  }
                )
              ] })
            ] })
          ] }),
          officerPickerTaskId === task.id && showWorkAge && onAssignOfficer && officers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              onClick: (e) => e.stopPropagation(),
              className: "mt-3 pt-3 border-t border-line/60 flex flex-col sm:flex-row sm:items-center gap-2 animate-fade-in",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-officer-dark flex-none", children: "👤 Tag Officer:" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  OfficerSearchSelect,
                  {
                    officers,
                    value: task.officerId != null ? String(task.officerId) : "",
                    disabled: savingOfficerTaskId === task.id,
                    onChange: (nextId) => handleAssignOfficerInline(task, nextId),
                    placeholder: "Search & select officer…",
                    autoOpen: true,
                    ariaLabel: `Select PA-II officer for ${task.content}`
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setOfficerPickerTaskId(null),
                    className: "h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition flex-none self-end sm:self-auto",
                    children: "Close"
                  }
                )
              ]
            }
          ),
          noteTaskId === task.id && showWorkAge && onAddWorkNote && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "form",
            {
              onSubmit: (e) => handleSaveNote(e, task),
              onClick: (e) => e.stopPropagation(),
              className: "mt-3 pt-3 border-t border-line/60 flex flex-col gap-2 animate-fade-in",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline-flex flex-none rounded-lg bg-amber-soft/70 border border-amber/25 px-2 py-1.5 font-mono text-[11px] font-semibold text-amber-dark", children: formatLocalDate(now || /* @__PURE__ */ new Date()) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: noteDraft,
                      onChange: (e) => {
                        setNoteDraft(e.target.value);
                        if (noteError) setNoteError("");
                      },
                      onKeyDown: (e) => {
                        if (e.key === "Escape") {
                          e.stopPropagation();
                          setNoteTaskId(null);
                        }
                      },
                      placeholder: "Log a dated progress note (auto-added to APAR Report)...",
                      "aria-label": `Add dated progress note for ${task.content}`,
                      autoFocus: true,
                      className: "min-w-0 flex-1 rounded-xl border border-amber/40 bg-mist/40 px-3 py-2 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-amber focus:bg-paper transition"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-none", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setNoteTaskId(null),
                        className: "h-8 px-3 rounded-xl bg-mist text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95",
                        children: "Cancel"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "submit",
                        disabled: savingNote || !noteDraft.trim(),
                        className: "h-8 px-3.5 rounded-xl bg-amber text-white hover:brightness-105 text-xs font-semibold transition active:scale-95 disabled:opacity-50",
                        children: savingNote ? "Saving..." : "Save Note"
                      }
                    )
                  ] })
                ] }),
                noteError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-medium text-coral", children: noteError })
              ]
            }
          ),
          (isExpanded && subtasks.length > 0 || showInlineSubtaskComposer) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "subtask-drawer-enter mt-3 pl-5 sm:pl-8 border-t border-line/50 pt-2.5 flex flex-col gap-2", children: [
            subtasks.map((sub) => {
              const trimmedQ = searchQuery.trim().toLowerCase();
              const isSubMatch = Boolean(trimmedQ && String(sub.content || "").toLowerCase().includes(trimmedQ));
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: `flex items-center justify-between gap-2 text-xs transition-opacity ${isSubMatch ? "rounded-lg bg-violet-soft/45 px-2 py-1 -mx-2" : ""}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 min-w-0 flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: sub.column === "completed" ? "line-through text-ink-faint" : "text-ink font-medium", children: sub.content }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                      onReorderSubtasks && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => onReorderSubtasks(task.id, sub.id, "up"),
                            className: "px-2 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line/60 hover:text-ink font-semibold text-[10px] transition active:scale-95",
                            title: "Move subtask up",
                            "aria-label": `Move ${sub.content} up`,
                            children: "↑"
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => onReorderSubtasks(task.id, sub.id, "down"),
                            className: "px-2 py-1 rounded-lg bg-mist text-ink-soft hover:bg-line/60 hover:text-ink font-semibold text-[10px] transition active:scale-95",
                            title: "Move subtask down",
                            "aria-label": `Move ${sub.content} down`,
                            children: "↓"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          onClick: () => onComplete(sub.id),
                          className: `check-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border transition active:scale-95 ${sub.column === "completed" ? "bg-mist text-ink-soft border-line hover:bg-line/60" : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white"}`,
                          children: sub.column === "completed" ? "Undo" : "Mark Complete"
                        }
                      )
                    ] })
                  ]
                },
                sub.id
              );
            }),
            showInlineSubtaskComposer && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "form",
              {
                onSubmit: (e) => handleSaveInlineSubtask(e, task, subtasks),
                onClick: (e) => e.stopPropagation(),
                className: "flex items-center gap-2 pt-1",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-faint select-none", children: "↳" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "text",
                      value: subtaskDrafts[task.id] || "",
                      onChange: (e) => setSubtaskDrafts((prev) => ({ ...prev, [task.id]: e.target.value })),
                      onKeyDown: (e) => {
                        if (e.key === "Escape") {
                          e.stopPropagation();
                          setSubtaskTaskId(null);
                        }
                      },
                      placeholder: "Add a subtask…",
                      "aria-label": `New subtask for ${task.content}`,
                      autoFocus: subtaskTaskId === task.id && subtasks.length === 0,
                      className: "min-w-0 flex-1 rounded-xl border border-line bg-mist/40 px-3 py-1.5 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-violet focus:bg-paper transition"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "submit",
                      disabled: savingSubtaskParentId === task.id || !(subtaskDrafts[task.id] || "").trim(),
                      className: "flex-none rounded-xl bg-violet-soft px-3 py-1.5 text-xs font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 disabled:opacity-45",
                      children: savingSubtaskParentId === task.id ? "Adding…" : "Add"
                    }
                  )
                ]
              }
            )
          ] })
        ]
      },
      task.id
    );
  }) });
}
function useCountUp(value, duration = 500) {
  const numericValue = typeof value === "number" && !Number.isNaN(value) ? value : 0;
  const [display, setDisplay] = reactExports.useState(numericValue);
  const prevRef = reactExports.useRef(numericValue);
  const rafRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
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
function CountUp({ value, decimals = 0, suffix = "" }) {
  const animated = useCountUp(value);
  const rounded = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated).toLocaleString();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    rounded,
    suffix
  ] });
}
function useSideRailShift() {
  const [shift, setShift] = reactExports.useState(0);
  const resetTimerRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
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
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.clearTimeout(resetTimerRef.current);
    };
  }, []);
  return shift;
}
function SideRails({
  currentStreak,
  level,
  todayCompletionPercent,
  completedTodayCount,
  todayTaskTotal,
  activeTabTitle,
  upNextTasks,
  dailyQuote,
  calendarWidget = null
}) {
  const sideRailShift = useSideRailShift();
  const railStyle = { transform: `translateY(${sideRailShift}px)` };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "dashboard-left side-rail-motion hidden xl:flex sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto no-scrollbar flex-col items-stretch justify-start gap-4 py-2 pointer-events-none",
        style: railStyle,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-auto w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass border border-line/80 rounded-2xl p-4 shadow-xs w-full", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-3 mb-3 border-b border-line/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold", children: "Quick Glance" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-base streak-flame", children: "🔥" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-soft font-medium", children: "Streak" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-bold text-ink", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: currentStreak || 0 }),
                " days"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-ink-soft font-medium", children: "Level" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold text-violet", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: level || 1 }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 mb-4 border-t border-line/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold", children: "Today's progress" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display text-lg font-bold text-violet", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: todayCompletionPercent, suffix: "%" }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 w-full overflow-hidden rounded-full bg-line/70", "aria-label": `${todayCompletionPercent}% of today's tasks completed`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "xp-fill h-full rounded-full bg-gradient-to-r from-violet to-teal transition-all duration-500",
                  style: { width: `${todayCompletionPercent}%` }
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex justify-between text-[10px] font-mono text-ink-faint", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  completedTodayCount,
                  " completed"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  todayTaskTotal,
                  " total"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10px] uppercase tracking-wider text-ink-faint font-bold block mb-2.5", children: [
                "Up next · ",
                activeTabTitle
              ] }),
              upNextTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint italic", children: "Nothing queued" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: upNextTasks.slice(0, 3).map((t) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-ink font-medium truncate flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-violet/50 flex-none" }),
                t.content
              ] }, t.id)) })
            ] })
          ] }) }),
          calendarWidget && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pointer-events-auto w-full", children: calendarWidget })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "dashboard-right side-rail-motion hidden xl:flex sticky top-0 h-screen items-center justify-start gap-4 pointer-events-none",
        style: railStyle,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "group/brand pointer-events-auto flex-none flex flex-col items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-violet/70 group-hover/brand:bg-violet group-hover/brand:shadow-[0_0_10px_rgba(108,92,231,0.6)] transition-all duration-300" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "flex items-center justify-center select-none cursor-default",
                style: { writingMode: "vertical-rl", transform: "rotate(180deg)" },
                children: "DAYBOARD".split("").map((letter, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: "inline-block font-sans font-black text-ink/25 group-hover/brand:text-violet transition-all duration-300 ease-out",
                    style: {
                      fontSize: "clamp(2rem, 2.6vw, 3.1rem)",
                      letterSpacing: "0.06em",
                      transitionDelay: `${i * 35}ms`
                    },
                    children: letter
                  },
                  i
                ))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0 flex items-center justify-center group cursor-default", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "dashboard-quote pointer-events-auto transition-all duration-500 ease-out opacity-20 group-hover:opacity-100 rotate-[-6deg] group-hover:rotate-0 scale-105 group-hover:scale-100 text-center px-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "p",
              {
                className: "font-sans font-black uppercase italic text-violet leading-[1.06] tracking-tight break-words",
                style: { fontSize: "clamp(1.4rem, 1.9vw, 2.15rem)", textShadow: "2px 2px 0 rgba(108,92,231,0.15)" },
                children: [
                  '"',
                  dailyQuote.quote,
                  '"'
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-4 font-mono text-xs uppercase tracking-[0.25em] text-violet/70 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-150", children: [
              "— ",
              dailyQuote.author
            ] })
          ] }) })
        ]
      }
    )
  ] });
}
class ErrorBoundary extends reactExports.Component {
  constructor(props) {
    super(props);
    __publicField(this, "handleReset", () => {
      this.setState({ hasError: false, errorMessage: "" });
      if (this.props.onReset) {
        this.props.onReset();
      }
    });
    this.state = { hasError: false, errorMessage: "" };
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: (error == null ? void 0 : error.message) || "An unexpected error occurred."
    };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    const isInline = this.props.variant === "inline";
    const content = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-paper border border-line rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-sm mx-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-coral-soft text-coral font-display font-black text-xl flex items-center justify-center mx-auto mb-4", children: "!" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-lg text-ink mb-1.5", children: this.props.title || "Something went wrong" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft mb-5 leading-relaxed", children: this.props.description || "A view failed to load. This can happen after a new update or on a brief connection drop." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: this.handleReset,
            className: "px-4 py-2.5 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition active:scale-95",
            children: "Try again"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => window.location.reload(),
            className: "px-4 py-2.5 rounded-xl bg-violet text-white text-xs font-semibold hover:opacity-95 transition active:scale-95",
            children: "Reload app"
          }
        )
      ] })
    ] });
    if (isInline) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto py-6", children: content });
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-h-screen bg-mist flex items-center justify-center p-4 font-body text-ink", children: content });
  }
}
function Toast({ toast, onDismiss, onUndoError }) {
  if (!toast) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      className: `fixed bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-xl border max-w-[92vw] sm:max-w-md animate-fade-in ${toast.type === "error" ? "bg-coral text-white border-coral" : "bg-slate-900 text-white border-slate-700"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-medium truncate", children: toast.message }),
        toast.onUndo && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: async () => {
              const undoFn = toast.onUndo;
              onDismiss();
              try {
                await undoFn();
              } catch (err) {
                console.error("Undo failed:", err);
                onUndoError == null ? void 0 : onUndoError();
              }
            },
            className: "flex-none rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-bold text-white transition active:scale-95",
            children: "Undo"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onDismiss,
            className: "flex-none text-white/70 hover:text-white text-xs font-bold px-1",
            "aria-label": "Dismiss notification",
            children: "✕"
          }
        )
      ]
    }
  );
}
function getNormalizedTaskCategory(task) {
  if (!task) return "today";
  const raw = task.column === "completed" ? task.previousColumn || "today" : task.column || "today";
  return raw === "weekend" ? "today" : raw;
}
function filterTasksBySearch(rootTasks = [], allTasks = [], searchQuery = "", categoryFilter = "all") {
  const q = String(searchQuery || "").trim().toLowerCase();
  const normalizedFilter = categoryFilter && categoryFilter !== "all" ? categoryFilter : null;
  const subtasksByParent = /* @__PURE__ */ new Map();
  if (q) {
    allTasks.forEach((t) => {
      if (!t || t.isDeleted || !t.parentId) return;
      const list = subtasksByParent.get(t.parentId);
      if (list) list.push(t);
      else subtasksByParent.set(t.parentId, [t]);
    });
  }
  const matchedSubtaskParentIds = /* @__PURE__ */ new Set();
  const matched = rootTasks.filter((task) => {
    if (!task) return false;
    if (normalizedFilter && getNormalizedTaskCategory(task) !== normalizedFilter) {
      return false;
    }
    if (!q) return true;
    const tagsText = Array.isArray(task.tags) ? task.tags.join(" ") : "";
    const notesText = Array.isArray(task.progressNotes) ? task.progressNotes.map((n) => (n == null ? void 0 : n.text) || "").join(" ") : "";
    const rootText = `${task.content || ""} ${task.remarks || ""} ${notesText} ${task.officerName || ""} ${task.officerFileNo || ""} ${tagsText}`.toLowerCase();
    const subtasks = subtasksByParent.get(task.id) || [];
    const subtaskMatch = subtasks.some(
      (sub) => String(sub.content || "").toLowerCase().includes(q)
    );
    if (subtaskMatch) {
      matchedSubtaskParentIds.add(task.id);
    }
    return rootText.includes(q) || subtaskMatch;
  });
  const openTasks = [];
  const completedTasks = [];
  matched.forEach((task) => {
    if (task.column === "completed") completedTasks.push(task);
    else openTasks.push(task);
  });
  return { tasks: [...openTasks, ...completedTasks], matchedSubtaskParentIds };
}
const CATEGORY_FILTERS = [
  { id: "all", label: "All" },
  { id: "today", label: "☀️ Today" },
  { id: "work", label: "💼 Work" },
  { id: "workout", label: "⚡ Workout" },
  { id: "habit", label: "🎯 Skills" }
];
function CompletedTasksView({
  completedTasks,
  allTasks = [],
  columnMeta,
  onRestore
}) {
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [categoryFilter, setCategoryFilter] = reactExports.useState("all");
  const { tasks: filteredTasks } = reactExports.useMemo(
    () => filterTasksBySearch(completedTasks, allTasks, searchQuery, categoryFilter),
    [completedTasks, allTasks, searchQuery, categoryFilter]
  );
  const hasActiveFilter = Boolean(searchQuery.trim()) || categoryFilter !== "all";
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-3 pb-5 mb-5 border-b border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] text-ink m-0", children: "Completed Tasks" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-mono mt-0.5", children: hasActiveFilter ? `${filteredTasks.length} of ${completedTasks.length} completed tasks` : `${completedTasks.length} completed ${completedTasks.length === 1 ? "task" : "tasks"} (most recent first)` })
    ] }) }),
    completedTasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 flex flex-col gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-2xl border border-line bg-mist/45 px-3 py-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1 text-ink-faint", "aria-hidden": "true", children: "⌕" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            placeholder: "Search completed tasks, remarks, or subtasks...",
            "aria-label": "Search completed tasks",
            className: "min-w-0 flex-1 bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
          }
        ),
        searchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSearchQuery(""),
            className: "rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition",
            children: "Clear"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-1.5", role: "group", "aria-label": "Filter completed tasks by category", children: CATEGORY_FILTERS.map((opt) => {
        const isActive = categoryFilter === opt.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setCategoryFilter(opt.id),
            "aria-pressed": isActive,
            className: `rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 ${isActive ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs" : "bg-mist/70 text-ink-soft border-line hover:text-ink"}`,
            children: opt.label
          },
          opt.id
        );
      }) })
    ] }),
    filteredTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-20 text-center text-ink-faint font-medium text-sm", children: hasActiveFilter ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "No completed tasks match your filter." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            setSearchQuery("");
            setCategoryFilter("all");
          },
          className: "mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition",
          children: "Reset filters"
        }
      )
    ] }) : "No completed tasks found." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: filteredTasks.map((task) => {
      const origCol = task.previousColumn === "weekend" ? "today" : task.previousColumn || "today";
      const colMeta = columnMeta[origCol] || columnMeta.today;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-paper border border-line rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium line-through text-ink-faint block [overflow-wrap:anywhere]", children: task.content }),
              task.remarks && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint/90 mt-1 line-clamp-2 whitespace-pre-line", children: task.remarks }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-ink-faint", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-full bg-mist border border-line px-2 py-0.5 text-[10.5px] font-sans font-semibold text-ink-soft", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: colMeta.icon }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: colMeta.title })
                ] }),
                task.completedDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Completed ",
                  task.completedDate
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onRestore(task.id),
                className: "self-end sm:self-center flex-none text-xs font-semibold px-4 py-2 bg-mist text-ink-soft hover:text-ink hover:bg-line/60 rounded-xl active:scale-95 transition",
                children: "Restore"
              }
            )
          ]
        },
        task.id
      );
    }) })
  ] }) });
}
function TrashView({ trashedTasks, onRestore, onPermanentDelete, onEmptyTrash }) {
  const { groupedItems, totalCount } = reactExports.useMemo(() => {
    const trashedIds = new Set(trashedTasks.map((t) => t.id));
    const childrenByParent = /* @__PURE__ */ new Map();
    const topLevel = [];
    trashedTasks.forEach((task) => {
      if (task.parentId && trashedIds.has(task.parentId)) {
        const list = childrenByParent.get(task.parentId) || [];
        list.push(task);
        childrenByParent.set(task.parentId, list);
      } else {
        topLevel.push(task);
      }
    });
    childrenByParent.forEach((list) => {
      list.sort((a, b) => (a.order || 0) - (b.order || 0));
    });
    return {
      groupedItems: topLevel.map((task) => ({
        task,
        subtasks: childrenByParent.get(task.id) || [],
        isOrphanSubtask: Boolean(task.parentId)
      })),
      totalCount: trashedTasks.length
    };
  }, [trashedTasks]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start sm:items-center justify-between gap-3 mb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] mb-1 text-ink", children: "Recently Deleted Tasks" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft", children: "Restoring a task places it and any deleted subtasks back into your active queue." })
      ] }),
      totalCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onEmptyTrash,
          className: "px-3.5 py-2 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition active:scale-95 whitespace-nowrap",
          children: [
            "🗑 Empty Trash (",
            totalCount,
            ")"
          ]
        }
      )
    ] }),
    groupedItems.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-24 text-center text-ink-faint font-medium", children: "Trash is empty." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3.5", children: groupedItems.map(({ task, subtasks, isOrphanSubtask }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-paper border border-line rounded-2xl p-3.5 sm:p-4 flex flex-col gap-2.5 shadow-2xs",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-sm text-ink [overflow-wrap:anywhere]", children: task.content }),
              isOrphanSubtask && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-mist border border-line px-2 py-0.5 text-[10px] font-mono text-ink-faint", children: "Subtask" }),
              subtasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-violet-soft/70 px-2 py-0.5 text-[10px] font-mono font-semibold text-violet", children: [
                "+",
                subtasks.length,
                " ",
                subtasks.length === 1 ? "subtask" : "subtasks"
              ] })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 justify-end flex-none", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onRestore(task),
                  className: "px-3.5 py-2 bg-violet-soft text-violet hover:bg-violet hover:text-white font-semibold text-xs rounded-xl active:scale-95 transition",
                  children: [
                    "Restore",
                    subtasks.length > 0 ? " All" : ""
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onPermanentDelete(task.id),
                  className: "px-3.5 py-2 bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs rounded-xl active:scale-95 transition",
                  children: "Delete"
                }
              )
            ] })
          ] }),
          subtasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pl-4 border-l-2 border-line/80 flex flex-col gap-1", children: subtasks.map((sub) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-ink-soft truncate", children: [
            "↳ ",
            sub.content
          ] }, sub.id)) })
        ]
      },
      task.id
    )) })
  ] }) });
}
function ModalShell({
  isOpen = true,
  onClose,
  ariaLabel,
  maxWidthClass = "max-w-md",
  cardClassName = "",
  children
}) {
  reactExports.useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "modal-backdrop fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-3.5 sm:p-4 overflow-y-auto",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": ariaLabel,
      onMouseDown: (e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: `modal-card bg-paper rounded-3xl p-5 sm:p-8 ${maxWidthClass} w-full shadow-2xl border border-line my-auto ${cardClassName}`,
          children
        }
      )
    }
  );
}
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode2) {
  ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
  ExceptionCode2["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
class CapacitorException extends Error {
  constructor(message, code, data) {
    super(message);
    this.message = message;
    this.code = code;
    this.data = data;
  }
}
const getPlatformId = (win) => {
  var _a, _b;
  if (win === null || win === void 0 ? void 0 : win.androidBridge) {
    return "android";
  } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
    return "ios";
  } else {
    return "web";
  }
};
const createCapacitor = (win) => {
  const capCustomPlatform = win.CapacitorCustomPlatform || null;
  const cap = win.Capacitor || {};
  const Plugins = cap.Plugins = cap.Plugins || {};
  const getPlatform = () => {
    return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
  };
  const isNativePlatform = () => getPlatform() !== "web";
  const isPluginAvailable = (pluginName) => {
    const plugin = registeredPlugins.get(pluginName);
    if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
      return true;
    }
    if (getPluginHeader(pluginName)) {
      return true;
    }
    return false;
  };
  const getPluginHeader = (pluginName) => {
    var _a;
    return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
  };
  const handleError = (err) => win.console.error(err);
  const registeredPlugins = /* @__PURE__ */ new Map();
  const registerPlugin2 = (pluginName, jsImplementations = {}) => {
    const registeredPlugin = registeredPlugins.get(pluginName);
    if (registeredPlugin) {
      console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
      return registeredPlugin.proxy;
    }
    const platform = getPlatform();
    const pluginHeader = getPluginHeader(pluginName);
    let jsImplementation;
    const loadPluginImplementation = async () => {
      if (!jsImplementation && platform in jsImplementations) {
        jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
      } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
        jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
      }
      return jsImplementation;
    };
    const createPluginMethod = (impl, prop) => {
      var _a, _b;
      if (pluginHeader) {
        const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
        if (methodHeader) {
          if (methodHeader.rtype === "promise") {
            return (options) => cap.nativePromise(pluginName, prop.toString(), options);
          } else {
            return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
          }
        } else if (impl) {
          return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
        }
      } else if (impl) {
        return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
      } else {
        throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
      }
    };
    const createPluginMethodWrapper = (prop) => {
      let remove;
      const wrapper = (...args) => {
        const p = loadPluginImplementation().then((impl) => {
          const fn = createPluginMethod(impl, prop);
          if (fn) {
            const p2 = fn(...args);
            remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
            return p2;
          } else {
            throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
          }
        });
        if (prop === "addListener") {
          p.remove = async () => remove();
        }
        return p;
      };
      wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
      Object.defineProperty(wrapper, "name", {
        value: prop,
        writable: false,
        configurable: false
      });
      return wrapper;
    };
    const addListener = createPluginMethodWrapper("addListener");
    const removeListener = createPluginMethodWrapper("removeListener");
    const addListenerNative = (eventName, callback) => {
      const call = addListener({ eventName }, callback);
      const remove = async () => {
        const callbackId = await call;
        removeListener({
          eventName,
          callbackId
        }, callback);
      };
      const p = new Promise((resolve) => call.then(() => resolve({ remove })));
      p.remove = async () => {
        console.warn(`Using addListener() without 'await' is deprecated.`);
        await remove();
      };
      return p;
    };
    const proxy = new Proxy({}, {
      get(_, prop) {
        switch (prop) {
          case "$$typeof":
            return void 0;
          case "toJSON":
            return () => ({});
          case "addListener":
            return pluginHeader ? addListenerNative : addListener;
          case "removeListener":
            return removeListener;
          default:
            return createPluginMethodWrapper(prop);
        }
      }
    });
    Plugins[pluginName] = proxy;
    registeredPlugins.set(pluginName, {
      name: pluginName,
      proxy,
      platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
    });
    return proxy;
  };
  if (!cap.convertFileSrc) {
    cap.convertFileSrc = (filePath) => filePath;
  }
  cap.getPlatform = getPlatform;
  cap.handleError = handleError;
  cap.isNativePlatform = isNativePlatform;
  cap.isPluginAvailable = isPluginAvailable;
  cap.registerPlugin = registerPlugin2;
  cap.Exception = CapacitorException;
  cap.DEBUG = !!cap.DEBUG;
  cap.isLoggingEnabled = !!cap.isLoggingEnabled;
  return cap;
};
const initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
const Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
const registerPlugin = Capacitor.registerPlugin;
class WebPlugin {
  constructor() {
    this.listeners = {};
    this.retainedEventArguments = {};
    this.windowListeners = {};
  }
  addListener(eventName, listenerFunc) {
    let firstListener = false;
    const listeners = this.listeners[eventName];
    if (!listeners) {
      this.listeners[eventName] = [];
      firstListener = true;
    }
    this.listeners[eventName].push(listenerFunc);
    const windowListener = this.windowListeners[eventName];
    if (windowListener && !windowListener.registered) {
      this.addWindowListener(windowListener);
    }
    if (firstListener) {
      this.sendRetainedArgumentsForEvent(eventName);
    }
    const remove = async () => this.removeListener(eventName, listenerFunc);
    const p = Promise.resolve({ remove });
    return p;
  }
  async removeAllListeners() {
    this.listeners = {};
    for (const listener in this.windowListeners) {
      this.removeWindowListener(this.windowListeners[listener]);
    }
    this.windowListeners = {};
  }
  notifyListeners(eventName, data, retainUntilConsumed) {
    const listeners = this.listeners[eventName];
    if (!listeners) {
      if (retainUntilConsumed) {
        let args = this.retainedEventArguments[eventName];
        if (!args) {
          args = [];
        }
        args.push(data);
        this.retainedEventArguments[eventName] = args;
      }
      return;
    }
    listeners.forEach((listener) => listener(data));
  }
  hasListeners(eventName) {
    var _a;
    return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
  }
  registerWindowListener(windowEventName, pluginEventName) {
    this.windowListeners[pluginEventName] = {
      registered: false,
      windowEventName,
      pluginEventName,
      handler: (event) => {
        this.notifyListeners(pluginEventName, event);
      }
    };
  }
  unimplemented(msg = "not implemented") {
    return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
  }
  unavailable(msg = "not available") {
    return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
  }
  async removeListener(eventName, listenerFunc) {
    const listeners = this.listeners[eventName];
    if (!listeners) {
      return;
    }
    const index = listeners.indexOf(listenerFunc);
    this.listeners[eventName].splice(index, 1);
    if (!this.listeners[eventName].length) {
      this.removeWindowListener(this.windowListeners[eventName]);
    }
  }
  addWindowListener(handle) {
    window.addEventListener(handle.windowEventName, handle.handler);
    handle.registered = true;
  }
  removeWindowListener(handle) {
    if (!handle) {
      return;
    }
    window.removeEventListener(handle.windowEventName, handle.handler);
    handle.registered = false;
  }
  sendRetainedArgumentsForEvent(eventName) {
    const args = this.retainedEventArguments[eventName];
    if (!args) {
      return;
    }
    delete this.retainedEventArguments[eventName];
    args.forEach((arg) => {
      this.notifyListeners(eventName, arg);
    });
  }
}
const encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
const decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
class CapacitorCookiesPluginWeb extends WebPlugin {
  async getCookies() {
    const cookies = document.cookie;
    const cookieMap = {};
    cookies.split(";").forEach((cookie) => {
      if (cookie.length <= 0)
        return;
      let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
      key = decode(key).trim();
      value = decode(value).trim();
      cookieMap[key] = value;
    });
    return cookieMap;
  }
  async setCookie(options) {
    try {
      const encodedKey = encode(options.key);
      const encodedValue = encode(options.value);
      const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
      const path = (options.path || "/").replace("path=", "");
      const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
      document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
    } catch (error) {
      return Promise.reject(error);
    }
  }
  async deleteCookie(options) {
    try {
      document.cookie = `${options.key}=; Max-Age=0`;
    } catch (error) {
      return Promise.reject(error);
    }
  }
  async clearCookies() {
    try {
      const cookies = document.cookie.split(";") || [];
      for (const cookie of cookies) {
        document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
      }
    } catch (error) {
      return Promise.reject(error);
    }
  }
  async clearAllCookies() {
    try {
      await this.clearCookies();
    } catch (error) {
      return Promise.reject(error);
    }
  }
}
registerPlugin("CapacitorCookies", {
  web: () => new CapacitorCookiesPluginWeb()
});
const readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => {
    const base64String = reader.result;
    resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
  };
  reader.onerror = (error) => reject(error);
  reader.readAsDataURL(blob);
});
const normalizeHttpHeaders = (headers = {}) => {
  const originalKeys = Object.keys(headers);
  const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
  const normalized = loweredKeys.reduce((acc, key, index) => {
    acc[key] = headers[originalKeys[index]];
    return acc;
  }, {});
  return normalized;
};
const buildUrlParams = (params, shouldEncode = true) => {
  if (!params)
    return null;
  const output = Object.entries(params).reduce((accumulator, entry) => {
    const [key, value] = entry;
    let encodedValue;
    let item;
    if (Array.isArray(value)) {
      item = "";
      value.forEach((str) => {
        encodedValue = shouldEncode ? encodeURIComponent(str) : str;
        item += `${key}=${encodedValue}&`;
      });
      item.slice(0, -1);
    } else {
      encodedValue = shouldEncode ? encodeURIComponent(value) : value;
      item = `${key}=${encodedValue}`;
    }
    return `${accumulator}&${item}`;
  }, "");
  return output.substr(1);
};
const buildRequestInit = (options, extra = {}) => {
  const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
  const headers = normalizeHttpHeaders(options.headers);
  const type = headers["content-type"] || "";
  if (typeof options.data === "string") {
    output.body = options.data;
  } else if (type.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(options.data || {})) {
      params.set(key, value);
    }
    output.body = params.toString();
  } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
    const form = new FormData();
    if (options.data instanceof FormData) {
      options.data.forEach((value, key) => {
        form.append(key, value);
      });
    } else {
      for (const key of Object.keys(options.data)) {
        form.append(key, options.data[key]);
      }
    }
    output.body = form;
    const headers2 = new Headers(output.headers);
    headers2.delete("content-type");
    output.headers = headers2;
  } else if (type.includes("application/json") || typeof options.data === "object") {
    output.body = JSON.stringify(options.data);
  }
  return output;
};
class CapacitorHttpPluginWeb extends WebPlugin {
  /**
   * Perform an Http request given a set of options
   * @param options Options to build the HTTP request
   */
  async request(options) {
    const requestInit = buildRequestInit(options, options.webFetchExtra);
    const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
    const url = urlParams ? `${options.url}?${urlParams}` : options.url;
    const response = await fetch(url, requestInit);
    const contentType = response.headers.get("content-type") || "";
    let { responseType = "text" } = response.ok ? options : {};
    if (contentType.includes("application/json")) {
      responseType = "json";
    }
    let data;
    let blob;
    switch (responseType) {
      case "arraybuffer":
      case "blob":
        blob = await response.blob();
        data = await readBlobAsBase64(blob);
        break;
      case "json":
        data = await response.json();
        break;
      case "document":
      case "text":
      default:
        data = await response.text();
    }
    const headers = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return {
      data,
      headers,
      status: response.status,
      url: response.url
    };
  }
  /**
   * Perform an Http GET request given a set of options
   * @param options Options to build the HTTP request
   */
  async get(options) {
    return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
  }
  /**
   * Perform an Http POST request given a set of options
   * @param options Options to build the HTTP request
   */
  async post(options) {
    return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
  }
  /**
   * Perform an Http PUT request given a set of options
   * @param options Options to build the HTTP request
   */
  async put(options) {
    return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
  }
  /**
   * Perform an Http PATCH request given a set of options
   * @param options Options to build the HTTP request
   */
  async patch(options) {
    return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
  }
  /**
   * Perform an Http DELETE request given a set of options
   * @param options Options to build the HTTP request
   */
  async delete(options) {
    return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
  }
}
registerPlugin("CapacitorHttp", {
  web: () => new CapacitorHttpPluginWeb()
});
const DayboardWidget = registerPlugin("DayboardWidget");
let webWakeLockSentinel = null;
const wakeLockHolders = /* @__PURE__ */ new Set();
function isAndroidWidgetAvailable() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
  } catch {
    return false;
  }
}
async function pushWidgetSnapshot(snapshot) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.updateSnapshot({
      payload: JSON.stringify(snapshot)
    });
    return true;
  } catch (err) {
    console.warn("Android widget snapshot sync failed:", err);
    return false;
  }
}
async function clearAndroidWidgetSnapshot() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.clearSnapshot();
    return true;
  } catch (err) {
    console.warn("Android widget clear failed:", err);
    return false;
  }
}
async function consumeAndroidWidgetActions({ includeCompletions = true } = {}) {
  if (!isAndroidWidgetAvailable()) {
    return { pendingCompletions: [], launchAction: null };
  }
  try {
    const res = await DayboardWidget.consumePendingActions({
      includeCompletions: Boolean(includeCompletions)
    });
    return {
      pendingCompletions: Array.isArray(res == null ? void 0 : res.pendingCompletions) ? res.pendingCompletions : [],
      launchAction: (res == null ? void 0 : res.launchAction) || null
    };
  } catch (err) {
    console.warn("Android widget pending actions read failed:", err);
    return { pendingCompletions: [], launchAction: null };
  }
}
function subscribeToAndroidWidgetEvents(onEvent) {
  if (!isAndroidWidgetAvailable() || typeof onEvent !== "function") {
    return () => {
    };
  }
  let removed = false;
  let handle = null;
  DayboardWidget.addListener("widgetEvent", (payload) => {
    if (!removed) onEvent(payload);
  }).then((listenerHandle) => {
    if (removed) {
      listenerHandle.remove();
    } else {
      handle = listenerHandle;
    }
  }).catch((err) => {
    console.warn("Android widget listener registration failed:", err);
  });
  return () => {
    removed = true;
    if (handle) {
      handle.remove().catch(() => {
      });
    }
  };
}
function subscribeToAndroidBackButton(onBack) {
  if (!isAndroidWidgetAvailable() || typeof onBack !== "function") {
    return () => {
    };
  }
  let removed = false;
  let handle = null;
  DayboardWidget.addListener("backPressed", (payload) => {
    if (!removed) onBack(payload);
  }).then((listenerHandle) => {
    if (removed) {
      listenerHandle.remove();
    } else {
      handle = listenerHandle;
    }
  }).catch((err) => {
    console.warn("Android back listener registration failed:", err);
  });
  return () => {
    removed = true;
    if (handle) {
      handle.remove().catch(() => {
      });
    }
  };
}
async function exitAndroidApp() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.exitApp();
    return true;
  } catch {
    return false;
  }
}
async function syncAndroidSystemBars({ isDark = false, backgroundColor = "" } = {}) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.setSystemBars({
      isDark: Boolean(isDark),
      backgroundColor: String(backgroundColor || "")
    });
    return true;
  } catch {
    return false;
  }
}
async function applyKeepScreenAwakeState() {
  const shouldKeepAwake = wakeLockHolders.size > 0;
  if (isAndroidWidgetAvailable()) {
    try {
      await DayboardWidget.setKeepScreenOn({ enabled: shouldKeepAwake });
    } catch {
    }
    return;
  }
  if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
  try {
    if (shouldKeepAwake) {
      if (!webWakeLockSentinel || webWakeLockSentinel.released) {
        webWakeLockSentinel = await navigator.wakeLock.request("screen");
      }
    } else if (webWakeLockSentinel) {
      await webWakeLockSentinel.release();
      webWakeLockSentinel = null;
    }
  } catch {
  }
}
function setKeepScreenAwake(holderId, enabled) {
  if (!holderId) return;
  if (enabled) {
    wakeLockHolders.add(holderId);
  } else {
    wakeLockHolders.delete(holderId);
  }
  applyKeepScreenAwakeState();
}
async function triggerHaptic(style = "light") {
  if (isAndroidWidgetAvailable()) {
    try {
      await DayboardWidget.haptic({ style });
      return true;
    } catch {
      return false;
    }
  }
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      if (style === "success") navigator.vibrate([12, 36, 18]);
      else if (style === "medium") navigator.vibrate(16);
      else navigator.vibrate(8);
      return true;
    }
  } catch {
  }
  return false;
}
async function triggerNativeVibration(durationMs) {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.vibrate({ durationMs: Math.max(0, Math.round(Number(durationMs) || 0)) });
    return true;
  } catch (err) {
    console.warn("Android native vibration failed:", err);
    return false;
  }
}
async function stopNativeVibration() {
  if (!isAndroidWidgetAvailable()) return false;
  try {
    await DayboardWidget.stopVibrate();
    return true;
  } catch {
    return false;
  }
}
async function checkNativeNotificationPermission() {
  if (!isAndroidWidgetAvailable()) return "unsupported";
  try {
    const res = await DayboardWidget.checkNotificationPermission();
    return (res == null ? void 0 : res.status) || "default";
  } catch {
    return "default";
  }
}
async function requestNativeNotificationPermission() {
  if (!isAndroidWidgetAvailable()) return "unsupported";
  try {
    const res = await DayboardWidget.requestNotificationPermission();
    return (res == null ? void 0 : res.status) || "denied";
  } catch {
    return "denied";
  }
}
async function scheduleNativeNotification({
  id,
  title,
  body = "",
  triggerAtMs,
  channelId = "dayboard_reminders",
  action = "open",
  tab = "",
  taskId = "",
  vibrationMs = 0,
  soundEnabled = true
}) {
  if (!isAndroidWidgetAvailable() || !id || !triggerAtMs) return false;
  try {
    await DayboardWidget.scheduleNotification({
      id: String(id),
      title: String(title || "Dayboard"),
      body: String(body || ""),
      triggerAtMs: Math.round(Number(triggerAtMs)),
      channelId: String(channelId),
      action: String(action || "open"),
      tab: String(tab || ""),
      taskId: String(taskId || ""),
      vibrationMs: Math.max(0, Math.round(Number(vibrationMs) || 0)),
      soundEnabled: Boolean(soundEnabled)
    });
    return true;
  } catch (err) {
    console.warn("Android scheduleNotification failed:", err);
    return false;
  }
}
async function cancelNativeNotification(id) {
  if (!isAndroidWidgetAvailable() || !id) return false;
  try {
    await DayboardWidget.cancelNotification({ id: String(id) });
    return true;
  } catch {
    return false;
  }
}
async function syncNativeNotifications(prefix, items) {
  if (!isAndroidWidgetAvailable() || !prefix) return false;
  try {
    await DayboardWidget.syncNotifications({
      prefix: String(prefix),
      itemsJson: JSON.stringify(Array.isArray(items) ? items : [])
    });
    return true;
  } catch (err) {
    console.warn("Android syncNotifications failed:", err);
    return false;
  }
}
const REST_PRESETS_SEC = [60, 90, 120, 180];
const BAR_WEIGHT_OPTIONS_KG = [20, 15, 10, 0];
const REST_CUE_STORAGE_KEY = "dayboard_rest_cue_prefs_v1";
const REST_NOTIF_ID = "rest_timer";
const WORKOUT_DRAFT_PREFIX = "dayboard_workout_draft_v1_";
const getWorkoutDraftKey = (taskId, dateStr) => `${WORKOUT_DRAFT_PREFIX}${taskId || "unknown"}_${dateStr || "today"}`;
const loadWorkoutDraft = (taskId, dateStr) => {
  if (!taskId) return null;
  try {
    const raw = localStorage.getItem(getWorkoutDraftKey(taskId, dateStr));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed == null ? void 0 : parsed.sets) || parsed.sets.length === 0) return null;
    return parsed.sets.map((s) => ({
      weight: (s == null ? void 0 : s.weight) ?? "",
      reps: (s == null ? void 0 : s.reps) ?? "",
      done: Boolean(s == null ? void 0 : s.done),
      warmup: Boolean(s == null ? void 0 : s.warmup)
    }));
  } catch {
    return null;
  }
};
const saveWorkoutDraft = (taskId, dateStr, sets) => {
  if (!taskId || !Array.isArray(sets)) return;
  try {
    localStorage.setItem(
      getWorkoutDraftKey(taskId, dateStr),
      JSON.stringify({ updatedAt: Date.now(), sets })
    );
  } catch {
  }
};
const clearWorkoutDraft = (taskId, dateStr) => {
  if (!taskId) return;
  try {
    localStorage.removeItem(getWorkoutDraftKey(taskId, dateStr));
  } catch {
  }
};
const SOUND_DURATION_OPTIONS = [
  { label: "Off", sec: 0 },
  { label: "0.5s", sec: 0.5 },
  { label: "1.5s", sec: 1.5 },
  { label: "3s", sec: 3 },
  { label: "5s", sec: 5 }
];
const VIBRATION_DURATION_OPTIONS = [
  { label: "Off", sec: 0 },
  { label: "0.5s", sec: 0.5 },
  { label: "1s", sec: 1 },
  { label: "2s", sec: 2 },
  { label: "3s", sec: 3 },
  { label: "5s", sec: 5 }
];
const DEFAULT_REST_CUE_PREFS = {
  soundDurationSec: 1.5,
  vibrationDurationSec: 1.5,
  autoStartRest: true,
  defaultRestSec: 90,
  keepScreenAwake: true
};
const clampCueSeconds = (value, fallback) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(10, Math.round(num * 10) / 10));
};
const loadRestCuePrefs = () => {
  try {
    const raw = localStorage.getItem(REST_CUE_STORAGE_KEY);
    if (!raw) return DEFAULT_REST_CUE_PREFS;
    const parsed = JSON.parse(raw);
    const savedDefault = Number(parsed == null ? void 0 : parsed.defaultRestSec);
    return {
      soundDurationSec: clampCueSeconds(parsed == null ? void 0 : parsed.soundDurationSec, DEFAULT_REST_CUE_PREFS.soundDurationSec),
      vibrationDurationSec: clampCueSeconds(
        parsed == null ? void 0 : parsed.vibrationDurationSec,
        DEFAULT_REST_CUE_PREFS.vibrationDurationSec
      ),
      autoStartRest: typeof (parsed == null ? void 0 : parsed.autoStartRest) === "boolean" ? parsed.autoStartRest : DEFAULT_REST_CUE_PREFS.autoStartRest,
      defaultRestSec: Number.isFinite(savedDefault) && savedDefault >= 15 && savedDefault <= 600 ? Math.round(savedDefault) : DEFAULT_REST_CUE_PREFS.defaultRestSec,
      keepScreenAwake: typeof (parsed == null ? void 0 : parsed.keepScreenAwake) === "boolean" ? parsed.keepScreenAwake : DEFAULT_REST_CUE_PREFS.keepScreenAwake
    };
  } catch {
    return DEFAULT_REST_CUE_PREFS;
  }
};
const saveRestCuePrefs = (prefs) => {
  try {
    localStorage.setItem(REST_CUE_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
  }
};
const formatTimer = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};
const formatSetsSummary = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return "";
  return setsData.map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ""}${s.reps}r`).join(" · ");
};
const buildWebVibrationPattern = (durationMs) => {
  const safeMs = Math.max(0, Math.round(durationMs));
  if (safeMs <= 0) return [];
  if (safeMs <= 500) return [safeMs];
  const pattern = [];
  let remaining = safeMs;
  while (remaining > 0) {
    const onMs = Math.min(320, remaining);
    pattern.push(onMs);
    remaining -= onMs;
    if (remaining > 0) {
      const offMs = Math.min(140, remaining);
      pattern.push(offMs);
      remaining -= offMs;
    }
  }
  return pattern;
};
let activeCueAudioCtx = null;
let activeCueCleanupTimer = null;
const unlockRestAudio = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!activeCueAudioCtx || activeCueAudioCtx.state === "closed") {
      activeCueAudioCtx = new AudioCtx();
    }
    if (activeCueAudioCtx.state === "suspended") {
      activeCueAudioCtx.resume().catch(() => {
      });
    }
  } catch {
  }
};
const stopRestCompleteCue = () => {
  if (activeCueCleanupTimer) {
    window.clearTimeout(activeCueCleanupTimer);
    activeCueCleanupTimer = null;
  }
  if (activeCueAudioCtx && activeCueAudioCtx.state !== "closed") {
    activeCueAudioCtx.close().catch(() => {
    });
    activeCueAudioCtx = null;
  }
  stopNativeVibration();
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(0);
    }
  } catch {
  }
};
const playRestCompleteCue = (prefs = DEFAULT_REST_CUE_PREFS, onDone = null) => {
  stopRestCompleteCue();
  const soundSec = clampCueSeconds(prefs == null ? void 0 : prefs.soundDurationSec, DEFAULT_REST_CUE_PREFS.soundDurationSec);
  const vibSec = clampCueSeconds(
    prefs == null ? void 0 : prefs.vibrationDurationSec,
    DEFAULT_REST_CUE_PREFS.vibrationDurationSec
  );
  if (vibSec > 0) {
    const vibMs = Math.round(vibSec * 1e3);
    if (isAndroidWidgetAvailable()) {
      triggerNativeVibration(vibMs);
    } else {
      try {
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate(buildWebVibrationPattern(vibMs));
        }
      } catch {
      }
    }
  }
  if (soundSec > 0) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        activeCueAudioCtx = ctx;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
        const scheduleTone = (startOffset, toneDur, freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(1e-3, ctx.currentTime + startOffset);
          gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + startOffset + 0.02);
          gain.gain.exponentialRampToValueAtTime(
            1e-3,
            ctx.currentTime + startOffset + Math.max(0.08, toneDur)
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + startOffset);
          osc.stop(ctx.currentTime + startOffset + Math.max(0.1, toneDur + 0.02));
        };
        let cursor = 0;
        let step = 0;
        while (cursor < soundSec) {
          const remaining = soundSec - cursor;
          const noteDur = Math.min(0.22, remaining);
          const freq = step % 2 === 0 ? 660 : 880;
          scheduleTone(cursor, noteDur, freq);
          cursor += step % 2 === 0 ? 0.24 : 0.42;
          step += 1;
        }
      }
    } catch {
    }
  }
  const totalWaitMs = Math.max(soundSec, vibSec) * 1e3 + 250;
  activeCueCleanupTimer = window.setTimeout(() => {
    if (activeCueAudioCtx && activeCueAudioCtx.state !== "closed") {
      activeCueAudioCtx.close().catch(() => {
      });
      activeCueAudioCtx = null;
    }
    activeCueCleanupTimer = null;
    if (typeof onDone === "function") onDone();
  }, totalWaitMs);
};
const WorkoutMetricChart = ({ data, metric, title, unitLabel, tooltipSuffix, color }) => {
  const width = 600;
  const height = 250;
  const padding = { top: 20, right: 20, bottom: 40, left: 54 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...data.map((point) => point[metric] || 0), 1);
  const xStep = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth;
  const points = data.map((point, index) => {
    const x = data.length > 1 ? padding.left + index * xStep : padding.left + chartWidth / 2;
    const val = point[metric] || 0;
    const y = padding.top + chartHeight - val / maxValue * chartHeight;
    return { ...point, value: val, x, y };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = points.length > 1 ? `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z` : "";
  const peakValue = data.length > 0 ? Math.max(...data.map((point) => point[metric] || 0)) : 0;
  const labelStride = points.length > 8 ? Math.ceil(points.length / 7) : 1;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 rounded-2xl border border-line bg-mist/30 p-4 sm:p-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display font-bold text-base text-ink m-0", children: title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono uppercase tracking-wider text-ink-faint", children: "Per day" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block font-display font-extrabold text-2xl sm:text-3xl leading-none", style: { color }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(CountUp, { value: Math.round(peakValue) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[10.5px] font-mono text-ink-faint uppercase tracking-wide mt-1", children: unitLabel })
      ] })
    ] }),
    data.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-48 flex items-center justify-center text-sm text-ink-faint", children: "No logged data yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "svg",
      {
        viewBox: `0 0 ${width} ${height}`,
        className: "w-full h-auto",
        role: "img",
        "aria-label": `${title} per day`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: `${metric}-area`, x1: "0", x2: "0", y1: "0", y2: "1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: color, stopOpacity: "0.25" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: color, stopOpacity: "0" })
          ] }) }),
          [0, 0.5, 1].map((ratio) => {
            const y = padding.top + chartHeight * ratio;
            return /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: padding.left, x2: width - padding.right, y1: y, y2: y, stroke: "#E2E8F0", strokeWidth: "1" }, ratio);
          }),
          areaPath && /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: areaPath, fill: `url(#${metric}-area)`, className: "chart-area-fade" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: linePath, pathLength: "1", fill: "none", stroke: color, strokeWidth: "3.5", strokeLinecap: "round", strokeLinejoin: "round", className: "chart-line-draw" }),
          points.map((point, idx) => {
            const showXLabel = idx === 0 || idx === points.length - 1 || idx % labelStride === 0;
            const labelText = `${point.value}${tooltipSuffix}`;
            const tipWidth = Math.max(48, labelText.length * 8.5 + 14);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "group cursor-pointer", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: point.x, cy: point.y, r: "6", fill: "#FFFFFF", stroke: color, strokeWidth: "3", className: "chart-point transition-transform duration-150 group-hover:scale-125" }),
              showXLabel && /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: point.x, y: height - 12, textAnchor: "middle", fill: "#475569", fontSize: "13", fontWeight: "600", children: point.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { className: "opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: point.x - tipWidth / 2, y: Math.max(4, point.y - 34), width: tipWidth, height: "24", rx: "7", fill: color }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: point.x, y: Math.max(20, point.y - 18), textAnchor: "middle", fill: "#FFFFFF", fontSize: "12.5", fontWeight: "700", children: labelText })
              ] })
            ] }, point.date);
          }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: padding.left - 10, y: padding.top + 5, textAnchor: "end", fill: "#64748B", fontSize: "12.5", fontWeight: "600", children: Math.round(maxValue) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x: padding.left - 10, y: padding.top + chartHeight + 5, textAnchor: "end", fill: "#64748B", fontSize: "12.5", fontWeight: "600", children: "0" })
        ]
      }
    )
  ] });
};
function ExerciseHistoryModal({ exerciseName, logs, onClose }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    ModalShell,
    {
      isOpen: Boolean(exerciseName),
      onClose,
      ariaLabel: `${exerciseName} history`,
      maxWidthClass: "max-w-lg",
      cardClassName: "max-h-[85vh] overflow-y-auto",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center pb-3 mb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-teal font-bold", children: "Performance Logs" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-bold text-xl text-ink m-0", children: [
              exerciseName,
              " History"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: onClose,
              className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold active:scale-95 transition",
              "aria-label": "Close history modal",
              children: "✕"
            }
          )
        ] }),
        logs.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-ink-faint text-sm", children: "No completed history logs recorded for this exercise yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-3", children: logs.map((log, idx) => {
          var _a;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/50 border border-line rounded-2xl p-4 font-mono text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-between items-center mb-2 pb-1.5 border-b border-line text-teal-dark font-bold", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "📅 Date: ",
              log.date
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-1 text-ink", children: (_a = log.setsData) == null ? void 0 : _a.map((set, sIdx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between bg-paper px-3 py-1.5 rounded-xl border border-line/60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "Set ",
                sIdx + 1
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                set.weight ? `${set.weight} kg × ` : "",
                set.reps,
                " reps"
              ] })
            ] }, sIdx)) })
          ] }, `${log.id || idx}-${log.date}-${idx}`);
        }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-4 mt-4 border-t border-line text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition active:scale-95",
            children: "Close"
          }
        ) })
      ]
    }
  );
}
function WorkoutAnalysisModal({ task, analysis, onClose }) {
  var _a, _b, _c, _d, _e, _f;
  const dailyPoints = (analysis == null ? void 0 : analysis.dailyPoints) || [];
  const hasWeighted = Boolean(analysis == null ? void 0 : analysis.hasWeightedData);
  const prs = (analysis == null ? void 0 : analysis.prs) || {};
  const latest = (analysis == null ? void 0 : analysis.latestSession) || null;
  const previous = (analysis == null ? void 0 : analysis.previousSession) || null;
  const progressBadge = reactExports.useMemo(() => {
    if (!latest || !previous) return null;
    if (hasWeighted) {
      const volDiff = Math.round(latest.volume - previous.volume);
      if (volDiff === 0) return { text: "Matched prev volume", tone: "bg-mist text-ink-soft border-line" };
      return volDiff > 0 ? { text: `+${volDiff.toLocaleString()} kg vol vs last`, tone: "bg-emerald-50 text-emerald-700 border-emerald-200" } : { text: `${volDiff.toLocaleString()} kg vol vs last`, tone: "bg-amber-soft text-amber-dark border-amber/30" };
    }
    const repsDiff = latest.reps - previous.reps;
    if (repsDiff === 0) return { text: "Matched prev reps", tone: "bg-mist text-ink-soft border-line" };
    return repsDiff > 0 ? { text: `+${repsDiff} reps vs last`, tone: "bg-emerald-50 text-emerald-700 border-emerald-200" } : { text: `${repsDiff} reps vs last`, tone: "bg-amber-soft text-amber-dark border-amber/30" };
  }, [latest, previous, hasWeighted]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ModalShell,
    {
      isOpen: Boolean(task),
      onClose,
      ariaLabel: task ? `${task.content} analysis` : "Workout analysis",
      maxWidthClass: "max-w-5xl",
      cardClassName: "sm:p-9 max-h-[90vh] overflow-y-auto",
      children: task && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-4 pb-5 mb-5 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs uppercase tracking-widest text-teal font-bold", children: "Workout Analysis" }),
              progressBadge && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${progressBadge.tone}`, children: progressBadge.text })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-2xl sm:text-3xl text-ink m-0 mt-0.5 truncate", children: task.content }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-ink-soft mt-1", children: [
              (analysis == null ? void 0 : analysis.totalSessions) || 0,
              " logged ",
              (analysis == null ? void 0 : analysis.totalSessions) === 1 ? "session" : "sessions",
              " across",
              " ",
              (analysis == null ? void 0 : analysis.totalDays) || 0,
              " ",
              (analysis == null ? void 0 : analysis.totalDays) === 1 ? "day" : "days"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: onClose,
              className: "w-9 h-9 rounded-full bg-mist text-ink-faint hover:text-ink hover:bg-line flex items-center justify-center font-bold active:scale-90 transition-all flex-none",
              "aria-label": "Close workout analysis",
              children: "✕"
            }
          )
        ] }),
        dailyPoints.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6", children: hasWeighted ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-teal/25 bg-teal-soft/35 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-teal-dark font-bold block", children: "🏆 Best Lift PR" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.bestWeight ? `${prs.bestWeight.value} kg` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_a = prs.bestWeight) == null ? void 0 : _a.date) || "No record" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-violet/25 bg-violet-soft/45 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-violet font-bold block", children: "⚡ Est. 1RM PR" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.best1RM ? `${prs.best1RM.value} kg` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_b = prs.best1RM) == null ? void 0 : _b.date) || "Epley formula" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-amber/30 bg-amber-soft/50 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-amber-dark font-bold block", children: "🔥 Best Day Volume" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.bestVolume ? `${Math.round(prs.bestVolume.value).toLocaleString()} kg` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_c = prs.bestVolume) == null ? void 0 : _c.date) || "Weight × reps" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold block", children: "💪 Best Day Reps" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.bestReps ? `${prs.bestReps.value}` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_d = prs.bestReps) == null ? void 0 : _d.date) || "Total reps" })
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-violet/25 bg-violet-soft/45 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-violet font-bold block", children: "🏆 Best Day Reps" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.bestReps ? `${prs.bestReps.value}` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_e = prs.bestReps) == null ? void 0 : _e.date) || "Total reps" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-teal/25 bg-teal-soft/35 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-teal-dark font-bold block", children: "⚡ Best Single Set" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: prs.bestSetReps ? `${prs.bestSetReps.value} reps` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: ((_f = prs.bestSetReps) == null ? void 0 : _f.date) || "Max set" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-amber/30 bg-amber-soft/50 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-amber-dark font-bold block", children: "📅 Latest Session" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: latest ? `${latest.reps} reps` : "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: (latest == null ? void 0 : latest.date) || "—" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold block", children: "✓ Total Sessions" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-extrabold text-2xl text-ink block mt-1", children: (analysis == null ? void 0 : analysis.totalSessions) || 0 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] text-ink-faint", children: "Bodyweight exercise" })
          ] })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-5", children: hasWeighted ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "weight",
              title: "Max weight",
              unitLabel: "kg peak",
              tooltipSuffix: "kg",
              color: "#14B8A6"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "est1RM",
              title: "Estimated 1RM",
              unitLabel: "kg est. 1RM",
              tooltipSuffix: "kg",
              color: "#8B5CF6"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "volume",
              title: "Total volume",
              unitLabel: "kg total vol",
              tooltipSuffix: "kg",
              color: "#F2A93B"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "reps",
              title: "Total reps",
              unitLabel: "reps peak",
              tooltipSuffix: "r",
              color: "#6C5CE7"
            }
          )
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "reps",
              title: "Total reps",
              unitLabel: "reps peak",
              tooltipSuffix: "r",
              color: "#6C5CE7"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            WorkoutMetricChart,
            {
              data: dailyPoints,
              metric: "bestSetReps",
              title: "Best single set",
              unitLabel: "max reps / set",
              tooltipSuffix: "r",
              color: "#14B8A6"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end pt-5 mt-5 border-t border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            onClick: onClose,
            className: "px-5 py-2.5 bg-mist text-ink font-semibold text-sm rounded-xl hover:bg-line transition active:scale-95",
            children: "Close"
          }
        ) })
      ] })
    }
  );
}
function WorkoutLogModal({
  task,
  logDate = null,
  isEditing = false,
  lastSessionLog = null,
  exerciseAnalysis = null,
  nextExerciseTask = null,
  draftRestored = false,
  workoutSets,
  setWorkoutSets,
  onSubmit,
  onSaveAndNext = null,
  onDeleteLog,
  onClose
}) {
  const isBodyweight = ((task == null ? void 0 : task.workoutType) || "bodyweight") === "bodyweight";
  const hasAnyWeightValue = workoutSets.some((s) => String(s.weight ?? "").trim() !== "");
  const [showAddedWeight, setShowAddedWeight] = reactExports.useState(!isBodyweight || hasAnyWeightValue);
  const [showPlateCalc, setShowPlateCalc] = reactExports.useState(false);
  const [plateBarKg, setPlateBarKg] = reactExports.useState(20);
  const [plateTargetInput, setPlateTargetInput] = reactExports.useState("");
  const [restCuePrefs, setRestCuePrefs] = reactExports.useState(loadRestCuePrefs);
  const [restDuration, setRestDuration] = reactExports.useState(() => loadRestCuePrefs().defaultRestSec || 90);
  const [restRemaining, setRestRemaining] = reactExports.useState(0);
  const [restRunning, setRestRunning] = reactExports.useState(false);
  const [restCompleted, setRestCompleted] = reactExports.useState(false);
  const [restEpoch, setRestEpoch] = reactExports.useState(0);
  const [showCueSettings, setShowCueSettings] = reactExports.useState(false);
  const [isTestingCue, setIsTestingCue] = reactExports.useState(false);
  const timerRef = reactExports.useRef(null);
  const endsAtMsRef = reactExports.useRef(0);
  const restCuePrefsRef = reactExports.useRef(restCuePrefs);
  restCuePrefsRef.current = restCuePrefs;
  const updateRestCuePrefs = (patch) => {
    setRestCuePrefs((prev) => {
      const next = { ...prev, ...patch };
      saveRestCuePrefs(next);
      return next;
    });
  };
  reactExports.useEffect(() => {
    const active = Boolean(task) && Boolean(restCuePrefs.keepScreenAwake);
    setKeepScreenAwake("workout", active);
    return () => setKeepScreenAwake("workout", false);
  }, [task, restCuePrefs.keepScreenAwake]);
  reactExports.useEffect(() => {
    if (!task) {
      stopRestCompleteCue();
      cancelNativeNotification(REST_NOTIF_ID);
      setIsTestingCue(false);
      setRestRunning(false);
      setRestRemaining(0);
      setRestCompleted(false);
      return;
    }
    const bw = (task.workoutType || "bodyweight") === "bodyweight";
    const anyW = workoutSets.some((s) => String(s.weight ?? "").trim() !== "");
    setShowAddedWeight(!bw || anyW);
  }, [task == null ? void 0 : task.id, isEditing]);
  reactExports.useEffect(
    () => () => {
      stopRestCompleteCue();
      cancelNativeNotification(REST_NOTIF_ID);
      setKeepScreenAwake("workout", false);
    },
    []
  );
  const restRemainingRef = reactExports.useRef(restRemaining);
  restRemainingRef.current = restRemaining;
  const scheduleBackgroundRestAlarm = (targetEndsAtMs) => {
    if (!isAndroidWidgetAvailable() || targetEndsAtMs <= Date.now() + 500) return;
    const prefs = restCuePrefsRef.current;
    scheduleNativeNotification({
      id: REST_NOTIF_ID,
      title: "⏱ Rest complete!",
      body: (task == null ? void 0 : task.content) ? `Time for your next set of ${task.content}` : "Time for your next set",
      triggerAtMs: targetEndsAtMs + 250,
      channelId: "dayboard_rest_timer",
      action: "open",
      tab: "workout",
      taskId: (task == null ? void 0 : task.id) || "",
      vibrationMs: Math.round(((prefs == null ? void 0 : prefs.vibrationDurationSec) || 0) * 1e3),
      soundEnabled: ((prefs == null ? void 0 : prefs.soundDurationSec) || 0) > 0
    });
  };
  reactExports.useEffect(() => {
    if (!restRunning) {
      window.clearInterval(timerRef.current);
      cancelNativeNotification(REST_NOTIF_ID);
      return;
    }
    const endsAtMs = Date.now() + restRemainingRef.current * 1e3;
    endsAtMsRef.current = endsAtMs;
    scheduleBackgroundRestAlarm(endsAtMs);
    const tick = () => {
      const nowMs = Date.now();
      const left = Math.ceil((endsAtMsRef.current - nowMs) / 1e3);
      if (left <= 0) {
        window.clearInterval(timerRef.current);
        cancelNativeNotification(REST_NOTIF_ID);
        setRestRemaining(0);
        setRestRunning(false);
        setRestCompleted(true);
        const alreadyFiredInBackground = isAndroidWidgetAvailable() && nowMs - endsAtMsRef.current > 2e3;
        if (!alreadyFiredInBackground) {
          playRestCompleteCue(restCuePrefsRef.current);
        }
        return;
      }
      setRestRemaining(left);
    };
    timerRef.current = window.setInterval(tick, 1e3);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timerRef.current);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [restRunning, restEpoch]);
  const startRestTimer = (seconds) => {
    stopRestCompleteCue();
    setIsTestingCue(false);
    unlockRestAudio();
    triggerHaptic("light");
    updateRestCuePrefs({ defaultRestSec: seconds });
    setRestDuration(seconds);
    setRestRemaining(seconds);
    restRemainingRef.current = seconds;
    setRestCompleted(false);
    setRestRunning(true);
    setRestEpoch((e) => e + 1);
  };
  const adjustRestTimer = (deltaSec) => {
    triggerHaptic("light");
    const baseRemaining = restRunning ? Math.max(0, Math.ceil((endsAtMsRef.current - Date.now()) / 1e3)) : restRemaining;
    const nextRemaining = Math.max(5, Math.min(600, baseRemaining + deltaSec));
    restRemainingRef.current = nextRemaining;
    setRestRemaining(nextRemaining);
    setRestDuration((prev) => Math.max(prev, nextRemaining));
    setRestCompleted(false);
    if (restRunning) {
      const nextEndsAt = Date.now() + nextRemaining * 1e3;
      endsAtMsRef.current = nextEndsAt;
      scheduleBackgroundRestAlarm(nextEndsAt);
    }
  };
  const resetRestTimer = () => {
    stopRestCompleteCue();
    cancelNativeNotification(REST_NOTIF_ID);
    setIsTestingCue(false);
    setRestRunning(false);
    setRestRemaining(0);
    setRestCompleted(false);
  };
  const handleToggleTestCue = () => {
    if (isTestingCue) {
      stopRestCompleteCue();
      setIsTestingCue(false);
      return;
    }
    unlockRestAudio();
    setIsTestingCue(true);
    playRestCompleteCue(restCuePrefs, () => setIsTestingCue(false));
  };
  reactExports.useEffect(() => {
    if (!task || isEditing) return;
    const hasMeaningfulInput = workoutSets.some(
      (s) => (s == null ? void 0 : s.done) || (s == null ? void 0 : s.warmup) || String((s == null ? void 0 : s.reps) ?? "").trim() !== "" || String((s == null ? void 0 : s.weight) ?? "").trim() !== ""
    );
    if (hasMeaningfulInput) {
      saveWorkoutDraft(task.id, logDate, workoutSets);
    }
  }, [task, logDate, isEditing, workoutSets]);
  const handleAddSet = () => {
    triggerHaptic("light");
    const prev = workoutSets[workoutSets.length - 1];
    setWorkoutSets((sets) => [
      ...sets,
      { weight: (prev == null ? void 0 : prev.weight) ?? "", reps: (prev == null ? void 0 : prev.reps) ?? "", done: false, warmup: false }
    ]);
  };
  const handleCopyLastSession = () => {
    var _a;
    if (!((_a = lastSessionLog == null ? void 0 : lastSessionLog.setsData) == null ? void 0 : _a.length)) return;
    triggerHaptic("light");
    const copied = lastSessionLog.setsData.map((s) => ({
      weight: s.weight ?? "",
      reps: s.reps ?? "",
      done: false,
      warmup: Boolean(s.warmup)
    }));
    setWorkoutSets(copied);
    if (copied.some((s) => String(s.weight ?? "").trim() !== "")) {
      setShowAddedWeight(true);
    }
  };
  const handleClearSets = () => {
    triggerHaptic("light");
    if (task && !isEditing) {
      clearWorkoutDraft(task.id, logDate);
    }
    setWorkoutSets([{ weight: "", reps: "", done: false, warmup: false }]);
  };
  const handleStepReps = (sIdx, delta) => {
    triggerHaptic("light");
    setWorkoutSets(
      (prev) => prev.map((item, idx) => {
        if (idx !== sIdx) return item;
        const current = parseInt(item.reps, 10);
        const base = Number.isFinite(current) ? current : 0;
        const next = Math.max(1, base + delta);
        return { ...item, reps: String(next) };
      })
    );
  };
  const handleStepWeight = (sIdx, direction) => {
    triggerHaptic("light");
    setWorkoutSets(
      (prev) => prev.map((item, idx) => {
        if (idx !== sIdx) return item;
        const current = parseFloat(item.weight);
        const base = Number.isFinite(current) ? current : 0;
        const step = base >= 20 || base === 0 && !isBodyweight ? 2.5 : 1;
        const next = Math.max(0, Math.round((base + direction * step) * 10) / 10);
        return { ...item, weight: next === 0 ? "" : String(next) };
      })
    );
  };
  const handleToggleSetDone = (sIdx) => {
    var _a;
    const wasDone = Boolean((_a = workoutSets[sIdx]) == null ? void 0 : _a.done);
    const nextDone = !wasDone;
    triggerHaptic(nextDone ? "success" : "light");
    setWorkoutSets(
      (prev) => prev.map((item, idx) => idx === sIdx ? { ...item, done: nextDone } : item)
    );
    if (nextDone && restCuePrefsRef.current.autoStartRest) {
      startRestTimer(restCuePrefsRef.current.defaultRestSec || 90);
    }
  };
  const handleToggleWarmup = (sIdx) => {
    triggerHaptic("light");
    setWorkoutSets(
      (prev) => prev.map((item, idx) => idx === sIdx ? { ...item, warmup: !item.warmup } : item)
    );
  };
  const handleApplyPrevSet = (sIdx, prevSet) => {
    if (!prevSet) return;
    triggerHaptic("light");
    setWorkoutSets(
      (prev) => prev.map(
        (item, idx) => idx === sIdx ? { ...item, weight: prevSet.weight ?? "", reps: prevSet.reps ?? "" } : item
      )
    );
    if (String(prevSet.weight ?? "").trim() !== "") {
      setShowAddedWeight(true);
    }
  };
  const liveProgress = reactExports.useMemo(
    () => evaluateLiveSetProgress(workoutSets, exerciseAnalysis, lastSessionLog),
    [workoutSets, exerciseAnalysis, lastSessionLog]
  );
  const overloadHint = reactExports.useMemo(
    () => !isEditing ? getNextOverloadSuggestion(lastSessionLog, isBodyweight) : "",
    [isEditing, lastSessionLog, isBodyweight]
  );
  const effectivePlateTarget = reactExports.useMemo(() => {
    const manual = parseFloat(plateTargetInput);
    if (Number.isFinite(manual) && manual > 0) return manual;
    if (liveProgress.maxWeight > 0) return liveProgress.maxWeight;
    return 60;
  }, [plateTargetInput, liveProgress.maxWeight]);
  const plateBreakdown = reactExports.useMemo(
    () => calculatePlateBreakdown(effectivePlateTarget, plateBarKg),
    [effectivePlateTarget, plateBarKg]
  );
  const restProgressPct = restDuration > 0 && restRemaining > 0 ? Math.min(100, Math.round((restDuration - restRemaining) / restDuration * 100)) : restCompleted ? 100 : 0;
  let workingCounter = 0;
  const setLabels = workoutSets.map((s) => {
    if (s == null ? void 0 : s.warmup) return "W";
    workingCounter += 1;
    return `Set ${workingCounter}`;
  });
  const hasLiveBadges = liveProgress.isNewWeightPR || liveProgress.isNew1RMPR || liveProgress.isNewRepsPR || liveProgress.volumeDelta !== null && liveProgress.volumeDelta !== 0 || liveProgress.repsDelta !== null && liveProgress.repsDelta !== 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    ModalShell,
    {
      isOpen: Boolean(task),
      onClose,
      ariaLabel: isEditing ? "Edit workout log" : "Log workout sets",
      maxWidthClass: "max-w-lg",
      cardClassName: "max-h-[92vh] overflow-y-auto",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10px] uppercase tracking-widest text-teal font-bold block", children: [
                logDate ? `Workout · ${logDate}` : "Workout",
                " · ",
                isBodyweight ? "Bodyweight" : "Weighted"
              ] }),
              draftRestored && !isEditing && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-amber-soft border border-amber/30 px-2 py-0.5 text-[9.5px] font-mono font-bold text-amber-dark", children: "Draft restored" })
            ] }),
            isBodyweight && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowAddedWeight((prev) => !prev),
                className: `rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold border transition ${showAddedWeight ? "bg-teal-soft text-teal-dark border-teal/30" : "bg-mist text-ink-soft border-line hover:text-ink"}`,
                children: showAddedWeight ? "Hide added wt" : "+ Added weight"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-ink m-0 mt-0.5", children: isEditing ? `Edit Log: ${(task == null ? void 0 : task.content) || ""}` : `Log Sets: ${(task == null ? void 0 : task.content) || ""}` }),
          overloadHint ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11.5px] text-teal-dark font-medium mt-1 m-0", children: [
            "🎯 ",
            overloadHint
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint mt-1 m-0", children: "Tap ✓ after each set to check it off and start your rest timer." })
        ] }),
        !isEditing && hasLiveBadges && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex flex-wrap items-center gap-1.5", children: [
          liveProgress.isNewWeightPR && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-amber-soft border border-amber/40 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-amber-dark", children: [
            "🏆 New Weight PR (",
            liveProgress.maxWeight,
            "kg)"
          ] }),
          liveProgress.isNew1RMPR && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-violet-soft border border-violet/30 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-violet", children: [
            "⚡ New Est. 1RM (",
            liveProgress.bestEst1RM,
            "kg)"
          ] }),
          !liveProgress.isNewWeightPR && !liveProgress.isNew1RMPR && liveProgress.isNewRepsPR && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-amber-soft border border-amber/40 px-2.5 py-0.5 text-[10.5px] font-mono font-bold text-amber-dark", children: [
            "🏆 New Reps PR (",
            liveProgress.totalReps,
            "r)"
          ] }),
          liveProgress.volumeDelta !== null && liveProgress.volumeDelta !== 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: `rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${liveProgress.volumeDelta > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-mist text-ink-soft border-line"}`,
              children: [
                liveProgress.volumeDelta > 0 ? "🔥 +" : "",
                liveProgress.volumeDelta.toLocaleString(),
                " kg vs last"
              ]
            }
          ) : liveProgress.repsDelta !== null && liveProgress.repsDelta !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: `rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-bold ${liveProgress.repsDelta > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-mist text-ink-soft border-line"}`,
              children: [
                liveProgress.repsDelta > 0 ? "🔥 +" : "",
                liveProgress.repsDelta,
                " reps vs last"
              ]
            }
          )
        ] }),
        !isEditing && lastSessionLog && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5 rounded-2xl border border-teal/25 bg-teal-soft/30 px-3.5 py-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] font-bold text-teal-dark uppercase tracking-wider", children: [
              "Last time · ",
              lastSessionLog.date
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleCopyLastSession,
                  className: "rounded-lg bg-paper border border-teal/25 px-2 py-0.5 text-[10.5px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition",
                  children: "Copy last"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleClearSets,
                  className: "rounded-lg bg-paper border border-line px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft hover:text-ink transition",
                  children: "Clear"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-mono text-ink-soft m-0 truncate", children: formatSetsSummary(lastSessionLog.setsData) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 rounded-2xl border border-line bg-mist/45 px-3.5 py-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-soft", children: "⏱ Rest" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setShowCueSettings((prev) => !prev),
                  className: `rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${showCueSettings ? "bg-teal-soft text-teal-dark border-teal/35" : "bg-paper text-ink-soft border-line hover:text-ink"}`,
                  title: "Configure rest sound, vibration & auto-start",
                  children: [
                    "🔔 ",
                    restCuePrefs.soundDurationSec === 0 ? "Mute" : `${restCuePrefs.soundDurationSec}s`,
                    " · 📳",
                    " ",
                    restCuePrefs.vibrationDurationSec === 0 ? "Off" : `${restCuePrefs.vibrationDurationSec}s`
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    triggerHaptic("light");
                    updateRestCuePrefs({ keepScreenAwake: !restCuePrefs.keepScreenAwake });
                  },
                  className: `rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${restCuePrefs.keepScreenAwake ? "bg-amber-soft text-amber-dark border-amber/35" : "bg-paper text-ink-faint border-line hover:text-ink"}`,
                  title: "Keep phone screen awake while logging workout",
                  children: [
                    "☀ ",
                    restCuePrefs.keepScreenAwake ? "Awake" : "Sleep OK"
                  ]
                }
              ),
              showAddedWeight && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    triggerHaptic("light");
                    setShowPlateCalc((prev) => !prev);
                  },
                  className: `rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${showPlateCalc ? "bg-violet-soft text-violet border-violet/35" : "bg-paper text-ink-soft border-line hover:text-ink"}`,
                  title: "Barbell plate loading calculator",
                  children: "🏋️ Plates"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1", children: REST_PRESETS_SEC.map((sec) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => startRestTimer(sec),
                className: `rounded-lg px-2 py-1 text-[11px] font-mono font-semibold border transition active:scale-95 ${restRunning && restDuration === sec ? "bg-teal text-white border-teal" : "bg-paper text-ink-soft border-line hover:border-teal/40 hover:text-teal-dark"}`,
                children: [
                  sec,
                  "s"
                ]
              },
              sec
            )) })
          ] }),
          showPlateCalc && showAddedWeight && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 pt-2.5 border-t border-line/70 flex flex-col gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Target kg" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "number",
                    inputMode: "decimal",
                    step: "any",
                    min: "0",
                    value: plateTargetInput,
                    placeholder: String(liveProgress.maxWeight || 60),
                    onChange: (e) => setPlateTargetInput(e.target.value),
                    className: "w-20 rounded-lg border border-line bg-paper px-2 py-0.5 text-xs font-mono text-ink focus:outline-none focus:border-violet"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] text-ink-faint", children: "Bar:" }),
                BAR_WEIGHT_OPTIONS_KG.map((barKg) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setPlateBarKg(barKg),
                    className: `rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${plateBarKg === barKg ? "bg-violet text-white border-violet" : "bg-paper text-ink-soft border-line hover:border-violet/40"}`,
                    children: barKg === 0 ? "None" : `${barKg}kg`
                  },
                  barKg
                ))
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap bg-paper/80 rounded-xl border border-line/70 px-2.5 py-2", children: [
              plateBreakdown.isBarOnly ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-ink-soft", children: plateBarKg > 0 ? `Empty ${plateBarKg}kg bar (no plates needed)` : "Enter target weight > 0" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-mono font-bold text-ink-faint uppercase", children: "Per side:" }),
                plateBreakdown.perSide.map(({ plate, count }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: "rounded-lg bg-violet-soft/80 border border-violet/25 px-2 py-0.5 text-[11px] font-mono font-bold text-violet",
                    children: [
                      plate,
                      "kg",
                      count > 1 ? ` ×${count}` : ""
                    ]
                  },
                  plate
                ))
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10.5px] font-mono text-ink-faint", children: [
                "Total: ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-ink", children: [
                  plateBreakdown.loadedWeight,
                  "kg"
                ] }),
                plateBreakdown.remainder > 0 ? ` (-${plateBreakdown.remainder}kg)` : ""
              ] })
            ] })
          ] }),
          showCueSettings && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 pt-2.5 border-t border-line/70 flex flex-col gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Sound duration" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 flex-wrap", children: SOUND_DURATION_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => updateRestCuePrefs({ soundDurationSec: opt.sec }),
                  className: `rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${restCuePrefs.soundDurationSec === opt.sec ? "bg-teal text-white border-teal" : "bg-paper text-ink-soft border-line hover:border-teal/40"}`,
                  children: opt.label
                },
                opt.sec
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Vibration duration" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 flex-wrap", children: VIBRATION_DURATION_OPTIONS.map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => updateRestCuePrefs({ vibrationDurationSec: opt.sec }),
                  className: `rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-semibold border transition ${restCuePrefs.vibrationDurationSec === opt.sec ? "bg-teal text-white border-teal" : "bg-paper text-ink-soft border-line hover:border-teal/40"}`,
                  children: opt.label
                },
                opt.sec
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-0.5 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 text-[11px] font-semibold text-ink-soft cursor-pointer select-none", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: Boolean(restCuePrefs.autoStartRest),
                    onChange: (e) => {
                      triggerHaptic("light");
                      updateRestCuePrefs({ autoStartRest: e.target.checked });
                    },
                    className: "rounded accent-teal"
                  }
                ),
                "Auto-start (",
                restCuePrefs.defaultRestSec,
                "s) when ticking a set ✓"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleToggleTestCue,
                  disabled: !isTestingCue && restCuePrefs.soundDurationSec === 0 && restCuePrefs.vibrationDurationSec === 0,
                  className: "rounded-lg bg-paper border border-teal/35 px-2.5 py-1 text-[10.5px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition disabled:opacity-40",
                  children: isTestingCue ? "Stop preview" : "Test alert"
                }
              )
            ] })
          ] }),
          (restRemaining > 0 || restCompleted) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 pt-2 border-t border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1.5 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `font-mono text-base font-extrabold ${restCompleted ? "text-emerald-600" : "text-teal-dark"}`,
                  children: restCompleted ? "✓ Rest complete!" : formatTimer(restRemaining)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                !restCompleted && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => adjustRestTimer(-15),
                      className: "rounded-lg bg-paper border border-line px-2 py-1 text-[11px] font-mono font-semibold text-ink-soft hover:text-ink active:scale-95 transition",
                      title: "Subtract 15 seconds",
                      children: "-15s"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => adjustRestTimer(15),
                      className: "rounded-lg bg-paper border border-line px-2 py-1 text-[11px] font-mono font-semibold text-ink-soft hover:text-ink active:scale-95 transition",
                      title: "Add 15 seconds",
                      children: "+15s"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        triggerHaptic("light");
                        setRestRunning((r) => !r);
                      },
                      className: "rounded-lg bg-paper border border-line px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-mist transition",
                      children: restRunning ? "Pause" : "Resume"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: resetRestTimer,
                    className: "rounded-lg bg-paper border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition",
                    children: "Reset"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full rounded-full bg-line/70 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `h-full rounded-full transition-all duration-500 ${restCompleted ? "bg-emerald-500" : "bg-teal"}`,
                style: { width: `${restProgressPct}%` }
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit, className: "flex flex-col gap-2.5", children: [
          workoutSets.map((set, sIdx) => {
            var _a;
            const prevSet = !isEditing ? (_a = lastSessionLog == null ? void 0 : lastSessionLog.setsData) == null ? void 0 : _a[sIdx] : null;
            const isDone = Boolean(set.done);
            const isWarmup = Boolean(set.warmup);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `rounded-2xl border p-2.5 transition-all ${isDone ? "border-emerald-300/80 bg-emerald-50/35" : isWarmup ? "border-amber/35 bg-amber-soft/20" : "border-line/80 bg-mist/30"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleToggleWarmup(sIdx),
                          className: `rounded-lg px-2 py-0.5 text-[10.5px] font-mono font-bold border transition active:scale-95 ${isWarmup ? "bg-amber-soft text-amber-dark border-amber/40" : isDone ? "bg-emerald-600 text-white border-emerald-600" : "bg-paper text-ink-soft border-line hover:border-teal/40"}`,
                          title: "Tap to toggle Warmup (W) vs Working set",
                          children: isWarmup ? "W · Warmup" : setLabels[sIdx]
                        }
                      ),
                      prevSet && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleApplyPrevSet(sIdx, prevSet),
                          className: "text-[10.5px] font-mono text-ink-faint hover:text-teal-dark truncate transition",
                          title: "Tap to fill previous set values",
                          children: [
                            "Prev: ",
                            prevSet.weight ? `${prevSet.weight}kg × ` : "",
                            prevSet.reps,
                            "r"
                          ]
                        }
                      )
                    ] }),
                    workoutSets.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          triggerHaptic("light");
                          setWorkoutSets((prev) => prev.filter((_, i) => i !== sIdx));
                        },
                        className: "text-ink-faint hover:text-coral font-bold text-xs px-1.5 py-0.5 rounded-lg transition flex-none",
                        "aria-label": `Remove set ${sIdx + 1}`,
                        children: "✕"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                    showAddedWeight && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center flex-1 min-w-0 rounded-xl border border-line bg-paper overflow-hidden focus-within:border-teal", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleStepWeight(sIdx, -1),
                          className: "w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition",
                          "aria-label": `Decrease weight for set ${sIdx + 1}`,
                          children: "−"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "number",
                          inputMode: "decimal",
                          step: "any",
                          min: "0",
                          placeholder: "kg",
                          value: set.weight,
                          onChange: (e) => {
                            setWorkoutSets(
                              (prev) => prev.map((item, idx) => idx === sIdx ? { ...item, weight: e.target.value } : item)
                            );
                          },
                          className: "w-full min-w-0 bg-transparent px-1 py-2 text-center font-mono font-semibold text-base sm:text-sm text-ink focus:outline-none"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleStepWeight(sIdx, 1),
                          className: "w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition",
                          "aria-label": `Increase weight for set ${sIdx + 1}`,
                          children: "+"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center flex-1 min-w-0 rounded-xl border border-line bg-paper overflow-hidden focus-within:border-teal", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleStepReps(sIdx, -1),
                          className: "w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition",
                          "aria-label": `Decrease reps for set ${sIdx + 1}`,
                          children: "−"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "number",
                          inputMode: "numeric",
                          min: "1",
                          placeholder: "Reps",
                          value: set.reps,
                          onChange: (e) => {
                            setWorkoutSets(
                              (prev) => prev.map((item, idx) => idx === sIdx ? { ...item, reps: e.target.value } : item)
                            );
                          },
                          className: "w-full min-w-0 bg-transparent px-1 py-2 text-center font-mono font-semibold text-base sm:text-sm text-ink focus:outline-none",
                          required: true
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleStepReps(sIdx, 1),
                          className: "w-8 h-10 flex items-center justify-center text-ink-soft hover:bg-mist active:bg-line font-bold text-base flex-none transition",
                          "aria-label": `Increase reps for set ${sIdx + 1}`,
                          children: "+"
                        }
                      )
                    ] }),
                    !isEditing && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleToggleSetDone(sIdx),
                        "aria-pressed": isDone,
                        "aria-label": isDone ? `Uncheck set ${sIdx + 1}` : `Complete set ${sIdx + 1} and start rest`,
                        title: isDone ? "Set done" : "Mark set done (starts rest timer)",
                        className: `w-10 h-10 rounded-xl border font-bold text-base flex items-center justify-center flex-none transition active:scale-90 ${isDone ? "bg-emerald-500 border-emerald-500 text-white shadow-xs" : "bg-paper border-line text-ink-faint hover:border-teal hover:text-teal"}`,
                        children: "✓"
                      }
                    )
                  ] })
                ]
              },
              sIdx
            );
          }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: handleAddSet,
                className: "text-xs font-semibold text-teal hover:underline py-1 text-left",
                children: "+ Add another set"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[11px] text-ink-faint", children: [
              !isEditing && liveProgress.completedSetsCount > 0 ? `${liveProgress.completedSetsCount}/${liveProgress.totalSetsCount} ✓ · ` : "",
              liveProgress.workingSetsCount,
              " ",
              liveProgress.workingSetsCount === 1 ? "set" : "sets",
              " ·",
              " ",
              liveProgress.totalReps,
              " reps",
              liveProgress.totalVolume > 0 ? ` · ${liveProgress.totalVolume.toLocaleString()} kg` : ""
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-3 border-t border-line mt-1 flex-wrap sm:flex-nowrap", children: [
            isEditing && onDeleteLog && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onDeleteLog,
                className: "px-3.5 py-2.5 bg-coral-soft text-coral hover:bg-coral hover:text-white rounded-xl text-xs font-semibold active:scale-95 transition",
                children: "Delete log"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "px-4 py-2.5 bg-mist text-ink-soft hover:text-ink rounded-xl text-sm font-semibold active:scale-95 transition",
                children: "Cancel"
              }
            ),
            !isEditing && nextExerciseTask && onSaveAndNext ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "flex-1 py-2.5 bg-teal-soft text-teal-dark border border-teal/30 hover:bg-teal/15 rounded-xl text-sm font-semibold active:scale-95 transition",
                  children: "Save"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: (e) => onSaveAndNext(e, nextExerciseTask),
                  className: "flex-[1.3] py-2.5 px-3 bg-teal text-white rounded-xl text-sm font-semibold active:scale-95 transition shadow-xs truncate",
                  title: `Save and jump straight to ${nextExerciseTask.content}`,
                  children: "Save & Next →"
                }
              )
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "submit",
                className: "flex-1 py-2.5 bg-teal text-white rounded-xl text-sm font-semibold active:scale-95 transition",
                children: isEditing ? "Save Changes" : "Save Workout"
              }
            )
          ] })
        ] })
      ]
    }
  );
}
const QUICK_HOUR_PRESETS = [
  { label: "15m", hours: 0.25 },
  { label: "30m", hours: 0.5 },
  { label: "45m", hours: 0.75 },
  { label: "1h", hours: 1 },
  { label: "1.5h", hours: 1.5 },
  { label: "2h", hours: 2 }
];
function HabitLogModal({
  task,
  logDate = "",
  setLogDate,
  loggedHours,
  setLoggedHours,
  markCompleteToday = true,
  setMarkCompleteToday,
  isEditing = false,
  todayStr = "",
  onSubmit,
  onDeleteLog,
  onClose
}) {
  const [unit, setUnit] = reactExports.useState("hours");
  const numericHours = parseFloat(loggedHours) || 0;
  const displayMinutes = numericHours > 0 ? Math.round(numericHours * 60) : "";
  reactExports.useEffect(() => {
    if (!task) setUnit("hours");
  }, [task]);
  const handleMinutesChange = (rawVal) => {
    if (rawVal === "") {
      setLoggedHours("");
      return;
    }
    const mins = parseFloat(rawVal);
    if (!Number.isFinite(mins) || mins < 0) return;
    const hrs = Math.round(mins / 60 * 100) / 100;
    setLoggedHours(String(hrs));
  };
  const isLoggingToday = !todayStr || !logDate || logDate === todayStr;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    ModalShell,
    {
      isOpen: Boolean(task),
      onClose,
      ariaLabel: isEditing ? "Edit skill session" : "Log skill or habit session",
      maxWidthClass: "max-w-md",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-3 pb-3.5 mb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-purple-600 font-bold block", children: isEditing ? "Edit Skill Session" : "Skill / Habit Session" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-ink m-0 truncate", children: (task == null ? void 0 : task.content) || "Log Skill Hours" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none",
              "aria-label": "Close skill log modal",
              children: "✕"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit, className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-xs text-ink-soft uppercase tracking-wider", children: "Quick duration" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex rounded-xl bg-mist p-0.5 border border-line/80 text-[11px] font-semibold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setUnit("hours"),
                  className: `px-2.5 py-1 rounded-lg transition ${unit === "hours" ? "bg-paper text-purple-700 shadow-2xs" : "text-ink-soft"}`,
                  children: "Hours"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setUnit("minutes"),
                  className: `px-2.5 py-1 rounded-lg transition ${unit === "minutes" ? "bg-paper text-purple-700 shadow-2xs" : "text-ink-soft"}`,
                  children: "Minutes"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-6 gap-1.5", children: QUICK_HOUR_PRESETS.map((preset) => {
            const active = Math.abs(numericHours - preset.hours) < 5e-3;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setLoggedHours(String(preset.hours)),
                className: `rounded-xl border py-1.5 text-xs font-mono font-semibold transition active:scale-95 ${active ? "bg-purple-600 text-white border-purple-600" : "bg-mist/60 text-ink-soft border-line hover:border-purple-300 hover:text-purple-700"}`,
                children: preset.label
              },
              preset.label
            );
          }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: unit === "hours" ? "Duration (Hours)" : "Duration (Minutes)" }),
              unit === "hours" ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  inputMode: "decimal",
                  step: "0.05",
                  min: "0.05",
                  placeholder: "e.g. 0.25 or 1.5",
                  value: loggedHours,
                  onChange: (e) => setLoggedHours(e.target.value),
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper",
                  required: true
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  step: "1",
                  min: "1",
                  placeholder: "e.g. 25",
                  value: displayMinutes,
                  onChange: (e) => handleMinutesChange(e.target.value),
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper",
                  required: true
                }
              ),
              numericHours > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mt-1 block font-mono text-[10.5px] text-ink-faint", children: [
                "= ",
                numericHours,
                "h (",
                Math.round(numericHours * 60),
                " min · +",
                Math.round(numericHours * 25),
                " XP)"
              ] })
            ] }),
            setLogDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Session Date" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "date",
                  value: logDate,
                  onChange: (e) => setLogDate(e.target.value),
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-ink focus:outline-none focus:border-purple-500 focus:bg-paper",
                  required: true
                }
              )
            ] })
          ] }),
          !isEditing && isLoggingToday && setMarkCompleteToday && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2.5 rounded-xl border border-line bg-mist/40 px-3.5 py-2.5 text-xs text-ink-soft cursor-pointer", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                checked: markCompleteToday,
                onChange: (e) => setMarkCompleteToday(e.target.checked),
                className: "h-4 w-4 accent-purple-600 rounded"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "Mark skill completed for today",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-faint", children: "(uncheck to log multiple sessions today)" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-3 border-t border-line", children: [
            isEditing && onDeleteLog && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onDeleteLog,
                className: "px-3.5 py-2.5 bg-coral-soft text-coral hover:bg-coral hover:text-white rounded-xl text-xs font-semibold active:scale-95 transition",
                children: "Delete"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold active:scale-95 transition",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "submit",
                className: "flex-1 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 active:scale-95 transition",
                children: isEditing ? "Save Changes" : "Save Session"
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function HabitHistoryModal({
  task,
  onEditLog,
  onDeleteLog,
  onAddPastLog,
  onClose
}) {
  const logs = reactExports.useMemo(() => {
    if (!task) return [];
    return (task.habitLogs || []).map((entry, originalIndex) => ({ ...entry, originalIndex })).sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.originalIndex - a.originalIndex);
  }, [task]);
  const totalHours = logs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);
  const targetHours = parseFloat(task == null ? void 0 : task.targetHours) || 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ModalShell,
    {
      isOpen: Boolean(task),
      onClose,
      ariaLabel: task ? `${task.content} session history` : "Skill history",
      maxWidthClass: "max-w-lg",
      cardClassName: "max-h-[85vh] overflow-y-auto",
      children: task && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-3 pb-3.5 mb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-purple-600 font-bold block", children: "Skill Practice History" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-xl text-ink m-0 truncate", children: task.content }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-mono text-ink-faint mt-0.5 m-0", children: [
              Math.round(totalHours * 100) / 100,
              "h logged across ",
              logs.length,
              " ",
              logs.length === 1 ? "session" : "sessions",
              targetHours > 0 ? ` · Target ${targetHours}h` : ""
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none",
              "aria-label": "Close skill history",
              children: "✕"
            }
          )
        ] }),
        onAddPastLog && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onAddPastLog(task),
            className: "w-full mb-4 py-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 font-semibold text-xs hover:bg-purple-600 hover:text-white transition active:scale-95",
            children: "+ Log / Backfill a Session"
          }
        ),
        logs.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-12 text-center text-ink-faint text-sm", children: "No sessions logged for this skill yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2.5", children: logs.map((entry) => {
          const hrs = Number(entry.hours) || 0;
          const mins = Math.round(hrs * 60);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex items-center justify-between gap-3 rounded-2xl border border-line bg-mist/40 px-3.5 py-2.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs font-bold text-ink block", children: [
                    "📅 ",
                    entry.date || "Undated"
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[11px] text-purple-700 font-semibold", children: [
                    hrs,
                    "h (",
                    mins,
                    " min)"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-none", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onEditLog == null ? void 0 : onEditLog(task, entry, entry.originalIndex),
                      className: "px-2.5 py-1.5 rounded-xl bg-paper border border-line text-ink-soft hover:text-ink text-xs font-semibold transition active:scale-95",
                      children: "Edit"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onDeleteLog == null ? void 0 : onDeleteLog(task, entry.originalIndex),
                      className: "px-2.5 py-1.5 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white text-xs font-semibold transition active:scale-95",
                      "aria-label": `Delete session on ${entry.date}`,
                      children: "✕"
                    }
                  )
                ] })
              ]
            },
            `${entry.date}-${entry.originalIndex}`
          );
        }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-4 mt-4 border-t border-line text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onClose,
            className: "px-5 py-2.5 bg-mist text-ink font-semibold text-xs rounded-xl hover:bg-line transition active:scale-95",
            children: "Close"
          }
        ) })
      ] })
    }
  );
}
const SESSION_STORAGE_KEY = "dayboard_workout_session_v1";
const formatDuration = (totalSec) => {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor(safe % 3600 / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};
const loadSessionState = (dateStr) => {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
    const parsed = JSON.parse(raw);
    if ((parsed == null ? void 0 : parsed.date) !== dateStr) {
      return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
    }
    return {
      date: dateStr,
      running: Boolean(parsed.running),
      startedAtMs: Number.isFinite(parsed.startedAtMs) ? parsed.startedAtMs : null,
      accumulatedSec: Number.isFinite(parsed.accumulatedSec) ? Math.max(0, parsed.accumulatedSec) : 0
    };
  } catch {
    return { date: dateStr, running: false, startedAtMs: null, accumulatedSec: 0 };
  }
};
const saveSessionState = (state) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
  }
};
const computeElapsedSeconds = (state, nowMs = Date.now()) => {
  if (!state) return 0;
  if (state.running && Number.isFinite(state.startedAtMs)) {
    return state.accumulatedSec + Math.max(0, Math.floor((nowMs - state.startedAtMs) / 1e3));
  }
  return state.accumulatedSec || 0;
};
function WorkoutSessionBanner({
  currentDate,
  pendingWorkouts = [],
  completedWorkoutsToday = [],
  onStartExercise
}) {
  const [session, setSession] = reactExports.useState(() => loadSessionState(currentDate));
  const [nowMs, setNowMs] = reactExports.useState(() => Date.now());
  reactExports.useEffect(() => {
    setSession((prev) => prev.date === currentDate ? prev : loadSessionState(currentDate));
  }, [currentDate]);
  reactExports.useEffect(() => {
    if (!session.running) return;
    const tick = () => setNowMs(Date.now());
    tick();
    const id = window.setInterval(tick, 1e3);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [session.running]);
  const updateSession = (updater) => {
    setSession((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveSessionState(next);
      return next;
    });
  };
  const startSessionClock = () => {
    setNowMs(Date.now());
    updateSession((prev) => {
      if (prev.running) return prev;
      return {
        ...prev,
        date: currentDate,
        running: true,
        startedAtMs: Date.now()
      };
    });
  };
  const toggleSessionClock = () => {
    triggerHaptic("light");
    const now = Date.now();
    setNowMs(now);
    updateSession((prev) => {
      if (prev.running) {
        const elapsed = computeElapsedSeconds(prev, now);
        return { date: currentDate, running: false, startedAtMs: null, accumulatedSec: elapsed };
      }
      return { ...prev, date: currentDate, running: true, startedAtMs: now };
    });
  };
  const resetSessionClock = () => {
    triggerHaptic("light");
    updateSession({ date: currentDate, running: false, startedAtMs: null, accumulatedSec: 0 });
  };
  const todayStats = reactExports.useMemo(() => {
    let sets = 0;
    let reps = 0;
    let volume = 0;
    completedWorkoutsToday.forEach((task) => {
      const logsToday = getWorkoutLogs(task).filter((l) => (l == null ? void 0 : l.date) === currentDate);
      logsToday.forEach((log) => {
        (log.setsData || []).forEach((s) => {
          const r = parseFloat(s == null ? void 0 : s.reps) || 0;
          const w = parseFloat(s == null ? void 0 : s.weight) || 0;
          sets += 1;
          reps += r;
          if (w > 0 && r > 0) volume += w * r;
        });
      });
    });
    return {
      sets,
      reps,
      volume: Math.round(volume)
    };
  }, [completedWorkoutsToday, currentDate]);
  const totalExercises = pendingWorkouts.length + completedWorkoutsToday.length;
  const completedCount = completedWorkoutsToday.length;
  const progressPct = totalExercises > 0 ? Math.round(completedCount / totalExercises * 100) : 0;
  const allDone = totalExercises > 0 && pendingWorkouts.length === 0;
  const nextExercise = pendingWorkouts[0] || null;
  const elapsedSec = computeElapsedSeconds(session, nowMs);
  reactExports.useEffect(() => {
    if (allDone && session.running) {
      const now = Date.now();
      updateSession(
        (prev) => prev.running ? {
          date: currentDate,
          running: false,
          startedAtMs: null,
          accumulatedSec: computeElapsedSeconds(prev, now)
        } : prev
      );
    }
  }, [allDone]);
  if (totalExercises === 0 && elapsedSec === 0) return null;
  const handleLaunchNext = () => {
    if (!nextExercise) return;
    triggerHaptic("light");
    if (!session.running && elapsedSec === 0) {
      startSessionClock();
    }
    onStartExercise == null ? void 0 : onStartExercise(nextExercise);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: `rounded-2xl border p-3.5 sm:p-4 transition-all ${allDone ? "border-emerald-300/80 bg-emerald-50/45" : "border-teal/30 bg-teal-soft/25"}`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${allDone ? "bg-emerald-600 text-white" : session.running ? "bg-teal text-white" : "bg-paper border border-teal/30 text-teal-dark"}`,
                children: [
                  session.running && !allDone && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-white animate-pulse" }),
                  allDone ? "Workout Complete" : session.running ? "Live Session" : "Today’s Workout"
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs font-extrabold text-ink", children: [
              completedCount,
              "/",
              totalExercises,
              " done"
            ] }),
            elapsedSec > 0 || session.running ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs font-bold text-teal-dark", children: [
              "· ⏱ ",
              formatDuration(elapsedSec)
            ] }) : null
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 flex-1 rounded-full bg-paper/80 border border-line/60 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `h-full rounded-full transition-all duration-500 ${allDone ? "bg-emerald-500" : "bg-teal"}`,
                style: { width: `${progressPct}%` }
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] font-bold text-ink-soft flex-none", children: [
              progressPct,
              "%"
            ] })
          ] }),
          todayStats.sets > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-ink-soft", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              todayStats.sets,
              " sets"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "· ",
              todayStats.reps,
              " reps"
            ] }),
            todayStats.volume > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "· ",
              todayStats.volume.toLocaleString(),
              " kg lifted"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap sm:flex-nowrap flex-none", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: toggleSessionClock,
              className: "h-9 px-3 rounded-xl bg-paper border border-line text-ink font-semibold text-xs hover:bg-mist transition active:scale-95 whitespace-nowrap",
              title: session.running ? "Pause workout timer" : "Start workout timer",
              children: session.running ? "⏸ Pause" : elapsedSec > 0 ? "▶ Resume" : "⏱ Start Clock"
            }
          ),
          elapsedSec > 0 && !session.running && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: resetSessionClock,
              className: "h-9 px-2.5 rounded-xl bg-paper border border-line text-ink-soft hover:text-ink font-semibold text-xs transition active:scale-95",
              title: "Reset workout timer",
              children: "Reset"
            }
          ),
          nextExercise && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handleLaunchNext,
              className: "h-9 px-3.5 rounded-xl bg-teal text-white font-semibold text-xs hover:opacity-95 shadow-2xs transition active:scale-95 inline-flex items-center gap-1.5 max-w-[200px]",
              title: `Log ${nextExercise.content}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-none", children: completedCount === 0 ? "▶ Start:" : "▶ Next:" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: nextExercise.content })
              ]
            }
          )
        ] })
      ] })
    }
  );
}
const POMODORO_PRESETS = [15, 25, 50];
const FOCUS_NOTIF_ID = "focus_timer";
const FOCUS_AWAKE_KEY = "dayboard_focus_awake_v1";
const loadKeepAwakePref = () => {
  try {
    const raw = localStorage.getItem(FOCUS_AWAKE_KEY);
    return raw === null ? true : raw === "1";
  } catch {
    return true;
  }
};
const formatClock = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor(safe % 3600 / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};
const playFocusCompleteCue = () => {
  if (isAndroidWidgetAvailable()) {
    triggerNativeVibration(1200);
  } else {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
    } catch {
    }
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = [523.25, 659.25, 783.99][i];
      gain.gain.setValueAtTime(1e-3, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, ctx.currentTime + offset + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.24);
    });
    window.setTimeout(() => ctx.close().catch(() => {
    }), 950);
  } catch {
  }
};
function FocusTimerBar({ task, onFinishAndLog, onCancel }) {
  const [mode, setMode] = reactExports.useState("pomodoro");
  const [targetMinutes, setTargetMinutes] = reactExports.useState(25);
  const [elapsedSeconds, setElapsedSeconds] = reactExports.useState(0);
  const [isRunning, setIsRunning] = reactExports.useState(true);
  const [isCompleted, setIsCompleted] = reactExports.useState(false);
  const [keepAwake, setKeepAwake] = reactExports.useState(loadKeepAwakePref);
  const intervalRef = reactExports.useRef(null);
  const elapsedRef = reactExports.useRef(0);
  elapsedRef.current = elapsedSeconds;
  reactExports.useEffect(() => {
    setKeepScreenAwake("focus", Boolean(task) && isRunning && keepAwake);
    return () => setKeepScreenAwake("focus", false);
  }, [task, isRunning, keepAwake]);
  reactExports.useEffect(() => {
    cancelNativeNotification(FOCUS_NOTIF_ID);
    setElapsedSeconds(0);
    setIsRunning(true);
    setIsCompleted(false);
  }, [task == null ? void 0 : task.id]);
  reactExports.useEffect(
    () => () => {
      cancelNativeNotification(FOCUS_NOTIF_ID);
      setKeepScreenAwake("focus", false);
    },
    []
  );
  reactExports.useEffect(() => {
    if (!task || !isRunning) {
      window.clearInterval(intervalRef.current);
      cancelNativeNotification(FOCUS_NOTIF_ID);
      return;
    }
    const anchorMs = Date.now() - elapsedRef.current * 1e3;
    const endsAtMs = mode === "pomodoro" ? anchorMs + targetMinutes * 60 * 1e3 : 0;
    if (mode === "pomodoro" && endsAtMs > Date.now() + 1e3 && isAndroidWidgetAvailable()) {
      scheduleNativeNotification({
        id: FOCUS_NOTIF_ID,
        title: "🎯 Focus session complete!",
        body: task.content ? `Finished ${targetMinutes}m on ${task.content}` : `Finished ${targetMinutes}m Pomodoro`,
        triggerAtMs: endsAtMs + 250,
        channelId: "dayboard_rest_timer",
        action: "open",
        tab: "habit",
        taskId: task.id || "",
        vibrationMs: 1200,
        soundEnabled: true
      });
    } else {
      cancelNativeNotification(FOCUS_NOTIF_ID);
    }
    const tick = () => {
      const nowMs = Date.now();
      const next = Math.floor((nowMs - anchorMs) / 1e3);
      if (mode === "pomodoro" && next >= targetMinutes * 60) {
        window.clearInterval(intervalRef.current);
        cancelNativeNotification(FOCUS_NOTIF_ID);
        setElapsedSeconds(targetMinutes * 60);
        setIsRunning(false);
        setIsCompleted(true);
        const alreadyFiredInBackground = isAndroidWidgetAvailable() && endsAtMs > 0 && nowMs - endsAtMs > 2e3;
        if (!alreadyFiredInBackground) {
          playFocusCompleteCue();
        }
        return;
      }
      setElapsedSeconds(next);
    };
    intervalRef.current = window.setInterval(tick, 1e3);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tick);
    };
  }, [task, isRunning, mode, targetMinutes]);
  if (!task) return null;
  const targetSeconds = targetMinutes * 60;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const displayTime = mode === "pomodoro" ? formatClock(remainingSeconds) : formatClock(elapsedSeconds);
  const progressPct = mode === "pomodoro" && targetSeconds > 0 ? Math.min(100, Math.round(elapsedSeconds / targetSeconds * 100)) : 0;
  const toggleKeepAwake = () => {
    triggerHaptic("light");
    setKeepAwake((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(FOCUS_AWAKE_KEY, next ? "1" : "0");
      } catch {
      }
      return next;
    });
  };
  const handleFinish = () => {
    cancelNativeNotification(FOCUS_NOTIF_ID);
    triggerHaptic("success");
    const minutes = Math.max(1, Math.round(elapsedSeconds / 60));
    onFinishAndLog(task, minutes);
  };
  const handleDiscard = () => {
    cancelNativeNotification(FOCUS_NOTIF_ID);
    onCancel();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 rounded-2xl border border-purple-300 bg-gradient-to-r from-purple-50 via-paper to-violet-50/70 p-4 shadow-sm animate-fade-in", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full bg-purple-600 px-2.5 py-0.5 text-[10.5px] font-mono font-bold uppercase text-white", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `w-1.5 h-1.5 rounded-full bg-white ${isRunning ? "animate-pulse" : ""}` }),
            isCompleted ? "Session Complete" : mode === "pomodoro" ? "Pomodoro" : "Stopwatch"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-bold text-sm text-ink truncate", children: task.content }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: toggleKeepAwake,
              className: `rounded-lg px-2 py-0.5 text-[10px] font-mono font-semibold border transition cursor-pointer ${keepAwake ? "bg-amber-soft text-amber-dark border-amber/35" : "bg-paper text-ink-faint border-line hover:text-ink"}`,
              title: "Keep screen awake during active focus timer",
              children: [
                "☀ ",
                keepAwake ? "Awake" : "Sleep OK"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono font-extrabold text-2xl text-purple-700 leading-none", children: displayTime }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex rounded-xl bg-mist p-0.5 border border-line/80 text-[11px] font-semibold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => {
                  setMode("pomodoro");
                  setIsCompleted(false);
                },
                className: `px-2 py-0.5 rounded-lg transition ${mode === "pomodoro" ? "bg-paper text-purple-700 shadow-2xs" : "text-ink-soft"}`,
                children: "Pomodoro"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => {
                  setMode("stopwatch");
                  setIsCompleted(false);
                },
                className: `px-2 py-0.5 rounded-lg transition ${mode === "stopwatch" ? "bg-paper text-purple-700 shadow-2xs" : "text-ink-soft"}`,
                children: "Stopwatch"
              }
            )
          ] }),
          mode === "pomodoro" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1", children: POMODORO_PRESETS.map((min) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                triggerHaptic("light");
                setTargetMinutes(min);
                setElapsedSeconds(0);
                setIsCompleted(false);
                setIsRunning(true);
              },
              className: `rounded-lg px-2 py-0.5 text-[11px] font-mono font-semibold border transition ${targetMinutes === min ? "bg-purple-600 text-white border-purple-600" : "bg-paper text-ink-soft border-line hover:border-purple-300"}`,
              children: [
                min,
                "m"
              ]
            },
            min
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-none", children: [
        !isCompleted && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              triggerHaptic("light");
              setIsRunning((r) => !r);
            },
            className: "px-3 py-2 rounded-xl bg-paper border border-line text-ink font-semibold text-xs hover:bg-mist transition active:scale-95",
            children: isRunning ? "Pause" : "Resume"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleFinish,
            className: "px-3.5 py-2 rounded-xl bg-purple-600 text-white font-semibold text-xs hover:bg-purple-700 transition active:scale-95 shadow-2xs",
            children: "Finish & Log"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleDiscard,
            className: "px-2.5 py-2 rounded-xl bg-coral-soft text-coral hover:bg-coral hover:text-white font-semibold text-xs transition active:scale-95",
            "aria-label": "Discard focus session",
            title: "Discard session",
            children: "✕"
          }
        )
      ] })
    ] }),
    mode === "pomodoro" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 h-1.5 w-full rounded-full bg-purple-200/70 overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: `h-full rounded-full transition-all duration-500 ${isCompleted ? "bg-emerald-500" : "bg-purple-600"}`,
        style: { width: `${progressPct}%` }
      }
    ) })
  ] });
}
const normalizeRoutineLists = (routineLists) => {
  if (!Array.isArray(routineLists)) return [];
  return routineLists.map((routineList, index) => ({
    name: String((routineList == null ? void 0 : routineList.name) || `List ${index + 1}`).trim() || `List ${index + 1}`,
    subTasks: Array.isArray(routineList == null ? void 0 : routineList.subTasks) ? routineList.subTasks.map((subTask) => String(subTask || "").trim()).filter(Boolean) : []
  })).filter((routineList) => routineList.subTasks.length > 0);
};
const getRoutineListAt = (routineLists, index = 0) => {
  const lists = normalizeRoutineLists(routineLists);
  if (lists.length === 0) return null;
  const normalizedIndex = Number.isInteger(index) ? (index % lists.length + lists.length) % lists.length : 0;
  return { index: normalizedIndex, list: lists[normalizedIndex] };
};
const getNextRoutineIndex = (index, count) => {
  if (!Number.isInteger(count) || count <= 0) return 0;
  const currentIndex = Number.isInteger(index) ? (index % count + count) % count : 0;
  return (currentIndex + 1) % count;
};
const FIRESTORE_BATCH_LIMIT = 450;
async function commitOperationsInChunks(operations = []) {
  if (!Array.isArray(operations) || operations.length === 0) return;
  for (let i = 0; i < operations.length; i += FIRESTORE_BATCH_LIMIT) {
    const batch = writeBatch(db);
    operations.slice(i, i + FIRESTORE_BATCH_LIMIT).forEach((op) => op(batch));
    await batch.commit();
  }
}
async function resetStaleRecurringTasks(staleTasks, allTasks, userId, staleSubtasks = []) {
  const operations = [];
  const tasksById = new Map(allTasks.map((t) => [t.id, t]));
  staleSubtasks.forEach((sub) => {
    const parent = tasksById.get(sub.parentId);
    const restoredColumn = sub.previousColumn && sub.previousColumn !== "completed" && sub.previousColumn || (parent == null ? void 0 : parent.previousColumn) && parent.previousColumn !== "completed" && parent.previousColumn || (parent == null ? void 0 : parent.column) && parent.column !== "completed" && parent.column || "today";
    operations.push(
      (batch) => batch.update(doc(db, "tasks", sub.id), { column: restoredColumn, completedDate: null })
    );
  });
  staleTasks.forEach((t) => {
    if (t.taskType !== "routine") {
      operations.push(
        (batch) => batch.update(doc(db, "tasks", t.id), { column: t.previousColumn || "today" })
      );
      return;
    }
    const routineLists = normalizeRoutineLists(t.routineLists);
    const nextRoutineIndex = Number.isInteger(t.routineNextIndex) ? t.routineNextIndex : getNextRoutineIndex(t.routineIndex, routineLists.length);
    const activeRoutine = getRoutineListAt(routineLists, nextRoutineIndex);
    if (!activeRoutine) {
      operations.push(
        (batch) => batch.update(doc(db, "tasks", t.id), { column: t.previousColumn || "today" })
      );
      return;
    }
    allTasks.filter((subTask) => subTask.parentId === t.id).forEach((subTask) => {
      operations.push((batch) => batch.delete(doc(db, "tasks", subTask.id)));
    });
    activeRoutine.list.subTasks.forEach((content, index) => {
      const subTaskRef = doc(collection(db, "tasks"));
      operations.push(
        (batch) => batch.set(subTaskRef, {
          content,
          column: "today",
          frequency: "One Time",
          parentId: t.id,
          isMain: false,
          isDeleted: false,
          userId,
          order: index + 1,
          createdAt: Date.now()
        })
      );
    });
    operations.push(
      (batch) => batch.update(doc(db, "tasks", t.id), {
        column: t.previousColumn || "today",
        routineIndex: activeRoutine.index,
        routineNextIndex: null
      })
    );
  });
  await commitOperationsInChunks(operations);
}
async function reorderTasksInDb(orderedTasks) {
  const operations = orderedTasks.map((task, index) => (batch) => {
    batch.update(doc(db, "tasks", task.id), { order: index + 1 });
  });
  await commitOperationsInChunks(operations);
}
async function reorderSubtasksInDb(parentId, orderedSubtasks) {
  const operations = orderedSubtasks.map((task, index) => (batch) => {
    batch.update(doc(db, "tasks", task.id), { order: index + 1 });
  });
  operations.push((batch) => batch.update(doc(db, "tasks", parentId), { lastActionAt: Date.now() }));
  await commitOperationsInChunks(operations);
}
async function addInlineSubtaskInDb(userId, parentTask, content, existingSubtasks = []) {
  const cleanContent = String(content || "").trim();
  if (!cleanContent || !(parentTask == null ? void 0 : parentTask.id)) return;
  const nowMs = Date.now();
  const maxOrder = existingSubtasks.reduce((max, s) => Math.max(max, Number(s.order) || 0), 0);
  const subTaskRef = doc(collection(db, "tasks"));
  const column = parentTask.column === "completed" ? parentTask.previousColumn || "today" : parentTask.column || "today";
  const operations = [
    (batch) => batch.set(subTaskRef, {
      content: cleanContent,
      column,
      frequency: "One Time",
      parentId: parentTask.id,
      isMain: false,
      isDeleted: false,
      userId,
      order: maxOrder + 1,
      createdAt: nowMs,
      lastActionAt: nowMs
    }),
    (batch) => batch.update(doc(db, "tasks", parentTask.id), { lastActionAt: nowMs })
  ];
  await commitOperationsInChunks(operations);
}
async function deleteDuplicateMainTasks(duplicates, allTasks) {
  const operations = [];
  duplicates.forEach((task) => {
    operations.push((batch) => batch.delete(doc(db, "tasks", task.id)));
    allTasks.filter((t) => t.parentId === task.id).forEach((subTask) => {
      operations.push((batch) => batch.delete(doc(db, "tasks", subTask.id)));
    });
  });
  await commitOperationsInChunks(operations);
}
function collectLinkedExercisesForWorkoutTasks(workoutTasks = [], exercises = []) {
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));
  const byName = /* @__PURE__ */ new Map();
  exercises.forEach((ex) => {
    const key = ((ex == null ? void 0 : ex.name) || "").trim().toLowerCase();
    if (key && !byName.has(key)) byName.set(key, ex);
  });
  const matched = /* @__PURE__ */ new Map();
  workoutTasks.forEach((task) => {
    if (!task) return;
    const ex = task.exerciseId && byId.get(task.exerciseId) || byName.get((task.content || "").trim().toLowerCase());
    if (ex && !matched.has(ex.id)) {
      matched.set(ex.id, { exercise: ex, fallbackStartDate: task.startDate });
    }
  });
  return Array.from(matched.values());
}
async function shiftWorkoutTaskSchedules(workoutTasks, deltaDays = 1, exercises = []) {
  const operations = workoutTasks.map((t) => (batch) => {
    batch.update(doc(db, "tasks", t.id), { startDate: shiftLocalDate(t.startDate, deltaDays) });
  });
  const linkedExercises = collectLinkedExercisesForWorkoutTasks(workoutTasks, exercises);
  linkedExercises.forEach(({ exercise, fallbackStartDate }) => {
    const baseDate = exercise.startDate || fallbackStartDate;
    if (!baseDate) return;
    operations.push((batch) => {
      batch.update(doc(db, "exercises", exercise.id), {
        startDate: shiftLocalDate(baseDate, deltaDays)
      });
    });
  });
  await commitOperationsInChunks(operations);
  return {
    previousTaskDates: workoutTasks.map((t) => ({ id: t.id, startDate: t.startDate })),
    previousExerciseDates: linkedExercises.filter(({ exercise }) => Boolean(exercise.startDate)).map(({ exercise }) => ({ id: exercise.id, startDate: exercise.startDate }))
  };
}
async function restoreWorkoutScheduleDates({ previousTaskDates = [], previousExerciseDates = [] }) {
  const operations = [
    ...previousTaskDates.map(({ id, startDate }) => (batch) => {
      batch.update(doc(db, "tasks", id), { startDate });
    }),
    ...previousExerciseDates.map(({ id, startDate }) => (batch) => {
      batch.update(doc(db, "exercises", id), { startDate });
    })
  ];
  await commitOperationsInChunks(operations);
}
async function softDeleteTaskWithSubtasks(taskId, allTasks) {
  const taskIdsToDelete = /* @__PURE__ */ new Set([taskId]);
  allTasks.forEach((candidate) => {
    if (!candidate.isDeleted && candidate.parentId === taskId) {
      taskIdsToDelete.add(candidate.id);
    }
  });
  const ids = Array.from(taskIdsToDelete);
  try {
    await commitOperationsInChunks(
      ids.map((id) => (batch) => batch.update(doc(db, "tasks", id), { isDeleted: true }))
    );
  } catch (err) {
    console.error("Soft delete failed, falling back to hard delete:", err);
    await commitOperationsInChunks(ids.map((id) => (batch) => batch.delete(doc(db, "tasks", id))));
  }
  return ids;
}
async function restoreTaskWithSubtasks(task, allTasks = []) {
  const nowMs = Date.now();
  const childrenToRestore = allTasks.filter(
    (candidate) => candidate.isDeleted && candidate.parentId === task.id
  );
  const keepCompleted = task.column === "completed" && Boolean(task.completedDate);
  const restoredParentColumn = keepCompleted ? "completed" : task.column && task.column !== "completed" ? task.column : task.previousColumn && task.previousColumn !== "completed" ? task.previousColumn : "today";
  const operations = [
    (batch) => batch.update(doc(db, "tasks", task.id), {
      isDeleted: false,
      column: restoredParentColumn,
      lastActionAt: nowMs
    }),
    ...childrenToRestore.map((sub) => (batch) => {
      batch.update(doc(db, "tasks", sub.id), {
        isDeleted: false,
        lastActionAt: nowMs
      });
    })
  ];
  await commitOperationsInChunks(operations);
  return 1 + childrenToRestore.length;
}
async function permanentlyDeleteTaskWithSubtasks(taskId, allTasks = []) {
  const ids = /* @__PURE__ */ new Set([taskId]);
  allTasks.forEach((candidate) => {
    if (candidate.parentId === taskId) {
      ids.add(candidate.id);
    }
  });
  await commitOperationsInChunks(
    Array.from(ids).map((id) => (batch) => batch.delete(doc(db, "tasks", id)))
  );
}
async function emptyTrashTasks(trashedTasks) {
  const operations = trashedTasks.map((task) => (batch) => {
    batch.delete(doc(db, "tasks", task.id));
  });
  await commitOperationsInChunks(operations);
}
async function createTaskWithSubtasks(userId, newTaskData) {
  const operations = [];
  const mainTaskRef = doc(collection(db, "tasks"));
  const exerciseRef = newTaskData.category === "workout" ? doc(collection(db, "exercises")) : null;
  const nowMs = Date.now();
  if (exerciseRef) {
    operations.push(
      (batch) => batch.set(exerciseRef, {
        name: newTaskData.title,
        type: newTaskData.workoutType || "bodyweight",
        targetMuscle: "",
        frequency: newTaskData.frequency,
        recurrenceData: newTaskData.recurrenceData || null,
        startDate: newTaskData.startDate,
        userId,
        createdAt: nowMs
      })
    );
  }
  operations.push(
    (batch) => batch.set(mainTaskRef, {
      content: newTaskData.title,
      column: newTaskData.category,
      frequency: newTaskData.frequency,
      taskType: newTaskData.taskType || null,
      routineLists: newTaskData.routineLists,
      routineIndex: newTaskData.routineIndex,
      routineNextIndex: newTaskData.routineNextIndex,
      priority: newTaskData.priority,
      remarks: newTaskData.remarks || "",
      reminderAt: newTaskData.reminderAt || null,
      workoutType: newTaskData.workoutType || null,
      recurrenceData: newTaskData.recurrenceData || null,
      startDate: newTaskData.startDate,
      dueDate: newTaskData.dueDate || null,
      tags: Array.isArray(newTaskData.tags) && newTaskData.tags.length > 0 ? newTaskData.tags : null,
      officerId: Number.isInteger(newTaskData.officerId) ? newTaskData.officerId : null,
      officerName: newTaskData.officerName || null,
      officerFileNo: newTaskData.officerFileNo || null,
      targetHours: newTaskData.targetHours || null,
      targetDate: newTaskData.targetDate || null,
      isMain: true,
      isDeleted: false,
      userId,
      order: nowMs,
      createdAt: nowMs,
      lastActionAt: nowMs,
      ...exerciseRef ? { exerciseId: exerciseRef.id } : {}
    })
  );
  (newTaskData.subTasks || []).filter((subTask) => subTask.trim()).forEach((subTask, index) => {
    const subTaskRef = doc(collection(db, "tasks"));
    operations.push(
      (batch) => batch.set(subTaskRef, {
        content: subTask.trim(),
        column: newTaskData.category,
        frequency: "One Time",
        parentId: mainTaskRef.id,
        isMain: false,
        isDeleted: false,
        userId,
        order: index + 1,
        createdAt: nowMs,
        lastActionAt: nowMs
      })
    );
  });
  await commitOperationsInChunks(operations);
}
async function updateTaskWithSubtasks(userId, taskId, existingTask, existingSubtasks, data, subTasks, exercises = []) {
  const operations = [];
  const nowMs = Date.now();
  operations.push(
    (batch) => batch.update(doc(db, "tasks", taskId), {
      content: data.title,
      column: (existingTask == null ? void 0 : existingTask.column) === "completed" ? "completed" : data.category,
      ...(existingTask == null ? void 0 : existingTask.column) === "completed" && data.taskType !== "routine" ? { previousColumn: data.category } : {},
      frequency: data.frequency,
      taskType: data.taskType || null,
      routineLists: data.taskType === "routine" ? data.routineLists : null,
      routineIndex: data.taskType === "routine" ? data.routineIndex : null,
      routineNextIndex: data.taskType === "routine" ? data.routineNextIndex : null,
      priority: data.priority,
      remarks: data.remarks,
      reminderAt: data.reminderAt || null,
      lastActionAt: nowMs,
      workoutType: data.workoutType || null,
      recurrenceData: data.recurrenceData,
      startDate: data.startDate,
      dueDate: data.dueDate || null,
      tags: Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : null,
      officerId: Number.isInteger(data.officerId) ? data.officerId : null,
      officerName: data.officerName || null,
      officerFileNo: data.officerFileNo || null,
      targetHours: data.targetHours || null,
      targetDate: data.targetDate || null
    })
  );
  if (data.category === "workout" && existingTask) {
    const linked = collectLinkedExercisesForWorkoutTasks([existingTask], exercises);
    linked.forEach(({ exercise }) => {
      operations.push(
        (batch) => batch.update(doc(db, "exercises", exercise.id), {
          name: data.title,
          type: data.workoutType || exercise.type || "bodyweight",
          frequency: data.frequency,
          recurrenceData: data.recurrenceData || null,
          startDate: data.startDate
        })
      );
    });
  }
  const submittedEntries = (subTasks || []).map((subTask) => typeof subTask === "string" ? { content: subTask } : subTask).map((subTask) => ({ id: subTask.id, content: String(subTask.content || "").trim() })).filter((subTask) => subTask.content);
  const submittedIds = new Set(submittedEntries.filter((s) => s.id).map((s) => s.id));
  existingSubtasks.forEach((subTask) => {
    if (!submittedIds.has(subTask.id)) {
      operations.push((batch) => batch.delete(doc(db, "tasks", subTask.id)));
    }
  });
  submittedEntries.forEach(({ id, content }, index) => {
    if (id) {
      operations.push((batch) => batch.update(doc(db, "tasks", id), { content, order: index + 1 }));
      return;
    }
    const subTaskRef = doc(collection(db, "tasks"));
    operations.push(
      (batch) => batch.set(subTaskRef, {
        content,
        column: data.category === "completed" ? "today" : data.category,
        frequency: "One Time",
        parentId: taskId,
        isMain: false,
        isDeleted: false,
        userId,
        order: index + 1,
        createdAt: Date.now()
      })
    );
  });
  await commitOperationsInChunks(operations);
}
const XP_PER_LEVEL = 1e3;
const MAX_STREAK_FREEZES = 3;
const STREAK_FREEZE_MILESTONE_STEP = 7;
const computeLevelFromXp = (totalXp) => {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0;
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
};
const getEffectiveDailyChallenge = (dailyChallenges, todayStr) => {
  const target = (dailyChallenges == null ? void 0 : dailyChallenges.target) || 3;
  if (!dailyChallenges || dailyChallenges.date !== todayStr) {
    return { date: todayStr, completedCount: 0, target, claimed: false };
  }
  return {
    date: dailyChallenges.date,
    completedCount: dailyChallenges.completedCount || 0,
    target,
    claimed: Boolean(dailyChallenges.claimed)
  };
};
const getEffectiveDailyXp = (rewardsData, todayStr) => {
  if (!rewardsData || rewardsData.dailyXpDate !== todayStr) return 0;
  return rewardsData.dailyXp || 0;
};
function computeStreakUpdate(existing = {}, todayStr = formatLocalDate(/* @__PURE__ */ new Date())) {
  if (existing.lastActivityDate === todayStr) {
    return { changed: false };
  }
  const todayDate = parseLocalDate(todayStr);
  const lastDate = existing.lastActivityDate ? parseLocalDate(existing.lastActivityDate) : null;
  const gapDays = todayDate && lastDate ? Math.round((todayDate.getTime() - lastDate.getTime()) / 864e5) : null;
  let streakFreezes = Math.max(0, Math.min(MAX_STREAK_FREEZES, Number(existing.streakFreezes) || 0));
  let lastFreezeEarnedStreak = Number(existing.lastFreezeEarnedStreak) || 0;
  let lastFreezeUsedDate = existing.lastFreezeUsedDate || null;
  let freezeConsumed = false;
  let freezeEarned = false;
  let currentStreak = 1;
  if (gapDays === 1) {
    currentStreak = (existing.currentStreak || 0) + 1;
  } else if (gapDays === 2 && (existing.currentStreak || 0) > 0 && streakFreezes > 0) {
    currentStreak = (existing.currentStreak || 0) + 1;
    streakFreezes -= 1;
    lastFreezeUsedDate = todayStr;
    freezeConsumed = true;
  } else {
    currentStreak = 1;
    lastFreezeEarnedStreak = 0;
  }
  if (currentStreak >= STREAK_FREEZE_MILESTONE_STEP && currentStreak % STREAK_FREEZE_MILESTONE_STEP === 0 && currentStreak > lastFreezeEarnedStreak) {
    lastFreezeEarnedStreak = currentStreak;
    if (streakFreezes < MAX_STREAK_FREEZES) {
      streakFreezes += 1;
      freezeEarned = true;
    }
  }
  const longestStreak = Math.max(existing.longestStreak || 0, currentStreak);
  return {
    changed: true,
    freezeConsumed,
    freezeEarned,
    patch: {
      currentStreak,
      longestStreak,
      lastActivityDate: todayStr,
      streakFreezes,
      lastFreezeEarnedStreak,
      lastFreezeUsedDate
    }
  };
}
function hasTaskBeenAwardedToday(rewardsData = {}, taskId, todayStr) {
  if (!rewardsData || !taskId || !todayStr) return false;
  if (rewardsData.awardedTaskIdsDate !== todayStr) return false;
  return Array.isArray(rewardsData.awardedTaskIds) && rewardsData.awardedTaskIds.includes(taskId);
}
function buildActivitySeries(tasks = [], rewardEvents = [], todayStr = formatLocalDate(/* @__PURE__ */ new Date()), rangeDays = 7) {
  const daysCount = Math.max(1, Number(rangeDays) || 7);
  const end = parseLocalDate(todayStr) || /* @__PURE__ */ new Date();
  const byDate = /* @__PURE__ */ new Map();
  const orderedDates = [];
  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const ds = formatLocalDate(d);
    orderedDates.push(ds);
    byDate.set(ds, {
      date: ds,
      label: daysCount <= 7 ? d.toLocaleDateString(void 0, { weekday: "short" }) : ds.slice(5),
      xp: 0,
      tasksCount: 0,
      workoutsCount: 0,
      focusHours: 0
    });
  }
  rewardEvents.forEach((ev) => {
    const bucket = (ev == null ? void 0 : ev.date) ? byDate.get(ev.date) : null;
    if (bucket) {
      bucket.xp += Number(ev.xp) || 0;
    }
  });
  tasks.forEach((t) => {
    if (!t || t.isDeleted || t.parentId) return;
    const completedSet = new Set(
      [
        ...Array.isArray(t.completedDates) ? t.completedDates : [],
        ...t.completedDate ? [t.completedDate] : []
      ].filter(Boolean)
    );
    completedSet.forEach((ds) => {
      const bucket = byDate.get(ds);
      if (bucket) bucket.tasksCount += 1;
    });
    const wLogs = t.workoutLogs || (t.workoutMetrics ? [t.workoutMetrics] : []);
    wLogs.forEach((log) => {
      const bucket = (log == null ? void 0 : log.date) ? byDate.get(log.date) : null;
      if (bucket) bucket.workoutsCount += 1;
    });
    (t.habitLogs || []).forEach((log) => {
      const bucket = (log == null ? void 0 : log.date) ? byDate.get(log.date) : null;
      if (bucket) bucket.focusHours += Number(log.hours) || 0;
    });
  });
  const points = orderedDates.map((ds) => {
    const b = byDate.get(ds);
    const estimatedXp = b.tasksCount * 10 + b.workoutsCount * 30 + Math.round(b.focusHours * 25);
    const effectiveXp = b.xp > 0 ? b.xp : estimatedXp;
    return {
      ...b,
      focusHours: Math.round(b.focusHours * 100) / 100,
      xp: effectiveXp,
      active: effectiveXp > 0 || b.tasksCount > 0 || b.workoutsCount > 0 || b.focusHours > 0
    };
  });
  const totalXp = points.reduce((sum, p) => sum + p.xp, 0);
  const activeDays = points.filter((p) => p.active).length;
  const maxXp = Math.max(...points.map((p) => p.xp), 1);
  return { points, totalXp, activeDays, maxXp };
}
const buildInitialRewards = (userId, todayStr) => ({
  userId,
  xp: 0,
  level: 1,
  totalXp: 0,
  dailyXp: 0,
  dailyXpDate: todayStr,
  currentStreak: 0,
  longestStreak: 0,
  streakFreezes: 0,
  lastFreezeEarnedStreak: 0,
  lastFreezeUsedDate: null,
  awardedTaskIds: [],
  awardedTaskIdsDate: todayStr,
  lastActivityDate: null,
  achievements: [],
  dailyChallenges: {
    date: todayStr,
    completedCount: 0,
    target: 3,
    claimed: false
  },
  updatedAt: serverTimestamp()
});
async function initializeUserRewards(userId) {
  const rewardRef = doc(db, "user_rewards", userId);
  const snap = await getDoc(rewardRef);
  const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
  if (!snap.exists()) {
    const initialData = buildInitialRewards(userId, todayStr);
    await setDoc(rewardRef, initialData);
    return initialData;
  }
  const data = snap.data();
  const computedLevel = computeLevelFromXp(data.totalXp ?? data.xp ?? 0);
  if ((data.level || 1) < computedLevel) {
    await updateDoc(rewardRef, {
      level: computedLevel,
      updatedAt: serverTimestamp()
    });
    return { ...data, level: computedLevel };
  }
  return data;
}
async function updateStreak(userId) {
  const userRewardRef = doc(db, "user_rewards", userId);
  const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    if (!snap.exists()) return { changed: false };
    const data = snap.data();
    const outcome = computeStreakUpdate(data, todayStr);
    if (!outcome.changed) return outcome;
    transaction.update(userRewardRef, {
      ...outcome.patch,
      updatedAt: serverTimestamp()
    });
    return outcome;
  });
}
async function awardUserXP(userId, type, xpAmount, sourceTaskId = null, { dedupeTaskId = false } = {}) {
  const amount = Math.max(0, Math.round(Number(xpAmount) || 0));
  if (amount <= 0) return { awarded: false };
  const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
  const userRewardRef = doc(db, "user_rewards", userId);
  const eventRef = doc(collection(db, "reward_events"));
  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    const existing = snap.exists() ? snap.data() : buildInitialRewards(userId, todayStr);
    if (dedupeTaskId && sourceTaskId && hasTaskBeenAwardedToday(existing, sourceTaskId, todayStr)) {
      return { awarded: false };
    }
    const nextXp = (existing.xp || 0) + amount;
    const nextTotalXp = (existing.totalXp ?? existing.xp ?? 0) + amount;
    const nextLevel = computeLevelFromXp(nextTotalXp);
    const nextDailyXp = (existing.dailyXpDate === todayStr ? existing.dailyXp || 0 : 0) + amount;
    const currentAwardedIds = existing.awardedTaskIdsDate === todayStr && Array.isArray(existing.awardedTaskIds) ? existing.awardedTaskIds : [];
    const nextAwardedIds = dedupeTaskId && sourceTaskId && currentAwardedIds.length < 500 ? [...currentAwardedIds, sourceTaskId] : currentAwardedIds;
    transaction.set(eventRef, {
      userId,
      type,
      xp: amount,
      sourceTaskId: sourceTaskId || null,
      date: todayStr,
      createdAt: serverTimestamp()
    });
    const patch = {
      xp: nextXp,
      totalXp: nextTotalXp,
      level: nextLevel,
      dailyXp: nextDailyXp,
      dailyXpDate: todayStr,
      ...dedupeTaskId ? { awardedTaskIds: nextAwardedIds, awardedTaskIdsDate: todayStr } : {},
      updatedAt: serverTimestamp()
    };
    if (snap.exists()) {
      transaction.update(userRewardRef, patch);
    } else {
      transaction.set(userRewardRef, { ...existing, ...patch });
    }
    return { awarded: true };
  });
}
async function incrementDailyChallenge(userId) {
  const userRewardRef = doc(db, "user_rewards", userId);
  const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
  const shouldAwardBonus = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(userRewardRef);
    if (!snap.exists()) return false;
    const data = snap.data();
    const existing = data.dailyChallenges;
    let challenges = !existing || existing.date !== todayStr ? { date: todayStr, completedCount: 0, target: (existing == null ? void 0 : existing.target) || 3, claimed: false } : { ...existing };
    if (challenges.completedCount >= challenges.target) return false;
    challenges.completedCount += 1;
    let bonusEarned = false;
    if (challenges.completedCount >= challenges.target && !challenges.claimed) {
      challenges.claimed = true;
      bonusEarned = true;
    }
    transaction.update(userRewardRef, {
      dailyChallenges: challenges,
      updatedAt: serverTimestamp()
    });
    return bonusEarned;
  });
  if (shouldAwardBonus) {
    await awardUserXP(userId, "daily_challenge_bonus", 50);
  }
}
const DEFAULT_REWARDS = {
  xp: 0,
  level: 1,
  totalXp: 0,
  dailyXp: 0,
  dailyXpDate: null,
  currentStreak: 0,
  longestStreak: 0,
  streakFreezes: 0,
  lastFreezeEarnedStreak: 0,
  lastFreezeUsedDate: null,
  achievements: [],
  dailyChallenges: { date: null, completedCount: 0, target: 3, claimed: false }
};
function useRewards(user) {
  const [rewardsData, setRewardsData] = reactExports.useState(DEFAULT_REWARDS);
  const [rewardEvents, setRewardEvents] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  reactExports.useEffect(() => {
    if (!user) {
      setRewardsData(DEFAULT_REWARDS);
      setRewardEvents([]);
      setLoading(false);
      return;
    }
    const rewardRef = doc(db, "user_rewards", user.uid);
    const unsubscribe = onSnapshot(rewardRef, (docSnap) => {
      if (docSnap.exists()) {
        const raw = docSnap.data();
        const derivedLevel = computeLevelFromXp(raw.totalXp ?? raw.xp ?? 0);
        setRewardsData({
          ...DEFAULT_REWARDS,
          ...raw,
          level: Math.max(raw.level || 1, derivedLevel)
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching user rewards:", error);
      setLoading(false);
    });
    const unsubEvents = onSnapshot(
      query(collection(db, "reward_events"), where("userId", "==", user.uid)),
      (snap) => {
        setRewardEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        console.error("Error fetching reward events:", error);
      }
    );
    return () => {
      unsubscribe();
      unsubEvents();
    };
  }, [user]);
  return { rewardsData, rewardEvents, loading };
}
const QUOTES_DATABASE = [
  { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { quote: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
  { quote: "The future depends on what you do today.", author: "Mahatma Gandhi" },
  { quote: "Believe you can and you’re halfway there.", author: "Theodore Roosevelt" },
  { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt" },
  { quote: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { quote: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  { quote: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
  { quote: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C. S. Lewis" },
  { quote: "Act as if what you do makes a difference. It does.", author: "William James" },
  { quote: "Everything you’ve ever wanted is on the other side of fear.", author: "George Addair" },
  { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { quote: "You miss 100% of the shots you don’t take.", author: "Wayne Gretzky" },
  { quote: "It is never too late to be what you might have been.", author: "George Eliot" },
  { quote: "If you can dream it, you can do it.", author: "Walt Disney" },
  { quote: "Whether you think you can, or you think you can’t—you’re right.", author: "Henry Ford" },
  { quote: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" },
  { quote: "The best way out is always through.", author: "Robert Frost" },
  { quote: "Do not wait to strike till the iron is hot; but make it hot by striking.", author: "William Butler Yeats" },
  { quote: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant" },
  { quote: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { quote: "You have power over your mind—not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius" },
  { quote: "He who has a why to live can bear almost any how.", author: "Friedrich Nietzsche" },
  { quote: "Fall seven times and stand up eight.", author: "Japanese Proverb" },
  { quote: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { quote: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
  { quote: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { quote: "Stay hungry, stay foolish.", author: "Steve Jobs" },
  { quote: "The greatest pleasure in life is doing what people say you cannot do.", author: "Walter Bagehot" },
  { quote: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
  { quote: "Nothing will work unless you do.", author: "Maya Angelou" },
  { quote: "If opportunity doesn't knock, build a door.", author: "Milton Berle" },
  { quote: "The harder the conflict, the greater the triumph.", author: "George Washington" },
  { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { quote: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { quote: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
  { quote: "If you want to lift yourself up, lift up someone else.", author: "Booker T. Washington" },
  { quote: "The difference between ordinary and extraordinary is that little extra.", author: "Jimmy Johnson" },
  { quote: "You are never too old to set another goal or to dream a new dream.", author: "C. S. Lewis" },
  { quote: "Dream big and dare to fail.", author: "Norman Vincent Peale" },
  { quote: "Energy and persistence conquer all things.", author: "Benjamin Franklin" }
];
const getDailyQuote = () => {
  const dayOfYear = Math.floor((/* @__PURE__ */ new Date() - new Date((/* @__PURE__ */ new Date()).getFullYear(), 0, 0)) / (1e3 * 60 * 60 * 24));
  return QUOTES_DATABASE[dayOfYear % QUOTES_DATABASE.length];
};
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad$1 = (n) => String(n).padStart(2, "0");
const formatTime12 = (hhmm) => {
  const [h, m] = (hhmm || "00:00").split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${pad$1(m)} ${suffix}`;
};
const scheduledMs = (dateStr, hhmm) => (/* @__PURE__ */ new Date(`${dateStr}T${hhmm}:00`)).getTime();
const doseKey = (medicineId, dateStr, hhmm) => `${medicineId}_${dateStr}_${hhmm.replace(":", "")}`;
function getDosesForDate(medicines, logs, date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const dateStr = formatLocalDate(day);
  const logById = new Map(logs.map((l) => [l.id, l]));
  const doses = [];
  medicines.forEach((med) => {
    if (med.isActive === false) return;
    if (med.startDate && dateStr < med.startDate) return;
    if (med.endDate && dateStr > med.endDate) return;
    if (!isTaskScheduledOnDate(med, day)) return;
    (med.times || []).forEach((time) => {
      const id = doseKey(med.id, dateStr, time);
      doses.push({ id, medicine: med, date: dateStr, time, log: logById.get(id) || null });
    });
  });
  return doses.sort(
    (a, b) => a.time.localeCompare(b.time) || (a.medicine.name || "").localeCompare(b.medicine.name || "")
  );
}
const isBeforeMedicineCreated = (dose) => !!dose.medicine.createdAt && scheduledMs(dose.date, dose.time) < dose.medicine.createdAt;
const isMedicineLowStock = (med) => {
  if (!med || med.isActive === false) return false;
  if (med.stockCount === null || med.stockCount === void 0 || med.stockCount === "") return false;
  const count = Number(med.stockCount);
  if (!Number.isFinite(count)) return false;
  const threshold = med.lowStockThreshold !== null && med.lowStockThreshold !== void 0 && med.lowStockThreshold !== "" && Number.isFinite(Number(med.lowStockThreshold)) ? Number(med.lowStockThreshold) : 5;
  return count <= threshold;
};
async function markDose(user, dose, status = "taken") {
  var _a;
  const med = dose.medicine;
  const hasStock = status === "taken" && ((_a = dose.log) == null ? void 0 : _a.status) !== "taken" && (med == null ? void 0 : med.id) && med.stockCount !== null && med.stockCount !== void 0 && med.stockCount !== "" && Number.isFinite(Number(med.stockCount));
  const logPayload = {
    userId: user.uid,
    medicineId: med.id,
    medicineName: med.name,
    dosage: med.dosage || "",
    date: dose.date,
    scheduledTime: dose.time,
    status,
    // 'taken' | 'skipped'
    loggedAt: Date.now()
  };
  if (hasStock) {
    const batch = writeBatch(db);
    batch.set(doc(db, "medicine_logs", dose.id), logPayload);
    batch.update(doc(db, "medicines", med.id), {
      stockCount: Math.max(0, Number(med.stockCount) - 1)
    });
    await batch.commit();
    return;
  }
  await setDoc(doc(db, "medicine_logs", dose.id), logPayload);
}
async function undoDose(dose, medicineOverride = null) {
  var _a;
  const med = medicineOverride || dose.medicine;
  const wasTaken = (((_a = dose.log) == null ? void 0 : _a.status) || dose.status) === "taken";
  const hasStock = wasTaken && (med == null ? void 0 : med.id) && med.stockCount !== null && med.stockCount !== void 0 && med.stockCount !== "" && Number.isFinite(Number(med.stockCount));
  if (hasStock) {
    const batch = writeBatch(db);
    batch.delete(doc(db, "medicine_logs", dose.id));
    batch.update(doc(db, "medicines", med.id), {
      stockCount: Math.min(1e5, Number(med.stockCount) + 1)
    });
    await batch.commit();
    return;
  }
  await deleteDoc(doc(db, "medicine_logs", dose.id));
}
function describeSchedule(med) {
  const times2 = (med.times || []).map(formatTime12).join(", ");
  let when = "Every day";
  if (med.frequency === "Day of Week") {
    const days = Array.isArray(med.recurrenceData) ? med.recurrenceData : [];
    when = days.map((d) => d.slice(0, 3)).join(", ") || "Weekly";
  } else if (med.frequency === "Day of Month") {
    when = `Day ${med.recurrenceData} of each month`;
  } else if (med.frequency === "In X Days") {
    when = `Every ${med.recurrenceData} days`;
  }
  return `${when} · ${times2}`;
}
const notificationsSupported = () => typeof window !== "undefined" && "Notification" in window;
async function requestMedicineNotificationPermission() {
  if (!notificationsSupported()) return "unsupported";
  return Notification.requestPermission();
}
async function showMedicineNotification(dose, isRepeat) {
  const title = `💊 ${isRepeat ? "Still due: " : "Time for "}${dose.medicine.name}`;
  const baseOptions = {
    body: [dose.medicine.dosage, `Scheduled for ${formatTime12(dose.time)}`].filter(Boolean).join(" · "),
    icon: "/icons/icon-192.svg",
    badge: "/icons/icon-192.svg",
    tag: dose.id,
    renotify: true,
    data: {
      kind: "medicine",
      doseId: dose.id
    }
  };
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (reg) {
      return await reg.showNotification(title, {
        ...baseOptions,
        actions: [
          { action: "med_taken", title: "✓ Mark taken" },
          { action: "open_medicines", title: "Open" }
        ]
      });
    }
  } catch {
  }
  try {
    new Notification(title, baseOptions);
  } catch {
  }
}
const CHECK_INTERVAL_MS = 30 * 1e3;
const REPEAT_AFTER_MS$1 = 30 * 60 * 1e3;
const MAX_NOTIFICATIONS_PER_DOSE = 3;
const STORAGE_KEY$1 = "dayboard_med_notified";
const SNOOZE_STORAGE_KEY = "dayboard_med_snooze_v1";
const loadNotified$1 = (todayStr) => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY$1) || "{}");
    return saved.date === todayStr ? saved.doses || {} : {};
  } catch {
    return {};
  }
};
const loadSnoozes = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(SNOOZE_STORAGE_KEY) || "{}");
    if (!parsed || typeof parsed !== "object") return {};
    const nowMs = Date.now();
    const clean = {};
    Object.entries(parsed).forEach(([k, v]) => {
      if (Number.isFinite(v) && v > nowMs) clean[k] = v;
    });
    return clean;
  } catch {
    return {};
  }
};
function useMedicines(user) {
  const [medicines, setMedicines] = reactExports.useState([]);
  const [medicineLogs, setMedicineLogs] = reactExports.useState([]);
  const [now, setNow] = reactExports.useState(() => /* @__PURE__ */ new Date());
  const [snoozedUntil, setSnoozedUntil] = reactExports.useState(loadSnoozes);
  const notifiedRef = reactExports.useRef(null);
  const isNativeAndroid = isAndroidWidgetAvailable();
  const snoozeDose = (doseId, minutes = 15) => {
    const untilMs = Date.now() + Math.max(1, Number(minutes) || 15) * 6e4;
    setSnoozedUntil((prev) => {
      const next = { ...prev, [doseId]: untilMs };
      try {
        localStorage.setItem(SNOOZE_STORAGE_KEY, JSON.stringify(next));
      } catch {
      }
      return next;
    });
  };
  reactExports.useEffect(() => {
    if (!user) return;
    const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const unsubMeds = onSnapshot(
      query(collection(db, "medicines"), where("userId", "==", user.uid)),
      (snap) => setMedicines(toList(snap)),
      (err) => console.error("medicines listener:", err)
    );
    const unsubLogs = onSnapshot(
      query(collection(db, "medicine_logs"), where("userId", "==", user.uid)),
      (snap) => setMedicineLogs(toList(snap)),
      (err) => console.error("medicine_logs listener:", err)
    );
    return () => {
      unsubMeds();
      unsubLogs();
    };
  }, [user]);
  reactExports.useEffect(() => {
    const refreshNow = () => setNow(/* @__PURE__ */ new Date());
    const t = setInterval(refreshNow, CHECK_INTERVAL_MS);
    const onVisible = () => {
      if (!document.hidden) refreshNow();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refreshNow);
    window.addEventListener("online", refreshNow);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refreshNow);
      window.removeEventListener("online", refreshNow);
    };
  }, []);
  const todayDoses = reactExports.useMemo(() => {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    return getDosesForDate(medicines, medicineLogs, today);
  }, [medicines, medicineLogs, now]);
  const dueDoses = reactExports.useMemo(() => {
    const nowMs = now.getTime();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return todayDoses.filter(
      (d) => !d.log && d.time <= hhmm && !isBeforeMedicineCreated(d) && !(Number(snoozedUntil[d.id] || 0) > nowMs)
    );
  }, [todayDoses, now, snoozedUntil]);
  reactExports.useEffect(() => {
    if (!isNativeAndroid || !user) return;
    const nowMs = Date.now();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDoses = getDosesForDate(medicines, medicineLogs, tomorrow);
    const buildDoseAlarm = (dose, dayDate) => {
      var _a, _b;
      if (!dose || dose.log || isBeforeMedicineCreated(dose)) return null;
      const snoozeMs = Number(snoozedUntil[dose.id] || 0);
      let triggerAtMs = 0;
      if (snoozeMs > nowMs + 1e3) {
        triggerAtMs = snoozeMs;
      } else {
        const [h, m] = String(dose.time || "09:00").split(":").map(Number);
        if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
        const dt = new Date(dayDate);
        dt.setHours(h, m, 0, 0);
        triggerAtMs = dt.getTime();
      }
      if (triggerAtMs <= nowMs + 1e3) return null;
      const medName = ((_a = dose.medicine) == null ? void 0 : _a.name) || "Medicine";
      const dosagePart = ((_b = dose.medicine) == null ? void 0 : _b.dosage) ? ` (${dose.medicine.dosage})` : "";
      return {
        id: `med_${dose.id}`,
        title: `💊 Time for ${medName}`,
        body: `Scheduled for ${formatTime12(dose.time)}${dosagePart}`,
        triggerAtMs,
        channelId: "dayboard_medicines",
        action: "medicines",
        tab: "",
        taskId: "",
        vibrationMs: 0,
        soundEnabled: true
      };
    };
    const alarms = [
      ...todayDoses.map((d) => buildDoseAlarm(d, today)),
      ...tomorrowDoses.map((d) => buildDoseAlarm(d, tomorrow))
    ].filter(Boolean);
    syncNativeNotifications("med_", alarms);
  }, [isNativeAndroid, user, medicines, medicineLogs, todayDoses, snoozedUntil, now]);
  reactExports.useEffect(() => {
    if (isNativeAndroid) return;
    if (!notificationsSupported() || Notification.permission !== "granted") return;
    const todayStr = formatLocalDate(now);
    if (!notifiedRef.current || notifiedRef.current.date !== todayStr) {
      notifiedRef.current = { date: todayStr, doses: loadNotified$1(todayStr) };
    }
    const record = notifiedRef.current.doses;
    let changed = false;
    dueDoses.forEach((dose) => {
      const rec = record[dose.id] || { count: 0, lastAt: 0 };
      if (rec.count >= MAX_NOTIFICATIONS_PER_DOSE) return;
      if (rec.count > 0 && now.getTime() - rec.lastAt < REPEAT_AFTER_MS$1) return;
      showMedicineNotification(dose, rec.count > 0);
      record[dose.id] = { count: rec.count + 1, lastAt: now.getTime() };
      changed = true;
    });
    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEY$1, JSON.stringify(notifiedRef.current));
      } catch {
      }
    }
  }, [isNativeAndroid, dueDoses, now]);
  return { medicines, medicineLogs, todayDoses, dueDoses, snoozeDose, now };
}
const REPEAT_AFTER_MS = 30 * 60 * 1e3;
const MAX_NOTIFICATIONS_PER_REMINDER = 2;
const MAX_NATIVE_SYNC_REMINDERS = 40;
const MAX_NATIVE_LOOKAHEAD_MS = 30 * 864e5;
const STORAGE_KEY = "dayboard_task_reminded";
const loadNotifiedMap = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};
function useTaskReminders(tasks, now) {
  const notifiedRef = reactExports.useRef(null);
  const isNativeAndroid = isAndroidWidgetAvailable();
  const [permission, setPermission] = reactExports.useState(() => {
    if (isNativeAndroid) return "default";
    return notificationsSupported() ? Notification.permission : "unsupported";
  });
  reactExports.useEffect(() => {
    if (!isNativeAndroid) return;
    let active = true;
    const refresh = () => {
      checkNativeNotificationPermission().then((status) => {
        if (active && status) setPermission(status);
      });
    };
    refresh();
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isNativeAndroid]);
  const dueTaskReminders = reactExports.useMemo(() => {
    return tasks.filter((task) => isTaskReminderDue(task, now)).sort((a, b) => (a.reminderAt || "").localeCompare(b.reminderAt || ""));
  }, [tasks, now]);
  reactExports.useEffect(() => {
    if (!isNativeAndroid) return;
    const nowMs = Date.now();
    const horizonMs = nowMs + MAX_NATIVE_LOOKAHEAD_MS;
    const upcoming = (tasks || []).filter((task) => task && !task.isDeleted && task.column !== "completed" && task.reminderAt).map((task) => {
      const dt = parseLocalDateTime(task.reminderAt);
      if (!dt) return null;
      const triggerAtMs = dt.getTime();
      if (triggerAtMs <= nowMs + 1e3 || triggerAtMs > horizonMs) return null;
      return {
        id: `task_${task.id}`,
        title: `Reminder: ${task.content || "Task"}`,
        body: task.remarks ? String(task.remarks).slice(0, 120) : `Scheduled for ${formatReminderLabel(task.reminderAt, new Date(nowMs))}`,
        triggerAtMs,
        channelId: "dayboard_reminders",
        action: "open",
        tab: ["today", "work", "workout", "habit"].includes(task.column) ? task.column : "today",
        taskId: task.id,
        vibrationMs: 0,
        soundEnabled: true
      };
    }).filter(Boolean).sort((a, b) => a.triggerAtMs - b.triggerAtMs).slice(0, MAX_NATIVE_SYNC_REMINDERS);
    syncNativeNotifications("task_", upcoming);
  }, [isNativeAndroid, tasks]);
  reactExports.useEffect(() => {
    if (isNativeAndroid) return;
    if (!notificationsSupported() || Notification.permission !== "granted") return;
    if (!notifiedRef.current) {
      notifiedRef.current = loadNotifiedMap();
    }
    const record = notifiedRef.current;
    const activeKeys = /* @__PURE__ */ new Set();
    let changed = false;
    dueTaskReminders.forEach((task) => {
      const key = `${task.id}_${task.reminderAt}`;
      activeKeys.add(key);
      const entry = record[key] || { count: 0, lastAt: 0 };
      if (entry.count >= MAX_NOTIFICATIONS_PER_REMINDER) return;
      if (entry.count > 0 && now.getTime() - entry.lastAt < REPEAT_AFTER_MS) return;
      showTaskReminderNotification(task, entry.count > 0);
      record[key] = { count: entry.count + 1, lastAt: now.getTime() };
      changed = true;
    });
    const cutoff = now.getTime() - 7 * 864e5;
    Object.keys(record).forEach((key) => {
      var _a;
      if (!activeKeys.has(key) && (((_a = record[key]) == null ? void 0 : _a.lastAt) || 0) < cutoff) {
        delete record[key];
        changed = true;
      }
    });
    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch {
      }
    }
  }, [isNativeAndroid, dueTaskReminders, now]);
  const requestNotificationPermission = async () => {
    if (isNativeAndroid) {
      const next2 = await requestNativeNotificationPermission();
      setPermission(next2);
      return next2;
    }
    const next = await requestMedicineNotificationPermission();
    setPermission(next);
    return next;
  };
  return { dueTaskReminders, notificationPermission: permission, requestNotificationPermission };
}
const __vite_import_meta_env__$1 = {};
const OMDB_BASE_URL = "https://www.omdbapi.com/";
const DEFAULT_OMDB_KEY = typeof import.meta !== "undefined" && (__vite_import_meta_env__$1 == null ? void 0 : __vite_import_meta_env__$1.VITE_OMDB_API_KEY) || "c6aaf90e";
const getOmdbApiKey = () => {
  try {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem("dayboard_omdb_key");
      if (saved && saved.trim()) return saved.trim();
    }
  } catch {
  }
  return String(DEFAULT_OMDB_KEY).trim();
};
const extractImdbId = (value) => {
  const str = String(value || "").trim();
  if (!str) return "";
  const match = str.match(/\b(tt\d{6,10})\b/i);
  return match ? match[1].toLowerCase() : "";
};
const cleanOmdbString = (value, maxLen) => {
  const trimmed = String(value || "").trim();
  if (!trimmed || trimmed.toUpperCase() === "N/A") return "";
  return maxLen ? trimmed.slice(0, maxLen) : trimmed;
};
const sanitizePosterUrl = (poster) => {
  const raw = cleanOmdbString(poster, 2048);
  if (!raw) return "";
  if (/^https:\/\//i.test(raw)) return raw;
  if (/^http:\/\//i.test(raw)) return raw.replace(/^http:\/\//i, "https://");
  return "";
};
const parseImdbRating = (rating) => {
  const clean = cleanOmdbString(rating);
  if (!clean) return null;
  const num = Number(clean);
  if (!Number.isFinite(num) || num < 0 || num > 10) return null;
  return Math.round(num * 10) / 10;
};
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const parseOmdbReleased = (value) => {
  const clean = cleanOmdbString(value);
  const match = clean.match(/^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\s+(\d{4})$/);
  if (!match) return /^\d{4}-\d{2}-\d{2}$/.test(clean) ? clean : "";
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${String(month).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
};
const mapOmdbTypeToMediaType = (omdbType, fallback = "Movie") => {
  const lower = String(omdbType || "").trim().toLowerCase();
  if (lower === "series" || lower === "episode") return "Show";
  if (lower === "movie") return "Movie";
  return fallback === "Show" ? "Show" : "Movie";
};
const normalizeOmdbPayload = (data, fallbackMediaType = "Movie") => {
  if (!data || data.Response === "False") return null;
  const imdbId = extractImdbId(data.imdbID);
  return {
    matchedTitle: cleanOmdbString(data.Title, 300),
    mediaType: mapOmdbTypeToMediaType(data.Type, fallbackMediaType),
    imdbId,
    imdbRating: parseImdbRating(data.imdbRating),
    releaseYear: cleanOmdbString(data.Year, 30),
    // First release / first air date, or 'TBA' when OMDb has none yet
    releaseDate: parseOmdbReleased(data.Released) || "TBA",
    genre: cleanOmdbString(data.Genre, 200),
    plot: cleanOmdbString(data.Plot, 1900),
    posterUrl: sanitizePosterUrl(data.Poster),
    imdbUrl: imdbId ? `https://www.imdb.com/title/${imdbId}/` : ""
  };
};
const requestOmdb = async (params, apiKey, fetchFn = fetch) => {
  const key = String(apiKey ?? getOmdbApiKey()).trim();
  if (!key) return null;
  const searchParams = new URLSearchParams({ ...params, apikey: key });
  const response = await fetchFn(`${OMDB_BASE_URL}?${searchParams.toString()}`);
  if (!response.ok) return null;
  return response.json();
};
const fetchOmdbById = async (imdbId, { apiKey, fetchFn = fetch, fallbackMediaType = "Movie" } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;
  const data = await requestOmdb({ i: cleanId, plot: "short" }, apiKey, fetchFn);
  return normalizeOmdbPayload(data, fallbackMediaType);
};
const fetchOmdbMetadata = async ({
  title = "",
  mediaType = "Movie",
  url = "",
  imdbId = "",
  apiKey,
  fetchFn = fetch
} = {}) => {
  var _a, _b, _c, _d;
  const explicitId = extractImdbId(imdbId) || extractImdbId(url) || extractImdbId(title);
  if (explicitId) {
    return fetchOmdbById(explicitId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) return null;
  const omdbType = mediaType === "Show" ? "series" : "movie";
  const typedData = await requestOmdb(
    { t: cleanTitle, type: omdbType, plot: "short" },
    apiKey,
    fetchFn
  );
  const typedResult = normalizeOmdbPayload(typedData, mediaType);
  if (typedResult) return typedResult;
  const fallbackData = await requestOmdb({ t: cleanTitle, plot: "short" }, apiKey, fetchFn);
  const untypedResult = normalizeOmdbPayload(fallbackData, mediaType);
  if (untypedResult) return untypedResult;
  const typedSearch = await requestOmdb({ s: cleanTitle, type: omdbType }, apiKey, fetchFn);
  const firstTypedId = extractImdbId((_b = (_a = typedSearch == null ? void 0 : typedSearch.Search) == null ? void 0 : _a[0]) == null ? void 0 : _b.imdbID);
  if (firstTypedId) {
    return fetchOmdbById(firstTypedId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }
  const anySearch = await requestOmdb({ s: cleanTitle }, apiKey, fetchFn);
  const firstAnyId = extractImdbId((_d = (_c = anySearch == null ? void 0 : anySearch.Search) == null ? void 0 : _c[0]) == null ? void 0 : _d.imdbID);
  if (firstAnyId) {
    return fetchOmdbById(firstAnyId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }
  return null;
};
const searchOmdbCandidates = async (queryStr, { apiKey, fetchFn = fetch } = {}) => {
  const cleanQuery = String(queryStr || "").trim();
  if (!cleanQuery) return [];
  const directId = extractImdbId(cleanQuery);
  if (directId) {
    const exact = await fetchOmdbById(directId, { apiKey, fetchFn });
    return exact ? [
      {
        imdbId: exact.imdbId,
        title: exact.matchedTitle,
        year: exact.releaseYear,
        mediaType: exact.mediaType,
        posterUrl: exact.posterUrl
      }
    ] : [];
  }
  const data = await requestOmdb({ s: cleanQuery }, apiKey, fetchFn);
  if (!data || data.Response === "False" || !Array.isArray(data.Search)) return [];
  const seen2 = /* @__PURE__ */ new Set();
  const candidates = [];
  data.Search.forEach((entry) => {
    const id = extractImdbId(entry == null ? void 0 : entry.imdbID);
    if (!id || seen2.has(id)) return;
    seen2.add(id);
    candidates.push({
      imdbId: id,
      title: cleanOmdbString(entry.Title, 300),
      year: cleanOmdbString(entry.Year, 30),
      mediaType: mapOmdbTypeToMediaType(entry.Type, "Movie"),
      posterUrl: sanitizePosterUrl(entry.Poster)
    });
  });
  return candidates.slice(0, 8);
};
const parseTotalSeasons = (value) => {
  const num = Number.parseInt(cleanOmdbString(value), 10);
  return Number.isFinite(num) && num > 0 && num <= 100 ? num : null;
};
const getTodayDateKey = () => {
  const d = /* @__PURE__ */ new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};
const countAiredEpisodesInSeason = (seasonData, todayKey = getTodayDateKey()) => {
  if (!seasonData || seasonData.Response === "False" || !Array.isArray(seasonData.Episodes)) {
    return 0;
  }
  let count = 0;
  let maxEpNum = 0;
  seasonData.Episodes.forEach((ep) => {
    const rel = cleanOmdbString(ep == null ? void 0 : ep.Released);
    const isRealDate = /^\d{4}-\d{2}-\d{2}$/.test(rel) && Number(rel.slice(0, 4)) >= 1920;
    const aired = isRealDate ? rel <= todayKey : parseImdbRating(ep == null ? void 0 : ep.imdbRating) !== null;
    if (!aired) return;
    count += 1;
    const epNum = Number.parseInt(cleanOmdbString(ep == null ? void 0 : ep.Episode), 10);
    if (Number.isFinite(epNum) && epNum > 0 && epNum <= 1e3) {
      maxEpNum = Math.max(maxEpNum, epNum);
    }
  });
  if (count === 0) return 0;
  return maxEpNum > 0 ? maxEpNum : count;
};
const fetchOmdbSeasonEpisodeCounts = async (imdbId, { apiKey, fetchFn = fetch, todayKey = getTodayDateKey(), maxSeasons = 40 } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;
  const s1Data = await requestOmdb({ i: cleanId, Season: "1" }, apiKey, fetchFn);
  if (!s1Data) return null;
  if (s1Data.Response === "False") return [];
  const total = Math.min(maxSeasons, parseTotalSeasons(s1Data.totalSeasons) || 1);
  const counts = new Array(total).fill(0);
  counts[0] = countAiredEpisodesInSeason(s1Data, todayKey);
  const remaining = [];
  for (let s = 2; s <= total; s += 1) remaining.push(s);
  const BATCH_SIZE = 5;
  for (let idx = 0; idx < remaining.length; idx += BATCH_SIZE) {
    const chunk = remaining.slice(idx, idx + BATCH_SIZE);
    const results = await Promise.all(
      chunk.map(
        (s) => requestOmdb({ i: cleanId, Season: String(s) }, apiKey, fetchFn).catch(() => null)
      )
    );
    results.forEach((data, cIdx) => {
      const seasonNum = chunk[cIdx];
      counts[seasonNum - 1] = countAiredEpisodesInSeason(data, todayKey);
    });
  }
  while (counts.length > 0 && counts[counts.length - 1] === 0) {
    counts.pop();
  }
  return counts;
};
const fetchOmdbTotalSeasons = async (imdbId, { apiKey, fetchFn = fetch } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;
  const data = await requestOmdb({ i: cleanId }, apiKey, fetchFn);
  if (!data || data.Response === "False") return null;
  return parseTotalSeasons(data.totalSeasons);
};
const fetchOmdbSeasonPremiere = async (imdbId, season, { apiKey, fetchFn = fetch } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId || !season) return "";
  const data = await requestOmdb({ i: cleanId, Season: String(season) }, apiKey, fetchFn);
  if (!data || data.Response === "False" || !Array.isArray(data.Episodes)) return "";
  const dates = data.Episodes.map((ep) => cleanOmdbString(ep == null ? void 0 : ep.Released)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  return dates[0] || "";
};
const __vite_import_meta_env__ = {};
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const getTmdbApiKey = () => String(typeof import.meta !== "undefined" && (__vite_import_meta_env__ == null ? void 0 : __vite_import_meta_env__.VITE_TMDB_API_KEY) || "").trim();
const isDateKey = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
const requestTmdb = async (path, params, apiKey, fetchFn) => {
  const searchParams = new URLSearchParams({ ...params, api_key: apiKey });
  const response = await fetchFn(`${TMDB_BASE_URL}${path}?${searchParams.toString()}`);
  if (!response.ok) return null;
  return response.json();
};
const normalizeTmdbShow = (data) => {
  var _a;
  if (!data || typeof data !== "object") return null;
  const lastAired = Number((_a = data.last_episode_to_air) == null ? void 0 : _a.season_number) || 0;
  const next = data.next_episode_to_air;
  const seasonDates = {};
  (Array.isArray(data.seasons) ? data.seasons : []).forEach((s) => {
    const n = Number(s == null ? void 0 : s.season_number);
    if (n > 0 && isDateKey(s.air_date)) seasonDates[n] = s.air_date;
  });
  if (next && Number(next.episode_number) === 1 && isDateKey(next.air_date)) {
    seasonDates[Number(next.season_number)] = next.air_date;
  }
  const totalSeasons = Math.max(lastAired, Number(data.number_of_seasons) || 0, Number(next == null ? void 0 : next.season_number) || 0);
  if (!totalSeasons) return null;
  const nextEpisode = next && isDateKey(next.air_date) && Number(next.season_number) > 0 && Number(next.episode_number) > 0 ? { date: next.air_date, season: Number(next.season_number), episode: Number(next.episode_number) } : null;
  return { airedSeasons: lastAired || null, totalSeasons, seasonDates, nextEpisode };
};
const fetchTmdbShowByImdbId = async (imdbId, { apiKey = getTmdbApiKey(), fetchFn = fetch } = {}) => {
  var _a, _b;
  const cleanId = String(imdbId || "").trim().toLowerCase();
  if (!apiKey || !/^tt\d{6,10}$/.test(cleanId)) return null;
  const found = await requestTmdb(`/find/${cleanId}`, { external_source: "imdb_id" }, apiKey, fetchFn);
  const tmdbId = (_b = (_a = found == null ? void 0 : found.tv_results) == null ? void 0 : _a[0]) == null ? void 0 : _b.id;
  if (!tmdbId) return null;
  const show = await requestTmdb(`/tv/${tmdbId}`, {}, apiKey, fetchFn);
  return normalizeTmdbShow(show);
};
const MEDIA_TYPES = ["Movie", "Show"];
const WATCH_STATUSES = ["To Watch", "Watching", "Watched"];
const PLATFORM_SUGGESTIONS = [
  "Netflix",
  "Prime Video",
  "JioHotstar",
  "Apple TV+",
  "YouTube",
  "SonyLIV",
  "ZEE5",
  "MUBI",
  "Theater"
];
const normalizeWatchlistUrl = (url) => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return /^https?:\/\//i.test(trimmed) ? trimmed : "";
  }
  return `https://${trimmed}`;
};
const clampWatchRating = (value) => {
  if (value === null || value === void 0 || value === "") return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(5, Math.max(1, Math.round(num)));
};
const STATUS_SORT_RANK = {
  Watching: 0,
  "To Watch": 1,
  Watched: 2
};
const normalizeWatchStatus = (item) => {
  if (WATCH_STATUSES.includes(item == null ? void 0 : item.status)) return item.status;
  return "To Watch";
};
const normalizeMediaType = (item) => {
  if ((item == null ? void 0 : item.mediaType) === "Show") return "Show";
  return "Movie";
};
const WATCHLIST_SORT_OPTIONS = {
  DEFAULT: "default",
  IMDB_HIGH: "imdb_desc",
  TASTE_MATCH: "taste_match"
};
const sortWatchlistItems = (items = [], sortBy = WATCHLIST_SORT_OPTIONS.DEFAULT) => [...items].sort((a, b) => {
  const statusA = normalizeWatchStatus(a);
  const statusB = normalizeWatchStatus(b);
  const rankDiff = (STATUS_SORT_RANK[statusA] ?? 1) - (STATUS_SORT_RANK[statusB] ?? 1);
  if (rankDiff !== 0) return rankDiff;
  if (sortBy === WATCHLIST_SORT_OPTIONS.IMDB_HIGH) {
    const imdbA = Number.isFinite(Number(a.imdbRating)) && a.imdbRating !== "" && a.imdbRating !== null ? Number(a.imdbRating) : -1;
    const imdbB = Number.isFinite(Number(b.imdbRating)) && b.imdbRating !== "" && b.imdbRating !== null ? Number(b.imdbRating) : -1;
    if (imdbB !== imdbA) return imdbB - imdbA;
  }
  if (statusA === "Watched" && statusB === "Watched") {
    const watchedDiff = (Number(b.watchedAt) || 0) - (Number(a.watchedAt) || 0);
    if (watchedDiff !== 0) return watchedDiff;
  }
  return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
});
const filterWatchlistItems = (items = [], { query: query2 = "", statusFilter = "all", platformFilter = "all" } = {}) => {
  const needle = String(query2 || "").trim().toLowerCase();
  const platformNeedle = platformFilter && platformFilter !== "all" ? String(platformFilter).trim().toLowerCase() : null;
  return items.filter((item) => {
    const status = normalizeWatchStatus(item);
    if (statusFilter === "unwatched") {
      if (status === "Watched") return false;
    } else if (statusFilter !== "all" && status !== statusFilter) {
      return false;
    }
    if (platformNeedle) {
      const itemPlatform = String(item.platform || "").trim().toLowerCase();
      if (itemPlatform !== platformNeedle) return false;
    }
    if (!needle) return true;
    const haystack = [item.title, item.platform, item.progress, item.notes, item.genre, item.releaseYear].map((v) => String(v || "").toLowerCase()).join(" ");
    return haystack.includes(needle);
  });
};
const getDistinctPlatforms = (items = []) => {
  const map = /* @__PURE__ */ new Map();
  items.forEach((item) => {
    const clean = String((item == null ? void 0 : item.platform) || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!map.has(key)) map.set(key, clean);
  });
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
};
const pickRandomToWatch = (items = [], excludeId = null, randomFn = Math.random, today = void 0) => {
  const candidates = items.filter(
    (item) => normalizeWatchStatus(item) !== "Watched" && !isArchivedWatchItem(item) && !isUnreleased(item, today)
  );
  if (candidates.length === 0) return null;
  const pool = excludeId && candidates.length > 1 ? candidates.filter((item) => item.id !== excludeId) : candidates;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(randomFn() * pool.length)));
  return pool[idx];
};
const isArchivedWatchItem = (item) => (item == null ? void 0 : item.archived) === true;
const splitArchivedWatchItems = (items = []) => {
  const active = [];
  const archived = [];
  items.forEach((item) => {
    if (isArchivedWatchItem(item)) archived.push(item);
    else active.push(item);
  });
  return { active, archived };
};
const MAX_SEASON = 100;
const MAX_EPISODE = 1e3;
const toBoundedInt = (value, min, max) => {
  if (value === null || value === void 0 || value === "") return null;
  const num = Math.floor(Number(value));
  if (!Number.isFinite(num)) return null;
  return Math.min(max, Math.max(min, num));
};
const clampSeason = (value) => toBoundedInt(value, 1, MAX_SEASON);
const clampEpisode = (value) => toBoundedInt(value, 0, MAX_EPISODE);
const parseEpisodeProgress = (text) => {
  const str = String(text || "").trim();
  if (!str) return null;
  const match = str.match(
    /\b(?:s|season)\s*0*(\d{1,3})(?:\s*[,·:\-/]?\s*(?:e|ep|episode)\s*0*(\d{1,4}))?\b/i
  );
  if (!match) return null;
  const season = clampSeason(match[1]);
  if (!season) return null;
  return { season, episode: match[2] !== void 0 ? clampEpisode(match[2]) : 0 };
};
const normalizeSeasonEpisodes = (seasonEpisodes) => {
  if (!Array.isArray(seasonEpisodes)) return null;
  const cleaned = seasonEpisodes.slice(0, MAX_SEASON).map((n) => {
    const num = Math.floor(Number(n));
    return Number.isFinite(num) && num > 0 ? Math.min(MAX_EPISODE, num) : 0;
  });
  while (cleaned.length > 0 && cleaned[cleaned.length - 1] === 0) {
    cleaned.pop();
  }
  return cleaned;
};
const getSeasonMaxEpisodes = (item, season) => {
  const counts = normalizeSeasonEpisodes(item == null ? void 0 : item.seasonEpisodes);
  const s = clampSeason(season);
  if (!counts || !s) return null;
  return counts[s - 1] ?? 0;
};
const clampProgressToSeasonEpisodes = (progress, seasonEpisodes) => {
  if (!(progress == null ? void 0 : progress.season)) return progress;
  const counts = normalizeSeasonEpisodes(seasonEpisodes);
  if (!counts || counts.length === 0) return progress;
  const maxSeason = counts.length;
  const season = Math.min(progress.season, maxSeason);
  const seasonMax = counts[season - 1] ?? 0;
  const episode = seasonMax > 0 ? Math.min(progress.episode, seasonMax) : progress.episode;
  return { season, episode };
};
const getEpisodeProgress = (item) => {
  const season = clampSeason(item == null ? void 0 : item.season);
  const raw = season ? { season, episode: clampEpisode(item == null ? void 0 : item.episode) ?? 0 } : parseEpisodeProgress(item == null ? void 0 : item.progress);
  return clampProgressToSeasonEpisodes(raw, item == null ? void 0 : item.seasonEpisodes);
};
const formatEpisodeProgress = (progress, seasonMax = null) => {
  if (!(progress == null ? void 0 : progress.season)) return "";
  if (progress.episode > 0) {
    return seasonMax && seasonMax > 0 ? `S${progress.season} E${progress.episode}/${seasonMax}` : `S${progress.season} E${progress.episode}`;
  }
  return `S${progress.season}`;
};
const getNextEpisodeProgress = (item) => {
  if (isUnreleased(item)) return null;
  const counts = normalizeSeasonEpisodes(item == null ? void 0 : item.seasonEpisodes);
  const current = getEpisodeProgress(item) || { season: 1, episode: 0 };
  if (!counts) {
    return { season: current.season, episode: Math.min(MAX_EPISODE, current.episode + 1) };
  }
  if (counts.length === 0) return null;
  const seasonMax = counts[current.season - 1] ?? 0;
  if (current.episode < seasonMax) {
    return { season: current.season, episode: current.episode + 1 };
  }
  for (let nextS = current.season + 1; nextS <= counts.length; nextS += 1) {
    if (counts[nextS - 1] > 0) {
      return { season: nextS, episode: 1 };
    }
  }
  return null;
};
const getNextSeasonProgress = (item) => {
  const counts = normalizeSeasonEpisodes(item == null ? void 0 : item.seasonEpisodes);
  const current = getEpisodeProgress(item) || { season: 0 };
  const cap = counts && counts.length > 0 ? counts.length : MAX_SEASON;
  const nextSeason = Math.min(cap, current.season + 1);
  return { season: Math.max(1, nextSeason), episode: 0 };
};
const getUserRating10 = (item) => {
  const raw = item == null ? void 0 : item.userRating;
  if (raw !== null && raw !== void 0 && raw !== "") {
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) return Math.min(10, num);
  }
  return clampWatchRating(item == null ? void 0 : item.rating) * 2;
};
const getUserStars = (item) => clampWatchRating(getUserRating10(item) / 2);
const ratingFieldsFromStars = (stars) => {
  const clean = clampWatchRating(stars);
  return { rating: clean, userRating: clean * 2 };
};
const MIN_RATED_FOR_TASTE = 1;
const TASTE_WEIGHT = 0.5;
const splitGenres = (genre) => String(genre || "").split(",").map((g) => g.trim()).filter(Boolean);
const getImdbRating10 = (item) => {
  const raw = item == null ? void 0 : item.imdbRating;
  if (raw === null || raw === void 0 || raw === "") return null;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 && num <= 10 ? num : null;
};
const buildTasteProfile = (items = []) => {
  const rated = items.filter((item) => getUserRating10(item) > 0);
  if (rated.length < MIN_RATED_FOR_TASTE) {
    return { ready: false, ratedCount: rated.length, average: 0, genres: {}, topGenres: [] };
  }
  const average = rated.reduce((sum, item) => sum + getUserRating10(item), 0) / rated.length;
  const totals = /* @__PURE__ */ new Map();
  rated.forEach((item) => {
    const rating = getUserRating10(item);
    splitGenres(item.genre).forEach((g) => {
      const key = g.toLowerCase();
      const entry = totals.get(key) || { name: g, sum: 0, count: 0 };
      entry.sum += rating;
      entry.count += 1;
      totals.set(key, entry);
    });
  });
  const genres = {};
  totals.forEach((entry, key) => {
    genres[key] = { name: entry.name, count: entry.count, average: entry.sum / entry.count };
  });
  const topGenres = Object.values(genres).sort((a, b) => b.average - a.average || b.count - a.count).slice(0, 3).map((g) => g.name);
  return { ready: true, ratedCount: rated.length, average, genres, topGenres };
};
const round1 = (n) => Math.round(n * 10) / 10;
const predictTasteMatch = (item, profile) => {
  if (!(profile == null ? void 0 : profile.ready)) return null;
  const known = splitGenres(item == null ? void 0 : item.genre).map((g) => profile.genres[g.toLowerCase()]).filter(Boolean);
  const usedOverallAverage = known.length === 0;
  const genreScore = usedOverallAverage ? profile.average : known.reduce((sum, g) => sum + g.average, 0) / known.length;
  const imdbRating = getImdbRating10(item);
  const predicted = imdbRating === null ? genreScore : TASTE_WEIGHT * genreScore + (1 - TASTE_WEIGHT) * imdbRating;
  return {
    predicted: round1(predicted),
    genreScore: round1(genreScore),
    imdbRating,
    usedOverallAverage,
    likedGenres: known.filter((g) => g.average >= profile.average).map((g) => g.name)
  };
};
const sortByTasteMatch = (items = [], profile) => [...items].sort((a, b) => {
  var _a, _b;
  const rankDiff = (STATUS_SORT_RANK[normalizeWatchStatus(a)] ?? 1) - (STATUS_SORT_RANK[normalizeWatchStatus(b)] ?? 1);
  if (rankDiff !== 0) return rankDiff;
  const scoreA = ((_a = predictTasteMatch(a, profile)) == null ? void 0 : _a.predicted) ?? -1;
  const scoreB = ((_b = predictTasteMatch(b, profile)) == null ? void 0 : _b.predicted) ?? -1;
  if (scoreB !== scoreA) return scoreB - scoreA;
  return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
});
const SEASON_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1e3;
const NEW_SEASON_BANNER_DAYS = 14;
const toLocalDateKey = (date = /* @__PURE__ */ new Date()) => {
  const d = new Date(date);
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};
const isSeasonCheckDue = (item, now = Date.now(), { allShows = false } = {}) => {
  if (normalizeMediaType(item) !== "Show" || !(item == null ? void 0 : item.imdbId)) return false;
  const waiting = Boolean(clampSeason(item.upcomingSeason));
  if (!allShows && normalizeWatchStatus(item) !== "Watched" && !waiting) return false;
  const last = Number(item.seasonCheckedAt) || 0;
  return now - last >= SEASON_CHECK_INTERVAL_MS;
};
const getKnownSeasons = (item, totalSeasons) => clampSeason(item == null ? void 0 : item.knownSeasons) ?? clampSeason(totalSeasons);
const getNewSeasonNumber = (item, totalSeasons, airedSeasons = null) => {
  const total = clampSeason(totalSeasons);
  const known = getKnownSeasons(item, clampSeason(airedSeasons) ?? total);
  return total && known && total > known ? known + 1 : null;
};
const planSeasonUpdate = (item, { totalSeasons = null, premiereDate = "", airedSeasons = null, nextEpisode } = {}, { now = Date.now(), today = toLocalDateKey(now) } = {}) => {
  const total = clampSeason(totalSeasons);
  if (!total) return { seasonCheckedAt: now };
  const episodeFields = nextEpisode === void 0 ? {} : {
    nextEpisodeDate: (nextEpisode == null ? void 0 : nextEpisode.date) || null,
    nextEpisodeSeason: nextEpisode ? clampSeason(nextEpisode.season) : null,
    nextEpisodeNumber: nextEpisode ? clampEpisode(nextEpisode.episode) : null
  };
  const known = getKnownSeasons(item, clampSeason(airedSeasons) ?? total);
  const next = known && total > known ? known + 1 : null;
  if (!next) {
    return {
      seasonCheckedAt: now,
      knownSeasons: known,
      upcomingSeason: null,
      upcomingSeasonDate: null,
      ...episodeFields
    };
  }
  const isFinished = normalizeWatchStatus(item) === "Watched";
  const alreadyAiredForOthers = (clampSeason(airedSeasons) ?? 0) >= next;
  if (!isFinished) {
    return {
      seasonCheckedAt: now,
      knownSeasons: alreadyAiredForOthers || premiereDate && premiereDate <= today ? next : known,
      upcomingSeason: null,
      upcomingSeasonDate: null,
      ...episodeFields
    };
  }
  const alreadyAired = (clampSeason(airedSeasons) ?? 0) >= next;
  if (alreadyAired || premiereDate && premiereDate <= today) {
    return {
      status: "To Watch",
      watchedAt: null,
      archived: false,
      archivedAt: null,
      season: next,
      episode: 0,
      knownSeasons: next,
      upcomingSeason: null,
      upcomingSeasonDate: null,
      newSeasonAt: now,
      seasonCheckedAt: now,
      ...episodeFields
    };
  }
  return {
    seasonCheckedAt: now,
    knownSeasons: known,
    upcomingSeason: next,
    upcomingSeasonDate: premiereDate || null,
    ...episodeFields
  };
};
const getSeasonAlertKey = (item, kind) => `${item.id}:${kind}:${kind === "live" ? item.knownSeasons : item.upcomingSeason}`;
const getSeasonAlerts = (items = [], now = Date.now(), dismissed = /* @__PURE__ */ new Set()) => {
  const live = [];
  const upcoming = [];
  items.forEach((item) => {
    if (normalizeMediaType(item) !== "Show") return;
    const newSeasonAt = Number(item.newSeasonAt) || 0;
    if (newSeasonAt > 0 && now - newSeasonAt < NEW_SEASON_BANNER_DAYS * 24 * 60 * 60 * 1e3 && normalizeWatchStatus(item) !== "Watched" && !dismissed.has(getSeasonAlertKey(item, "live"))) {
      live.push(item);
    } else if (clampSeason(item.upcomingSeason) && !dismissed.has(getSeasonAlertKey(item, "upcoming"))) {
      upcoming.push(item);
    }
  });
  upcoming.sort(
    (a, b) => String(a.upcomingSeasonDate || "9999").localeCompare(String(b.upcomingSeasonDate || "9999"))
  );
  return { live, upcoming };
};
const normalizeTitleKey = (title) => String(title || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");
const findExistingWatchItem = (items = [], { title = "", imdbId = "", mediaType = "" } = {}) => {
  const id = String(imdbId || "").trim().toLowerCase();
  if (id) {
    const byId = items.find((item) => String((item == null ? void 0 : item.imdbId) || "").toLowerCase() === id);
    if (byId) return byId;
  }
  const key = normalizeTitleKey(title);
  if (!key) return null;
  return items.find(
    (item) => normalizeTitleKey(item == null ? void 0 : item.title) === key && (!mediaType || normalizeMediaType(item) === normalizeMediaType({ mediaType }))
  ) || null;
};
const getStartYear = (item) => {
  const match = String((item == null ? void 0 : item.releaseYear) || "").match(/\d{4}/);
  return match ? Number(match[0]) : null;
};
const getReleaseInfo = (item, today = toLocalDateKey()) => {
  const date = String((item == null ? void 0 : item.releaseDate) || "");
  const currentYear = Number(today.slice(0, 4));
  const startYear = getStartYear(item);
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { unreleased: date > today, date };
  }
  if (startYear && (startYear > currentYear || date === "TBA" && startYear === currentYear)) {
    return { unreleased: true, date: "" };
  }
  return { unreleased: false, date: "" };
};
const isUnreleased = (item, today) => getReleaseInfo(item, today).unreleased;
const needsReleaseDateLookup = (item, today = toLocalDateKey()) => {
  if (!(item == null ? void 0 : item.imdbId) || item.releaseDate) return false;
  if (normalizeWatchStatus(item) === "Watched" || isArchivedWatchItem(item)) return false;
  const startYear = getStartYear(item);
  return !startYear || startYear >= Number(today.slice(0, 4));
};
const PREMIERE_NOTICE_DAYS = 7;
const daysBetween = (fromKey, toKey) => {
  const [y1, m1, d1] = fromKey.split("-").map(Number);
  const [y2, m2, d2] = toKey.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
};
const getShowNotices = (items = [], today = toLocalDateKey()) => {
  const notices = [];
  items.forEach((item) => {
    if (normalizeMediaType(item) !== "Show") return;
    const title = item.title || "A show";
    const upcoming = clampSeason(item.upcomingSeason);
    const premiere = String(item.upcomingSeasonDate || "");
    if (upcoming && /^\d{4}-\d{2}-\d{2}$/.test(premiere)) {
      const days = daysBetween(today, premiere);
      if (days >= 1 && days <= PREMIERE_NOTICE_DAYS) {
        notices.push({
          key: `${item.id}:premiere:S${upcoming}`,
          itemId: item.id,
          kind: "premiere",
          days,
          message: days === 1 ? `${title}: Season ${upcoming} starts tomorrow` : `${title}: Season ${upcoming} starts in ${days} days`
        });
      }
    }
    if (isArchivedWatchItem(item) && !upcoming) return;
    const epDate = String(item.nextEpisodeDate || "");
    const s = clampSeason(item.nextEpisodeSeason);
    const e = clampEpisode(item.nextEpisodeNumber);
    if (s && e && /^\d{4}-\d{2}-\d{2}$/.test(epDate) && daysBetween(today, epDate) === 1) {
      notices.push({
        key: `${item.id}:ep:S${s}E${e}`,
        itemId: item.id,
        kind: "episode",
        days: 1,
        message: `${title}: S${s} E${e} airs tomorrow`
      });
    }
  });
  return notices;
};
const CHECKS_PER_RUN = 8;
const NOTIFIED_KEY = "dayboard_show_notices_sent";
const loadNotified = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || "[]");
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return /* @__PURE__ */ new Set();
  }
};
function useWatchlistAlerts(user, watchlist, now, showToast) {
  const running = reactExports.useRef(false);
  const tried = reactExports.useRef(/* @__PURE__ */ new Set());
  reactExports.useEffect(() => {
    if (running.current || !user) return;
    const useTmdb = Boolean(getTmdbApiKey());
    const due = watchlist.filter((item) => isSeasonCheckDue(item, Date.now(), { allShows: useTmdb }) && !tried.current.has(item.id)).slice(0, CHECKS_PER_RUN);
    if (due.length === 0) return;
    running.current = true;
    (async () => {
      for (const item of due) {
        tried.current.add(item.id);
        try {
          let info;
          const tmdb = useTmdb ? await fetchTmdbShowByImdbId(item.imdbId).catch(() => null) : null;
          if (tmdb) {
            const nextSeason = getNewSeasonNumber(item, tmdb.totalSeasons, tmdb.airedSeasons);
            info = {
              totalSeasons: tmdb.totalSeasons,
              airedSeasons: tmdb.airedSeasons,
              premiereDate: nextSeason && tmdb.seasonDates[nextSeason] || "",
              nextEpisode: tmdb.nextEpisode
            };
          } else {
            const totalSeasons = await fetchOmdbTotalSeasons(item.imdbId);
            const nextSeason = getNewSeasonNumber(item, totalSeasons);
            const premiereDate = nextSeason ? await fetchOmdbSeasonPremiere(item.imdbId, nextSeason) : "";
            info = { totalSeasons, premiereDate };
          }
          const seasonEpisodes = normalizeWatchStatus(item) !== "Watched" ? await fetchOmdbSeasonEpisodeCounts(item.imdbId).catch(() => null) : null;
          await updateDoc(doc(db, "watchlist", item.id), {
            ...planSeasonUpdate(item, info),
            ...Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}
          });
        } catch (err) {
          console.warn("watchlist season check:", (err == null ? void 0 : err.code) || (err == null ? void 0 : err.message) || err);
        }
      }
      running.current = false;
    })();
  }, [watchlist, user]);
  const today = toLocalDateKey(now || /* @__PURE__ */ new Date());
  reactExports.useEffect(() => {
    if (!user || watchlist.length === 0) return;
    const sent = loadNotified();
    const fresh = getShowNotices(watchlist, today).filter((n) => !sent.has(n.key));
    if (fresh.length === 0) return;
    fresh.forEach((n) => sent.add(n.key));
    try {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(Array.from(sent).slice(-300)));
    } catch {
    }
    const text = fresh.length === 1 ? fresh[0].message : `${fresh[0].message} (+${fresh.length - 1} more)`;
    showToast == null ? void 0 : showToast(`📺 ${text}`, { durationMs: 8e3 });
    if (notificationsSupported() && Notification.permission === "granted") {
      fresh.forEach((n) => {
        try {
          new Notification("Dayboard · Watchlist", { body: n.message, tag: n.key });
        } catch {
        }
      });
    }
  }, [watchlist, user, today]);
}
function useNetworkStatus() {
  const [isOnline, setIsOnline] = reactExports.useState(
    () => typeof navigator === "undefined" ? true : navigator.onLine !== false
  );
  reactExports.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);
  return isOnline;
}
const WIDGET_TABS = ["today", "work", "workout", "habit"];
const MAX_TASKS_PER_TAB = 25;
function isTaskActiveForWidgetTab(task, tabId, todayDate) {
  const isTodayTask = tabId === "today" && ["today", "weekend"].includes(task.column);
  if (task.column !== tabId && !isTodayTask) return false;
  if (isTodayTask || task.frequency && task.frequency !== "One Time") {
    return isTaskActiveOnDate(task, todayDate);
  }
  if (task.startDate) {
    const parsedStart = parseLocalDate(task.startDate);
    if (parsedStart && todayDate < parsedStart) return false;
  }
  return true;
}
function formatTaskMeta(task, currentDate) {
  const parts = [];
  if (task.priority && task.priority !== "Normal") {
    parts.push(task.priority);
  }
  if (task.dueDate) {
    if (task.dueDate < currentDate) {
      parts.push("Overdue");
    } else if (task.dueDate === currentDate) {
      parts.push("Due today");
    } else {
      parts.push(`Due ${task.dueDate.slice(5)}`);
    }
  }
  if (task.reminderAt && String(task.reminderAt).includes("T")) {
    const [, hhmm] = String(task.reminderAt).split("T");
    if (hhmm) parts.push(`⏰ ${formatTime12(hhmm)}`);
  }
  if (task.column === "workout") {
    parts.push(task.workoutType === "weighted" ? "Weighted · Tap to log" : "Tap to log");
  } else if (task.column === "habit") {
    parts.push(task.targetHours ? `${task.targetHours}h goal · Tap to log` : "Tap to log");
  } else if (task.frequency && task.frequency !== "One Time") {
    parts.push(task.frequency);
  }
  return parts.join(" · ");
}
function buildWidgetSnapshot({
  allActiveRootTasks,
  todayDate,
  currentDate,
  completedTodayCount,
  todayTaskTotal,
  todayCompletionPercent,
  dueDoses,
  rewardsData
}) {
  var _a;
  const tabs = {};
  WIDGET_TABS.forEach((tabId) => {
    const list = (allActiveRootTasks || []).filter((task) => isTaskActiveForWidgetTab(task, tabId, todayDate)).slice(0, MAX_TASKS_PER_TAB).map((task) => ({
      id: task.id,
      title: String(task.content || "").trim(),
      meta: formatTaskMeta(task, currentDate),
      priority: task.priority || "Normal",
      column: tabId,
      interactiveComplete: tabId === "today" || tabId === "work"
    }));
    tabs[tabId] = list;
  });
  const firstDue = Array.isArray(dueDoses) && dueDoses.length > 0 ? dueDoses[0] : null;
  const nextMedicineLabel = firstDue ? `${((_a = firstDue.medicine) == null ? void 0 : _a.name) || firstDue.medicineName || "Medicine"} · ${formatTime12(firstDue.time)}` : "";
  return {
    date: currentDate,
    updatedAt: Date.now(),
    streak: Number((rewardsData == null ? void 0 : rewardsData.currentStreak) || 0),
    level: Number((rewardsData == null ? void 0 : rewardsData.level) || 1),
    completedCount: Number(completedTodayCount || 0),
    totalCount: Number(todayTaskTotal || 0),
    completionPercent: Number(todayCompletionPercent || 0),
    dueMedicinesCount: Array.isArray(dueDoses) ? dueDoses.length : 0,
    nextMedicineLabel,
    tabs
  };
}
function useAndroidWidgetSync({
  user,
  tasks,
  tasksLoaded,
  allActiveRootTasks,
  todayDate,
  currentDate,
  completedTodayCount,
  todayTaskTotal,
  todayCompletionPercent,
  dueDoses,
  rewardsData,
  onCompleteTaskFromWidget,
  onWidgetLaunchAction
}) {
  const tasksRef = reactExports.useRef(tasks);
  const tasksLoadedRef = reactExports.useRef(Boolean(tasksLoaded));
  const completeRef = reactExports.useRef(onCompleteTaskFromWidget);
  const launchRef = reactExports.useRef(onWidgetLaunchAction);
  const lastPayloadHashRef = reactExports.useRef("");
  reactExports.useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);
  reactExports.useEffect(() => {
    tasksLoadedRef.current = Boolean(tasksLoaded);
  }, [tasksLoaded]);
  reactExports.useEffect(() => {
    completeRef.current = onCompleteTaskFromWidget;
  }, [onCompleteTaskFromWidget]);
  reactExports.useEffect(() => {
    launchRef.current = onWidgetLaunchAction;
  }, [onWidgetLaunchAction]);
  const snapshot = reactExports.useMemo(
    () => buildWidgetSnapshot({
      allActiveRootTasks,
      todayDate,
      currentDate,
      completedTodayCount,
      todayTaskTotal,
      todayCompletionPercent,
      dueDoses,
      rewardsData
    }),
    [
      allActiveRootTasks,
      todayDate,
      currentDate,
      completedTodayCount,
      todayTaskTotal,
      todayCompletionPercent,
      dueDoses,
      rewardsData
    ]
  );
  const snapshotRef = reactExports.useRef(snapshot);
  const drainedRef = reactExports.useRef(false);
  reactExports.useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);
  reactExports.useEffect(() => {
    if (!user || !tasksLoaded || !drainedRef.current || !isAndroidWidgetAvailable()) return;
    const comparable = JSON.stringify({ ...snapshot, updatedAt: 0 });
    if (comparable === lastPayloadHashRef.current) return;
    lastPayloadHashRef.current = comparable;
    pushWidgetSnapshot(snapshot);
  }, [user, tasksLoaded, snapshot]);
  reactExports.useEffect(() => {
    if (!user || !isAndroidWidgetAvailable()) return;
    const drainPending = async () => {
      const canConsumeCompletions = tasksLoadedRef.current;
      const { pendingCompletions, launchAction } = await consumeAndroidWidgetActions({
        includeCompletions: canConsumeCompletions
      });
      let triggeredCompletion = false;
      if (canConsumeCompletions && pendingCompletions.length > 0 && typeof completeRef.current === "function") {
        const currentTasks = tasksRef.current || [];
        for (const taskId of pendingCompletions) {
          const match = currentTasks.find(
            (t) => t.id === taskId && !t.isDeleted && t.column !== "completed"
          );
          if (match) {
            triggeredCompletion = true;
            await completeRef.current(taskId);
          }
        }
      }
      if (canConsumeCompletions) {
        drainedRef.current = true;
        if (!triggeredCompletion) {
          const currentSnap = snapshotRef.current;
          lastPayloadHashRef.current = JSON.stringify({ ...currentSnap, updatedAt: 0 });
          pushWidgetSnapshot(currentSnap);
        }
      }
      if (launchAction && typeof launchRef.current === "function") {
        launchRef.current(launchAction);
      }
    };
    drainPending();
    const onVisibility = () => {
      if (document.hidden) {
        if (tasksLoadedRef.current && drainedRef.current) {
          pushWidgetSnapshot(snapshotRef.current);
        }
      } else {
        drainPending();
      }
    };
    window.addEventListener("focus", drainPending);
    document.addEventListener("visibilitychange", onVisibility);
    const unsubEvents = subscribeToAndroidWidgetEvents(() => {
      drainPending();
    });
    return () => {
      window.removeEventListener("focus", drainPending);
      document.removeEventListener("visibilitychange", onVisibility);
      unsubEvents();
    };
  }, [user, tasksLoaded]);
}
const PERIODIC_SYNC_TAG = "dayboard-check-reminders";
const PERIODIC_SYNC_MIN_INTERVAL_MS = 15 * 60 * 1e3;
function buildSwReminderPayload(tasks = [], todayDoses = [], now = /* @__PURE__ */ new Date()) {
  const taskItems = tasks.filter((t) => t && !t.isDeleted && t.column !== "completed" && t.reminderAt).map((t) => ({
    id: t.id,
    content: String(t.content || "").slice(0, 120),
    reminderAt: t.reminderAt,
    body: t.remarks ? String(t.remarks).slice(0, 120) : `Scheduled for ${formatReminderLabel(t.reminderAt, now)}`
  }));
  const doseItems = todayDoses.filter((d) => d && !d.log && d.medicine).map((d) => ({
    id: d.id,
    date: d.date,
    time: d.time,
    name: String(d.medicine.name || "").slice(0, 120),
    body: [d.medicine.dosage, `Scheduled for ${d.time}`].filter(Boolean).join(" · ")
  }));
  return {
    tasks: taskItems,
    doses: doseItems,
    updatedAt: now.getTime()
  };
}
async function syncRemindersToServiceWorker(tasks = [], todayDoses = [], now = /* @__PURE__ */ new Date()) {
  var _a, _b;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const payload = buildSwReminderPayload(tasks, todayDoses, now);
    const worker = reg.active || navigator.serviceWorker.controller;
    if (worker) {
      worker.postMessage({ type: "SYNC_REMINDERS", payload });
    }
    if ("periodicSync" in reg && typeof ((_a = reg.periodicSync) == null ? void 0 : _a.register) === "function") {
      try {
        const perm = ((_b = navigator.permissions) == null ? void 0 : _b.query) ? await navigator.permissions.query({ name: "periodic-background-sync" }) : null;
        if (!perm || perm.state === "granted") {
          await reg.periodicSync.register(PERIODIC_SYNC_TAG, {
            minInterval: PERIODIC_SYNC_MIN_INTERVAL_MS
          });
        }
      } catch {
      }
    }
    return true;
  } catch {
    return false;
  }
}
const VALID_ACTIONS = /* @__PURE__ */ new Set(["open", "done", "snooze_60", "med_taken", "open_medicines"]);
function parseNotificationActionFromSearch(search = "") {
  if (!search || typeof search !== "string") return null;
  const params = new URLSearchParams(search);
  const action = params.get("notifAction");
  if (!action || !VALID_ACTIONS.has(action)) return null;
  return {
    action,
    data: {
      kind: params.get("kind") || "",
      taskId: params.get("taskId") || "",
      doseId: params.get("doseId") || ""
    }
  };
}
function clearNotificationActionFromUrl() {
  var _a;
  if (typeof window === "undefined" || !((_a = window.history) == null ? void 0 : _a.replaceState)) return;
  const url = new URL(window.location.href);
  let changed = false;
  ["notifAction", "kind", "taskId", "doseId"].forEach((key) => {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  });
  if (changed) {
    const clean = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, "", clean);
  }
}
function subscribeToSwNotificationActions(onAction) {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return () => {
    };
  }
  const handler = (event) => {
    const msg = event.data;
    if ((msg == null ? void 0 : msg.type) === "NOTIFICATION_ACTION" && VALID_ACTIONS.has(msg.action)) {
      onAction({ action: msg.action, data: msg.data || {} });
    }
  };
  navigator.serviceWorker.addEventListener("message", handler);
  return () => navigator.serviceWorker.removeEventListener("message", handler);
}
const MOTION_OPTIONS = [
  { id: "lively", label: "Lively" },
  { id: "calm", label: "Calm" },
  { id: "off", label: "Off" }
];
const THEME_OPTIONS = [
  { id: "auto", label: "Auto", Icon: Sparkles },
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon }
];
function AppearancePopover({
  appearancePrefs,
  onUpdateAppearance,
  skyPrefs = null,
  onUpdateSkyPrefs = null,
  isDark = false,
  compact = false
}) {
  var _a;
  const [open, setOpen] = reactExports.useState(false);
  const containerRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);
  const opacity = (appearancePrefs == null ? void 0 : appearancePrefs.columnOpacity) ?? 88;
  const motionMode = (appearancePrefs == null ? void 0 : appearancePrefs.motionMode) ?? "lively";
  const themeMode = (appearancePrefs == null ? void 0 : appearancePrefs.themeMode) ?? "auto";
  const accentTheme = (appearancePrefs == null ? void 0 : appearancePrefs.accentTheme) ?? "violet";
  const skyBrightness = (appearancePrefs == null ? void 0 : appearancePrefs.skyBrightness) ?? DEFAULT_SKY_BRIGHTNESS;
  const celestialGlow = (appearancePrefs == null ? void 0 : appearancePrefs.celestialGlow) ?? DEFAULT_CELESTIAL_GLOW;
  const transparencyPct = 100 - opacity;
  const skyIsCustomized = skyBrightness !== DEFAULT_SKY_BRIGHTNESS || celestialGlow !== DEFAULT_CELESTIAL_GLOW;
  const updateField = (patch) => {
    onUpdateAppearance({ ...appearancePrefs, ...patch });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: containerRef, className: "relative flex-none", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setOpen((prev) => !prev),
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        title: "Board theme, glass transparency & animations",
        className: `inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition active:scale-95 cursor-pointer ${open ? "bg-violet text-white border-violet shadow-xs" : "bg-mist/80 border-line/80 text-ink-soft hover:text-ink hover:bg-line/50"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5", strokeWidth: 2.1 }),
          !compact && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Glass" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] opacity-85", children: [
            opacity,
            "%"
          ] })
        ]
      }
    ),
    open && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "dialog",
        "aria-label": "Board appearance, theme, and animation settings",
        className: "modal-card fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-76 max-h-[80dvh] overflow-y-auto rounded-2xl border border-line bg-paper/95 backdrop-blur-xl p-4 shadow-2xl z-50 text-left",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display font-bold text-xs text-ink block", children: "Look, Glass & Motion" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] text-ink-faint", children: isDark ? "Smoked dark glass active" : "Light frosted glass active" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setOpen(false),
                className: "w-6 h-6 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center transition",
                "aria-label": "Close appearance settings",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Theme" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] text-ink-faint", children: themeMode === "auto" ? "Follows Sky" : themeMode === "dark" ? "Night Glass" : "Day Glass" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "grid grid-cols-3 gap-1 rounded-xl bg-mist p-1 border border-line/70",
                role: "group",
                "aria-label": "Theme mode",
                children: THEME_OPTIONS.map(({ id, label, Icon: Icon2 }) => {
                  const active = themeMode === id;
                  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => updateField({ themeMode: id }),
                      "aria-pressed": active,
                      className: `inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${active ? "bg-paper text-violet shadow-2xs" : "text-ink-soft hover:text-ink"}`,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon2, { className: "w-3 h-3", strokeWidth: 2.2 }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label })
                      ]
                    },
                    id
                  );
                })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Accent Palette" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] text-ink-faint", children: ((_a = ACCENT_THEMES[accentTheme]) == null ? void 0 : _a.label) || "Violet" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2 rounded-xl bg-mist/70 border border-line/70 px-3 py-2", children: Object.values(ACCENT_THEMES).map((theme) => {
              const active = accentTheme === theme.id;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => updateField({ accentTheme: theme.id }),
                  "aria-label": `${theme.label} accent theme`,
                  "aria-pressed": active,
                  title: theme.label,
                  className: `w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${active ? "scale-110 ring-2 ring-offset-2 ring-offset-paper ring-ink/60" : "hover:scale-105 opacity-85 hover:opacity-100"}`,
                  style: { backgroundColor: theme.primary },
                  children: active && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2 h-2 rounded-full bg-white shadow-xs" })
                },
                theme.id
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5 pt-3 border-t border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "label",
                {
                  htmlFor: "board-column-opacity-slider",
                  className: "text-[11px] font-semibold text-ink-soft",
                  children: "Column Opacity"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[11px] font-bold text-violet", children: [
                opacity,
                "%",
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-ink-faint", children: [
                  "(",
                  transparencyPct === 0 ? "Solid" : `${transparencyPct}% glass`,
                  ")"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "board-column-opacity-slider",
                type: "range",
                min: MIN_COLUMN_OPACITY,
                max: MAX_COLUMN_OPACITY,
                step: 1,
                value: opacity,
                onChange: (e) => updateField({ columnOpacity: Number(e.target.value) }),
                className: "w-full h-2 rounded-full accent-violet cursor-pointer bg-mist"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 grid grid-cols-3 gap-1.5", children: GLASS_PRESETS.map((preset) => {
              const isActive = Math.abs(opacity - preset.opacity) <= 2;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => updateField({ columnOpacity: preset.opacity }),
                  className: `rounded-xl border py-1 text-[11px] font-semibold transition active:scale-95 cursor-pointer ${isActive ? "bg-violet-soft text-violet border-violet/35" : "bg-mist/60 text-ink-soft border-line/80 hover:text-ink hover:bg-mist"}`,
                  children: preset.label
                },
                preset.id
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Board Animations" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase text-ink-faint", children: motionMode })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "grid grid-cols-3 gap-1 rounded-xl bg-mist p-1 border border-line/70",
                role: "group",
                "aria-label": "Animation level",
                children: MOTION_OPTIONS.map((opt) => {
                  const active = motionMode === opt.id;
                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => updateField({ motionMode: opt.id }),
                      "aria-pressed": active,
                      className: `rounded-lg py-1 text-[11px] font-semibold transition cursor-pointer ${active ? "bg-paper text-violet shadow-2xs" : "text-ink-soft hover:text-ink"}`,
                      children: opt.label
                    },
                    opt.id
                  );
                })
              }
            )
          ] }),
          skyPrefs && onUpdateSkyPrefs && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 pt-3 border-t border-line/70", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-semibold text-ink-soft", children: "Living Sky Backdrop" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                skyPrefs.enabled && skyIsCustomized && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => updateField({
                      skyBrightness: DEFAULT_SKY_BRIGHTNESS,
                      celestialGlow: DEFAULT_CELESTIAL_GLOW
                    }),
                    className: "text-[10px] font-mono font-semibold text-violet hover:underline cursor-pointer",
                    children: "Reset"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    role: "switch",
                    "aria-checked": skyPrefs.enabled,
                    onClick: () => onUpdateSkyPrefs({ ...skyPrefs, enabled: !skyPrefs.enabled }),
                    className: `relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors cursor-pointer ${skyPrefs.enabled ? "bg-violet" : "bg-line"}`,
                    "aria-label": "Toggle living sky backdrop",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${skyPrefs.enabled ? "translate-x-4.5" : "translate-x-1"}`
                      }
                    )
                  }
                )
              ] })
            ] }),
            skyPrefs.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-col gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "label",
                    {
                      htmlFor: "sky-brightness-slider",
                      className: "text-[11px] font-semibold text-ink-soft",
                      children: "Sky Brightness"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] font-bold text-violet", children: [
                    skyBrightness,
                    "%",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-ink-faint", children: [
                      "(",
                      skyBrightness < 95 ? "Darker" : skyBrightness > 105 ? "Lighter" : "Balanced",
                      ")"
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    id: "sky-brightness-slider",
                    type: "range",
                    min: MIN_SKY_BRIGHTNESS,
                    max: MAX_SKY_BRIGHTNESS,
                    step: 2,
                    value: skyBrightness,
                    onChange: (e) => updateField({ skyBrightness: Number(e.target.value) }),
                    className: "w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "label",
                    {
                      htmlFor: "celestial-glow-slider",
                      className: "text-[11px] font-semibold text-ink-soft",
                      children: "Sun / Moon Light"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10.5px] font-bold text-violet", children: [
                    celestialGlow,
                    "%",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-ink-faint", children: [
                      "(",
                      celestialGlow < 85 ? "Soft" : celestialGlow > 125 ? "Radiant" : "Normal",
                      ")"
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    id: "celestial-glow-slider",
                    type: "range",
                    min: MIN_CELESTIAL_GLOW,
                    max: MAX_CELESTIAL_GLOW,
                    step: 5,
                    value: celestialGlow,
                    onChange: (e) => updateField({ celestialGlow: Number(e.target.value) }),
                    className: "w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                  }
                )
              ] })
            ] })
          ] })
        ]
      }
    )
  ] });
}
function ReminderModal({
  task,
  onSave,
  onClear,
  onClose,
  notificationPermission,
  onRequestNotificationPermission
}) {
  const [reminderAt, setReminderAt] = reactExports.useState("");
  reactExports.useEffect(() => {
    if (!task) return;
    setReminderAt(task.reminderAt || buildSnoozeDateTime(60));
  }, [task]);
  const setTodayEvening = () => {
    const now = /* @__PURE__ */ new Date();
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
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ModalShell,
    {
      isOpen: Boolean(task),
      onClose,
      ariaLabel: task ? `Set reminder for ${task.content}` : "Set task reminder",
      maxWidthClass: "max-w-md",
      children: task && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-3 pb-4 mb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-violet font-bold block", children: "Task Reminder" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-ink m-0 truncate", children: task.content })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold flex-none",
              "aria-label": "Close reminder modal",
              children: "✕"
            }
          )
        ] }),
        notificationPermission === "default" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-amber-800 m-0", children: "Enable browser alerts to get notified when due." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onRequestNotificationPermission,
              className: "flex-none rounded-xl bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-600 transition active:scale-95",
              children: "Enable"
            }
          )
        ] }),
        notificationPermission === "denied" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-xs text-coral", children: "Browser notifications are blocked. Your reminder will still appear in the top banner inside Dayboard." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Quick presets" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setReminderAt(buildSnoozeDateTime(30)),
                  className: "rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95",
                  children: "In 30 min"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setReminderAt(buildSnoozeDateTime(60)),
                  className: "rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95",
                  children: "In 1 hour"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: setTodayEvening,
                  className: "rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95",
                  children: "Today 6:00 PM"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setReminderAt(buildTomorrowMorningDateTime(9)),
                  className: "rounded-xl border border-line bg-mist/60 px-3 py-2 text-xs font-semibold text-ink hover:border-violet hover:bg-violet-soft/40 hover:text-violet transition active:scale-95",
                  children: "Tomorrow 9:00 AM"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "task-reminder-datetime", className: "block font-semibold text-xs text-ink-soft uppercase tracking-wider mb-1.5", children: "Date & Time" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "task-reminder-datetime",
                type: "datetime-local",
                value: reminderAt,
                min: `${formatLocalDate(/* @__PURE__ */ new Date())}T00:00`,
                onChange: (e) => setReminderAt(e.target.value),
                className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition",
                required: true
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-3 border-t border-line", children: [
            task.reminderAt ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => {
                  onClear(task.id);
                  onClose();
                },
                className: "px-3.5 py-2.5 rounded-xl bg-coral-soft text-coral font-semibold text-xs hover:bg-coral hover:text-white transition active:scale-95",
                children: "Remove"
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "px-4 py-2.5 bg-mist text-ink-soft rounded-xl text-xs font-semibold hover:bg-line transition active:scale-95",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "px-5 py-2.5 bg-violet text-white rounded-xl text-xs font-semibold hover:opacity-90 transition active:scale-95",
                  children: "Save Reminder"
                }
              )
            ] })
          ] })
        ] })
      ] })
    }
  );
}
const WEEKDAY_HEADERS$1 = ["M", "T", "W", "T", "F", "S", "S"];
const formatSetsPreview$1 = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return "No sets recorded";
  return setsData.map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ""}${s.reps}r`).join(" · ");
};
function WorkoutCalendar({
  tasks,
  currentDate,
  onEditTask,
  onEditWorkoutLog,
  onLogWorkoutForDate
}) {
  const todayStr = currentDate || formatLocalDate(/* @__PURE__ */ new Date());
  const todayDate = parseLocalDate(todayStr) || /* @__PURE__ */ new Date();
  const [viewMonth, setViewMonth] = reactExports.useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth()
  }));
  const [selectedDateStr, setSelectedDateStr] = reactExports.useState(todayStr);
  const cells = reactExports.useMemo(
    () => buildMonthCalendarCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );
  const { summaryByDate, monthStats } = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    let allCompletedDays = 0;
    let activeDays = 0;
    let totalSessions = 0;
    cells.forEach((cell) => {
      const summary = getWorkoutDaySummary(tasks, cell.dateStr);
      map.set(cell.dateStr, summary);
      if (cell.inCurrentMonth) {
        if (summary.status === "all-completed") allCompletedDays += 1;
        if (summary.completedEntries.length > 0) {
          activeDays += 1;
          totalSessions += summary.completedEntries.length;
        }
      }
    });
    return {
      summaryByDate: map,
      monthStats: { allCompletedDays, activeDays, totalSessions }
    };
  }, [cells, tasks]);
  const selectedSummary = reactExports.useMemo(
    () => summaryByDate.get(selectedDateStr) || getWorkoutDaySummary(tasks, selectedDateStr),
    [summaryByDate, selectedDateStr, tasks]
  );
  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(void 0, {
    month: "short",
    year: "numeric"
  });
  const isViewingCurrentMonth = viewMonth.year === todayDate.getFullYear() && viewMonth.month === todayDate.getMonth();
  const goPrevMonth = () => {
    setViewMonth(
      ({ year, month }) => month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }
    );
  };
  const goNextMonth = () => {
    setViewMonth(
      ({ year, month }) => month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }
    );
  };
  const jumpToToday = () => {
    setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setSelectedDateStr(todayStr);
  };
  const handleSelectCell = (cell) => {
    setSelectedDateStr(cell.dateStr);
    if (!cell.inCurrentMonth) {
      const parsed = parseLocalDate(cell.dateStr);
      if (parsed) {
        setViewMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
      }
    }
  };
  const selectedDateObj = parseLocalDate(selectedDateStr);
  const selectedDateLabel = selectedDateObj ? selectedDateObj.toLocaleDateString(void 0, { weekday: "short", day: "numeric", month: "short" }) : selectedDateStr;
  const totalScheduled = selectedSummary.scheduledTasks.length;
  const completedCount = selectedSummary.completedEntries.length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass w-full rounded-2xl border border-teal/25 p-3.5 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1.5 mb-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: goPrevMonth,
          className: "w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95",
          "aria-label": "Previous month",
          children: "‹"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-extrabold text-sm text-ink m-0 truncate", children: [
          "⚡ ",
          monthLabel
        ] }),
        !isViewingCurrentMonth && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: jumpToToday,
            className: "rounded-full bg-teal-soft px-2 py-0.5 text-[10px] font-semibold text-teal-dark hover:bg-teal hover:text-white transition active:scale-95 flex-none",
            children: "Today"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: goNextMonth,
          className: "w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95",
          "aria-label": "Next month",
          children: "›"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-line/60 font-mono text-[10px] text-ink-soft", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-emerald-600", children: monthStats.allCompletedDays }),
        " full ·",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-teal-dark", children: [
          monthStats.activeDays,
          "d"
        ] }),
        " active"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", title: "All scheduled workouts completed", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1 ring-emerald-300 inline-block" }),
          "All"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", title: "Worked out (partial or bonus)", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-full border-2 border-teal bg-teal-soft/60 inline-block" }),
          "Part"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-0.5 mb-1 text-center", children: WEEKDAY_HEADERS$1.map((day, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "span",
      {
        className: `font-mono text-[10px] font-bold uppercase ${idx === 6 ? "text-coral/80" : "text-ink-faint"}`,
        children: day
      },
      idx
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-0.5", children: cells.map((cell) => {
      const summary = summaryByDate.get(cell.dateStr);
      const status = (summary == null ? void 0 : summary.status) || "rest";
      const isSelected = cell.dateStr === selectedDateStr;
      const isToday = cell.dateStr === todayStr;
      let circleClasses = "text-ink-soft";
      if (status === "all-completed") {
        circleClasses = "bg-gradient-to-br from-emerald-500 to-teal text-white font-bold ring-1.5 ring-emerald-200 shadow-2xs";
      } else if (status === "worked-out") {
        circleClasses = "border-2 border-teal bg-teal-soft/60 text-teal-dark font-bold";
      } else if (isToday) {
        circleClasses = "border border-violet/45 bg-violet-soft/40 text-violet font-bold";
      } else if (cell.isSunday && cell.inCurrentMonth) {
        circleClasses = "text-coral/80 font-medium";
      } else if (cell.inCurrentMonth) {
        circleClasses = "text-ink font-medium";
      }
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => handleSelectCell(cell),
          "aria-pressed": isSelected,
          "aria-label": `${cell.dateStr}, ${status === "all-completed" ? "all scheduled workouts completed" : status === "worked-out" ? "workout logged" : status === "scheduled" ? "workouts scheduled" : "rest day"}`,
          className: `group flex flex-col items-center justify-center py-0.5 rounded-xl transition active:scale-95 ${isSelected ? "bg-teal-soft/65 ring-1.5 ring-teal" : "hover:bg-mist/80"} ${cell.inCurrentMonth ? "" : "opacity-30"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-transform duration-150 group-hover:scale-105 ${circleClasses}`,
                children: cell.dayNumber
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "h-1 mt-0.5 flex items-center justify-center", children: [
              status === "scheduled" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-teal/55" }),
              status === "worked-out" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-amber-500" }),
              status === "all-completed" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-emerald-500" })
            ] })
          ]
        },
        cell.dateStr
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 pt-3 border-t border-line/70", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display font-bold text-xs text-ink m-0 truncate", children: selectedDateLabel }),
          selectedDateStr === todayStr && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-teal-soft px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-teal-dark flex-none", children: "Today" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: `text-[10px] font-mono font-semibold flex-none ${selectedSummary.status === "all-completed" ? "text-emerald-600" : selectedSummary.status === "worked-out" ? "text-teal-dark" : "text-ink-faint"}`,
            children: selectedSummary.status === "all-completed" ? `All ${totalScheduled} done ✓` : selectedSummary.status === "worked-out" ? `${completedCount} logged` : selectedSummary.status === "scheduled" ? `${totalScheduled} scheduled` : "Rest day"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-52 overflow-y-auto no-scrollbar flex flex-col gap-1.5", children: completedCount === 0 && selectedSummary.pendingScheduledTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0", children: "No workouts scheduled or logged." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        selectedSummary.completedEntries.map((entry) => {
          var _a;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              onClick: () => onEditWorkoutLog == null ? void 0 : onEditWorkoutLog(entry),
              role: "button",
              tabIndex: 0,
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onEditWorkoutLog == null ? void 0 : onEditWorkoutLog(entry);
                }
              },
              className: "rounded-xl border border-emerald-200/80 bg-emerald-50/40 px-2.5 py-2 cursor-pointer hover:border-emerald-300 transition",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink truncate", children: [
                    "✓ ",
                    entry.task.content
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        onEditTask == null ? void 0 : onEditTask(entry.task);
                      },
                      className: "text-[10px] font-semibold text-ink-soft hover:text-ink flex-none",
                      title: "Edit workout task",
                      children: "Task"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] font-mono text-teal-dark truncate mt-0.5 m-0", children: formatSetsPreview$1((_a = entry.log) == null ? void 0 : _a.setsData) })
              ]
            },
            `${entry.task.id}-log-${entry.logIndex}`
          );
        }),
        selectedSummary.pendingScheduledTasks.map((task) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: () => onEditTask == null ? void 0 : onEditTask(task),
            role: "button",
            tabIndex: 0,
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onEditTask == null ? void 0 : onEditTask(task);
              }
            },
            className: "flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-paper px-2.5 py-2 cursor-pointer hover:border-teal/40 hover:bg-teal-soft/15 transition",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink truncate", children: [
                "○ ",
                task.content
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: (e) => {
                    e.stopPropagation();
                    onLogWorkoutForDate == null ? void 0 : onLogWorkoutForDate(task, selectedDateStr);
                  },
                  className: "rounded-lg bg-teal px-2 py-0.5 text-[10px] font-semibold text-white hover:opacity-90 flex-none active:scale-95 transition",
                  children: "Log"
                }
              )
            ]
          },
          `sched-${task.id}`
        ))
      ] }) })
    ] })
  ] });
}
const getTaskCategoryLabel = (task) => {
  const col = (task == null ? void 0 : task.column) === "completed" ? (task == null ? void 0 : task.previousColumn) || "today" : (task == null ? void 0 : task.column) || "today";
  if (col === "work") return "Work";
  if (col === "workout") return "Workout";
  if (col === "habit") return "Skills";
  return "Today";
};
const isRecurringTask = (task) => Boolean(
  task && !task.isDeleted && !task.parentId && task.frequency && task.frequency.toLowerCase() !== "one time"
);
function getHomeCalendarDaySummary(tasks = [], dateStr, todayStr = formatLocalDate(/* @__PURE__ */ new Date())) {
  const date = parseLocalDate(dateStr);
  const isFuture = dateStr > todayStr;
  if (!date) {
    return {
      dateStr,
      isFuture,
      recurringTasks: [],
      completedTasks: [],
      completedWorkouts: [],
      completedHabits: [],
      totalCount: 0
    };
  }
  if (isFuture) {
    const recurringTasks = tasks.filter((task) => isRecurringTask(task) && isTaskScheduledOnDate(task, date)).sort((a, b) => (a.order || 0) - (b.order || 0));
    return {
      dateStr,
      isFuture: true,
      recurringTasks,
      completedTasks: [],
      completedWorkouts: [],
      completedHabits: [],
      totalCount: recurringTasks.length
    };
  }
  const completedWorkouts = [];
  const completedHabits = [];
  const completedTasks = [];
  const coveredTaskIds = /* @__PURE__ */ new Set();
  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId) return;
    const workoutLogs = getWorkoutLogs(task);
    workoutLogs.forEach((log, logIndex) => {
      if ((log == null ? void 0 : log.date) === dateStr) {
        completedWorkouts.push({ task, log, logIndex });
        coveredTaskIds.add(task.id);
      }
    });
    const habitLogs = Array.isArray(task.habitLogs) ? task.habitLogs : [];
    habitLogs.forEach((log, logIndex) => {
      if ((log == null ? void 0 : log.date) === dateStr) {
        completedHabits.push({ task, log, logIndex });
        coveredTaskIds.add(task.id);
      }
    });
  });
  tasks.forEach((task) => {
    if (!task || task.isDeleted || task.parentId || coveredTaskIds.has(task.id)) return;
    const completedViaHistory = Array.isArray(task.completedDates) && task.completedDates.includes(dateStr);
    const completedViaDate = task.completedDate === dateStr;
    if (completedViaHistory || completedViaDate) {
      completedTasks.push(task);
    }
  });
  return {
    dateStr,
    isFuture: false,
    recurringTasks: [],
    completedTasks,
    completedWorkouts,
    completedHabits,
    totalCount: completedTasks.length + completedWorkouts.length + completedHabits.length
  };
}
const WEEKDAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];
const CATEGORY_BADGE_STYLES = {
  Today: "bg-violet-soft text-violet",
  Work: "bg-amber-soft text-amber-dark",
  Workout: "bg-teal-soft text-teal-dark",
  Skills: "bg-purple-100 text-purple-700"
};
const formatSetsPreview = (setsData = []) => {
  if (!Array.isArray(setsData) || setsData.length === 0) return "No sets recorded";
  return setsData.map((s, idx) => `S${idx + 1}: ${s.weight ? `${s.weight}kg×` : ""}${s.reps}r`).join(" · ");
};
const formatFrequencyLabel = (task) => {
  const freq = (task == null ? void 0 : task.frequency) || "";
  if (freq === "In X Days" && task.recurrenceData) return `Every ${task.recurrenceData}d`;
  if (freq === "Day of Month" && task.recurrenceData) return `Day ${task.recurrenceData}`;
  if (freq === "Day of Week") return "Weekly";
  return freq;
};
function HomeCalendar({
  tasks,
  currentDate,
  onEditTask,
  onEditWorkoutLog
}) {
  const todayStr = currentDate || formatLocalDate(/* @__PURE__ */ new Date());
  const todayDate = parseLocalDate(todayStr) || /* @__PURE__ */ new Date();
  const [viewMonth, setViewMonth] = reactExports.useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth()
  }));
  const [selectedDateStr, setSelectedDateStr] = reactExports.useState(todayStr);
  const cells = reactExports.useMemo(
    () => buildMonthCalendarCells(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );
  const { summaryByDate, monthStats } = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    let activeDays = 0;
    let completedTasksCount = 0;
    let completedWorkoutsCount = 0;
    cells.forEach((cell) => {
      const summary = getHomeCalendarDaySummary(tasks, cell.dateStr, todayStr);
      map.set(cell.dateStr, summary);
      if (cell.inCurrentMonth && !summary.isFuture && summary.totalCount > 0) {
        activeDays += 1;
        completedTasksCount += summary.completedTasks.length + summary.completedHabits.length;
        completedWorkoutsCount += summary.completedWorkouts.length;
      }
    });
    return {
      summaryByDate: map,
      monthStats: { activeDays, completedTasksCount, completedWorkoutsCount }
    };
  }, [cells, tasks, todayStr]);
  const selectedSummary = reactExports.useMemo(
    () => summaryByDate.get(selectedDateStr) || getHomeCalendarDaySummary(tasks, selectedDateStr, todayStr),
    [summaryByDate, selectedDateStr, tasks, todayStr]
  );
  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString(void 0, {
    month: "short",
    year: "numeric"
  });
  const isViewingCurrentMonth = viewMonth.year === todayDate.getFullYear() && viewMonth.month === todayDate.getMonth();
  const goPrevMonth = () => {
    setViewMonth(
      ({ year, month }) => month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }
    );
  };
  const goNextMonth = () => {
    setViewMonth(
      ({ year, month }) => month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }
    );
  };
  const jumpToToday = () => {
    setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
    setSelectedDateStr(todayStr);
  };
  const handleSelectCell = (cell) => {
    setSelectedDateStr(cell.dateStr);
    if (!cell.inCurrentMonth) {
      const parsed = parseLocalDate(cell.dateStr);
      if (parsed) {
        setViewMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
      }
    }
  };
  const selectedDateObj = parseLocalDate(selectedDateStr);
  const selectedDateLabel = selectedDateObj ? selectedDateObj.toLocaleDateString(void 0, { weekday: "short", day: "numeric", month: "short" }) : selectedDateStr;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass w-full rounded-2xl border border-line/80 p-3.5 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1.5 mb-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: goPrevMonth,
          className: "w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95",
          "aria-label": "Previous month",
          children: "‹"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-extrabold text-sm text-ink m-0 truncate", children: monthLabel }),
        !isViewingCurrentMonth && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: jumpToToday,
            className: "rounded-full bg-violet-soft px-2 py-0.5 text-[10px] font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 flex-none",
            children: "Today"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: goNextMonth,
          className: "w-7 h-7 rounded-lg bg-mist/70 text-ink-soft hover:text-ink hover:bg-line/70 flex items-center justify-center text-sm transition active:scale-95",
          "aria-label": "Next month",
          children: "›"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-line/60 font-mono text-[10px] text-ink-soft", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "text-violet", children: [
          monthStats.activeDays,
          "d"
        ] }),
        " ·",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-ink", children: monthStats.completedTasksCount }),
        "t ·",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-teal-dark", children: monthStats.completedWorkoutsCount }),
        "w"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", title: "Completed tasks/workouts", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-violet inline-block" }),
          "Done"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", title: "Future recurring tasks", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-full border border-dashed border-violet/70 bg-violet-soft/50 inline-block" }),
          "Plan"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-0.5 mb-1 text-center", children: WEEKDAY_HEADERS.map((day, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "span",
      {
        className: `font-mono text-[10px] font-bold uppercase ${idx === 6 ? "text-coral/80" : "text-ink-faint"}`,
        children: day
      },
      idx
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-0.5", children: cells.map((cell) => {
      var _a, _b, _c;
      const summary = summaryByDate.get(cell.dateStr);
      const isFuture = summary == null ? void 0 : summary.isFuture;
      const hasCompleted = !isFuture && ((summary == null ? void 0 : summary.totalCount) || 0) > 0;
      const hasWorkout = !isFuture && (((_a = summary == null ? void 0 : summary.completedWorkouts) == null ? void 0 : _a.length) || 0) > 0;
      const hasRecurringFuture = isFuture && (((_b = summary == null ? void 0 : summary.recurringTasks) == null ? void 0 : _b.length) || 0) > 0;
      const isSelected = cell.dateStr === selectedDateStr;
      const isToday = cell.dateStr === todayStr;
      let circleClasses = "text-ink-soft";
      if (hasCompleted) {
        circleClasses = "bg-gradient-to-br from-violet to-purple-500 text-white font-bold shadow-2xs";
      } else if (hasRecurringFuture) {
        circleClasses = "border border-dashed border-violet/55 bg-violet-soft/40 text-violet font-semibold";
      } else if (isToday) {
        circleClasses = "border border-violet/50 bg-violet-soft/45 text-violet font-bold";
      } else if (cell.isSunday && cell.inCurrentMonth) {
        circleClasses = "text-coral/80 font-medium";
      } else if (cell.inCurrentMonth) {
        circleClasses = "text-ink font-medium";
      }
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => handleSelectCell(cell),
          "aria-pressed": isSelected,
          "aria-label": `${cell.dateStr}, ${isFuture ? `${((_c = summary == null ? void 0 : summary.recurringTasks) == null ? void 0 : _c.length) || 0} recurring tasks scheduled` : `${(summary == null ? void 0 : summary.totalCount) || 0} completed items`}`,
          className: `group flex flex-col items-center justify-center py-0.5 rounded-xl transition active:scale-95 ${isSelected ? "bg-violet-soft/70 ring-1.5 ring-violet" : "hover:bg-mist/80"} ${cell.inCurrentMonth ? "" : "opacity-30"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `w-7 h-7 rounded-full flex items-center justify-center text-[11px] transition-transform duration-150 group-hover:scale-105 ${circleClasses}`,
                children: cell.dayNumber
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "h-1 mt-0.5 flex items-center justify-center", children: [
              hasWorkout && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-teal" }),
              hasCompleted && !hasWorkout && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-violet/55" }),
              hasRecurringFuture && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-violet/45" })
            ] })
          ]
        },
        cell.dateStr
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 pt-3 border-t border-line/70", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 mb-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display font-bold text-xs text-ink m-0 truncate", children: selectedDateLabel }),
          selectedDateStr === todayStr && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-violet-soft px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-violet flex-none", children: "Today" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-mono font-semibold text-ink-faint flex-none", children: selectedSummary.isFuture ? `${selectedSummary.recurringTasks.length} recurring` : `${selectedSummary.totalCount} done` })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-52 overflow-y-auto no-scrollbar flex flex-col gap-1.5", children: selectedSummary.isFuture ? selectedSummary.recurringTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0", children: "No recurring tasks scheduled." }) : selectedSummary.recurringTasks.map((task) => {
        const categoryLabel = getTaskCategoryLabel(task);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onEditTask == null ? void 0 : onEditTask(task),
            className: "w-full text-left flex items-center justify-between gap-2 rounded-xl border border-line/80 bg-paper px-2.5 py-2 hover:border-violet/40 hover:bg-violet-soft/20 transition",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-semibold text-ink truncate m-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-violet mr-1", children: "↻" }),
                  task.content
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-mono text-ink-faint", children: formatFrequencyLabel(task) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "span",
                {
                  className: `rounded-full px-1.5 py-0.5 text-[9px] font-mono font-semibold flex-none ${CATEGORY_BADGE_STYLES[categoryLabel] || "bg-mist text-ink-soft"}`,
                  children: categoryLabel
                }
              )
            ]
          },
          `future-${task.id}`
        );
      }) : selectedSummary.totalCount === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-ink-faint py-2 text-center bg-mist/40 rounded-xl m-0", children: "Nothing completed on this day." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        selectedSummary.completedWorkouts.map((entry) => {
          var _a;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onEditWorkoutLog == null ? void 0 : onEditWorkoutLog(entry),
              className: "w-full text-left rounded-xl border border-teal/25 bg-teal-soft/25 px-2.5 py-2 hover:border-teal/50 transition",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink truncate", children: [
                    "⚡ ",
                    entry.task.content
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] font-mono font-semibold text-teal-dark flex-none", children: "Edit" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] font-mono text-teal-dark truncate mt-0.5 m-0", children: formatSetsPreview((_a = entry.log) == null ? void 0 : _a.setsData) })
              ]
            },
            `done-workout-${entry.task.id}-${entry.logIndex}`
          );
        }),
        selectedSummary.completedHabits.map((entry) => {
          var _a;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onEditTask == null ? void 0 : onEditTask(entry.task),
              className: "w-full text-left flex items-center justify-between gap-2 rounded-xl border border-purple-200/80 bg-purple-50/40 px-2.5 py-2 hover:border-purple-300 transition",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink truncate", children: [
                  "✓ ",
                  entry.task.content
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-mono font-semibold text-purple-700 flex-none", children: [
                  ((_a = entry.log) == null ? void 0 : _a.hours) || 0,
                  "h"
                ] })
              ]
            },
            `done-habit-${entry.task.id}-${entry.logIndex}`
          );
        }),
        selectedSummary.completedTasks.map((task) => {
          const categoryLabel = getTaskCategoryLabel(task);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onEditTask == null ? void 0 : onEditTask(task),
              className: "w-full text-left flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/35 px-2.5 py-2 hover:border-emerald-300 transition",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-semibold text-ink truncate", children: [
                  "✓ ",
                  task.content
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `rounded-full px-1.5 py-0.5 text-[9px] font-mono font-semibold flex-none ${CATEGORY_BADGE_STYLES[categoryLabel] || "bg-mist text-ink-soft"}`,
                    children: categoryLabel
                  }
                )
              ]
            },
            `done-task-${task.id}`
          );
        })
      ] }) })
    ] })
  ] });
}
const pad = (n) => String(n).padStart(2, "0");
const CATEGORY_MAP = {
  today: "today",
  work: "work",
  workout: "workout",
  habit: "habit",
  skill: "habit",
  skills: "habit"
};
const PRIORITY_MAP = {
  high: "High",
  h: "High",
  low: "Low",
  l: "Low",
  normal: "Normal",
  med: "Normal",
  medium: "Normal"
};
function parseTimeToken(token) {
  if (!token || typeof token !== "string") return null;
  const match = token.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = match[2] !== void 0 ? parseInt(match[2], 10) : 0;
  const meridiem = match[3] || null;
  if (match[2] === void 0 && !meridiem) return null;
  if (minutes < 0 || minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "pm" && hours !== 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    return null;
  }
  return { hours, minutes, hhmm: `${pad(hours)}:${pad(minutes)}` };
}
function parseQuickAddInput(rawInput, { defaultCategory = "today", now = /* @__PURE__ */ new Date() } = {}) {
  const input = String(rawInput || "").trim();
  const todayStr = formatLocalDate(now);
  const safeDefaultCategory = ["today", "work", "workout", "habit"].includes(defaultCategory) ? defaultCategory : "today";
  let category = safeDefaultCategory;
  let priority = "Normal";
  let frequency = "One Time";
  let startDate = todayStr;
  let dueDate = null;
  let reminderAt = null;
  let explicitDate = false;
  let explicitCategory = false;
  const tags = [];
  const seenTags = /* @__PURE__ */ new Set();
  const tokens = input.split(/\s+/).filter(Boolean);
  const keptTokens = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const lower = token.toLowerCase();
    if (lower.startsWith("!") && lower.length > 1) {
      const mapped = PRIORITY_MAP[lower.slice(1)];
      if (mapped) {
        priority = mapped;
        continue;
      }
    }
    if (lower.startsWith("#") && lower.length > 1) {
      const rawTag = token.slice(1);
      const mapped = CATEGORY_MAP[lower.slice(1)];
      if (mapped) {
        category = mapped;
        explicitCategory = true;
        continue;
      }
      if (/^[a-zA-Z0-9_-]{1,32}$/.test(rawTag) && tags.length < 20) {
        const tagKey = rawTag.toLowerCase();
        if (!seenTags.has(tagKey)) {
          seenTags.add(tagKey);
          tags.push(rawTag);
        }
        continue;
      }
    }
    if (lower.startsWith("due:") && lower.length > 4) {
      const dueVal = lower.slice(4);
      if (dueVal === "today") {
        dueDate = todayStr;
        continue;
      }
      if (dueVal === "tomorrow" || dueVal === "tmrw") {
        dueDate = shiftLocalDate(todayStr, 1);
        continue;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(dueVal) && parseLocalDate(dueVal)) {
        dueDate = dueVal;
        continue;
      }
    }
    if (lower.startsWith("@") && lower.length > 1) {
      const body = lower.slice(1);
      if (body === "daily") {
        frequency = "Daily";
        continue;
      }
      const relMatch = body.match(/^\+(\d+)(m|min|mins|h|hr|hrs)$/);
      if (relMatch) {
        const amount = parseInt(relMatch[1], 10);
        const unit = relMatch[2];
        if (amount > 0 && amount <= 10080) {
          const minutes = unit.startsWith("h") ? amount * 60 : amount;
          reminderAt = buildSnoozeDateTime(minutes, now);
          continue;
        }
      }
      let resolvedDate = null;
      if (body === "today") {
        resolvedDate = todayStr;
      } else if (body === "tomorrow" || body === "tmrw") {
        resolvedDate = shiftLocalDate(todayStr, 1);
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(body) && parseLocalDate(body)) {
        resolvedDate = body;
      }
      if (resolvedDate) {
        startDate = resolvedDate;
        explicitDate = true;
        const nextTime = i + 1 < tokens.length ? parseTimeToken(tokens[i + 1]) : null;
        if (nextTime) {
          reminderAt = `${resolvedDate}T${nextTime.hhmm}`;
          i += 1;
        }
        continue;
      }
      const parsedTime = parseTimeToken(body);
      if (parsedTime) {
        const candidate = new Date(now);
        candidate.setHours(parsedTime.hours, parsedTime.minutes, 0, 0);
        if (candidate.getTime() <= now.getTime()) {
          candidate.setDate(candidate.getDate() + 1);
        }
        reminderAt = formatLocalDateTime(candidate);
        continue;
      }
    }
    keptTokens.push(token);
  }
  const title = keptTokens.join(" ").trim();
  return {
    title,
    category,
    explicitCategory,
    priority,
    frequency,
    recurrenceData: null,
    startDate,
    dueDate,
    tags,
    explicitDate,
    remarks: "",
    reminderAt,
    targetHours: category === "habit" ? 1 : null,
    targetDate: null,
    workoutType: category === "workout" ? "bodyweight" : null,
    taskType: null,
    routineLists: null,
    routineIndex: null,
    routineNextIndex: null,
    subTasks: []
  };
}
const CATEGORY_LABELS = {
  today: "☀️ Today",
  work: "💼 Work",
  workout: "⚡ Workout",
  habit: "🎯 Skills"
};
function QuickAddBar({
  inputRef,
  activeTab,
  themeColor,
  now,
  onQuickAdd,
  onOpenFullModal
}) {
  const [value, setValue] = reactExports.useState("");
  const [isFocused, setIsFocused] = reactExports.useState(false);
  const [isSubmitting, setIsSubmitting] = reactExports.useState(false);
  const parsed = reactExports.useMemo(
    () => parseQuickAddInput(value, { defaultCategory: activeTab, now: now || /* @__PURE__ */ new Date() }),
    [value, activeTab, now]
  );
  const previewChips = reactExports.useMemo(() => {
    if (!value.trim()) return [];
    const chips = [];
    if (parsed.explicitCategory && parsed.category !== activeTab) {
      chips.push({
        key: "cat",
        label: CATEGORY_LABELS[parsed.category] || parsed.category,
        tone: "bg-violet-soft/80 text-violet border-violet/25"
      });
    }
    if (parsed.priority === "High") {
      chips.push({
        key: "prio",
        label: "▲ High priority",
        tone: "bg-coral-soft text-coral border-coral/25"
      });
    } else if (parsed.priority === "Low") {
      chips.push({
        key: "prio",
        label: "▼ Low priority",
        tone: "bg-mist text-ink-soft border-line"
      });
    }
    if (parsed.frequency !== "One Time") {
      chips.push({
        key: "freq",
        label: `↻ ${parsed.frequency}`,
        tone: "bg-teal-soft/70 text-teal-dark border-teal/25"
      });
    }
    if (parsed.reminderAt) {
      chips.push({
        key: "rem",
        label: `🔔 ${formatReminderLabel(parsed.reminderAt, now || /* @__PURE__ */ new Date())}`,
        tone: "bg-violet-soft/80 text-violet border-violet/25"
      });
    } else if (parsed.explicitDate) {
      chips.push({
        key: "date",
        label: `📅 ${parsed.startDate}`,
        tone: "bg-amber-soft/80 text-amber-dark border-amber/30"
      });
    }
    if (parsed.dueDate) {
      chips.push({
        key: "due",
        label: `⏳ Due ${parsed.dueDate}`,
        tone: "bg-coral-soft text-coral border-coral/25"
      });
    }
    if (Array.isArray(parsed.tags) && parsed.tags.length > 0) {
      parsed.tags.forEach((tag) => {
        chips.push({
          key: `tag-${tag}`,
          label: `#${tag}`,
          tone: "bg-amber-soft/80 text-amber-dark border-amber/30"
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
      setValue("");
    } finally {
      setIsSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 sm:mb-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: handleSubmit,
        className: `flex items-center gap-2 rounded-2xl border bg-mist/45 px-3 py-1.5 transition ${isFocused ? "border-violet bg-paper shadow-2xs" : "border-line/90 hover:border-line"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-base font-bold text-ink-faint pl-1 select-none", "aria-hidden": "true", children: "+" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              ref: inputRef,
              type: "text",
              value,
              onChange: (e) => setValue(e.target.value),
              onFocus: () => setIsFocused(true),
              onBlur: () => setIsFocused(false),
              onKeyDown: (e) => {
                if (e.key === "Escape") {
                  e.currentTarget.blur();
                }
              },
              placeholder: "Quick add task… (e.g. Call vendor !high @tmrw 9am)",
              "aria-label": "Quick add task",
              className: "min-w-0 flex-1 bg-transparent py-1.5 text-base sm:text-sm text-ink outline-none placeholder:text-ink-faint"
            }
          ),
          value.trim() ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              disabled: !parsed.title || isSubmitting,
              className: "flex-none rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition active:scale-95 disabled:opacity-45",
              style: { backgroundColor: themeColor },
              children: isSubmitting ? "Adding…" : "Add"
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onOpenFullModal,
              className: "hidden sm:inline-flex flex-none items-center gap-1 rounded-xl bg-paper border border-line px-2.5 py-1 text-[11px] font-mono text-ink-faint hover:text-ink hover:border-violet/40 transition",
              title: "Open full task form (N)",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "More options" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { className: "rounded bg-mist px-1 py-0.25 text-[10px] font-bold", children: "N" })
              ]
            }
          )
        ]
      }
    ),
    previewChips.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 flex flex-wrap items-center gap-1.5 px-1 animate-fade-in", children: previewChips.map((chip) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      "span",
      {
        className: `inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-mono font-semibold ${chip.tone}`,
        children: chip.label
      },
      chip.key
    )) }),
    isFocused && !value.trim() && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1.5 px-1 text-[11px] font-mono text-ink-faint m-0 animate-fade-in", children: [
      "Shortcuts: ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "!high" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "#work" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "#tag" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "due:tmrw" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "@tmrw 9am" }),
      " ·",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: "@+1h" })
    ] })
  ] });
}
const SHORTCUTS = [
  { keys: ["Q"], desc: "Focus Quick-Add bar" },
  { keys: ["N"], desc: "Open full New Task modal" },
  { keys: ["/"], desc: "Focus task search" },
  { keys: ["1", "2", "3", "4"], desc: "Switch Today / Work / Workout / Skills" },
  { keys: ["Esc"], desc: "Close modal or clear focus" },
  { keys: ["?"], desc: "Toggle this shortcuts guide" }
];
const SHORTHANDS = [
  { token: "!high / !low", desc: "Set priority" },
  { token: "#today #work #workout #skills", desc: "Route to a tab" },
  { token: "@tmrw 9am / @today 6pm", desc: "Set start date & reminder" },
  { token: "@+30m / @+1h", desc: "Relative reminder from now" },
  { token: "@daily", desc: "Repeat daily" }
];
function ShortcutsHelpModal({ isOpen, onClose }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    ModalShell,
    {
      isOpen,
      onClose,
      ariaLabel: "Keyboard shortcuts and quick-add syntax",
      maxWidthClass: "max-w-md",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 pb-3.5 mb-4 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-violet font-bold block", children: "Power Controls" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-ink m-0", children: "Keyboard Shortcuts" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold",
              "aria-label": "Close shortcuts guide",
              children: "✕"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2 mb-5", children: SHORTCUTS.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-center justify-between gap-3 rounded-xl bg-mist/50 border border-line/70 px-3 py-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-medium text-ink", children: item.desc }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 flex-none", children: item.keys.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "kbd",
                {
                  className: "min-w-[24px] text-center rounded-lg border border-line bg-paper px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink shadow-2xs",
                  children: k
                },
                k
              )) })
            ]
          },
          item.desc
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3.5 border-t border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[10px] uppercase tracking-widest text-ink-faint font-bold block mb-2.5", children: "Quick-Add Shorthand" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-1.5", children: SHORTHANDS.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "rounded-lg bg-violet-soft/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet", children: item.token }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft text-right", children: item.desc })
          ] }, item.token)) })
        ] })
      ]
    }
  );
}
const AddTaskModal = reactExports.lazy(() => __vitePreload(() => import("./AddTaskModal-CffpfMhq.js"), true ? __vite__mapDeps([0,1,2]) : void 0));
const TemplateManager = reactExports.lazy(() => __vitePreload(() => import("./TemplateManager-35rymqQO.js"), true ? __vite__mapDeps([3,1,2]) : void 0));
const ExerciseManager = reactExports.lazy(() => __vitePreload(() => import("./ExerciseManager-qa8qx7Wc.js"), true ? __vite__mapDeps([4,1,2]) : void 0));
const MedicineManager = reactExports.lazy(() => __vitePreload(() => import("./MedicineManager-hhRAK2ux.js"), true ? __vite__mapDeps([5,1,2]) : void 0));
const RewardsDashboard = reactExports.lazy(() => __vitePreload(() => import("./RewardsDashboard-DXMUl_Oc.js"), true ? __vite__mapDeps([6,1,2]) : void 0));
const LinksView = reactExports.lazy(() => __vitePreload(() => import("./LinksView-Y_WnxViE.js"), true ? __vite__mapDeps([7,1,2]) : void 0));
const WatchlistView = reactExports.lazy(() => __vitePreload(() => import("./WatchlistView-BOFrgRz5.js"), true ? __vite__mapDeps([8,1,2]) : void 0));
const AparReportModal = reactExports.lazy(() => __vitePreload(() => import("./AparReportModal-BXbzJY6s.js"), true ? __vite__mapDeps([9,1,2]) : void 0));
const COLUMN_META = {
  today: { title: "Today", icon: "☀️", Icon: Sun, themeColor: "#6C5CE7", pageBg: "bg-[#F7F6FF]" },
  work: { title: "Work", icon: "💼", Icon: Briefcase, themeColor: "#F2A93B", pageBg: "bg-[#FFFDF9]" },
  workout: { title: "Workout", icon: "⚡", Icon: Zap, themeColor: "#14B8A6", pageBg: "bg-[#F2FAF9]" },
  habit: { title: "Skills", icon: "🎯", Icon: Target, themeColor: "#8B5CF6", pageBg: "bg-[#F8F5FF]" },
  completed: { title: "Completed", icon: "✔", Icon: CircleCheck, themeColor: "#10B981", pageBg: "bg-[#F4FBF7]" },
  all: { title: "All tasks", icon: "📋", Icon: Layers, themeColor: "#6C5CE7", pageBg: "bg-mist" }
};
const COLUMN_ACCENT = {
  today: { cardEdge: "border-l-violet", freqText: "text-violet", body: "border-violet-soft" },
  work: { cardEdge: "border-l-amber", freqText: "text-amber-dark", body: "border-amber-soft" },
  workout: { cardEdge: "border-l-teal", freqText: "text-teal-dark", body: "border-teal-soft" },
  habit: { cardEdge: "border-l-purple-500", freqText: "text-purple-600", body: "border-purple-200" }
};
const TAB_KEYS = ["today", "work", "workout", "habit"];
const ALL_TASKS_CATEGORY_FILTERS = [
  { id: "all", label: "All" },
  { id: "today", label: "☀️ Today" },
  { id: "work", label: "💼 Work" },
  { id: "workout", label: "⚡ Workout" },
  { id: "habit", label: "🎯 Skills" }
];
const TASK_COMPLETE_ANIMATION_MS = 360;
const WORK_SORT_STORAGE_KEY = "dayboard_work_sort_v1";
const loadWorkSortPreference = () => {
  try {
    const saved = localStorage.getItem(WORK_SORT_STORAGE_KEY);
    if (Object.values(WORK_SORT_OPTIONS).includes(saved)) {
      return saved;
    }
  } catch {
  }
  return WORK_SORT_OPTIONS.DEFAULT;
};
const ViewFallback = () => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto bg-paper border border-line rounded-[28px] p-12 text-center text-sm text-ink-faint shadow-sm", children: "Loading view..." });
function TaskBoard({ user }) {
  var _a, _b;
  const [tasks, setTasks] = reactExports.useState([]);
  const [tasksLoaded, setTasksLoaded] = reactExports.useState(false);
  const [currentDate, setCurrentDate] = reactExports.useState(() => formatLocalDate(/* @__PURE__ */ new Date()));
  const [linksAndLists, setLinksAndLists] = reactExports.useState([]);
  const [watchlist, setWatchlist] = reactExports.useState([]);
  const [exercisesList, setExercisesList] = reactExports.useState([]);
  const [officersList, setOfficersList] = reactExports.useState([]);
  const [currentView, setCurrentView] = reactExports.useState("board");
  const [activeTab, setActiveTab] = reactExports.useState(getSmartDefaultTab);
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [taskToEdit, setTaskToEdit] = reactExports.useState(null);
  const [expandedTasks, setExpandedTasks] = reactExports.useState({});
  const [taskSearchQuery, setTaskSearchQuery] = reactExports.useState("");
  const [allTasksSearchQuery, setAllTasksSearchQuery] = reactExports.useState("");
  const [allTasksCategoryFilter, setAllTasksCategoryFilter] = reactExports.useState("all");
  const [workTagFilter, setWorkTagFilter] = reactExports.useState("all");
  const [workOfficerFilter, setWorkOfficerFilter] = reactExports.useState("all");
  const [showWorkFilters, setShowWorkFilters] = reactExports.useState(false);
  const workFiltersRef = reactExports.useRef(null);
  const workActiveFilterCount = (workTagFilter !== "all" ? 1 : 0) + (workOfficerFilter !== "all" ? 1 : 0);
  reactExports.useEffect(() => {
    if (!showWorkFilters) return;
    const handlePointerDown = (event) => {
      if (workFiltersRef.current && !workFiltersRef.current.contains(event.target)) {
        setShowWorkFilters(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowWorkFilters(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showWorkFilters]);
  const [showShortcutsModal, setShowShortcutsModal] = reactExports.useState(false);
  const [hasPendingWrites, setHasPendingWrites] = reactExports.useState(false);
  const [workSortBy, setWorkSortBy] = reactExports.useState(loadWorkSortPreference);
  const [skyPrefs, setSkyPrefs] = reactExports.useState(loadSkyPreferences);
  const [appearancePrefs, setAppearancePrefs] = reactExports.useState(loadAppearancePreferences);
  const searchInputRef = reactExports.useRef(null);
  const quickAddInputRef = reactExports.useRef(null);
  const pendingUrlNotifActionRef = reactExports.useRef(
    typeof window !== "undefined" ? parseNotificationActionFromSearch(window.location.search) : null
  );
  const isOnline = useNetworkStatus();
  const handleUpdateSkyPrefs = (nextPrefs) => {
    setSkyPrefs(nextPrefs);
    saveSkyPreferences(nextPrefs);
  };
  const handleUpdateAppearance = (nextPrefs) => {
    setAppearancePrefs(nextPrefs);
    saveAppearancePreferences(nextPrefs);
  };
  const [workoutLogTask, setWorkoutLogTask] = reactExports.useState(null);
  const [workoutLogDate, setWorkoutLogDate] = reactExports.useState(null);
  const [editingWorkoutLogIndex, setEditingWorkoutLogIndex] = reactExports.useState(null);
  const [workoutSets, setWorkoutSets] = reactExports.useState([{ weight: "", reps: "", done: false, warmup: false }]);
  const [workoutDraftRestored, setWorkoutDraftRestored] = reactExports.useState(false);
  const [habitLogTask, setHabitLogTask] = reactExports.useState(null);
  const [habitLogDate, setHabitLogDate] = reactExports.useState(() => formatLocalDate(/* @__PURE__ */ new Date()));
  const [editingHabitLogIndex, setEditingHabitLogIndex] = reactExports.useState(null);
  const [habitMarkCompleteToday, setHabitMarkCompleteToday] = reactExports.useState(true);
  const [loggedHours, setLoggedHours] = reactExports.useState("");
  const [historyModalHabitTaskId, setHistoryModalHabitTaskId] = reactExports.useState(null);
  const [activeFocusTask, setActiveFocusTask] = reactExports.useState(null);
  const [historyModalExerciseName, setHistoryModalExerciseName] = reactExports.useState(null);
  const [analysisWorkoutTask, setAnalysisWorkoutTask] = reactExports.useState(null);
  const [reminderModalTask, setReminderModalTask] = reactExports.useState(null);
  const [isAparModalOpen, setIsAparModalOpen] = reactExports.useState(false);
  const [showMobileCalendar, setShowMobileCalendar] = reactExports.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = reactExports.useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = reactExports.useState(false);
  const [isLinkingGuest, setIsLinkingGuest] = reactExports.useState(false);
  const [completingTaskId, setCompletingTaskId] = reactExports.useState(null);
  const completingIdsRef = reactExports.useRef(/* @__PURE__ */ new Set());
  const resetInFlightRef = reactExports.useRef(/* @__PURE__ */ new Set());
  const [toast, setToast] = reactExports.useState(null);
  const toastTimerRef = reactExports.useRef(null);
  const dismissToast = () => {
    window.clearTimeout(toastTimerRef.current);
    setToast(null);
  };
  const showToast = (message, { type = "info", onUndo = null, durationMs = 5e3 } = {}) => {
    window.clearTimeout(toastTimerRef.current);
    setToast({ message, type, onUndo });
    toastTimerRef.current = window.setTimeout(() => setToast(null), durationMs);
  };
  reactExports.useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);
  const { rewardsData, rewardEvents } = useRewards(user);
  const { medicines, medicineLogs, todayDoses, dueDoses, snoozeDose, now: medicineNow } = useMedicines(user);
  const {
    dueTaskReminders,
    notificationPermission,
    requestNotificationPermission
  } = useTaskReminders(tasks, medicineNow);
  useWatchlistAlerts(user, watchlist, medicineNow, showToast);
  reactExports.useEffect(() => {
    const syncDate = () => {
      const localDate = formatLocalDate(/* @__PURE__ */ new Date());
      setCurrentDate((prev) => prev === localDate ? prev : localDate);
    };
    const intervalId = window.setInterval(syncDate, 6e4);
    const onVisible = () => {
      if (document.visibilityState === "visible") syncDate();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", syncDate);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", syncDate);
    };
  }, []);
  reactExports.useEffect(() => {
    try {
      localStorage.setItem(WORK_SORT_STORAGE_KEY, workSortBy);
    } catch {
    }
  }, [workSortBy]);
  const dailyQuote = reactExports.useMemo(() => getDailyQuote(), [currentDate]);
  const [showLevelUp, setShowLevelUp] = reactExports.useState(false);
  const prevLevelRef = reactExports.useRef(null);
  const [showChallengeConfetti, setShowChallengeConfetti] = reactExports.useState(false);
  const prevChallengeCompleteRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const level = rewardsData.level;
    if (level == null) return;
    if (prevLevelRef.current !== null && level > prevLevelRef.current) {
      setShowLevelUp(true);
      const timer = setTimeout(() => setShowLevelUp(false), 2200);
      prevLevelRef.current = level;
      return () => clearTimeout(timer);
    }
    prevLevelRef.current = level;
  }, [rewardsData.level]);
  reactExports.useEffect(() => {
    const challenge = getEffectiveDailyChallenge(rewardsData.dailyChallenges, currentDate);
    const isComplete = challenge.target > 0 && challenge.completedCount >= challenge.target;
    if (prevChallengeCompleteRef.current === false && isComplete) {
      setShowChallengeConfetti(true);
      const timer = setTimeout(() => setShowChallengeConfetti(false), 1600);
      prevChallengeCompleteRef.current = isComplete;
      return () => clearTimeout(timer);
    }
    prevChallengeCompleteRef.current = isComplete;
  }, [rewardsData.dailyChallenges, currentDate]);
  reactExports.useEffect(() => {
    if (!user) return;
    initializeUserRewards(user.uid).catch((err) => console.error(err));
    const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const unsubTasks = onSnapshot(
      query(collection(db, "tasks"), where("userId", "==", user.uid)),
      { includeMetadataChanges: true },
      (snap) => {
        var _a2;
        setTasks(toList(snap));
        setTasksLoaded(true);
        setHasPendingWrites(Boolean((_a2 = snap.metadata) == null ? void 0 : _a2.hasPendingWrites));
      },
      (err) => console.error("tasks listener:", err)
    );
    const unsubLinks = onSnapshot(
      query(collection(db, "links_and_lists"), where("userId", "==", user.uid)),
      (snap) => setLinksAndLists(toList(snap)),
      (err) => console.error("links listener:", err)
    );
    const unsubWatchlist = onSnapshot(
      query(collection(db, "watchlist"), where("userId", "==", user.uid)),
      (snap) => setWatchlist(toList(snap)),
      (err) => console.error("watchlist listener:", err)
    );
    const unsubEx = onSnapshot(
      query(collection(db, "exercises"), where("userId", "==", user.uid)),
      (snap) => setExercisesList(toList(snap)),
      (err) => console.error("exercises listener:", err)
    );
    const unsubOfficers = onSnapshot(
      collection(db, "users", user.uid, "officers"),
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data();
          return { ...data, id: Number(data.id ?? d.id) };
        }).filter((o) => Number.isFinite(o.id) && o.name && !Number(o.is_demo)).sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
        setOfficersList(list);
      },
      () => {
        setOfficersList([]);
      }
    );
    return () => {
      unsubTasks();
      unsubLinks();
      unsubWatchlist();
      unsubEx();
      unsubOfficers();
    };
  }, [user]);
  reactExports.useEffect(() => {
    if (!user || tasks.length === 0) return;
    const staleCompletedRecurringTasks = tasks.filter(
      (t) => !t.isDeleted && t.column === "completed" && t.frequency && t.frequency !== "One Time" && t.completedDate !== currentDate
    );
    const tasksById = new Map(tasks.map((t) => [t.id, t]));
    const staleCompletedSubtasks = tasks.filter((t) => {
      if (t.isDeleted || !t.parentId || t.column !== "completed" || t.completedDate === currentDate) {
        return false;
      }
      const parent = tasksById.get(t.parentId);
      return Boolean(
        parent && !parent.isDeleted && parent.taskType !== "routine" && parent.frequency && parent.frequency !== "One Time"
      );
    });
    if (staleCompletedRecurringTasks.length === 0 && staleCompletedSubtasks.length === 0) return;
    const inFlight = resetInFlightRef.current;
    const freshTasks = staleCompletedRecurringTasks.filter((t) => !inFlight.has(t.id));
    const freshSubtasks = staleCompletedSubtasks.filter((t) => !inFlight.has(t.id));
    if (freshTasks.length === 0 && freshSubtasks.length === 0) return;
    const claimedIds = [...freshTasks, ...freshSubtasks].map((t) => t.id);
    claimedIds.forEach((id) => inFlight.add(id));
    resetStaleRecurringTasks(freshTasks, tasks, user.uid, freshSubtasks).catch((err) => console.error("Failed to reset recurring tasks for the new day:", err)).finally(() => {
      window.setTimeout(() => claimedIds.forEach((id) => inFlight.delete(id)), 5e3);
    });
  }, [currentDate, tasks, user]);
  const todayDate = reactExports.useMemo(() => {
    const parsed = parseLocalDate(currentDate);
    if (parsed) return parsed;
    const d = /* @__PURE__ */ new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);
  const sortedTasks = reactExports.useMemo(
    () => [...tasks].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [tasks]
  );
  const allActiveRootTasks = reactExports.useMemo(
    () => sortedTasks.filter((t) => !t.isDeleted && !t.parentId),
    [sortedTasks]
  );
  const allOpenRootTasks = reactExports.useMemo(
    () => allActiveRootTasks.filter((t) => t.column !== "completed"),
    [allActiveRootTasks]
  );
  const { workAvailableTags, workAvailableOfficers } = reactExports.useMemo(() => {
    const tagsMap = /* @__PURE__ */ new Map();
    const officersMap = /* @__PURE__ */ new Map();
    allActiveRootTasks.forEach((task) => {
      if (task.column !== "work") return;
      (task.tags || []).forEach((t) => {
        const clean = String(t || "").trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (!tagsMap.has(key)) tagsMap.set(key, clean);
      });
      if (task.officerId != null && task.officerName) {
        const key = String(task.officerId);
        if (!officersMap.has(key)) {
          officersMap.set(key, {
            id: Number(task.officerId),
            name: task.officerName,
            fileNo: task.officerFileNo || ""
          });
        }
      }
    });
    return {
      workAvailableTags: Array.from(tagsMap.values()).sort((a, b) => a.localeCompare(b)),
      workAvailableOfficers: Array.from(officersMap.values()).sort(
        (a, b) => a.name.localeCompare(b.name)
      )
    };
  }, [allActiveRootTasks]);
  const activeTabTasks = reactExports.useMemo(() => {
    const isTaskActiveForTab = (task, tabId) => {
      const isTodayTask = tabId === "today" && ["today", "weekend"].includes(task.column);
      if (task.column !== tabId && !isTodayTask) return false;
      if (isTodayTask || task.frequency && task.frequency !== "One Time") {
        return isTaskActiveOnDate(task, todayDate);
      }
      if (task.startDate) {
        const parsedStart = parseLocalDate(task.startDate);
        if (parsedStart && todayDate < parsedStart) return false;
      }
      return true;
    };
    let filtered = allActiveRootTasks.filter((t) => isTaskActiveForTab(t, activeTab));
    if (activeTab === "work") {
      if (workTagFilter !== "all") {
        const needle = workTagFilter.toLowerCase();
        filtered = filtered.filter(
          (t) => Array.isArray(t.tags) && t.tags.some((tag) => String(tag).toLowerCase() === needle)
        );
      }
      if (workOfficerFilter !== "all") {
        filtered = filtered.filter((t) => String(t.officerId ?? "") === String(workOfficerFilter));
      }
      if (workSortBy !== WORK_SORT_OPTIONS.DEFAULT) {
        return sortWorkTasks(filtered, sortedTasks, workSortBy, medicineNow);
      }
    }
    return filtered;
  }, [
    allActiveRootTasks,
    activeTab,
    todayDate,
    workSortBy,
    workTagFilter,
    workOfficerFilter,
    sortedTasks,
    medicineNow
  ]);
  const isWorkCustomView = activeTab === "work" && !taskSearchQuery.trim() && (workSortBy !== WORK_SORT_OPTIONS.DEFAULT || workTagFilter !== "all" || workOfficerFilter !== "all");
  const { tasks: visibleRootTasks, matchedSubtaskParentIds: boardMatchedSubtaskParentIds } = reactExports.useMemo(() => {
    if (!taskSearchQuery.trim()) {
      return { tasks: activeTabTasks, matchedSubtaskParentIds: /* @__PURE__ */ new Set() };
    }
    return filterTasksBySearch(allActiveRootTasks, sortedTasks, taskSearchQuery);
  }, [taskSearchQuery, activeTabTasks, allActiveRootTasks, sortedTasks]);
  const { tasks: allTasksFiltered, matchedSubtaskParentIds: allTasksMatchedSubtaskParentIds } = reactExports.useMemo(
    () => filterTasksBySearch(
      allOpenRootTasks,
      sortedTasks,
      allTasksSearchQuery,
      allTasksCategoryFilter
    ),
    [allOpenRootTasks, sortedTasks, allTasksSearchQuery, allTasksCategoryFilter]
  );
  const isAllTasksFiltered = Boolean(allTasksSearchQuery.trim()) || allTasksCategoryFilter !== "all";
  const { completedTodayTasks, todayTaskTotal, todayCompletionPercent } = reactExports.useMemo(() => {
    const dueToday = allActiveRootTasks.filter(
      (task) => task.column !== "completed" && isTaskActiveOnDate(task, todayDate)
    );
    const completedToday = sortedTasks.filter(
      (task) => !task.isDeleted && !task.parentId && task.column === "completed" && task.completedDate === currentDate
    );
    const total = dueToday.length + completedToday.length;
    return {
      completedTodayTasks: completedToday,
      todayTaskTotal: total,
      todayCompletionPercent: total === 0 ? 0 : Math.round(completedToday.length / total * 100)
    };
  }, [allActiveRootTasks, sortedTasks, todayDate, currentDate]);
  const exerciseHistoryLogs = reactExports.useMemo(() => {
    if (!historyModalExerciseName) return [];
    const targetName = historyModalExerciseName.toLowerCase();
    const matchedLogs = [];
    tasks.forEach((task) => {
      var _a2;
      if (task.isDeleted || ((_a2 = task.content) == null ? void 0 : _a2.toLowerCase()) !== targetName) return;
      const logs = task.workoutLogs || (task.workoutMetrics ? [task.workoutMetrics] : []);
      logs.forEach((log) => matchedLogs.push({ id: task.id, ...log }));
    });
    return matchedLogs.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }, [historyModalExerciseName, tasks]);
  const workoutAnalysis = reactExports.useMemo(() => {
    if (!analysisWorkoutTask) return null;
    return computeWorkoutAnalysis(
      analysisWorkoutTask.content,
      tasks,
      analysisWorkoutTask.exerciseId
    );
  }, [analysisWorkoutTask, tasks]);
  const lastSessionLogForModal = reactExports.useMemo(() => {
    if (!workoutLogTask || editingWorkoutLogIndex !== null) return null;
    return getLastExerciseLog(workoutLogTask.content, tasks, {
      beforeDate: workoutLogDate,
      exerciseId: workoutLogTask.exerciseId
    });
  }, [workoutLogTask, editingWorkoutLogIndex, tasks, workoutLogDate]);
  const workoutModalAnalysis = reactExports.useMemo(() => {
    if (!workoutLogTask) return null;
    return computeWorkoutAnalysis(workoutLogTask.content, tasks, workoutLogTask.exerciseId);
  }, [workoutLogTask, tasks]);
  const pendingWorkoutsToday = reactExports.useMemo(() => {
    return allActiveRootTasks.filter((task) => {
      if (task.column !== "workout") return false;
      if (task.frequency && task.frequency !== "One Time") {
        return isTaskActiveOnDate(task, todayDate);
      }
      if (task.startDate) {
        const parsedStart = parseLocalDate(task.startDate);
        if (parsedStart && todayDate < parsedStart) return false;
      }
      return true;
    });
  }, [allActiveRootTasks, todayDate]);
  const completedWorkoutsToday = reactExports.useMemo(() => {
    return tasks.filter(
      (task) => !task.isDeleted && !task.parentId && getWorkoutLogs(task).some((log) => log.date === currentDate)
    );
  }, [tasks, currentDate]);
  const nextWorkoutTaskForModal = reactExports.useMemo(() => {
    if (!workoutLogTask || editingWorkoutLogIndex !== null || workoutLogDate !== currentDate) {
      return null;
    }
    return pendingWorkoutsToday.find((t) => t.id !== workoutLogTask.id) || null;
  }, [workoutLogTask, editingWorkoutLogIndex, workoutLogDate, currentDate, pendingWorkoutsToday]);
  const existingTitles = reactExports.useMemo(
    () => [
      ...new Set(
        tasks.filter((t) => t.isMain && !t.isDeleted).map((t) => (t.content || "").trim()).filter(Boolean)
      )
    ],
    [tasks]
  );
  const daysSinceLastWorkout = reactExports.useMemo(
    () => getDaysSinceLastWorkout(tasks, medicineNow),
    [tasks, medicineNow]
  );
  const handleRemoveDuplicateTasks = async () => {
    const mainTasks = tasks.filter((t) => t.isMain && !t.isDeleted);
    const seen2 = /* @__PURE__ */ new Map();
    const duplicates = [];
    mainTasks.slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).forEach((task) => {
      const key = (task.content || "").trim().toLowerCase();
      if (!key) return;
      if (seen2.has(key)) {
        duplicates.push(task);
      } else {
        seen2.set(key, task);
      }
    });
    if (duplicates.length === 0) {
      showToast("No duplicate tasks found");
      return;
    }
    const preview = duplicates.slice(0, 5).map((t) => `• ${t.content}`).join("\n");
    const more = duplicates.length > 5 ? `
...and ${duplicates.length - 5} more` : "";
    if (!window.confirm(
      `Found ${duplicates.length} duplicate task(s) with the exact same name. The oldest copy of each will be kept and the rest deleted (including their subtasks):

${preview}${more}

Continue?`
    )) {
      return;
    }
    try {
      await deleteDuplicateMainTasks(duplicates, tasks);
      showToast(`Removed ${duplicates.length} duplicate task${duplicates.length === 1 ? "" : "s"}`);
    } catch (err) {
      console.error("Failed to remove duplicates:", err);
      showToast("Couldn't remove duplicates. Check your connection.", { type: "error" });
    }
  };
  const handleExportExcel = async () => {
    try {
      const { exportBackupToExcel } = await __vitePreload(async () => {
        const { exportBackupToExcel: exportBackupToExcel2 } = await import("./excelBackup-BYB52bOU.js");
        return { exportBackupToExcel: exportBackupToExcel2 };
      }, true ? __vite__mapDeps([10,2,1]) : void 0);
      await exportBackupToExcel({
        userId: user.uid,
        tasks,
        linksAndLists,
        watchlist,
        exercisesList,
        medicines,
        medicineLogs
      });
      showToast("Excel backup downloaded");
    } catch (err) {
      console.error("Export failed:", err);
      showToast("Failed to export Excel backup.", { type: "error" });
    }
  };
  const handleImportExcel = async (e) => {
    var _a2;
    const file = (_a2 = e.target.files) == null ? void 0 : _a2[0];
    if (!file) return;
    try {
      const { importBackupFromExcel } = await __vitePreload(async () => {
        const { importBackupFromExcel: importBackupFromExcel2 } = await import("./excelBackup-BYB52bOU.js");
        return { importBackupFromExcel: importBackupFromExcel2 };
      }, true ? __vite__mapDeps([10,2,1]) : void 0);
      const result = await importBackupFromExcel(
        file,
        user.uid,
        () => window.confirm("Overwrite matching collections with this Excel backup?")
      );
      if (result.status === "empty") {
        showToast("No importable records found in that Excel file.", { type: "error" });
      } else if (result.status === "ok") {
        showToast("Excel backup imported successfully");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to import Excel file. Please check the file format.", { type: "error" });
    } finally {
      e.target.value = "";
    }
  };
  const handleReorderTasks = async (draggedId, targetId) => {
    if (draggedId === targetId) return;
    const listToReorder = currentView === "all" ? allOpenRootTasks : visibleRootTasks;
    const currentTasks = [...listToReorder];
    const draggedIndex = currentTasks.findIndex((t) => t.id === draggedId);
    const targetIndex = currentTasks.findIndex((t) => t.id === targetId);
    if (draggedIndex === -1 || targetIndex === -1) return;
    const [removed] = currentTasks.splice(draggedIndex, 1);
    currentTasks.splice(targetIndex, 0, removed);
    try {
      await reorderTasksInDb(currentTasks);
    } catch (err) {
      console.error("Failed to reorder tasks:", err);
      showToast("Couldn't save new task order.", { type: "error" });
    }
  };
  const handleMoveToTop = async (taskId) => {
    const listToReorder = currentView === "all" ? allOpenRootTasks : visibleRootTasks;
    const currentTasks = [...listToReorder];
    const draggedIndex = currentTasks.findIndex((t) => t.id === taskId);
    if (draggedIndex <= 0) return;
    const [removed] = currentTasks.splice(draggedIndex, 1);
    currentTasks.unshift(removed);
    try {
      await reorderTasksInDb(currentTasks);
    } catch (err) {
      console.error("Failed to move task to top:", err);
      showToast("Couldn't move task to top.", { type: "error" });
    }
  };
  const handleReorderSubtasks = async (parentId, subtaskId, direction) => {
    const siblings = sortedTasks.filter((task) => task.parentId === parentId && !task.isDeleted).sort((a, b) => (a.order || 0) - (b.order || 0));
    const currentIndex = siblings.findIndex((task) => task.id === subtaskId);
    if (currentIndex === -1) return;
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= siblings.length) return;
    const [movedTask] = siblings.splice(currentIndex, 1);
    siblings.splice(targetIndex, 0, movedTask);
    try {
      await reorderSubtasksInDb(parentId, siblings);
    } catch (err) {
      console.error("Failed to reorder subtasks:", err);
      showToast("Couldn't reorder subtasks.", { type: "error" });
    }
  };
  const handleAddInlineSubtask = async (parentTask, content, existingSubtasks) => {
    try {
      await addInlineSubtaskInDb(user.uid, parentTask, content, existingSubtasks);
      showToast("Subtask added");
      return true;
    } catch (err) {
      console.error("Failed to add inline subtask:", err);
      showToast("Couldn't add subtask. Check your connection.", { type: "error" });
      return false;
    }
  };
  const handleDeferToTomorrow = async (task) => {
    if (!(task == null ? void 0 : task.id)) return;
    const tomorrowStr = shiftLocalDate(currentDate, 1);
    const prevStartDate = task.startDate ?? null;
    const prevReminderAt = task.reminderAt ?? null;
    let nextReminderAt = prevReminderAt;
    if (prevReminderAt) {
      const [remDate, remTime] = String(prevReminderAt).split("T");
      if (remDate && remTime && remDate <= currentDate) {
        nextReminderAt = `${tomorrowStr}T${remTime}`;
      }
    }
    try {
      await updateDoc(doc(db, "tasks", task.id), {
        startDate: tomorrowStr,
        reminderAt: nextReminderAt,
        lastActionAt: Date.now()
      });
      showToast(`Deferred "${task.content}" to tomorrow`, {
        onUndo: async () => {
          await updateDoc(doc(db, "tasks", task.id), {
            startDate: prevStartDate,
            reminderAt: prevReminderAt,
            lastActionAt: Date.now()
          });
        }
      });
    } catch (err) {
      console.error("Failed to defer task:", err);
      showToast("Couldn't defer task. Check your connection.", { type: "error" });
    }
  };
  const handleMoveToToday = async (task) => {
    if (!(task == null ? void 0 : task.id)) return;
    const prevColumn = task.column;
    const prevPreviousColumn = task.previousColumn ?? null;
    const prevStartDate = task.startDate ?? null;
    const nextStartDate = !task.startDate || task.startDate > currentDate ? currentDate : task.startDate;
    try {
      await updateDoc(doc(db, "tasks", task.id), {
        column: "today",
        previousColumn: prevColumn,
        startDate: nextStartDate,
        lastActionAt: Date.now()
      });
      showToast(`Moved "${task.content}" to Today`, {
        onUndo: async () => {
          await updateDoc(doc(db, "tasks", task.id), {
            column: prevColumn,
            previousColumn: prevPreviousColumn,
            startDate: prevStartDate,
            lastActionAt: Date.now()
          });
        }
      });
    } catch (err) {
      console.error("Failed to move task to Today:", err);
      showToast("Couldn't move task to Today. Check your connection.", { type: "error" });
    }
  };
  const handleTouchTask = async (taskId) => {
    try {
      await updateDoc(doc(db, "tasks", taskId), { lastActionAt: Date.now() });
      showToast("Marked action taken today");
    } catch (err) {
      console.error("Failed to update task action timestamp:", err);
      showToast("Couldn't save update. Check your connection.", { type: "error" });
    }
  };
  const handleAddWorkNote = async (task, noteText) => {
    const result = buildProgressNote(noteText, currentDate, Date.now(), task.progressNotes);
    if (!result.ok) return result;
    try {
      await updateDoc(doc(db, "tasks", task.id), {
        progressNotes: arrayUnion(result.value),
        lastActionAt: Date.now()
      });
      showToast("Dated progress note added");
      return { ok: true };
    } catch (err) {
      console.error("Failed to add work progress note:", err);
      showToast("Couldn't save progress note. Check your connection.", { type: "error" });
      return { ok: false, error: "Couldn't save progress note. Please try again." };
    }
  };
  const handleAssignOfficer = async (task, officer) => {
    if (!(task == null ? void 0 : task.id)) return;
    const officerName = officer ? `${officer.salutation ? `${officer.salutation} ` : ""}${officer.name}`.trim() : null;
    try {
      await updateDoc(doc(db, "tasks", task.id), {
        officerId: officer ? Number(officer.id) : null,
        officerName,
        officerFileNo: (officer == null ? void 0 : officer.file_no) || null,
        lastActionAt: Date.now()
      });
      showToast(officerName ? `Tagged to ${officerName}` : "Unlinked officer");
    } catch (err) {
      console.error("Failed to assign officer:", err);
      showToast("Couldn't update officer tag. Check your connection.", { type: "error" });
    }
  };
  const handleSetReminder = async (taskId, reminderAt) => {
    await updateDoc(doc(db, "tasks", taskId), {
      reminderAt: reminderAt || null,
      lastActionAt: Date.now()
    });
    triggerHaptic("light");
    if (reminderAt && isAndroidWidgetAvailable() && notificationPermission === "default") {
      requestNotificationPermission();
    }
  };
  const handleClearReminder = async (taskId) => {
    await updateDoc(doc(db, "tasks", taskId), {
      reminderAt: null,
      lastActionAt: Date.now()
    });
  };
  const handleSnoozeReminder = async (taskId, minutes = 60) => {
    await updateDoc(doc(db, "tasks", taskId), {
      reminderAt: buildSnoozeDateTime(minutes),
      lastActionAt: Date.now()
    });
  };
  const handleShiftWorkoutSchedule = async () => {
    if (!window.confirm("Shift all active workout schedule dates forward by 1 day?")) return;
    try {
      const workoutTasks = tasks.filter((t) => !t.isDeleted && t.column === "workout" && t.startDate);
      const previousDates = await shiftWorkoutTaskSchedules(workoutTasks, 1, exercisesList);
      showToast("Workout schedule shifted forward by 1 day", {
        onUndo: async () => {
          await restoreWorkoutScheduleDates(previousDates);
        }
      });
    } catch (err) {
      console.error("Error shifting workout schedule:", err);
      showToast("Failed to shift workout schedule.", { type: "error" });
    }
  };
  const handleComplete = async (taskId) => {
    if (completingIdsRef.current.has(taskId)) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    if (task.column === "completed") {
      try {
        const nowMs = Date.now();
        const batch = writeBatch(db);
        batch.update(doc(db, "tasks", taskId), {
          column: task.previousColumn || "today",
          lastActionAt: nowMs,
          ...task.completedDate ? { completedDates: arrayRemove(task.completedDate) } : {},
          completedDate: getPreviousCompletedDate(task, task.completedDate),
          ...task.taskType === "routine" ? { routineNextIndex: null } : {}
        });
        if (task.parentId) {
          batch.update(doc(db, "tasks", task.parentId), { lastActionAt: nowMs });
        }
        await batch.commit();
        if (!task.parentId) {
          showToast(`Restored "${task.content}"`);
        }
      } catch (err) {
        console.error("Failed to restore task:", err);
        showToast("Couldn't restore task. Check your connection.", { type: "error" });
      }
      return;
    }
    if (task.column === "workout") {
      openWorkoutLogForTask(task, formatLocalDate(/* @__PURE__ */ new Date()));
      return;
    }
    if (task.column === "habit") {
      openHabitLogModal(task, { hours: "", date: currentDate, markComplete: true, editIndex: null });
      return;
    }
    completingIdsRef.current.add(taskId);
    setCompletingTaskId(taskId);
    triggerHaptic("success");
    setTimeout(async () => {
      try {
        const nowMs = Date.now();
        const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
        const batch = writeBatch(db);
        batch.update(doc(db, "tasks", taskId), {
          column: "completed",
          previousColumn: task.column,
          completedDate: todayStr,
          completedDates: arrayUnion(todayStr),
          reminderAt: getNextReminderAt(task, todayStr),
          lastActionAt: nowMs,
          ...task.taskType === "routine" ? {
            routineNextIndex: getNextRoutineIndex(
              task.routineIndex,
              normalizeRoutineLists(task.routineLists).length
            )
          } : {}
        });
        if (task.parentId) {
          batch.update(doc(db, "tasks", task.parentId), { lastActionAt: nowMs });
        }
        await batch.commit();
        if (!task.parentId) {
          showToast(`Completed "${task.content}"`, {
            onUndo: async () => {
              await updateDoc(doc(db, "tasks", taskId), {
                column: task.column,
                lastActionAt: Date.now(),
                completedDates: arrayRemove(todayStr),
                completedDate: task.completedDate ?? null,
                reminderAt: task.reminderAt ?? null,
                ...task.taskType === "routine" ? { routineNextIndex: task.routineNextIndex ?? null } : {}
              });
            }
          });
        }
        const awardRes = await awardUserXP(user.uid, "task_complete", 10, taskId, {
          dedupeTaskId: true
        });
        if ((awardRes == null ? void 0 : awardRes.awarded) !== false && !task.parentId) {
          await incrementDailyChallenge(user.uid);
        }
        await updateStreak(user.uid);
      } catch (err) {
        console.error("Failed to complete task:", err);
        showToast("Couldn't complete task. Check your connection.", { type: "error" });
      } finally {
        completingIdsRef.current.delete(taskId);
        setCompletingTaskId((curr) => curr === taskId ? null : curr);
      }
    }, TASK_COMPLETE_ANIMATION_MS);
  };
  const getSkipReminderUpdate = (task, datesToSkip) => {
    if (!task.reminderAt || !task.frequency || task.frequency === "One Time") return {};
    const afterSkip = {
      ...task,
      skippedDates: [...task.skippedDates || [], ...datesToSkip]
    };
    return { reminderAt: getNextReminderAt(afterSkip, currentDate) };
  };
  const handleSkipTask = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const pendingDates = getPendingScheduledDates(task, todayDate);
    const datesToSkip = pendingDates.length > 0 ? pendingDates : [currentDate];
    try {
      await updateDoc(doc(db, "tasks", taskId), {
        skippedDates: arrayUnion(...datesToSkip),
        ...getSkipReminderUpdate(task, datesToSkip),
        lastActionAt: Date.now()
      });
      showToast(`Skipped "${task.content}"`, {
        onUndo: async () => {
          await updateDoc(doc(db, "tasks", taskId), {
            skippedDates: arrayRemove(...datesToSkip),
            ...task.reminderAt ? { reminderAt: task.reminderAt } : {},
            lastActionAt: Date.now()
          });
        }
      });
    } catch (err) {
      console.error("Failed to skip task:", err);
      showToast("Couldn't skip task. Check your connection.", { type: "error" });
    }
  };
  const closeWorkoutLogModal = () => {
    setWorkoutLogTask(null);
    setWorkoutLogDate(null);
    setEditingWorkoutLogIndex(null);
    setWorkoutDraftRestored(false);
    setWorkoutSets([{ weight: "", reps: "", done: false, warmup: false }]);
  };
  const openWorkoutLogForTask = (task, dateStr) => {
    var _a2;
    if (!task) return;
    const targetDate = dateStr || formatLocalDate(/* @__PURE__ */ new Date());
    const savedDraft = loadWorkoutDraft(task.id, targetDate);
    setWorkoutLogTask(task);
    setWorkoutLogDate(targetDate);
    setEditingWorkoutLogIndex(null);
    if (savedDraft == null ? void 0 : savedDraft.length) {
      setWorkoutDraftRestored(true);
      setWorkoutSets(savedDraft);
      return;
    }
    const prevLog = getLastExerciseLog(task.content, tasks, {
      beforeDate: targetDate,
      exerciseId: task.exerciseId
    });
    setWorkoutDraftRestored(false);
    setWorkoutSets(
      ((_a2 = prevLog == null ? void 0 : prevLog.setsData) == null ? void 0 : _a2.length) ? prevLog.setsData.map((s) => ({
        weight: s.weight ?? "",
        reps: s.reps ?? "",
        done: false,
        warmup: Boolean(s.warmup)
      })) : [{ weight: "", reps: "", done: false, warmup: false }]
    );
  };
  const handleOpenLogForDate = (task, dateStr) => {
    openWorkoutLogForTask(task, dateStr);
  };
  const handleOpenEditWorkoutLog = ({ task, log, logIndex }) => {
    setWorkoutLogTask(task);
    setWorkoutLogDate((log == null ? void 0 : log.date) || currentDate);
    setEditingWorkoutLogIndex(logIndex);
    setWorkoutDraftRestored(false);
    const initialSets = Array.isArray(log == null ? void 0 : log.setsData) && log.setsData.length > 0 ? log.setsData.map((s) => ({
      weight: s.weight ?? "",
      reps: s.reps ?? "",
      done: false,
      warmup: Boolean(s.warmup)
    })) : [{ weight: "", reps: "", done: false, warmup: false }];
    setWorkoutSets(initialSets);
  };
  const handleDeleteWorkoutLog = async () => {
    if (!workoutLogTask || editingWorkoutLogIndex === null) return;
    if (!window.confirm(`Delete this workout log from ${workoutLogDate}?`)) return;
    const existingLogs = [...getWorkoutLogs(workoutLogTask)];
    existingLogs.splice(editingWorkoutLogIndex, 1);
    const latestMetrics = existingLogs.length > 0 ? existingLogs.reduce((latest, entry) => (entry.date || "") >= (latest.date || "") ? entry : latest) : null;
    const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
    const stillHasTodayLog = existingLogs.some((entry) => entry.date === todayStr);
    const shouldRestoreColumn = workoutLogDate === todayStr && !stillHasTodayLog && workoutLogTask.column === "completed";
    await updateDoc(doc(db, "tasks", workoutLogTask.id), {
      workoutLogs: existingLogs,
      workoutMetrics: latestMetrics,
      lastActionAt: Date.now(),
      ...shouldRestoreColumn ? {
        column: workoutLogTask.previousColumn || "workout",
        completedDate: (latestMetrics == null ? void 0 : latestMetrics.date) || null
      } : {}
    });
    closeWorkoutLogModal();
  };
  const saveWorkoutLogAndComplete = async (e, { nextTask = null } = {}) => {
    if (e == null ? void 0 : e.preventDefault) e.preventDefault();
    if (!workoutLogTask) return;
    const sanitizedSets = (workoutSets || []).slice(0, 50).map((s) => ({
      weight: (s == null ? void 0 : s.weight) ?? "",
      reps: (s == null ? void 0 : s.reps) ?? "",
      ...(s == null ? void 0 : s.warmup) ? { warmup: true } : {}
    }));
    const hasValidReps = sanitizedSets.some((s) => Number(s.reps) > 0);
    if (!hasValidReps) {
      showToast("Enter reps for at least one set before saving.", { type: "error" });
      return;
    }
    const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
    const targetDateStr = workoutLogDate || todayStr;
    const updatedLog = { date: targetDateStr, setsData: sanitizedSets };
    const existingWorkoutLogs = [...getWorkoutLogs(workoutLogTask)];
    const completedTaskId = workoutLogTask.id;
    if (editingWorkoutLogIndex !== null) {
      existingWorkoutLogs[editingWorkoutLogIndex] = updatedLog;
      const latestMetrics2 = existingWorkoutLogs.reduce(
        (latest, entry) => (entry.date || "") >= (latest.date || "") ? entry : latest
      );
      await updateDoc(doc(db, "tasks", completedTaskId), {
        workoutMetrics: { date: latestMetrics2.date, setsData: latestMetrics2.setsData },
        workoutLogs: existingWorkoutLogs,
        lastActionAt: Date.now()
      });
      clearWorkoutDraft(completedTaskId, targetDateStr);
      closeWorkoutLogModal();
      return;
    }
    const nextLogs = [...existingWorkoutLogs, updatedLog];
    const latestMetrics = nextLogs.reduce(
      (latest, entry) => (entry.date || "") >= (latest.date || "") ? entry : latest
    );
    const isLoggingToday = targetDateStr === todayStr;
    await updateDoc(doc(db, "tasks", completedTaskId), {
      ...isLoggingToday ? {
        column: "completed",
        previousColumn: workoutLogTask.column === "completed" ? workoutLogTask.previousColumn || "workout" : workoutLogTask.column,
        completedDate: todayStr,
        completedDates: arrayUnion(todayStr),
        reminderAt: getNextReminderAt(workoutLogTask, todayStr)
      } : {},
      lastActionAt: Date.now(),
      workoutMetrics: { date: latestMetrics.date, setsData: latestMetrics.setsData },
      workoutLogs: nextLogs
    });
    clearWorkoutDraft(completedTaskId, targetDateStr);
    triggerHaptic("success");
    if (nextTask) {
      openWorkoutLogForTask(nextTask, targetDateStr);
    } else {
      closeWorkoutLogModal();
    }
    const awardRes = await awardUserXP(user.uid, "workout_logged", 30, completedTaskId, {
      dedupeTaskId: isLoggingToday
    });
    if (isLoggingToday) {
      if ((awardRes == null ? void 0 : awardRes.awarded) !== false) {
        await incrementDailyChallenge(user.uid);
      }
      const streakRes = await updateStreak(user.uid);
      if (streakRes == null ? void 0 : streakRes.freezeEarned) {
        showToast("Workout logged · ❄️ Earned a Streak Freeze!");
      } else if (streakRes == null ? void 0 : streakRes.freezeConsumed) {
        showToast("Workout logged · ❄️ Streak Freeze protected your streak!");
      }
    }
  };
  const historyModalHabitTask = reactExports.useMemo(
    () => historyModalHabitTaskId ? tasks.find((t) => t.id === historyModalHabitTaskId) || null : null,
    [historyModalHabitTaskId, tasks]
  );
  const closeHabitLogModal = () => {
    setHabitLogTask(null);
    setLoggedHours("");
    setEditingHabitLogIndex(null);
    setHabitLogDate(currentDate);
    setHabitMarkCompleteToday(true);
  };
  const openHabitLogModal = (task, { hours = "", date = currentDate, markComplete = false, editIndex = null } = {}) => {
    setHabitLogTask(task);
    setLoggedHours(hours);
    setHabitLogDate(date || currentDate);
    setHabitMarkCompleteToday(markComplete);
    setEditingHabitLogIndex(editIndex);
  };
  const handleFinishFocusSession = (task, minutes) => {
    setActiveFocusTask(null);
    const hrs = Math.max(0.05, Math.round(minutes / 60 * 100) / 100);
    openHabitLogModal(task, {
      hours: String(hrs),
      date: currentDate,
      markComplete: false,
      editIndex: null
    });
  };
  const handleDeleteHabitLog = async (task, logIndex) => {
    if (!task || logIndex == null) return;
    const existingLogs = [...task.habitLogs || []];
    const targetEntry = existingLogs[logIndex];
    if (!targetEntry) return;
    if (!window.confirm(`Delete ${targetEntry.hours}h session on ${targetEntry.date || "this date"}?`)) return;
    existingLogs.splice(logIndex, 1);
    const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
    const stillHasTodayLog = existingLogs.some((entry) => entry.date === todayStr);
    const shouldRestoreColumn = targetEntry.date === todayStr && !stillHasTodayLog && task.column === "completed";
    try {
      await updateDoc(doc(db, "tasks", task.id), {
        habitLogs: existingLogs,
        lastActionAt: Date.now(),
        ...shouldRestoreColumn ? {
          column: task.previousColumn || "habit",
          completedDate: existingLogs.length > 0 ? existingLogs.reduce((latest, e) => (e.date || "") >= (latest.date || "") ? e : latest).date || null : null
        } : {}
      });
      if ((habitLogTask == null ? void 0 : habitLogTask.id) === task.id && editingHabitLogIndex === logIndex) {
        closeHabitLogModal();
      }
      showToast("Deleted skill session");
    } catch (err) {
      console.error("Failed to delete habit log:", err);
      showToast("Couldn't delete session. Check your connection.", { type: "error" });
    }
  };
  const saveHabitLogAndComplete = async (e) => {
    e.preventDefault();
    if (!habitLogTask) return;
    const todayStr = formatLocalDate(/* @__PURE__ */ new Date());
    const targetDateStr = habitLogDate || todayStr;
    const hoursNum = Math.round((parseFloat(loggedHours) || 0) * 100) / 100;
    if (hoursNum <= 0) return;
    const existingLogs = [...habitLogTask.habitLogs || []];
    const completedTaskId = habitLogTask.id;
    try {
      if (editingHabitLogIndex !== null) {
        existingLogs[editingHabitLogIndex] = { date: targetDateStr, hours: hoursNum };
        await updateDoc(doc(db, "tasks", completedTaskId), {
          habitLogs: existingLogs,
          lastActionAt: Date.now()
        });
        closeHabitLogModal();
        showToast(`Updated session (${hoursNum}h)`);
        return;
      }
      const alreadyLoggedToday = existingLogs.some((entry) => entry.date === todayStr);
      const isLoggingToday = targetDateStr === todayStr;
      const shouldCompleteToday = isLoggingToday && habitMarkCompleteToday;
      const nextLogs = [...existingLogs, { date: targetDateStr, hours: hoursNum }];
      await updateDoc(doc(db, "tasks", completedTaskId), {
        ...shouldCompleteToday ? {
          column: "completed",
          previousColumn: habitLogTask.column === "completed" ? habitLogTask.previousColumn || "habit" : habitLogTask.column,
          completedDate: todayStr,
          completedDates: arrayUnion(todayStr),
          reminderAt: getNextReminderAt(habitLogTask, todayStr)
        } : {},
        lastActionAt: Date.now(),
        habitLogs: nextLogs
      });
      const xpEarned = Math.max(1, Math.round(hoursNum * 25));
      const skillTitle = habitLogTask.content;
      closeHabitLogModal();
      await awardUserXP(user.uid, "focus_hours", xpEarned, completedTaskId);
      let streakNote = "";
      if (isLoggingToday) {
        if (!alreadyLoggedToday) {
          await incrementDailyChallenge(user.uid);
        }
        const streakRes = await updateStreak(user.uid);
        if (streakRes == null ? void 0 : streakRes.freezeEarned) {
          streakNote = " · ❄️ Earned a Streak Freeze!";
        } else if (streakRes == null ? void 0 : streakRes.freezeConsumed) {
          streakNote = " · ❄️ Streak Freeze saved your streak!";
        }
      }
      showToast(`Logged ${hoursNum}h for "${skillTitle}" (+${xpEarned} XP)${streakNote}`);
    } catch (err) {
      console.error("Failed to save habit log:", err);
      showToast("Couldn't save skill session. Check your connection.", { type: "error" });
    }
  };
  const handleDeleteTask = async (task) => {
    if (!task) return;
    const isRecurringTask2 = Boolean(task.frequency && task.frequency !== "One Time");
    if (isRecurringTask2) {
      const deleteCurrentOnly = window.confirm(
        `Delete only the current instance of "${task.content}"?

OK = current instance only
Cancel = delete the whole repeating task`
      );
      if (deleteCurrentOnly) {
        const pendingDates = getPendingScheduledDates(task, todayDate);
        const datesToSkip = pendingDates.length > 0 ? pendingDates : [currentDate];
        await updateDoc(doc(db, "tasks", task.id), {
          skippedDates: arrayUnion(...datesToSkip),
          ...getSkipReminderUpdate(task, datesToSkip),
          lastActionAt: Date.now()
        });
        showToast(`Skipped "${task.content}"`, {
          onUndo: async () => {
            await updateDoc(doc(db, "tasks", task.id), {
              skippedDates: arrayRemove(...datesToSkip),
              ...task.reminderAt ? { reminderAt: task.reminderAt } : {},
              lastActionAt: Date.now()
            });
          }
        });
        return;
      }
    }
    if (!window.confirm(`Are you sure you want to delete "${task.content}"?`)) return;
    try {
      const deletedIds = await softDeleteTaskWithSubtasks(task.id, tasks);
      const subtaskCount = Math.max(0, deletedIds.length - 1);
      showToast(
        subtaskCount > 0 ? `Moved "${task.content}" (+${subtaskCount} ${subtaskCount === 1 ? "subtask" : "subtasks"}) to Trash` : `Moved "${task.content}" to Trash`,
        {
          onUndo: async () => {
            const nowMs = Date.now();
            const batch = writeBatch(db);
            deletedIds.forEach((id) => {
              batch.update(doc(db, "tasks", id), { isDeleted: false, lastActionAt: nowMs });
            });
            await batch.commit();
          }
        }
      );
    } catch (err) {
      console.error("Failed to delete task:", err);
      showToast("Couldn't delete task. Check your connection.", { type: "error" });
    }
  };
  const handleRestoreFromTrash = async (task) => {
    try {
      const restoredCount = await restoreTaskWithSubtasks(task, tasks);
      showToast(
        restoredCount > 1 ? `Restored "${task.content}" and ${restoredCount - 1} ${restoredCount - 1 === 1 ? "subtask" : "subtasks"}` : `Restored "${task.content}"`
      );
    } catch (err) {
      console.error("Failed to restore from trash:", err);
      showToast("Couldn't restore task. Check your connection.", { type: "error" });
    }
  };
  const handlePermanentDeleteFromTrash = async (taskId) => {
    try {
      await permanentlyDeleteTaskWithSubtasks(taskId, tasks);
      showToast("Permanently deleted from Trash");
    } catch (err) {
      console.error("Failed to permanently delete task:", err);
      showToast("Couldn't delete task. Check your connection.", { type: "error" });
    }
  };
  const handleAddMedicineToShoppingList = async (med) => {
    if (!(med == null ? void 0 : med.name)) return;
    const itemTitle = `${med.name}${med.dosage ? ` (${med.dosage})` : ""}`.trim();
    try {
      await addDoc(collection(db, "links_and_lists"), {
        title: itemTitle,
        url: "",
        type: "Shopping List",
        isChecked: false,
        userId: user.uid,
        createdAt: Date.now()
      });
      showToast(`Added "${itemTitle}" to Shopping List`);
    } catch (err) {
      console.error("Failed to add medicine to shopping list:", err);
      showToast("Couldn't add to Shopping List. Check your connection.", { type: "error" });
    }
  };
  const handleLaunchTemplate = async (template) => {
    if (!(template == null ? void 0 : template.templateName)) return;
    const targetCategory = template.category || "today";
    try {
      await createTaskWithSubtasks(user.uid, {
        title: template.templateName,
        category: targetCategory,
        frequency: template.frequency || "One Time",
        priority: template.priority || "Normal",
        remarks: template.remarks || "",
        startDate: currentDate,
        targetHours: targetCategory === "habit" ? 1 : null,
        workoutType: targetCategory === "workout" ? "bodyweight" : null,
        subTasks: template.subTasks || []
      });
      setActiveTab(targetCategory);
      setCurrentView("board");
      showToast(`Created "${template.templateName}" from template`);
    } catch (err) {
      console.error("Failed to launch template:", err);
      showToast("Couldn't create task from template. Check your connection.", { type: "error" });
    }
  };
  const handleSaveAsTemplate = async (templatePayload) => {
    if (!(templatePayload == null ? void 0 : templatePayload.templateName)) return;
    try {
      await addDoc(collection(db, "templates"), {
        ...templatePayload,
        userId: user.uid,
        createdAt: Date.now()
      });
      showToast(`Saved "${templatePayload.templateName}" as template`);
    } catch (err) {
      console.error("Failed to save template:", err);
      showToast("Couldn't save template. Check your connection.", { type: "error" });
    }
  };
  const handleAddTask = async (newTaskData) => {
    try {
      await createTaskWithSubtasks(user.uid, newTaskData);
    } catch (err) {
      console.error("Failed to create task:", err);
      showToast("Couldn't create task. Check your connection.", { type: "error" });
    }
  };
  const handleQuickAddTask = async (parsedTask) => {
    var _a2;
    try {
      await createTaskWithSubtasks(user.uid, parsedTask);
      const targetTabTitle = ((_a2 = COLUMN_META[parsedTask.category]) == null ? void 0 : _a2.title) || "Today";
      if (parsedTask.explicitDate && parsedTask.startDate > currentDate) {
        showToast(`Added "${parsedTask.title}" for ${parsedTask.startDate}`);
      } else if (parsedTask.category !== activeTab) {
        showToast(`Added "${parsedTask.title}" to ${targetTabTitle}`);
      } else {
        showToast(`Added "${parsedTask.title}"`);
      }
    } catch (err) {
      console.error("Failed to quick-add task:", err);
      showToast("Couldn't create task. Check your connection.", { type: "error" });
    }
  };
  reactExports.useEffect(() => {
    if (!user) return;
    syncRemindersToServiceWorker(tasks, todayDoses, medicineNow);
  }, [user, tasks, todayDoses, medicineNow]);
  useAndroidWidgetSync({
    user,
    tasks,
    tasksLoaded,
    allActiveRootTasks,
    todayDate,
    currentDate,
    completedTodayCount: completedTodayTasks.length,
    todayTaskTotal,
    todayCompletionPercent,
    dueDoses,
    rewardsData,
    onCompleteTaskFromWidget: handleComplete,
    onWidgetLaunchAction: (launchAction) => {
      const action = launchAction == null ? void 0 : launchAction.action;
      const tab = launchAction == null ? void 0 : launchAction.tab;
      if (action === "medicines") {
        setCurrentView("medicines");
        return;
      }
      if (tab && TAB_KEYS.includes(tab)) {
        setActiveTab(tab);
      }
      setCurrentView("board");
      if (action === "quickadd") {
        setTaskToEdit(null);
        setIsModalOpen(true);
      }
    }
  });
  const backStateRef = reactExports.useRef({});
  const lastBackExitAtRef = reactExports.useRef(0);
  backStateRef.current = {
    reminderModalTask,
    isAparModalOpen,
    historyModalExerciseName,
    analysisWorkoutTask,
    historyModalHabitTaskId,
    workoutLogTask,
    habitLogTask,
    isModalOpen,
    showShortcutsModal,
    showWorkFilters,
    showMobileCalendar,
    isMobileMenuOpen,
    taskSearchQuery,
    allTasksSearchQuery,
    currentView,
    activeTab
  };
  reactExports.useEffect(() => {
    return subscribeToAndroidBackButton(() => {
      const s = backStateRef.current;
      if (s.reminderModalTask) {
        setReminderModalTask(null);
        return;
      }
      if (s.isAparModalOpen) {
        setIsAparModalOpen(false);
        return;
      }
      if (s.historyModalExerciseName) {
        setHistoryModalExerciseName(null);
        return;
      }
      if (s.analysisWorkoutTask) {
        setAnalysisWorkoutTask(null);
        return;
      }
      if (s.historyModalHabitTaskId) {
        setHistoryModalHabitTaskId(null);
        return;
      }
      if (s.workoutLogTask) {
        closeWorkoutLogModal();
        return;
      }
      if (s.habitLogTask) {
        closeHabitLogModal();
        return;
      }
      if (s.isModalOpen) {
        setIsModalOpen(false);
        setTaskToEdit(null);
        return;
      }
      if (s.showShortcutsModal) {
        setShowShortcutsModal(false);
        return;
      }
      if (s.showWorkFilters) {
        setShowWorkFilters(false);
        return;
      }
      if (s.showMobileCalendar) {
        setShowMobileCalendar(false);
        return;
      }
      if (s.isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        return;
      }
      if (s.taskSearchQuery) {
        setTaskSearchQuery("");
        return;
      }
      if (s.allTasksSearchQuery) {
        setAllTasksSearchQuery("");
        return;
      }
      if (s.currentView !== "board") {
        setCurrentView("board");
        return;
      }
      if (s.activeTab !== "today") {
        setActiveTab("today");
        return;
      }
      const nowMs = Date.now();
      if (nowMs - lastBackExitAtRef.current < 2e3) {
        exitAndroidApp();
      } else {
        lastBackExitAtRef.current = nowMs;
        showToast("Press back again to exit", { durationMs: 2e3 });
      }
    });
  }, []);
  const executeNotificationAction = async ({ action, data = {} }) => {
    if (action === "open_medicines" || action === "open" && data.kind === "medicine") {
      setCurrentView("medicines");
      return true;
    }
    if (action === "done" && data.taskId) {
      const targetTask = tasks.find((t) => t.id === data.taskId);
      if (!targetTask) return false;
      setCurrentView("board");
      await handleComplete(data.taskId);
      return true;
    }
    if (action === "snooze_60" && data.taskId) {
      const targetTask = tasks.find((t) => t.id === data.taskId);
      if (!targetTask) return false;
      await handleSnoozeReminder(data.taskId, 60);
      showToast(`Snoozed "${targetTask.content}" for 1 hour`);
      return true;
    }
    if (action === "med_taken" && data.doseId) {
      const targetDose = todayDoses.find((d) => d.id === data.doseId);
      if (!targetDose) return false;
      await markDose(user, targetDose, "taken");
      showToast(`Marked ${targetDose.medicine.name} as taken`);
      return true;
    }
    setCurrentView("board");
    return true;
  };
  const notifActionHandlerRef = reactExports.useRef(executeNotificationAction);
  notifActionHandlerRef.current = executeNotificationAction;
  reactExports.useEffect(() => {
    return subscribeToSwNotificationActions((payload) => {
      notifActionHandlerRef.current(payload).catch(
        (err) => console.error("Notification action failed:", err)
      );
    });
  }, []);
  reactExports.useEffect(() => {
    const pending = pendingUrlNotifActionRef.current;
    if (!pending || !user) return;
    const needsTasks = pending.action === "done" || pending.action === "snooze_60";
    const needsDoses = pending.action === "med_taken";
    if (needsTasks && tasks.length === 0) return;
    if (needsDoses && todayDoses.length === 0) return;
    pendingUrlNotifActionRef.current = null;
    clearNotificationActionFromUrl();
    notifActionHandlerRef.current(pending).catch(
      (err) => console.error("Cold-launch notification action failed:", err)
    );
  }, [user, tasks, todayDoses]);
  reactExports.useEffect(() => {
    const hasBlockingModal = Boolean(
      isModalOpen || workoutLogTask || habitLogTask || historyModalHabitTaskId || reminderModalTask || isAparModalOpen || historyModalExerciseName || analysisWorkoutTask
    );
    const handleKeyDown = (e) => {
      var _a2, _b2;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      const tagName = target == null ? void 0 : target.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || (target == null ? void 0 : target.isContentEditable)) {
        return;
      }
      if (hasBlockingModal) return;
      if (e.key === "?") {
        e.preventDefault();
        setShowShortcutsModal((prev) => !prev);
        return;
      }
      if (showShortcutsModal) return;
      if (e.key === "/") {
        e.preventDefault();
        if (currentView !== "board") {
          setCurrentView("board");
          window.setTimeout(() => {
            var _a3;
            return (_a3 = searchInputRef.current) == null ? void 0 : _a3.focus();
          }, 0);
        } else {
          (_a2 = searchInputRef.current) == null ? void 0 : _a2.focus();
        }
        return;
      }
      const lowerKey = e.key.toLowerCase();
      if (lowerKey === "q") {
        e.preventDefault();
        if (currentView !== "board") {
          setCurrentView("board");
          window.setTimeout(() => {
            var _a3;
            return (_a3 = quickAddInputRef.current) == null ? void 0 : _a3.focus();
          }, 0);
        } else {
          (_b2 = quickAddInputRef.current) == null ? void 0 : _b2.focus();
        }
        return;
      }
      if (lowerKey === "n") {
        e.preventDefault();
        setTaskToEdit(null);
        setIsModalOpen(true);
        return;
      }
      const tabIdx = ["1", "2", "3", "4"].indexOf(e.key);
      if (tabIdx !== -1) {
        e.preventDefault();
        setCurrentView("board");
        setActiveTab(TAB_KEYS[tabIdx]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentView,
    isModalOpen,
    workoutLogTask,
    habitLogTask,
    historyModalHabitTaskId,
    reminderModalTask,
    isAparModalOpen,
    historyModalExerciseName,
    analysisWorkoutTask,
    showShortcutsModal
  ]);
  const handleUpdateTask = async (taskId, data, subTasks) => {
    const existingTask = tasks.find((task) => task.id === taskId);
    const existingSubtasks = tasks.filter((task) => task.parentId === taskId);
    try {
      await updateTaskWithSubtasks(
        user.uid,
        taskId,
        existingTask,
        existingSubtasks,
        data,
        subTasks,
        exercisesList
      );
    } catch (err) {
      console.error("Failed to update task:", err);
      showToast("Couldn't save task changes. Check your connection.", { type: "error" });
    }
  };
  const solarState = reactExports.useMemo(
    () => getSolarSkyState(medicineNow, { lat: skyPrefs.lat, lon: skyPrefs.lon }),
    [medicineNow, skyPrefs.lat, skyPrefs.lon]
  );
  const isDarkTheme = resolveDarkMode(
    appearancePrefs.themeMode,
    solarState.phase,
    skyPrefs.enabled
  );
  reactExports.useEffect(() => {
    if (!isAndroidWidgetAvailable()) return;
    let barBg = isDarkTheme ? "#090E1E" : "#F7F6FF";
    let darkIconsBackdrop = isDarkTheme;
    if (skyPrefs.enabled) {
      if (isDarkTheme || solarState.phase === "night") {
        barBg = "#141538";
        darkIconsBackdrop = true;
      } else if (solarState.phase === "dawn") {
        barBg = "#FBE0CE";
      } else if (solarState.phase === "morning") {
        barBg = "#C5EAFA";
      } else if (solarState.phase === "midday") {
        barBg = "#C3DBFA";
      } else if (solarState.phase === "sunset") {
        barBg = "#FCE0BA";
      } else if (solarState.phase === "dusk") {
        barBg = "#D0CEFA";
      }
    }
    syncAndroidSystemBars({ isDark: darkIconsBackdrop, backgroundColor: barBg });
  }, [isDarkTheme, skyPrefs.enabled, solarState.phase]);
  const boardGlassStyle = reactExports.useMemo(
    () => getBoardGlassVars(appearancePrefs.columnOpacity, {
      isDark: isDarkTheme,
      accentTheme: appearancePrefs.accentTheme
    }),
    [appearancePrefs.columnOpacity, isDarkTheme, appearancePrefs.accentTheme]
  );
  const accentPrimary = ((_a = ACCENT_THEMES[appearancePrefs.accentTheme]) == null ? void 0 : _a.primary) || "#6C5CE7";
  const baseActiveTabMeta = COLUMN_META[activeTab] || COLUMN_META.today;
  const activeTabMeta = reactExports.useMemo(
    () => activeTab === "today" ? { ...baseActiveTabMeta, themeColor: accentPrimary } : baseActiveTabMeta,
    [activeTab, baseActiveTabMeta, accentPrimary]
  );
  const ambientDateLabel = reactExports.useMemo(() => {
    const d = parseLocalDate(currentDate) || /* @__PURE__ */ new Date();
    return d.toLocaleDateString(void 0, { weekday: "short", day: "numeric", month: "short" });
  }, [currentDate]);
  const userFirstName = reactExports.useMemo(() => {
    if (!user || user.isAnonymous) return "";
    const first = String(user.displayName || "").trim().split(/\s+/)[0];
    return first || "";
  }, [user]);
  const currentPageBg = ["links", "watchlist", "habits", "completed", "all", "trash", "exercises", "medicines"].includes(
    currentView
  ) ? "bg-[#F4F6F9]" : activeTabMeta.pageBg;
  const completedTasksList = reactExports.useMemo(
    () => tasks.filter((t) => !t.isDeleted && !t.parentId && t.column === "completed").sort(
      (a, b) => (b.completedDate || "").localeCompare(a.completedDate || "") || (b.lastActionAt || 0) - (a.lastActionAt || 0)
    ),
    [tasks]
  );
  const trashedTasksList = reactExports.useMemo(() => tasks.filter((t) => t.isDeleted), [tasks]);
  const handleEmptyTrash = async () => {
    if (trashedTasksList.length === 0) return;
    if (!window.confirm(
      `Permanently delete all ${trashedTasksList.length} item${trashedTasksList.length === 1 ? "" : "s"} in Trash? This cannot be undone.`
    )) {
      return;
    }
    try {
      await emptyTrashTasks(trashedTasksList);
      showToast(`Emptied ${trashedTasksList.length} item${trashedTasksList.length === 1 ? "" : "s"} from Trash`);
    } catch (err) {
      console.error("Failed to empty trash:", err);
      showToast("Couldn't empty trash. Check your connection.", { type: "error" });
    }
  };
  const isWorkoutCalendarContext = currentView === "board" && activeTab === "workout" || currentView === "exercises";
  const activeCalendarWidget = isWorkoutCalendarContext ? /* @__PURE__ */ jsxRuntimeExports.jsx(
    WorkoutCalendar,
    {
      tasks,
      currentDate,
      onEditTask: (t) => {
        setTaskToEdit(t);
        setIsModalOpen(true);
      },
      onEditWorkoutLog: handleOpenEditWorkoutLog,
      onLogWorkoutForDate: handleOpenLogForDate
    }
  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
    HomeCalendar,
    {
      tasks,
      currentDate,
      onEditTask: (t) => {
        setTaskToEdit(t);
        setIsModalOpen(true);
      },
      onEditWorkoutLog: handleOpenEditWorkoutLog
    }
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `dayboard-root flex min-h-screen relative transition-colors duration-500 ${isDarkTheme ? "theme-dark bg-[#090E1E]" : "bg-[#F8F9FA]"}`,
      style: boardGlassStyle,
      "data-motion": appearancePrefs.motionMode,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SkyBackdrop,
          {
            now: medicineNow,
            skyPrefs,
            skyBrightness: appearancePrefs.skyBrightness,
            celestialGlow: appearancePrefs.celestialGlow,
            fullWidth: true
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Sidebar,
          {
            currentView,
            setCurrentView,
            activeTabMeta,
            activeTab,
            linksAndLists,
            watchlistCount: watchlist.filter((i) => i.status !== "Watched" && i.archived !== true).length,
            onExportExcel: handleExportExcel,
            onImportExcel: handleImportExcel,
            onRemoveDuplicates: handleRemoveDuplicateTasks,
            dueMedicineCount: dueDoses.length,
            user,
            isMobileOpen: isMobileMenuOpen,
            setIsMobileOpen: setIsMobileMenuOpen,
            skyPrefs,
            onUpdateSkyPrefs: handleUpdateSkyPrefs,
            appearancePrefs,
            onUpdateAppearance: handleUpdateAppearance,
            now: medicineNow
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `dashboard-shell ${skyPrefs.enabled ? "sky-active bg-transparent" : currentPageBg} relative flex-1 min-w-0 font-body text-ink antialiased px-3.5 pt-4 pb-20 sm:px-7 sm:pt-7 sm:pb-20 overflow-x-clip`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "dashboard-grid relative z-10 max-w-[1440px] mx-auto items-start", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  SideRails,
                  {
                    currentStreak: rewardsData.currentStreak,
                    level: rewardsData.level,
                    todayCompletionPercent,
                    completedTodayCount: completedTodayTasks.length,
                    todayTaskTotal,
                    activeTabTitle: activeTabMeta.title,
                    upNextTasks: activeTabTasks,
                    dailyQuote,
                    calendarWidget: activeCalendarWidget
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "dashboard-main min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex items-center justify-between gap-2 sm:hidden", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setIsMobileMenuOpen(true),
                        className: "relative w-10 h-10 rounded-xl bg-paper border border-line shadow-2xs flex items-center justify-center text-ink-soft hover:text-ink active:scale-95 transition",
                        "aria-label": "Open navigation menu",
                        "aria-expanded": isMobileMenuOpen,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Menu, { className: "w-4.5 h-4.5", strokeWidth: 2.1 }),
                          dueDoses.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-coral text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-paper", children: dueDoses.length })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setCurrentView("board"),
                        className: "flex items-center gap-1.5 font-sans font-black tracking-wider text-sm text-ink/85 uppercase",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "span",
                            {
                              className: "w-2 h-2 rounded-full flex-none",
                              style: { backgroundColor: activeTabMeta.themeColor }
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Dayboard" })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        AppearancePopover,
                        {
                          appearancePrefs,
                          onUpdateAppearance: handleUpdateAppearance,
                          skyPrefs,
                          onUpdateSkyPrefs: handleUpdateSkyPrefs,
                          isDark: isDarkTheme,
                          compact: true
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        AccountButton,
                        {
                          user,
                          showLabel: true,
                          menuPlacement: "bottom-right",
                          skyPrefs,
                          onUpdateSkyPrefs: handleUpdateSkyPrefs,
                          now: medicineNow,
                          onExportExcel: handleExportExcel,
                          onImportExcel: handleImportExcel,
                          onRemoveDuplicates: handleRemoveDuplicateTasks,
                          className: "h-10 rounded-full bg-paper border border-line px-3.5 text-xs font-semibold text-ink-soft hover:text-ink shadow-2xs transition active:scale-95 inline-flex items-center"
                        }
                      )
                    ] })
                  ] }),
                  (!isOnline || hasPendingWrites) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "div",
                    {
                      role: "status",
                      "aria-live": "polite",
                      className: `mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-medium ${!isOnline ? "border-amber/35 bg-amber-soft/70 text-amber-dark" : "border-violet/25 bg-violet-soft/55 text-violet"}`,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2 min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "span",
                            {
                              className: `w-2 h-2 rounded-full flex-none ${!isOnline ? "bg-amber" : "bg-violet animate-pulse"}`
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: !isOnline ? "Offline mode — changes are saved locally and will sync automatically." : "Syncing offline changes…" })
                        ] }),
                        !isOnline && hasPendingWrites && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-none rounded-full bg-paper/80 px-2 py-0.5 font-mono text-[10px] font-bold", children: "Queued" })
                      ]
                    }
                  ),
                  (user == null ? void 0 : user.isAnonymous) && !guestBannerDismissed && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/30 bg-amber-soft/60 px-4 py-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-amber-dark font-medium", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "Guest mode:" }),
                      " Your board is only saved in this browser. Sign in with Google to sync across devices."
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-none", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          disabled: isLinkingGuest,
                          onClick: async () => {
                            setIsLinkingGuest(true);
                            try {
                              await linkOrSignInWithGoogle(user);
                            } finally {
                              setIsLinkingGuest(false);
                            }
                          },
                          className: "rounded-xl bg-violet px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 disabled:opacity-60",
                          children: isLinkingGuest ? "Connecting..." : "Sign in with Google"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => setGuestBannerDismissed(true),
                          className: "rounded-xl px-2 py-1.5 text-xs font-semibold text-amber-dark/70 hover:text-amber-dark transition",
                          "aria-label": "Dismiss guest mode notice",
                          children: "✕"
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    FocusTimerBar,
                    {
                      task: activeFocusTask,
                      onFinishAndLog: handleFinishFocusSession,
                      onCancel: () => setActiveFocusTask(null)
                    }
                  ),
                  dueTaskReminders.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 rounded-2xl border border-violet/25 bg-violet-soft/45 p-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-2.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-sm text-ink", children: [
                        "🔔 ",
                        dueTaskReminders.length,
                        " ",
                        dueTaskReminders.length === 1 ? "task reminder" : "task reminders",
                        " due"
                      ] }),
                      notificationPermission === "default" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: requestNotificationPermission,
                          className: "text-xs font-semibold text-violet hover:underline",
                          children: "Enable alerts"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: dueTaskReminders.map((task) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-paper border border-line rounded-xl px-3.5 py-2.5",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-ink min-w-0 truncate", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: task.content }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-ink-faint text-xs", children: [
                              " ",
                              "· ",
                              formatReminderLabel(task.reminderAt, medicineNow)
                            ] })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 justify-end flex-none", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => handleSnoozeReminder(task.id, 60),
                                className: "px-2.5 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition",
                                children: "+1h"
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => handleClearReminder(task.id),
                                className: "px-2.5 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition",
                                children: "Dismiss"
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => handleComplete(task.id),
                                className: "px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition",
                                children: "Done"
                              }
                            )
                          ] })
                        ]
                      },
                      task.id
                    )) })
                  ] }),
                  dueDoses.length > 0 && currentView !== "medicines" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 rounded-2xl border border-coral/25 bg-coral-soft/40 p-4", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 mb-2.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-display font-bold text-sm text-ink", children: [
                        "💊 ",
                        dueDoses.length,
                        " ",
                        dueDoses.length === 1 ? "medicine" : "medicines",
                        " due"
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          onClick: () => setCurrentView("medicines"),
                          className: "text-xs font-semibold text-coral hover:underline",
                          children: "Open"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2", children: dueDoses.map((dose) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-paper border border-line rounded-xl px-3.5 py-2.5",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-ink min-w-0 sm:truncate", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: dose.medicine.name }),
                            dose.medicine.dosage && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-ink-soft", children: [
                              " · ",
                              dose.medicine.dosage
                            ] }),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-ink-faint text-xs", children: [
                              " · ",
                              formatTime12(dose.time)
                            ] })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-1.5 flex-none", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => {
                                  snoozeDose(dose.id, 15);
                                  showToast(`Snoozed ${dose.medicine.name} for 15m`);
                                },
                                className: "px-2 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition",
                                title: "Snooze 15 minutes",
                                children: "+15m"
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => {
                                  snoozeDose(dose.id, 30);
                                  showToast(`Snoozed ${dose.medicine.name} for 30m`);
                                },
                                className: "px-2 py-1.5 rounded-xl bg-mist text-ink-soft hover:bg-line text-xs font-semibold active:scale-95 transition",
                                title: "Snooze 30 minutes",
                                children: "+30m"
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              "button",
                              {
                                type: "button",
                                onClick: () => markDose(user, dose, "taken"),
                                className: "px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold active:scale-95 transition",
                                children: "Mark taken"
                              }
                            )
                          ] })
                        ]
                      },
                      dose.id
                    )) })
                  ] }),
                  currentView === "board" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3.5 sm:mb-4 flex flex-wrap items-center justify-between gap-2 px-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "font-display font-extrabold text-lg sm:text-[21px] tracking-tight text-ink leading-tight m-0 truncate", children: [
                          getAmbientGreeting(medicineNow),
                          userFirstName ? `, ${userFirstName}` : ""
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono text-[11px] text-ink-soft/90 m-0 mt-0.5", children: [
                          ambientDateLabel,
                          todayTaskTotal > 0 ? ` · ${completedTodayTasks.length}/${todayTaskTotal} done today` : ""
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [
                        rewardsData && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => setCurrentView("rewards"),
                            className: "xl:hidden board-glass inline-flex items-center gap-1.5 rounded-full border border-line/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink shadow-2xs hover:border-violet/40 transition cursor-pointer",
                            title: "Open Rewards & Streak",
                            children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(Flame, { className: "w-3.5 h-3.5 text-amber", strokeWidth: 2.2 }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                                rewardsData.currentStreak || 0,
                                "d"
                              ] }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-40", children: "·" }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-violet", children: [
                                "Lv ",
                                rewardsData.level || 1
                              ] })
                            ]
                          }
                        ),
                        skyPrefs.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "board-glass inline-flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-1 font-mono text-[11px] font-semibold text-ink-soft shadow-2xs", children: [
                          solarState.isDaytime ? /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-3.5 h-3.5 text-amber", strokeWidth: 2.2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-3.5 h-3.5 text-violet", strokeWidth: 2.2 }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink", children: solarState.phaseLabel }),
                          skyPrefs.label && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-50", children: "·" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: skyPrefs.label })
                          ] })
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass mb-3.5 sm:mb-5 flex items-center gap-2 rounded-2xl border border-line bg-paper px-3 py-1.5 sm:p-2 shadow-2xs relative z-20", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 ml-1 text-ink-faint flex-none", strokeWidth: 2, "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          ref: searchInputRef,
                          type: "search",
                          value: taskSearchQuery,
                          onChange: (e) => setTaskSearchQuery(e.target.value),
                          onKeyDown: (e) => {
                            if (e.key === "Escape") {
                              if (taskSearchQuery) setTaskSearchQuery("");
                              e.currentTarget.blur();
                            }
                          },
                          placeholder: "Search tasks, remarks, or subtasks...",
                          "aria-label": "Search tasks",
                          className: "min-w-0 flex-1 bg-transparent px-1 py-1.5 sm:py-2 text-sm text-ink outline-none placeholder:text-ink-faint"
                        }
                      ),
                      taskSearchQuery ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => setTaskSearchQuery(""),
                          className: "rounded-xl bg-mist px-3 py-1.5 sm:py-2 text-xs font-semibold text-ink-soft transition hover:bg-line hover:text-ink",
                          "aria-label": "Clear task search",
                          children: "Clear"
                        }
                      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => setShowShortcutsModal(true),
                          className: "hidden sm:inline-flex items-center gap-1 rounded-xl bg-mist/80 border border-line/70 px-2.5 py-1.5 text-[11px] font-mono text-ink-faint hover:text-ink hover:bg-line/50 transition",
                          title: "Keyboard shortcuts (?)",
                          "aria-label": "View keyboard shortcuts",
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { className: "font-bold", children: "/" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "·" }),
                            /* @__PURE__ */ jsxRuntimeExports.jsx("kbd", { className: "font-bold", children: "?" })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden sm:block", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        AppearancePopover,
                        {
                          appearancePrefs,
                          onUpdateAppearance: handleUpdateAppearance,
                          skyPrefs,
                          onUpdateSkyPrefs: handleUpdateSkyPrefs,
                          isDark: isDarkTheme
                        }
                      ) })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "board-glass w-full max-w-[840px] mx-auto bg-paper border border-line rounded-2xl p-1 sm:p-1.5 mb-4 sm:mb-7 shadow-2xs", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "tab-selector relative grid grid-cols-4 gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: "tab-slider tab-slider-lively absolute inset-y-0 left-0 rounded-xl shadow-xs pointer-events-none transition-transform duration-[340ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                          style: {
                            "--tab-index": TAB_KEYS.indexOf(activeTab),
                            backgroundColor: activeTabMeta.themeColor,
                            boxShadow: `0 6px 18px -6px ${activeTabMeta.themeColor}80`
                          }
                        }
                      ),
                      TAB_KEYS.map((tabKey) => {
                        const meta = COLUMN_META[tabKey];
                        const TabIcon = meta.Icon;
                        const isActive = activeTab === tabKey;
                        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            onClick: () => setActiveTab(tabKey),
                            className: `relative z-10 min-w-0 py-2.5 px-1 sm:py-3 sm:px-4 rounded-xl font-body font-semibold text-xs sm:text-[13.5px] transition-colors duration-200 flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap active:scale-95 cursor-pointer ${isActive ? "font-bold text-white" : "text-ink-soft hover:text-ink"}`,
                            "aria-pressed": isActive,
                            children: [
                              TabIcon && /* @__PURE__ */ jsxRuntimeExports.jsx(TabIcon, { className: "w-3.5 h-3.5 sm:w-4 sm:h-4 flex-none", strokeWidth: 2.2 }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: meta.title })
                            ]
                          },
                          tabKey
                        );
                      })
                    ] }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: `board-glass task-column-slide bg-paper border rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm relative ${((_b = COLUMN_ACCENT[activeTab]) == null ? void 0 : _b.body) || ""}`,
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-3 pb-4 mb-5 sm:pb-6 sm:mb-7 border-b border-line", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-xl sm:text-[22px] text-ink truncate", children: activeTabMeta.title }),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-none", children: [
                                (activeTab === "today" || activeTab === "workout") && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => setShowMobileCalendar((prev) => !prev),
                                    className: `xl:hidden inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full border transition active:scale-95 whitespace-nowrap ${showMobileCalendar ? "bg-violet-soft border-violet/30 text-violet" : "bg-mist border-line text-ink-soft hover:text-ink"}`,
                                    "aria-expanded": showMobileCalendar,
                                    children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-3.5 h-3.5", strokeWidth: 2.1 }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: showMobileCalendar ? "Hide" : "Calendar" })
                                    ]
                                  }
                                ),
                                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                  "button",
                                  {
                                    onClick: () => {
                                      setTaskToEdit(null);
                                      setIsModalOpen(true);
                                    },
                                    className: "inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-white shadow-sm transition-all duration-200 transform active:scale-90 hover:shadow-md hover:brightness-105 whitespace-nowrap cursor-pointer",
                                    style: { backgroundColor: activeTabMeta.themeColor },
                                    children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5", strokeWidth: 2.5 }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Add task" })
                                    ]
                                  }
                                )
                              ] })
                            ] }),
                            activeTab === "workout" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                                daysSinceLastWorkout !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                                  "span",
                                  {
                                    className: `inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-mono font-semibold whitespace-nowrap ${daysSinceLastWorkout === null ? "bg-mist text-ink-soft border-line" : daysSinceLastWorkout === 1 ? "bg-teal-soft/60 text-teal-dark border-teal/25" : daysSinceLastWorkout <= 3 ? "bg-amber-soft/80 text-amber-dark border-amber/30" : "bg-coral-soft text-coral border-coral/25"}`,
                                    children: daysSinceLastWorkout === null ? "No workout logged yet" : `${daysSinceLastWorkout} ${daysSinceLastWorkout === 1 ? "day" : "days"} since last workout`
                                  }
                                ),
                                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                  "button",
                                  {
                                    onClick: handleShiftWorkoutSchedule,
                                    className: "inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1 rounded-full bg-teal-soft text-teal-dark border border-teal/25 hover:bg-teal hover:text-white transition active:scale-95 whitespace-nowrap",
                                    children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "⏩" }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: "Shift +1 day" }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Shift Workout Schedule by 1 Day" })
                                    ]
                                  }
                                )
                              ] }),
                              /* @__PURE__ */ jsxRuntimeExports.jsx(
                                WorkoutSessionBanner,
                                {
                                  currentDate,
                                  pendingWorkouts: pendingWorkoutsToday,
                                  completedWorkoutsToday,
                                  onStartExercise: (task) => openWorkoutLogForTask(task, currentDate)
                                }
                              )
                            ] }),
                            activeTab === "work" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-col gap-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                "div",
                                {
                                  className: "inline-flex flex-wrap items-center gap-1 rounded-xl bg-mist p-1 border border-line/80 max-w-full",
                                  role: "group",
                                  "aria-label": "Sort work tasks",
                                  children: [
                                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline px-2 text-[11px] font-mono font-semibold uppercase tracking-wide text-ink-faint select-none", children: "Sort" }),
                                    [
                                      { id: WORK_SORT_OPTIONS.DEFAULT, label: "Default" },
                                      { id: WORK_SORT_OPTIONS.MOST_DAYS_SINCE_ACTION, label: "Stale" },
                                      { id: WORK_SORT_OPTIONS.DUE_SOONEST, label: "Due soon" },
                                      { id: WORK_SORT_OPTIONS.PRIORITY, label: "Priority" }
                                    ].map((opt) => {
                                      const active = workSortBy === opt.id;
                                      return /* @__PURE__ */ jsxRuntimeExports.jsx(
                                        "button",
                                        {
                                          type: "button",
                                          onClick: () => setWorkSortBy(opt.id),
                                          "aria-pressed": active,
                                          className: `px-2.5 py-1 rounded-lg text-[11.5px] sm:text-xs font-semibold transition-all active:scale-95 whitespace-nowrap ${active ? opt.id === WORK_SORT_OPTIONS.DEFAULT ? "bg-paper text-ink shadow-2xs border border-line/70" : "bg-amber-soft text-amber-dark shadow-2xs border border-amber/30" : "text-ink-soft hover:text-ink border border-transparent"}`,
                                          children: opt.label
                                        },
                                        opt.id
                                      );
                                    })
                                  ]
                                }
                              ),
                              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                                (workAvailableTags.length > 0 || workAvailableOfficers.length > 0 || workTagFilter !== "all" || workOfficerFilter !== "all") && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: workFiltersRef, className: "relative", children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                    "button",
                                    {
                                      type: "button",
                                      onClick: () => setShowWorkFilters((prev) => !prev),
                                      "aria-expanded": showWorkFilters,
                                      "aria-haspopup": "dialog",
                                      className: `inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1.5 rounded-full border transition active:scale-95 ${workActiveFilterCount > 0 ? "bg-officer-soft text-officer-dark border-officer/30" : "bg-mist text-ink-soft border-line hover:text-ink"}`,
                                      children: [
                                        /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5", strokeWidth: 2.1 }),
                                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Filter" }),
                                        workActiveFilterCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-[16px] h-4 px-1 rounded-full bg-officer text-white text-[10px] font-bold flex items-center justify-center", children: workActiveFilterCount })
                                      ]
                                    }
                                  ),
                                  showWorkFilters && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                    "div",
                                    {
                                      role: "dialog",
                                      "aria-label": "Filter work tasks",
                                      className: "absolute right-0 top-full mt-2 z-40 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-paper p-3 shadow-xl flex flex-col gap-2.5",
                                      children: [
                                        workAvailableTags.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-[10.5px] font-mono uppercase tracking-wider font-bold text-ink-faint", children: [
                                          "Tag",
                                          /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                            "select",
                                            {
                                              value: workTagFilter,
                                              onChange: (e) => setWorkTagFilter(e.target.value),
                                              "aria-label": "Filter work tasks by tag",
                                              className: "rounded-xl border border-line bg-mist/60 px-2.5 py-1.5 text-xs font-sans normal-case tracking-normal font-semibold text-ink-soft focus:border-amber focus:outline-none",
                                              children: [
                                                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All tags" }),
                                                workAvailableTags.map((tag) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: tag, children: [
                                                  "#",
                                                  tag
                                                ] }, tag))
                                              ]
                                            }
                                          )
                                        ] }),
                                        workAvailableOfficers.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex flex-col gap-1 text-[10.5px] font-mono uppercase tracking-wider font-bold text-ink-faint", children: [
                                          "Officer",
                                          /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                            "select",
                                            {
                                              value: workOfficerFilter,
                                              onChange: (e) => setWorkOfficerFilter(e.target.value),
                                              "aria-label": "Filter work tasks by linked officer",
                                              className: "rounded-xl border border-officer/30 bg-officer-soft/60 px-2.5 py-1.5 text-xs font-sans normal-case tracking-normal font-semibold text-officer-dark focus:border-officer focus:outline-none",
                                              children: [
                                                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All officers" }),
                                                workAvailableOfficers.map((off) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: String(off.id), children: off.name }, off.id))
                                              ]
                                            }
                                          )
                                        ] }),
                                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-1", children: [
                                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                                            "button",
                                            {
                                              type: "button",
                                              onClick: () => {
                                                setWorkTagFilter("all");
                                                setWorkOfficerFilter("all");
                                              },
                                              disabled: workActiveFilterCount === 0,
                                              className: "rounded-xl bg-mist px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink transition disabled:opacity-40",
                                              children: "Clear filters"
                                            }
                                          ),
                                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                                            "button",
                                            {
                                              type: "button",
                                              onClick: () => setShowWorkFilters(false),
                                              className: "rounded-xl bg-amber px-3 py-1 text-[11px] font-semibold text-white hover:brightness-105 transition",
                                              children: "Done"
                                            }
                                          )
                                        ] })
                                      ]
                                    }
                                  )
                                ] }),
                                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => setIsAparModalOpen(true),
                                    className: "inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-soft text-amber-dark border border-amber/30 hover:bg-amber hover:text-white transition active:scale-95 whitespace-nowrap cursor-pointer",
                                    title: "Export Work tasks and remarks for annual self-appraisal",
                                    children: [
                                      /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "w-3.5 h-3.5", strokeWidth: 2.1 }),
                                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "APAR Report" })
                                    ]
                                  }
                                )
                              ] })
                            ] }) })
                          ] }),
                          showMobileCalendar && (activeTab === "today" || activeTab === "workout") && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "xl:hidden mb-6", children: activeCalendarWidget }),
                          !taskSearchQuery.trim() && /* @__PURE__ */ jsxRuntimeExports.jsx(
                            QuickAddBar,
                            {
                              inputRef: quickAddInputRef,
                              activeTab,
                              themeColor: activeTabMeta.themeColor,
                              now: medicineNow,
                              onQuickAdd: handleQuickAddTask,
                              onOpenFullModal: () => {
                                setTaskToEdit(null);
                                setIsModalOpen(true);
                              }
                            }
                          ),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            TaskList,
                            {
                              rootTasks: visibleRootTasks,
                              sortedTasks,
                              expandedTasks,
                              onTaskClick: (id) => setExpandedTasks((p) => ({ ...p, [id]: !p[id] })),
                              onComplete: handleComplete,
                              onSkip: handleSkipTask,
                              onDeferToTomorrow: handleDeferToTomorrow,
                              onMoveToToday: handleMoveToToday,
                              onEdit: (t) => {
                                setTaskToEdit(t);
                                setIsModalOpen(true);
                              },
                              onDelete: handleDeleteTask,
                              onReorder: isWorkCustomView || Boolean(taskSearchQuery.trim()) ? void 0 : handleReorderTasks,
                              onMoveToTop: isWorkCustomView || Boolean(taskSearchQuery.trim()) ? void 0 : handleMoveToTop,
                              onReorderSubtasks: handleReorderSubtasks,
                              onAddSubtask: handleAddInlineSubtask,
                              onOpenHistory: setHistoryModalExerciseName,
                              onOpenAnalysis: setAnalysisWorkoutTask,
                              onStartFocus: setActiveFocusTask,
                              onOpenHabitLog: (t) => openHabitLogModal(t, { hours: "", date: currentDate, markComplete: false, editIndex: null }),
                              onOpenHabitHistory: (t) => setHistoryModalHabitTaskId(t.id),
                              activeFocusTaskId: (activeFocusTask == null ? void 0 : activeFocusTask.id) || null,
                              onTouchTask: handleTouchTask,
                              onAddWorkNote: handleAddWorkNote,
                              onAssignOfficer: handleAssignOfficer,
                              officers: officersList,
                              onOpenReminder: setReminderModalTask,
                              onTagClick: activeTab === "work" ? (tag) => setWorkTagFilter((curr) => curr === tag ? "all" : tag) : void 0,
                              onOfficerClick: activeTab === "work" ? (offId) => setWorkOfficerFilter(
                                (curr) => String(curr) === String(offId) ? "all" : String(offId)
                              ) : void 0,
                              now: medicineNow,
                              accent: COLUMN_ACCENT[activeTab],
                              isToday: activeTab === "today",
                              activeTab,
                              completingTaskId,
                              showCategoryBadge: Boolean(taskSearchQuery.trim()),
                              searchQuery: taskSearchQuery,
                              onClearSearch: () => setTaskSearchQuery(""),
                              autoExpandParentIds: boardMatchedSubtaskParentIds,
                              isAllDoneToday: activeTab === "today" && !taskSearchQuery.trim() && completedTodayTasks.length > 0 && todayCompletionPercent === 100,
                              completedTodayCount: completedTodayTasks.length
                            }
                          )
                        ]
                      },
                      activeTab
                    ) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ErrorBoundary, { variant: "inline", onReset: () => setCurrentView("board"), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(reactExports.Suspense, { fallback: /* @__PURE__ */ jsxRuntimeExports.jsx(ViewFallback, {}), children: [
                    currentView === "exercises" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "xl:hidden w-full max-w-[840px] mx-auto mb-4", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => setShowMobileCalendar((prev) => !prev),
                            className: "text-xs font-semibold px-3.5 py-2 rounded-full bg-paper border border-teal/30 text-teal-dark shadow-2xs transition active:scale-95",
                            "aria-expanded": showMobileCalendar,
                            children: [
                              "📅 ",
                              showMobileCalendar ? "Hide Workout Calendar" : "Show Workout Calendar"
                            ]
                          }
                        ),
                        showMobileCalendar && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3", children: activeCalendarWidget })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        ExerciseManager,
                        {
                          user,
                          tasks,
                          exercises: exercisesList,
                          onBack: () => setCurrentView("board"),
                          onOpenAnalysis: setAnalysisWorkoutTask
                        }
                      )
                    ] }),
                    currentView === "medicines" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      MedicineManager,
                      {
                        user,
                        medicines,
                        logs: medicineLogs,
                        now: medicineNow,
                        onBack: () => setCurrentView("board"),
                        linksAndLists,
                        onAddToShoppingList: handleAddMedicineToShoppingList
                      }
                    ),
                    currentView === "habits" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      RewardsDashboard,
                      {
                        tasks,
                        rewardsData,
                        rewardEvents,
                        currentDate,
                        showLevelUp,
                        showChallengeConfetti
                      }
                    ),
                    currentView === "links" && /* @__PURE__ */ jsxRuntimeExports.jsx(LinksView, { user, linksAndLists }),
                    currentView === "watchlist" && /* @__PURE__ */ jsxRuntimeExports.jsx(WatchlistView, { user, watchlist }),
                    currentView === "templates" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      TemplateManager,
                      {
                        user,
                        onBack: () => setCurrentView("board"),
                        onLaunchTemplate: handleLaunchTemplate
                      }
                    )
                  ] }) }),
                  currentView === "all" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[840px] mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 pb-5 mb-5 sm:pb-6 sm:mb-6 border-b border-line", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl p-2 bg-violet-soft/30 rounded-2xl border border-violet/20", children: "📚" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0", children: "All Tasks Master List" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-mono mt-0.5", children: isAllTasksFiltered ? `${allTasksFiltered.length} of ${allOpenRootTasks.length} active tasks shown` : `${allOpenRootTasks.length} total active tasks tracked across categories` })
                      ] })
                    ] }),
                    allOpenRootTasks.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-5 flex flex-col gap-3", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-2xl border border-line bg-mist/45 px-3 py-1.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1 text-ink-faint", "aria-hidden": "true", children: "⌕" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "input",
                          {
                            type: "search",
                            value: allTasksSearchQuery,
                            onChange: (e) => setAllTasksSearchQuery(e.target.value),
                            placeholder: "Search all tasks, remarks, or subtasks...",
                            "aria-label": "Search all tasks",
                            className: "min-w-0 flex-1 bg-transparent px-1 py-1.5 text-sm text-ink outline-none placeholder:text-ink-faint"
                          }
                        ),
                        allTasksSearchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => setAllTasksSearchQuery(""),
                            className: "rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition",
                            children: "Clear"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-1.5", role: "group", "aria-label": "Filter all tasks by category", children: ALL_TASKS_CATEGORY_FILTERS.map((opt) => {
                        const isActive = allTasksCategoryFilter === opt.id;
                        return /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => setAllTasksCategoryFilter(opt.id),
                            "aria-pressed": isActive,
                            className: `rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 ${isActive ? "bg-violet text-white border-violet shadow-2xs" : "bg-mist/70 text-ink-soft border-line hover:text-ink"}`,
                            children: opt.label
                          },
                          opt.id
                        );
                      }) })
                    ] }),
                    allOpenRootTasks.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-24 text-center text-ink-faint font-medium", children: "No tasks recorded yet." }) : allTasksFiltered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-20 text-center text-ink-faint font-medium text-sm", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "No active tasks match your current filter." }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            setAllTasksSearchQuery("");
                            setAllTasksCategoryFilter("all");
                          },
                          className: "mt-3 px-4 py-2 rounded-xl bg-mist border border-line text-xs font-semibold text-ink-soft hover:text-ink transition",
                          children: "Reset filters"
                        }
                      )
                    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                      TaskList,
                      {
                        rootTasks: allTasksFiltered,
                        sortedTasks,
                        expandedTasks,
                        onTaskClick: (id) => setExpandedTasks((p) => ({ ...p, [id]: !p[id] })),
                        onComplete: handleComplete,
                        onSkip: handleSkipTask,
                        onDeferToTomorrow: handleDeferToTomorrow,
                        onMoveToToday: handleMoveToToday,
                        onEdit: (t) => {
                          setTaskToEdit(t);
                          setIsModalOpen(true);
                        },
                        onDelete: handleDeleteTask,
                        onReorder: isAllTasksFiltered ? void 0 : handleReorderTasks,
                        onMoveToTop: isAllTasksFiltered ? void 0 : handleMoveToTop,
                        onReorderSubtasks: handleReorderSubtasks,
                        onAddSubtask: handleAddInlineSubtask,
                        onOpenHistory: setHistoryModalExerciseName,
                        onOpenAnalysis: setAnalysisWorkoutTask,
                        onStartFocus: setActiveFocusTask,
                        onOpenHabitLog: (t) => openHabitLogModal(t, { hours: "", date: currentDate, markComplete: false, editIndex: null }),
                        onOpenHabitHistory: (t) => setHistoryModalHabitTaskId(t.id),
                        activeFocusTaskId: (activeFocusTask == null ? void 0 : activeFocusTask.id) || null,
                        onTouchTask: handleTouchTask,
                        onAddWorkNote: handleAddWorkNote,
                        onAssignOfficer: handleAssignOfficer,
                        officers: officersList,
                        onOpenReminder: setReminderModalTask,
                        now: medicineNow,
                        accent: { cardEdge: "border-l-violet", freqText: "text-violet", body: "border-violet-soft" },
                        isToday: false,
                        completingTaskId,
                        showCategoryBadge: true,
                        searchQuery: allTasksSearchQuery,
                        onClearSearch: () => {
                          setAllTasksSearchQuery("");
                          setAllTasksCategoryFilter("all");
                        },
                        autoExpandParentIds: allTasksMatchedSubtaskParentIds
                      }
                    )
                  ] }) }),
                  currentView === "completed" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    CompletedTasksView,
                    {
                      completedTasks: completedTasksList,
                      allTasks: sortedTasks,
                      columnMeta: COLUMN_META,
                      onRestore: handleComplete
                    }
                  ),
                  currentView === "trash" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    TrashView,
                    {
                      trashedTasks: trashedTasksList,
                      onRestore: handleRestoreFromTrash,
                      onPermanentDelete: handlePermanentDeleteFromTrash,
                      onEmptyTrash: handleEmptyTrash
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ExerciseHistoryModal,
                {
                  exerciseName: historyModalExerciseName,
                  logs: exerciseHistoryLogs,
                  onClose: () => setHistoryModalExerciseName(null)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                WorkoutAnalysisModal,
                {
                  task: analysisWorkoutTask,
                  analysis: workoutAnalysis,
                  onClose: () => setAnalysisWorkoutTask(null)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                WorkoutLogModal,
                {
                  task: workoutLogTask,
                  logDate: workoutLogDate,
                  isEditing: editingWorkoutLogIndex !== null,
                  lastSessionLog: lastSessionLogForModal,
                  exerciseAnalysis: workoutModalAnalysis,
                  nextExerciseTask: nextWorkoutTaskForModal,
                  draftRestored: workoutDraftRestored,
                  workoutSets,
                  setWorkoutSets,
                  onSubmit: saveWorkoutLogAndComplete,
                  onSaveAndNext: (e, nextTask) => saveWorkoutLogAndComplete(e, { nextTask }),
                  onDeleteLog: handleDeleteWorkoutLog,
                  onClose: closeWorkoutLogModal
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                HabitLogModal,
                {
                  task: habitLogTask,
                  logDate: habitLogDate,
                  setLogDate: setHabitLogDate,
                  loggedHours,
                  setLoggedHours,
                  markCompleteToday: habitMarkCompleteToday,
                  setMarkCompleteToday: setHabitMarkCompleteToday,
                  isEditing: editingHabitLogIndex !== null,
                  todayStr: currentDate,
                  onSubmit: saveHabitLogAndComplete,
                  onDeleteLog: habitLogTask && editingHabitLogIndex !== null ? () => handleDeleteHabitLog(habitLogTask, editingHabitLogIndex) : null,
                  onClose: closeHabitLogModal
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                HabitHistoryModal,
                {
                  task: historyModalHabitTask,
                  onEditLog: (task, entry, index) => openHabitLogModal(task, {
                    hours: String(entry.hours ?? ""),
                    date: entry.date || currentDate,
                    markComplete: false,
                    editIndex: index
                  }),
                  onDeleteLog: handleDeleteHabitLog,
                  onAddPastLog: (task) => openHabitLogModal(task, {
                    hours: "",
                    date: currentDate,
                    markComplete: false,
                    editIndex: null
                  }),
                  onClose: () => setHistoryModalHabitTaskId(null)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ReminderModal,
                {
                  task: reminderModalTask,
                  onSave: handleSetReminder,
                  onClear: handleClearReminder,
                  onClose: () => setReminderModalTask(null),
                  notificationPermission,
                  onRequestNotificationPermission: requestNotificationPermission
                }
              ),
              isAparModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(reactExports.Suspense, { fallback: null, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                AparReportModal,
                {
                  isOpen: isAparModalOpen,
                  onClose: () => setIsAparModalOpen(false),
                  tasks,
                  currentDate
                }
              ) }),
              isModalOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(reactExports.Suspense, { fallback: null, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                AddTaskModal,
                {
                  isOpen: isModalOpen,
                  onClose: () => setIsModalOpen(false),
                  onAdd: handleAddTask,
                  onUpdate: handleUpdateTask,
                  onSaveAsTemplate: handleSaveAsTemplate,
                  taskToEdit,
                  existingSubtasks: taskToEdit ? tasks.filter((t) => t.parentId === taskToEdit.id) : [],
                  existingTitles,
                  officers: officersList,
                  user,
                  defaultCategory: activeTab
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                ShortcutsHelpModal,
                {
                  isOpen: showShortcutsModal,
                  onClose: () => setShowShortcutsModal(false)
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Toast,
                {
                  toast,
                  onDismiss: dismissToast,
                  onUndoError: () => showToast("Couldn't undo action.", { type: "error" })
                }
              )
            ]
          }
        )
      ]
    }
  );
}
function App() {
  const [user, setUser] = reactExports.useState(null);
  const [loading, setLoading] = reactExports.useState(true);
  const [installPrompt, setInstallPrompt] = reactExports.useState(null);
  const [showInstallBanner, setShowInstallBanner] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (!currentUser) {
        clearAndroidWidgetSnapshot();
      }
    });
    return () => unsubscribe();
  }, []);
  reactExports.useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      setShowInstallBanner(true);
    };
    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setShowInstallBanner(false);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);
  reactExports.useEffect(() => {
    if (!showInstallBanner) return;
    const timer = setTimeout(() => setShowInstallBanner(false), 1e4);
    return () => clearTimeout(timer);
  }, [showInstallBanner]);
  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setShowInstallBanner(false);
  };
  const handleDismiss = () => setShowInstallBanner(false);
  if (loading) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-h-screen bg-mist flex items-center justify-center font-body text-ink", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-2xl bg-violet text-white font-display font-black text-xl flex items-center justify-center shadow-md shadow-violet/20 animate-pulse", children: "☀️" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-xs uppercase tracking-widest text-ink-faint", children: "Loading Dayboard..." })
    ] }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ErrorBoundary, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    user ? /* @__PURE__ */ jsxRuntimeExports.jsx(TaskBoard, { user }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Login, {}),
    installPrompt && showInstallBanner && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-2xl border border-violet/20 bg-paper p-4 shadow-xl animate-in fade-in slide-in-from-bottom-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-bold text-sm text-ink", children: "Install Dayboard" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-soft", children: "Keep your tasks one tap away." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-none items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleInstall,
            className: "rounded-xl bg-violet px-4 py-2 text-xs font-bold text-white transition hover:brightness-105 active:scale-95",
            children: "Install"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: handleDismiss,
            "aria-label": "Dismiss",
            className: "rounded-xl px-2 py-2 text-xs font-bold text-ink-soft transition hover:text-ink active:scale-95",
            children: "✕"
          }
        )
      ] })
    ] })
  ] }) });
}
if ("serviceWorker" in navigator) {
  if (Capacitor.isNativePlatform()) {
    navigator.serviceWorker.getRegistrations().then((regs) => Promise.all(regs.map((reg) => reg.unregister()))).catch(() => {
    });
  } else {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
    const checkForSwUpdate = () => {
      navigator.serviceWorker.getRegistration().then((reg) => reg == null ? void 0 : reg.update()).catch(() => {
      });
    };
    window.addEventListener("focus", checkForSwUpdate);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForSwUpdate();
    });
  }
}
client.createRoot(document.getElementById("root")).render(
  /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) })
);
export {
  getUserStars as $,
  createLucideIcon as A,
  WATCHLIST_SORT_OPTIONS as B,
  CountUp as C,
  splitArchivedWatchItems as D,
  buildTasteProfile as E,
  normalizeWatchStatus as F,
  getDistinctPlatforms as G,
  filterWatchlistItems as H,
  sortByTasteMatch as I,
  sortWatchlistItems as J,
  normalizeMediaType as K,
  isArchivedWatchItem as L,
  ModalShell as M,
  needsReleaseDateLookup as N,
  OfficerSearchSelect as O,
  PLATFORM_SUGGESTIONS as P,
  fetchOmdbById as Q,
  fetchOmdbSeasonEpisodeCounts as R,
  clampSeason as S,
  clampEpisode as T,
  clampProgressToSeasonEpisodes as U,
  getSeasonAlerts as V,
  WEEKDAYS_MONDAY_FIRST as W,
  XP_PER_LEVEL as X,
  getShowNotices as Y,
  Clapperboard as Z,
  getSeasonAlertKey as _,
  normalizeTags as a,
  Search as a0,
  MEDIA_TYPES as a1,
  WATCH_STATUSES as a2,
  normalizeSeasonEpisodes as a3,
  MAX_SEASON as a4,
  MAX_EPISODE as a5,
  getNextSeasonProgress as a6,
  findExistingWatchItem as a7,
  extractImdbId as a8,
  fetchOmdbMetadata as a9,
  pickRandomToWatch as aa,
  searchOmdbCandidates as ab,
  getEpisodeProgress as ac,
  normalizeWatchlistUrl as ad,
  getSeasonMaxEpisodes as ae,
  formatEpisodeProgress as af,
  getReleaseInfo as ag,
  getNextEpisodeProgress as ah,
  predictTasteMatch as ai,
  Play as aj,
  Plus as ak,
  ratingFieldsFromStars as al,
  getLastActionTimestamp as am,
  normalizeProgressNotes as an,
  __vitePreload as ao,
  commitOperationsInChunks as ap,
  buildSnoozeDateTime as b,
  buildTomorrowMorningDateTime as c,
  db as d,
  getRoutineListAt as e,
  formatLocalDate as f,
  getSelectedWeekdays as g,
  notificationsSupported as h,
  getDosesForDate as i,
  isMedicineLowStock as j,
  isBeforeMedicineCreated as k,
  formatTime12 as l,
  markDose as m,
  normalizeRoutineLists as n,
  WEEKDAYS as o,
  describeSchedule as p,
  getDaysSinceLastWorkout as q,
  requestMedicineNotificationPermission as r,
  scheduledMs as s,
  parseLocalDate as t,
  undoDose as u,
  buildActivitySeries as v,
  getWorkoutLogs as w,
  getEffectiveDailyChallenge as x,
  getEffectiveDailyXp as y,
  MAX_STREAK_FREEZES as z
};
