import { useEffect, useRef } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { notificationsSupported } from '../medicineUtils';
import {
  fetchOmdbSeasonEpisodeCounts,
  fetchOmdbSeasonPremiere,
  fetchOmdbTotalSeasons,
} from '../utils/omdbUtils';
import { fetchTmdbShowByImdbId, getTmdbApiKey } from '../utils/tmdbUtils';
import {
  getNewSeasonNumber,
  getShowNotices,
  isSeasonCheckDue,
  normalizeWatchStatus,
  planSeasonUpdate,
  toLocalDateKey,
} from '../utils/watchlistUtils';

const CHECKS_PER_RUN = 8;
const NOTIFIED_KEY = 'dayboard_show_notices_sent';

const loadNotified = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '[]');
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

// Runs while the app is open (any page): keeps season / episode dates fresh once a day per show,
// and shows each heads-up once: 7 days before a returning season, 1 day before each episode.
// In-app only: an in-app toast, plus a system notification if notifications are allowed.
export function useWatchlistAlerts(user, watchlist, now, showToast) {
  const running = useRef(false);
  const tried = useRef(new Set());

  useEffect(() => {
    if (running.current || !user) return;
    const useTmdb = Boolean(getTmdbApiKey());
    const due = watchlist
      .filter((item) => isSeasonCheckDue(item, Date.now(), { allShows: useTmdb }) && !tried.current.has(item.id))
      .slice(0, CHECKS_PER_RUN);
    if (due.length === 0) return;
    running.current = true;
    (async () => {
      for (const item of due) {
        tried.current.add(item.id);
        try {
          let info;
          const tmdb = useTmdb
            ? await fetchTmdbShowByImdbId(item.imdbId).catch(() => null)
            : null;
          if (tmdb) {
            // TMDB knows announced seasons, their dates and the next episode
            const nextSeason = getNewSeasonNumber(item, tmdb.totalSeasons, tmdb.airedSeasons);
            info = {
              totalSeasons: tmdb.totalSeasons,
              airedSeasons: tmdb.airedSeasons,
              premiereDate: (nextSeason && tmdb.seasonDates[nextSeason]) || '',
              nextEpisode: tmdb.nextEpisode,
            };
          } else {
            // OMDb fallback: also works when TMDB is unreachable
            const totalSeasons = await fetchOmdbTotalSeasons(item.imdbId);
            const nextSeason = getNewSeasonNumber(item, totalSeasons);
            const premiereDate = nextSeason ? await fetchOmdbSeasonPremiere(item.imdbId, nextSeason) : '';
            info = { totalSeasons, premiereDate };
          }
          const seasonEpisodes =
            normalizeWatchStatus(item) !== 'Watched'
              ? await fetchOmdbSeasonEpisodeCounts(item.imdbId).catch(() => null)
              : null;
          await updateDoc(doc(db, 'watchlist', item.id), {
            ...planSeasonUpdate(item, info),
            ...(Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}),
          });
        } catch (err) {
          // Offline or lookup failed: try again next time the app opens
          console.warn('watchlist season check:', err?.code || err?.message || err);
        }
      }
      running.current = false;
    })();
  }, [watchlist, user]);

  const today = toLocalDateKey(now || new Date());
  useEffect(() => {
    if (!user || watchlist.length === 0) return;
    const sent = loadNotified();
    const fresh = getShowNotices(watchlist, today).filter((n) => !sent.has(n.key));
    if (fresh.length === 0) return;

    fresh.forEach((n) => sent.add(n.key));
    try {
      localStorage.setItem(NOTIFIED_KEY, JSON.stringify(Array.from(sent).slice(-300)));
    } catch {
      // Ignore storage errors
    }

    const text = fresh.length === 1 ? fresh[0].message : `${fresh[0].message} (+${fresh.length - 1} more)`;
    showToast?.(`📺 ${text}`, { durationMs: 8000 });

    if (notificationsSupported() && Notification.permission === 'granted') {
      fresh.forEach((n) => {
        try {
          new Notification('Dayboard · Watchlist', { body: n.message, tag: n.key });
        } catch {
          // Some mobile browsers only allow notifications from the service worker
        }
      });
    }
    // showToast is recreated each render; leave it out so this only runs when data or the day changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchlist, user, today]);
}
