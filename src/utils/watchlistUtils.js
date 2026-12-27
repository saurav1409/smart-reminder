export const MEDIA_TYPES = ['Movie', 'Show', 'Book'];

export const WATCH_STATUSES = ['To Watch', 'Watching', 'Watched'];

export const getWatchStatusLabel = (status, mediaType = 'Movie') => {
  const normStatus = WATCH_STATUSES.includes(status) ? status : 'To Watch';
  if (mediaType === 'Book') {
    if (normStatus === 'To Watch') return 'To Read';
    if (normStatus === 'Watching') return 'Reading';
    return 'Read';
  }
  return normStatus;
};

export const BOOK_PLATFORM_SUGGESTIONS = [
  'Kindle',
  'Paperback',
  'Hardcover',
  'Audible',
  'PDF',
  'Apple Books',
  'Library',
];

export const PLATFORM_SUGGESTIONS = [
  'Netflix',
  'Prime Video',
  'JioHotstar',
  'Apple TV+',
  'YouTube',
  'SonyLIV',
  'ZEE5',
  'MUBI',
  'Theater',
];

// Lets users type "imdb.com/title/..." while blocking unsafe schemes like javascript: or data:.
export const normalizeWatchlistUrl = (url) => {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return /^https?:\/\//i.test(trimmed) ? trimmed : '';
  }
  return `https://${trimmed}`;
};

export const clampWatchRating = (value) => {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(5, Math.max(1, Math.round(num)));
};

const STATUS_SORT_RANK = {
  Watching: 0,
  'To Watch': 1,
  Watched: 2,
};

export const normalizeWatchStatus = (item) => {
  if (WATCH_STATUSES.includes(item?.status)) return item.status;
  return 'To Watch';
};

export const normalizeMediaType = (item) => {
  if (item?.mediaType === 'Book') return 'Book';
  if (item?.mediaType === 'Show') return 'Show';
  return 'Movie';
};

export const WATCHLIST_SORT_OPTIONS = {
  DEFAULT: 'default',
  IMDB_HIGH: 'imdb_desc',
  TASTE_MATCH: 'taste_match',
};

export const sortWatchlistItems = (items = [], sortBy = WATCHLIST_SORT_OPTIONS.DEFAULT) =>
  [...items].sort((a, b) => {
    const statusA = normalizeWatchStatus(a);
    const statusB = normalizeWatchStatus(b);
    const rankDiff = (STATUS_SORT_RANK[statusA] ?? 1) - (STATUS_SORT_RANK[statusB] ?? 1);
    if (rankDiff !== 0) return rankDiff;
    if (sortBy === WATCHLIST_SORT_OPTIONS.IMDB_HIGH) {
      const imdbA = Number.isFinite(Number(a.imdbRating)) && a.imdbRating !== '' && a.imdbRating !== null ? Number(a.imdbRating) : -1;
      const imdbB = Number.isFinite(Number(b.imdbRating)) && b.imdbRating !== '' && b.imdbRating !== null ? Number(b.imdbRating) : -1;
      if (imdbB !== imdbA) return imdbB - imdbA;
    }
    if (statusA === 'Watched' && statusB === 'Watched') {
      const watchedDiff = (Number(b.watchedAt) || 0) - (Number(a.watchedAt) || 0);
      if (watchedDiff !== 0) return watchedDiff;
    }
    return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
  });

export const filterWatchlistItems = (
  items = [],
  { query = '', statusFilter = 'all', platformFilter = 'all' } = {}
) => {
  const needle = String(query || '').trim().toLowerCase();
  const platformNeedle =
    platformFilter && platformFilter !== 'all' ? String(platformFilter).trim().toLowerCase() : null;

  return items.filter((item) => {
    const status = normalizeWatchStatus(item);
    if (statusFilter === 'unwatched') {
      if (status === 'Watched') return false;
    } else if (statusFilter !== 'all' && status !== statusFilter) {
      return false;
    }

    if (platformNeedle) {
      const itemPlatform = String(item.platform || '').trim().toLowerCase();
      if (itemPlatform !== platformNeedle) return false;
    }

    if (!needle) return true;

    const haystack = [item.title, item.author, item.platform, item.progress, item.notes, item.genre, item.releaseYear]
      .map((v) => String(v || '').toLowerCase())
      .join(' ');
    return haystack.includes(needle);
  });
};

export const getDistinctPlatforms = (items = []) => {
  const map = new Map();
  items.forEach((item) => {
    const clean = String(item?.platform || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!map.has(key)) map.set(key, clean);
  });
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
};

// Picks something you can watch tonight: not watched, not archived, already released.
export const pickRandomToWatch = (items = [], excludeId = null, randomFn = Math.random, today = undefined) => {
  const candidates = items.filter(
    (item) =>
      normalizeWatchStatus(item) !== 'Watched' && !isArchivedWatchItem(item) && !isUnreleased(item, today)
  );
  if (candidates.length === 0) return null;
  const pool =
    excludeId && candidates.length > 1
      ? candidates.filter((item) => item.id !== excludeId)
      : candidates;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(randomFn() * pool.length)));
  return pool[idx];
};

// ── History: "Clear watched" archives titles instead of deleting them ──
export const isArchivedWatchItem = (item) => item?.archived === true;

export const splitArchivedWatchItems = (items = []) => {
  const active = [];
  const archived = [];
  items.forEach((item) => {
    if (isArchivedWatchItem(item)) archived.push(item);
    else active.push(item);
  });
  return { active, archived };
};

// ── Season / episode tracking for shows ──
export const MAX_SEASON = 100;
export const MAX_EPISODE = 1000;

const toBoundedInt = (value, min, max) => {
  if (value === null || value === undefined || value === '') return null;
  const num = Math.floor(Number(value));
  if (!Number.isFinite(num)) return null;
  return Math.min(max, Math.max(min, num));
};

export const clampSeason = (value) => toBoundedInt(value, 1, MAX_SEASON);
export const clampEpisode = (value) => toBoundedInt(value, 0, MAX_EPISODE);

// Reads old free-text progress like "S2 E4", "s02e05", "Season 3 Ep 7" or "S3".
export const parseEpisodeProgress = (text) => {
  const str = String(text || '').trim();
  if (!str) return null;
  const match = str.match(
    /\b(?:s|season)\s*0*(\d{1,3})(?:\s*[,·:\-/]?\s*(?:e|ep|episode)\s*0*(\d{1,4}))?\b/i
  );
  if (!match) return null;
  const season = clampSeason(match[1]);
  if (!season) return null;
  return { season, episode: match[2] !== undefined ? clampEpisode(match[2]) : 0 };
};

// Cleans per-season aired episode counts (e.g. [8, 8, 8]); returns null when unknown.
export const normalizeSeasonEpisodes = (seasonEpisodes) => {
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

export const getSeasonMaxEpisodes = (item, season) => {
  const counts = normalizeSeasonEpisodes(item?.seasonEpisodes);
  const s = clampSeason(season);
  if (!counts || !s) return null;
  return counts[s - 1] ?? 0;
};

// Clamps an over-counted season/episode pair once real per-season episode counts are known.
export const clampProgressToSeasonEpisodes = (progress, seasonEpisodes) => {
  if (!progress?.season) return progress;
  const counts = normalizeSeasonEpisodes(seasonEpisodes);
  if (!counts || counts.length === 0) return progress;
  const maxSeason = counts.length;
  const season = Math.min(progress.season, maxSeason);
  const seasonMax = counts[season - 1] ?? 0;
  const episode = seasonMax > 0 ? Math.min(progress.episode, seasonMax) : progress.episode;
  return { season, episode };
};

// Episode = last episode watched in that season (0 = season not started).
export const getEpisodeProgress = (item) => {
  const season = clampSeason(item?.season);
  const raw = season
    ? { season, episode: clampEpisode(item?.episode) ?? 0 }
    : parseEpisodeProgress(item?.progress);
  return clampProgressToSeasonEpisodes(raw, item?.seasonEpisodes);
};

export const formatEpisodeProgress = (progress, seasonMax = null) => {
  if (!progress?.season) return '';
  if (progress.episode > 0) {
    return seasonMax && seasonMax > 0
      ? `S${progress.season} E${progress.episode}/${seasonMax}`
      : `S${progress.season} E${progress.episode}`;
  }
  return `S${progress.season}`;
};

// Advances by 1 episode within the current season, rolls over to the next aired season's E1
// when the season ends, and returns null when already at the latest aired episode (or unreleased).
export const getNextEpisodeProgress = (item) => {
  if (isUnreleased(item)) return null;
  const counts = normalizeSeasonEpisodes(item?.seasonEpisodes);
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

export const getNextSeasonProgress = (item) => {
  const counts = normalizeSeasonEpisodes(item?.seasonEpisodes);
  const current = getEpisodeProgress(item) || { season: 0, episode: 0 };
  const cap = counts && counts.length > 0 ? counts.length : MAX_SEASON;
  const nextSeason = Math.min(cap, current.season + 1);
  return { season: Math.max(1, nextSeason), episode: 0 };
};

// ── Your ratings: asked as 1-5 stars, saved out of 10 in `userRating` ──
// Older titles only have `rating` (1-5 stars); those count as stars × 2.
export const getUserRating10 = (item) => {
  const raw = item?.userRating;
  if (raw !== null && raw !== undefined && raw !== '') {
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) return Math.min(10, num);
  }
  return clampWatchRating(item?.rating) * 2;
};

export const getUserStars = (item) => clampWatchRating(getUserRating10(item) / 2);

export const ratingFieldsFromStars = (stars) => {
  const clean = clampWatchRating(stars);
  return { rating: clean, userRating: clean * 2 };
};

// ── Taste profile: average rating per genre, from every rated title (History included) ──
export const MIN_RATED_FOR_TASTE = 1;
export const TASTE_WEIGHT = 0.5; // predicted = 0.5 × your genre rating + 0.5 × IMDb rating

export const splitGenres = (genre) =>
  String(genre || '')
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);

const getImdbRating10 = (item) => {
  const raw = item?.imdbRating;
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 && num <= 10 ? num : null;
};

export const buildTasteProfile = (items = []) => {
  const rated = items.filter((item) => getUserRating10(item) > 0);
  if (rated.length < MIN_RATED_FOR_TASTE) {
    return { ready: false, ratedCount: rated.length, average: 0, genres: {}, topGenres: [] };
  }
  const average = rated.reduce((sum, item) => sum + getUserRating10(item), 0) / rated.length;
  const totals = new Map();
  rated.forEach((item) => {
    const rating = getUserRating10(item);
    // The title's rating counts toward every one of its genres.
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
  const topGenres = Object.values(genres)
    .sort((a, b) => b.average - a.average || b.count - a.count)
    .slice(0, 3)
    .map((g) => g.name);
  return { ready: true, ratedCount: rated.length, average, genres, topGenres };
};

const round1 = (n) => Math.round(n * 10) / 10;

// Predicted score out of 10 = 0.5 × (your average for the title's genres) + 0.5 × IMDb rating.
// Fallbacks: genres you haven't rated yet use your overall average rating;
// no IMDb rating means the genre part alone is used.
export const predictTasteMatch = (item, profile) => {
  if (!profile?.ready) return null;
  const known = splitGenres(item?.genre)
    .map((g) => profile.genres[g.toLowerCase()])
    .filter(Boolean);
  const usedOverallAverage = known.length === 0;
  const genreScore = usedOverallAverage
    ? profile.average
    : known.reduce((sum, g) => sum + g.average, 0) / known.length;
  const imdbRating = getImdbRating10(item);
  const predicted =
    imdbRating === null ? genreScore : TASTE_WEIGHT * genreScore + (1 - TASTE_WEIGHT) * imdbRating;
  return {
    predicted: round1(predicted),
    genreScore: round1(genreScore),
    imdbRating,
    usedOverallAverage,
    likedGenres: known.filter((g) => g.average >= profile.average).map((g) => g.name),
  };
};

export const sortByTasteMatch = (items = [], profile) =>
  [...items].sort((a, b) => {
    const rankDiff =
      (STATUS_SORT_RANK[normalizeWatchStatus(a)] ?? 1) - (STATUS_SORT_RANK[normalizeWatchStatus(b)] ?? 1);
    if (rankDiff !== 0) return rankDiff;
    const scoreA = predictTasteMatch(a, profile)?.predicted ?? -1;
    const scoreB = predictTasteMatch(b, profile)?.predicted ?? -1;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
  });

// ── New-season alerts for watched shows (OMDb data only) ──
export const SEASON_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
export const NEW_SEASON_BANNER_DAYS = 14;

export const toLocalDateKey = (date = new Date()) => {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Watched shows (History included) are checked once a day; so are shows waiting on an announced season.
// With TMDB (allShows), every show is checked so upcoming episode dates stay current.
export const isSeasonCheckDue = (item, now = Date.now(), { allShows = false } = {}) => {
  if (normalizeMediaType(item) !== 'Show' || !item?.imdbId) return false;
  const waiting = Boolean(clampSeason(item.upcomingSeason));
  if (!allShows && normalizeWatchStatus(item) !== 'Watched' && !waiting) return false;
  const last = Number(item.seasonCheckedAt) || 0;
  return now - last >= SEASON_CHECK_INTERVAL_MS;
};

// Seasons already out when we first checked (or since). The first check only records the count,
// so shows you watched long ago don't all alert at once.
export const getKnownSeasons = (item, totalSeasons) =>
  clampSeason(item?.knownSeasons) ?? clampSeason(totalSeasons);

export const getNewSeasonNumber = (item, totalSeasons, airedSeasons = null) => {
  const total = clampSeason(totalSeasons);
  const known = getKnownSeasons(item, clampSeason(airedSeasons) ?? total);
  return total && known && total > known ? known + 1 : null;
};

// Firestore update after a check. A season is "live" once its first episode's date has passed:
// the show moves back to To Watch at that season's start.
// airedSeasons (TMDB) sets the first-check baseline, so an already announced season still alerts.
// Only finished (Watched) shows are moved back to To Watch; a show you're still on just has its counts updated.
export const planSeasonUpdate = (
  item,
  { totalSeasons = null, premiereDate = '', airedSeasons = null, nextEpisode } = {},
  { now = Date.now(), today = toLocalDateKey(now) } = {}
) => {
  const total = clampSeason(totalSeasons);
  if (!total) return { seasonCheckedAt: now };
  // nextEpisode is only known with TMDB; leave the saved value alone otherwise
  const episodeFields =
    nextEpisode === undefined
      ? {}
      : {
          nextEpisodeDate: nextEpisode?.date || null,
          nextEpisodeSeason: nextEpisode ? clampSeason(nextEpisode.season) : null,
          nextEpisodeNumber: nextEpisode ? clampEpisode(nextEpisode.episode) : null,
        };
  const known = getKnownSeasons(item, clampSeason(airedSeasons) ?? total);
  const next = known && total > known ? known + 1 : null;
  if (!next) {
    return {
      seasonCheckedAt: now,
      knownSeasons: known,
      upcomingSeason: null,
      upcomingSeasonDate: null,
      ...episodeFields,
    };
  }
  const isFinished = normalizeWatchStatus(item) === 'Watched';
  const alreadyAiredForOthers = (clampSeason(airedSeasons) ?? 0) >= next;
  if (!isFinished) {
    // Still watching or yet to start: just keep the counts current, no status change
    return {
      seasonCheckedAt: now,
      knownSeasons: alreadyAiredForOthers || (premiereDate && premiereDate <= today) ? next : known,
      upcomingSeason: null,
      upcomingSeasonDate: null,
      ...episodeFields,
    };
  }
  const alreadyAired = (clampSeason(airedSeasons) ?? 0) >= next;
  if (alreadyAired || (premiereDate && premiereDate <= today)) {
    return {
      status: 'To Watch',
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
      ...episodeFields,
    };
  }
  return {
    seasonCheckedAt: now,
    knownSeasons: known,
    upcomingSeason: next,
    upcomingSeasonDate: premiereDate || null,
    ...episodeFields,
  };
};

export const getSeasonAlertKey = (item, kind) =>
  `${item.id}:${kind}:${kind === 'live' ? item.knownSeasons : item.upcomingSeason}`;

export const getSeasonAlerts = (items = [], now = Date.now(), dismissed = new Set()) => {
  const live = [];
  const upcoming = [];
  items.forEach((item) => {
    if (normalizeMediaType(item) !== 'Show') return;
    const newSeasonAt = Number(item.newSeasonAt) || 0;
    if (
      newSeasonAt > 0 &&
      now - newSeasonAt < NEW_SEASON_BANNER_DAYS * 24 * 60 * 60 * 1000 &&
      normalizeWatchStatus(item) !== 'Watched' &&
      !dismissed.has(getSeasonAlertKey(item, 'live'))
    ) {
      live.push(item);
    } else if (clampSeason(item.upcomingSeason) && !dismissed.has(getSeasonAlertKey(item, 'upcoming'))) {
      upcoming.push(item);
    }
  });
  upcoming.sort((a, b) =>
    String(a.upcomingSeasonDate || '9999').localeCompare(String(b.upcomingSeasonDate || '9999'))
  );
  return { live, upcoming };
};

// ── Duplicate check when adding a title ──
export const normalizeTitleKey = (title) =>
  String(title || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '');

// Finds the same title already saved (History included): same IMDb id, or same title and type.
export const findExistingWatchItem = (items = [], { title = '', imdbId = '', mediaType = '' } = {}) => {
  const id = String(imdbId || '').trim().toLowerCase();
  if (id) {
    const byId = items.find((item) => String(item?.imdbId || '').toLowerCase() === id);
    if (byId) return byId;
  }
  const key = normalizeTitleKey(title);
  if (!key) return null;
  return (
    items.find(
      (item) =>
        normalizeTitleKey(item?.title) === key &&
        (!mediaType || normalizeMediaType(item) === normalizeMediaType({ mediaType }))
    ) || null
  );
};

// ── Not released yet (from OMDb release date, or the start year as a fallback) ──
const getStartYear = (item) => {
  const match = String(item?.releaseYear || '').match(/\d{4}/);
  return match ? Number(match[0]) : null;
};

export const getReleaseInfo = (item, today = toLocalDateKey()) => {
  const date = String(item?.releaseDate || '');
  const currentYear = Number(today.slice(0, 4));
  const startYear = getStartYear(item);
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { unreleased: date > today, date };
  }
  // No date: a future start year, or this year with OMDb saying "not announced", means not out yet.
  if (startYear && (startYear > currentYear || (date === 'TBA' && startYear === currentYear))) {
    return { unreleased: true, date: '' };
  }
  return { unreleased: false, date: '' };
};

export const isUnreleased = (item, today) => getReleaseInfo(item, today).unreleased;

// Titles saved before release dates were stored: look them up once if they could be upcoming.
export const needsReleaseDateLookup = (item, today = toLocalDateKey()) => {
  if (!item?.imdbId || item.releaseDate) return false;
  if (normalizeWatchStatus(item) === 'Watched' || isArchivedWatchItem(item)) return false;
  const startYear = getStartYear(item);
  return !startYear || startYear >= Number(today.slice(0, 4));
};

// ── Heads-up notices: 7 days before a returning season, 1 day before each episode ──
export const PREMIERE_NOTICE_DAYS = 7;

const daysBetween = (fromKey, toKey) => {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
};

export const getShowNotices = (items = [], today = toLocalDateKey()) => {
  const notices = [];
  items.forEach((item) => {
    if (normalizeMediaType(item) !== 'Show') return;
    const title = item.title || 'A show';
    const upcoming = clampSeason(item.upcomingSeason);
    const premiere = String(item.upcomingSeasonDate || '');
    if (upcoming && /^\d{4}-\d{2}-\d{2}$/.test(premiere)) {
      const days = daysBetween(today, premiere);
      if (days >= 1 && days <= PREMIERE_NOTICE_DAYS) {
        notices.push({
          key: `${item.id}:premiere:S${upcoming}`,
          itemId: item.id,
          kind: 'premiere',
          days,
          message:
            days === 1
              ? `${title}: Season ${upcoming} starts tomorrow`
              : `${title}: Season ${upcoming} starts in ${days} days`,
        });
      }
    }
    // Episodes of shows you follow (History only counts if a new season is coming)
    if (isArchivedWatchItem(item) && !upcoming) return;
    const epDate = String(item.nextEpisodeDate || '');
    const s = clampSeason(item.nextEpisodeSeason);
    const e = clampEpisode(item.nextEpisodeNumber);
    if (s && e && /^\d{4}-\d{2}-\d{2}$/.test(epDate) && daysBetween(today, epDate) === 1) {
      notices.push({
        key: `${item.id}:ep:S${s}E${e}`,
        itemId: item.id,
        kind: 'episode',
        days: 1,
        message: `${title}: S${s} E${e} airs tomorrow`,
      });
    }
  });
  return notices;
};

export const buildGeminiWatchlistExport = (items = []) => {
  const completed = items.filter(
    (item) => normalizeWatchStatus(item) === 'Watched' || isArchivedWatchItem(item)
  );
  const sortByRatingThenTitle = (list) =>
    [...list].sort((a, b) => {
      const rDiff = getUserStars(b) - getUserStars(a);
      if (rDiff !== 0) return rDiff;
      return String(a?.title || '').localeCompare(String(b?.title || ''));
    });

  const formatEntry = (item) => {
    const stars = getUserStars(item);
    const rating10 = getUserRating10(item);
    const parts = [item.title || 'Untitled'];
    if (item.author) parts.push(`by ${item.author}`);
    if (item.releaseYear) parts.push(`(${item.releaseYear})`);
    if (stars > 0) parts.push(`— My Rating: ${stars}/5★ (${rating10}/10)`);
    else parts.push('— Unrated');
    if (item.genre) parts.push(`[${item.genre}]`);
    if (item.notes) parts.push(`| Note: ${item.notes}`);
    return `- ${parts.join(' ')}`;
  };

  const completedBooks = sortByRatingThenTitle(
    completed.filter((i) => normalizeMediaType(i) === 'Book')
  );
  const completedMovies = sortByRatingThenTitle(
    completed.filter((i) => normalizeMediaType(i) === 'Movie')
  );
  const completedShows = sortByRatingThenTitle(
    completed.filter((i) => normalizeMediaType(i) === 'Show')
  );

  const pendingBooks = items
    .filter(
      (i) =>
        normalizeMediaType(i) === 'Book' &&
        normalizeWatchStatus(i) !== 'Watched' &&
        !isArchivedWatchItem(i)
    )
    .map((i) => `- ${i.title}${i.author ? ` by ${i.author}` : ''}`);

  const lines = [
    '# My Completed Books, Movies & TV Shows (for Book Recommendations)',
    '',
    'Here is what I have finished reading/watching along with my ratings. Based on my taste, please suggest my next 5 books to read (and briefly explain why each fits my taste):',
    '',
  ];

  lines.push(`## Completed Books (${completedBooks.length})`);
  lines.push(...(completedBooks.length ? completedBooks.map(formatEntry) : ['- (None yet)']));
  lines.push('');

  lines.push(`## Completed Movies (${completedMovies.length})`);
  lines.push(...(completedMovies.length ? completedMovies.map(formatEntry) : ['- (None yet)']));
  lines.push('');

  lines.push(`## Completed TV Shows (${completedShows.length})`);
  lines.push(...(completedShows.length ? completedShows.map(formatEntry) : ['- (None yet)']));

  if (pendingBooks.length > 0) {
    lines.push('');
    lines.push(`## Already on My Bookshelf (Reading / To Read — please exclude)`);
    lines.push(...pendingBooks);
  }

  return lines.join('\n');
};

export const isInstagramUrl = (rawUrl) => {
  const safe = normalizeWatchlistUrl(rawUrl);
  if (!safe) return false;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    return host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am';
  } catch {
    return false;
  }
};

export const cleanSharedUrl = (rawUrl) => {
  const safe = normalizeWatchlistUrl(rawUrl);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    ['igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign', 'fbclid'].forEach((param) => {
      parsed.searchParams.delete(param);
    });
    return parsed.toString();
  } catch {
    return safe;
  }
};

export const extractSharePayload = ({ sharedText = '', sharedSubject = '', url = '' } = {}) => {
  const combined = [url, sharedText, sharedSubject].filter(Boolean).join(' ').trim();
  const urlMatch = combined.match(/https?:\/\/[^\s<>"']+/i);
  const extractedUrl = urlMatch ? cleanSharedUrl(urlMatch[0].replace(/[),.!?;:]+$/, '')) : '';
  const instagram = isInstagramUrl(extractedUrl);

  const stripBoilerplate = (value) =>
    String(value || '')
      .replace(/https?:\/\/[^\s<>"']+/gi, ' ')
      .replace(/watch this (?:reel|video|post) on instagram/gi, ' ')
      .replace(/check out this (?:reel|video|post) on instagram/gi, ' ')
      .replace(/see this instagram (?:reel|post|photo) by @?[\w.]+/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const subjectClean = stripBoilerplate(sharedSubject);
  const textClean = stripBoilerplate(sharedText);
  const suggestedTitle = subjectClean && subjectClean.length <= 120
    ? subjectClean
    : textClean && textClean.length <= 120
      ? textClean
      : '';
  const suggestedNote = textClean && textClean !== suggestedTitle ? textClean.slice(0, 500) : '';

  return {
    url: extractedUrl,
    isInstagram: instagram,
    suggestedTitle,
    suggestedNote,
    suggestedPlatform: instagram ? 'Instagram' : '',
  };
};
