const OMDB_BASE_URL = 'https://www.omdbapi.com/';
const DEFAULT_OMDB_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OMDB_API_KEY) || 'c6aaf90e';

export const getOmdbApiKey = () => {
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('dayboard_omdb_key');
      if (saved && saved.trim()) return saved.trim();
    }
  } catch {
    // Ignore storage access errors
  }
  return String(DEFAULT_OMDB_KEY || '').trim();
};

export const extractImdbId = (value) => {
  const str = String(value || '').trim();
  if (!str) return '';
  const match = str.match(/\b(tt\d{6,10})\b/i);
  return match ? match[1].toLowerCase() : '';
};

const cleanOmdbString = (value, maxLen) => {
  const trimmed = String(value || '').trim();
  if (!trimmed || trimmed.toUpperCase() === 'N/A') return '';
  return maxLen ? trimmed.slice(0, maxLen) : trimmed;
};

export const sanitizePosterUrl = (poster) => {
  const raw = cleanOmdbString(poster, 2048);
  if (!raw) return '';
  if (/^https:\/\//i.test(raw)) return raw;
  if (/^http:\/\//i.test(raw)) return raw.replace(/^http:\/\//i, 'https://');
  return '';
};

export const parseImdbRating = (rating) => {
  const clean = cleanOmdbString(rating);
  if (!clean) return null;
  const num = Number(clean);
  if (!Number.isFinite(num) || num < 0 || num > 10) return null;
  return Math.round(num * 10) / 10;
};

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

// OMDb "Released" looks like "25 Dec 2026" -> "2026-12-25"
export const parseOmdbReleased = (value) => {
  const clean = cleanOmdbString(value);
  const match = clean.match(/^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\s+(\d{4})$/);
  if (!match) return /^\d{4}-\d{2}-\d{2}$/.test(clean) ? clean : '';
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) return '';
  return `${match[3]}-${String(month).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`;
};

export const mapOmdbTypeToMediaType = (omdbType, fallback = 'Movie') => {
  const lower = String(omdbType || '').trim().toLowerCase();
  if (lower === 'series' || lower === 'episode') return 'Show';
  if (lower === 'movie') return 'Movie';
  return fallback === 'Show' ? 'Show' : 'Movie';
};

export const normalizeOmdbPayload = (data, fallbackMediaType = 'Movie') => {
  if (!data || data.Response === 'False') return null;
  const imdbId = extractImdbId(data.imdbID);
  return {
    matchedTitle: cleanOmdbString(data.Title, 300),
    mediaType: mapOmdbTypeToMediaType(data.Type, fallbackMediaType),
    imdbId,
    imdbRating: parseImdbRating(data.imdbRating),
    releaseYear: cleanOmdbString(data.Year, 30),
    // First release / first air date, or 'TBA' when OMDb has none yet
    releaseDate: parseOmdbReleased(data.Released) || 'TBA',
    genre: cleanOmdbString(data.Genre, 200),
    plot: cleanOmdbString(data.Plot, 1900),
    posterUrl: sanitizePosterUrl(data.Poster),
    imdbUrl: imdbId ? `https://www.imdb.com/title/${imdbId}/` : '',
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

export const fetchOmdbById = async (imdbId, { apiKey, fetchFn = fetch, fallbackMediaType = 'Movie' } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;
  const data = await requestOmdb({ i: cleanId, plot: 'short' }, apiKey, fetchFn);
  return normalizeOmdbPayload(data, fallbackMediaType);
};

export const fetchOmdbMetadata = async ({
  title = '',
  mediaType = 'Movie',
  url = '',
  imdbId = '',
  apiKey,
  fetchFn = fetch,
} = {}) => {
  const explicitId = extractImdbId(imdbId) || extractImdbId(url) || extractImdbId(title);
  if (explicitId) {
    return fetchOmdbById(explicitId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }

  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return null;

  const omdbType = mediaType === 'Show' ? 'series' : 'movie';
  const typedData = await requestOmdb(
    { t: cleanTitle, type: omdbType, plot: 'short' },
    apiKey,
    fetchFn
  );
  const typedResult = normalizeOmdbPayload(typedData, mediaType);
  if (typedResult) return typedResult;

  // Fallback without type restriction (e.g., miniseries or user picked the other tab)
  const fallbackData = await requestOmdb({ t: cleanTitle, plot: 'short' }, apiKey, fetchFn);
  const untypedResult = normalizeOmdbPayload(fallbackData, mediaType);
  if (untypedResult) return untypedResult;

  // Search fallback for partial/casual titles (e.g. "Dune part two")
  const typedSearch = await requestOmdb({ s: cleanTitle, type: omdbType }, apiKey, fetchFn);
  const firstTypedId = extractImdbId(typedSearch?.Search?.[0]?.imdbID);
  if (firstTypedId) {
    return fetchOmdbById(firstTypedId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }

  const anySearch = await requestOmdb({ s: cleanTitle }, apiKey, fetchFn);
  const firstAnyId = extractImdbId(anySearch?.Search?.[0]?.imdbID);
  if (firstAnyId) {
    return fetchOmdbById(firstAnyId, { apiKey, fetchFn, fallbackMediaType: mediaType });
  }

  return null;
};

export const searchOmdbCandidates = async (queryStr, { apiKey, fetchFn = fetch } = {}) => {
  const cleanQuery = String(queryStr || '').trim();
  if (!cleanQuery) return [];

  const directId = extractImdbId(cleanQuery);
  if (directId) {
    const exact = await fetchOmdbById(directId, { apiKey, fetchFn });
    return exact
      ? [
          {
            imdbId: exact.imdbId,
            title: exact.matchedTitle,
            year: exact.releaseYear,
            mediaType: exact.mediaType,
            posterUrl: exact.posterUrl,
          },
        ]
      : [];
  }

  const data = await requestOmdb({ s: cleanQuery }, apiKey, fetchFn);
  if (!data || data.Response === 'False' || !Array.isArray(data.Search)) return [];

  const seen = new Set();
  const candidates = [];
  data.Search.forEach((entry) => {
    const id = extractImdbId(entry?.imdbID);
    if (!id || seen.has(id)) return;
    seen.add(id);
    candidates.push({
      imdbId: id,
      title: cleanOmdbString(entry.Title, 300),
      year: cleanOmdbString(entry.Year, 30),
      mediaType: mapOmdbTypeToMediaType(entry.Type, 'Movie'),
      posterUrl: sanitizePosterUrl(entry.Poster),
    });
  });
  return candidates.slice(0, 8);
};

// ── Season info for new-season alerts & per-season episode counts ──
export const parseTotalSeasons = (value) => {
  const num = Number.parseInt(cleanOmdbString(value), 10);
  return Number.isFinite(num) && num > 0 && num <= 100 ? num : null;
};

const getTodayDateKey = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Counts watchable (already aired) episodes in an OMDb `?i=...&Season=N` payload.
// Ignores placeholder dates like "1900-01-01", unrated "N/A" placeholders, and future air dates.
export const countAiredEpisodesInSeason = (seasonData, todayKey = getTodayDateKey()) => {
  if (!seasonData || seasonData.Response === 'False' || !Array.isArray(seasonData.Episodes)) {
    return 0;
  }
  let count = 0;
  let maxEpNum = 0;
  seasonData.Episodes.forEach((ep) => {
    const rel = cleanOmdbString(ep?.Released);
    const isRealDate = /^\d{4}-\d{2}-\d{2}$/.test(rel) && Number(rel.slice(0, 4)) >= 1920;
    const aired = isRealDate ? rel <= todayKey : parseImdbRating(ep?.imdbRating) !== null;
    if (!aired) return;
    count += 1;
    const epNum = Number.parseInt(cleanOmdbString(ep?.Episode), 10);
    if (Number.isFinite(epNum) && epNum > 0 && epNum <= 1000) {
      maxEpNum = Math.max(maxEpNum, epNum);
    }
  });
  if (count === 0) return 0;
  return maxEpNum > 0 ? maxEpNum : count;
};

// Fetches watchable episode counts per season: e.g. [8, 8, 8] for Seasons 1–3, or [] if none aired yet.
// Returns null only when imdbId is invalid or OMDb couldn't be reached.
export const fetchOmdbSeasonEpisodeCounts = async (
  imdbId,
  { apiKey, fetchFn = fetch, todayKey = getTodayDateKey(), maxSeasons = 40 } = {}
) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;

  const s1Data = await requestOmdb({ i: cleanId, Season: '1' }, apiKey, fetchFn);
  if (!s1Data) return null;
  if (s1Data.Response === 'False') return [];

  const total = Math.min(maxSeasons, parseTotalSeasons(s1Data.totalSeasons) || 1);
  const counts = new Array(total).fill(0);
  counts[0] = countAiredEpisodesInSeason(s1Data, todayKey);

  const remaining = [];
  for (let s = 2; s <= total; s += 1) remaining.push(s);

  const BATCH_SIZE = 5;
  for (let idx = 0; idx < remaining.length; idx += BATCH_SIZE) {
    const chunk = remaining.slice(idx, idx + BATCH_SIZE);
    const results = await Promise.all(
      chunk.map((s) =>
        requestOmdb({ i: cleanId, Season: String(s) }, apiKey, fetchFn).catch(() => null)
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

// Current number of seasons OMDb lists for a show.
export const fetchOmdbTotalSeasons = async (imdbId, { apiKey, fetchFn = fetch } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId) return null;
  const data = await requestOmdb({ i: cleanId }, apiKey, fetchFn);
  if (!data || data.Response === 'False') return null;
  return parseTotalSeasons(data.totalSeasons);
};

// Release date (YYYY-MM-DD) of the first episode of a season, or '' if not announced.
export const fetchOmdbSeasonPremiere = async (imdbId, season, { apiKey, fetchFn = fetch } = {}) => {
  const cleanId = extractImdbId(imdbId);
  if (!cleanId || !season) return '';
  const data = await requestOmdb({ i: cleanId, Season: String(season) }, apiKey, fetchFn);
  if (!data || data.Response === 'False' || !Array.isArray(data.Episodes)) return '';
  const dates = data.Episodes.map((ep) => cleanOmdbString(ep?.Released))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();
  return dates[0] || '';
};
