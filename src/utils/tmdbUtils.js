// TMDB lookups for returning-season alerts. Key comes from VITE_TMDB_API_KEY (.env.local).
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export const getTmdbApiKey = () =>
  String((typeof import.meta !== 'undefined' && import.meta.env?.VITE_TMDB_API_KEY) || '').trim();

const isDateKey = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));

const requestTmdb = async (path, params, apiKey, fetchFn) => {
  const searchParams = new URLSearchParams({ ...params, api_key: apiKey });
  const response = await fetchFn(`${TMDB_BASE_URL}${path}?${searchParams.toString()}`);
  if (!response.ok) return null;
  return response.json();
};

// Turns TMDB's show details into what the season check needs.
//   airedSeasons: highest season with an episode already aired
//   totalSeasons: highest season TMDB knows about (aired, scheduled or announced)
//   seasonDates: { [season]: 'YYYY-MM-DD' } first-episode date where known
//   nextEpisode: { date, season, episode } of the next scheduled episode, or null
export const normalizeTmdbShow = (data) => {
  if (!data || typeof data !== 'object') return null;
  const lastAired = Number(data.last_episode_to_air?.season_number) || 0;
  const next = data.next_episode_to_air;
  const seasonDates = {};
  (Array.isArray(data.seasons) ? data.seasons : []).forEach((s) => {
    const n = Number(s?.season_number);
    if (n > 0 && isDateKey(s.air_date)) seasonDates[n] = s.air_date;
  });
  if (next && Number(next.episode_number) === 1 && isDateKey(next.air_date)) {
    seasonDates[Number(next.season_number)] = next.air_date;
  }
  const totalSeasons = Math.max(lastAired, Number(data.number_of_seasons) || 0, Number(next?.season_number) || 0);
  if (!totalSeasons) return null;
  const nextEpisode =
    next && isDateKey(next.air_date) && Number(next.season_number) > 0 && Number(next.episode_number) > 0
      ? { date: next.air_date, season: Number(next.season_number), episode: Number(next.episode_number) }
      : null;
  return { airedSeasons: lastAired || null, totalSeasons, seasonDates, nextEpisode };
};

export const fetchTmdbShowByImdbId = async (imdbId, { apiKey = getTmdbApiKey(), fetchFn = fetch } = {}) => {
  const cleanId = String(imdbId || '').trim().toLowerCase();
  if (!apiKey || !/^tt\d{6,10}$/.test(cleanId)) return null;
  const found = await requestTmdb(`/find/${cleanId}`, { external_source: 'imdb_id' }, apiKey, fetchFn);
  const tmdbId = found?.tv_results?.[0]?.id;
  if (!tmdbId) return null;
  const show = await requestTmdb(`/tv/${tmdbId}`, {}, apiKey, fetchFn);
  return normalizeTmdbShow(show);
};
