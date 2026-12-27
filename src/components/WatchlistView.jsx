import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Clapperboard,
  Copy,
  Download,
  ExternalLink,
  Film,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shuffle,
  Star,
  Tv,
} from 'lucide-react';
import { addDoc, collection, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import ModalShell from './ModalShell';
import { fetchBookMetadata } from '../utils/bookUtils';
import {
  extractImdbId,
  fetchOmdbById,
  fetchOmdbMetadata,
  fetchOmdbSeasonEpisodeCounts,
  searchOmdbCandidates,
} from '../utils/omdbUtils';
import {
  BOOK_PLATFORM_SUGGESTIONS,
  buildGeminiWatchlistExport,
  buildTasteProfile,
  clampEpisode,
  clampProgressToSeasonEpisodes,
  clampSeason,
  extractSharePayload,
  filterWatchlistItems,
  findExistingWatchItem,
  formatEpisodeProgress,
  getEpisodeProgress,
  getNextEpisodeProgress,
  getNextSeasonProgress,
  getReleaseInfo,
  getSeasonAlertKey,
  getSeasonAlerts,
  getSeasonMaxEpisodes,
  getShowNotices,
  getUserStars,
  getWatchStatusLabel,
  getDistinctPlatforms,
  isArchivedWatchItem,
  isInstagramUrl,
  needsReleaseDateLookup,
  MAX_EPISODE,
  MAX_SEASON,
  MEDIA_TYPES,
  normalizeMediaType,
  normalizeSeasonEpisodes,
  normalizeWatchlistUrl,
  normalizeWatchStatus,
  pickRandomToWatch,
  PLATFORM_SUGGESTIONS,
  predictTasteMatch,
  ratingFieldsFromStars,
  sortByTasteMatch,
  sortWatchlistItems,
  splitArchivedWatchItems,
  WATCH_STATUSES,
  WATCHLIST_SORT_OPTIONS,
} from '../utils/watchlistUtils';

// Default view hides watched titles so the list stays short.
const DEFAULT_STATUS_FILTER = 'unwatched';

const formatShortDate = (dateKey) => {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const STATUS_FILTER_TABS = [
  { id: 'unwatched', label: 'Up next' },
  { id: 'To Watch', label: 'To Watch' },
  { id: 'Watching', label: 'Watching' },
  { id: 'Watched', label: 'Watched' },
  { id: 'all', label: 'All' },
];

const hasValidImdbRating = (val) =>
  val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val)) && Number(val) > 0;

function PosterThumb({
  posterUrl,
  title,
  mediaType = 'Movie',
  className = 'w-16 sm:w-[74px] min-h-[100px] self-stretch',
}) {
  const [broken, setBroken] = useState(false);
  const FallbackIcon = mediaType === 'Book' ? BookOpen : mediaType === 'Show' ? Tv : Film;

  if (!posterUrl || broken) {
    return (
      <div
        className={`${className} rounded-xl bg-mist border border-line/80 flex items-center justify-center text-ink-faint flex-none`}
        aria-hidden="true"
      >
        <FallbackIcon className="w-5 h-5 opacity-70" />
      </div>
    );
  }

  return (
    <div
      className={`${className} relative rounded-xl overflow-hidden border border-line/70 shadow-2xs flex-none bg-mist`}
    >
      <img
        src={posterUrl}
        alt={`${title} poster`}
        loading="lazy"
        onError={() => setBroken(true)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}

export default function WatchlistView({
  user,
  watchlist = [],
  pendingShareLink = null,
  onConsumeShareLink,
}) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [mediaType, setMediaType] = useState('Movie');
  const [activeMediaTab, setActiveMediaTab] = useState('Movie');
  const [platform, setPlatform] = useState('');
  const [notes, setNotes] = useState('');
  const [url, setUrl] = useState('');
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncingItemIds, setSyncingItemIds] = useState({});

  const [expandedIds, setExpandedIds] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(DEFAULT_STATUS_FILTER);
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sortBy, setSortBy] = useState(WATCHLIST_SORT_OPTIONS.DEFAULT);
  const [tonightPickId, setTonightPickId] = useState(null);

  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editMediaType, setEditMediaType] = useState('Movie');
  const [editStatus, setEditStatus] = useState('To Watch');
  const [editPlatform, setEditPlatform] = useState('');
  const [editProgress, setEditProgress] = useState('');
  const [editSeason, setEditSeason] = useState('');
  const [editEpisode, setEditEpisode] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editRating, setEditRating] = useState(0);
  const [ratingPromptId, setRatingPromptId] = useState(null);
  const [copiedForGemini, setCopiedForGemini] = useState(false);
  const [editOmdbMeta, setEditOmdbMeta] = useState(null);
  const [imdbCandidates, setImdbCandidates] = useState([]);
  const [isSearchingCandidates, setIsSearchingCandidates] = useState(false);
  const [candidateSearchError, setCandidateSearchError] = useState('');
  const [shareDraft, setShareDraft] = useState(null);
  const [isSavingShare, setIsSavingShare] = useState(false);

  useEffect(() => {
    if (!pendingShareLink) return;
    const parsed = extractSharePayload(pendingShareLink);
    setShareDraft({
      mediaType: 'Movie',
      title: parsed.suggestedTitle,
      author: '',
      platform: parsed.suggestedPlatform || '',
      notes: parsed.suggestedNote || '',
      url: parsed.url || '',
      isInstagram: parsed.isInstagram,
    });
    onConsumeShareLink?.();
  }, [pendingShareLink, onConsumeShareLink]);

  // Archived = titles moved out by the old "Clear watched" button. They now simply count as watched.
  const { active: activeItems, archived: archivedItems } = useMemo(
    () => splitArchivedWatchItems(watchlist),
    [watchlist]
  );
  // Watched and All also include archived titles, so nothing you've watched is ever out of sight.
  const includesArchived = statusFilter === 'Watched' || statusFilter === 'all';

  // Learns from every rated title, archived ones included.
  const tasteProfile = useMemo(() => buildTasteProfile(watchlist), [watchlist]);
  const isTasteSort = sortBy === WATCHLIST_SORT_OPTIONS.TASTE_MATCH && tasteProfile.ready;

  const stats = useMemo(() => {
    let toWatch = 0;
    let watching = 0;
    let watched = 0;
    activeItems.forEach((item) => {
      const s = normalizeWatchStatus(item);
      if (s === 'Watching') watching += 1;
      else if (s === 'Watched') watched += 1;
      else toWatch += 1;
    });
    return {
      toWatch,
      watching,
      watched: watched + archivedItems.length,
      total: activeItems.length + archivedItems.length,
    };
  }, [activeItems, archivedItems]);

  const unsyncedItems = useMemo(
    () =>
      watchlist.filter(
        (item) =>
          normalizeMediaType(item) !== 'Book' &&
          !item.imdbId &&
          !hasValidImdbRating(item.imdbRating) &&
          !item.plot
      ),
    [watchlist]
  );

  const availablePlatforms = useMemo(() => getDistinctPlatforms(watchlist), [watchlist]);

  const platformAutocompleteOptions = useMemo(() => {
    const merged = new Map();
    [...PLATFORM_SUGGESTIONS, ...BOOK_PLATFORM_SUGGESTIONS, ...availablePlatforms].forEach((p) => {
      const clean = String(p || '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!merged.has(key)) merged.set(key, clean);
    });
    return Array.from(merged.values());
  }, [availablePlatforms]);

  const filteredItems = useMemo(() => {
    const matching = filterWatchlistItems(includesArchived ? watchlist : activeItems, {
      query: searchQuery,
      // Searching from the default view also finds titles you've watched.
      statusFilter:
        statusFilter === 'Watched'
          ? 'all' // every title here is watched (archived ones may carry an older status)
          : statusFilter === DEFAULT_STATUS_FILTER && searchQuery.trim()
            ? 'all'
            : statusFilter,
      platformFilter,
    });
    return isTasteSort ? sortByTasteMatch(matching, tasteProfile) : sortWatchlistItems(matching, sortBy);
  }, [
    activeItems,
    archivedItems,
    includesArchived,
    watchlist,
    searchQuery,
    statusFilter,
    platformFilter,
    sortBy,
    isTasteSort,
    tasteProfile,
  ]);

  const movies = useMemo(
    () => filteredItems.filter((item) => normalizeMediaType(item) === 'Movie'),
    [filteredItems]
  );
  const shows = useMemo(
    () => filteredItems.filter((item) => normalizeMediaType(item) === 'Show'),
    [filteredItems]
  );
  const books = useMemo(
    () => filteredItems.filter((item) => normalizeMediaType(item) === 'Book'),
    [filteredItems]
  );

  const unwatchedFilteredPool = useMemo(
    () =>
      filteredItems.filter((item) => normalizeWatchStatus(item) !== 'Watched' && !isArchivedWatchItem(item)),
    [filteredItems]
  );

  const tonightPick = useMemo(
    () => (tonightPickId ? watchlist.find((i) => i.id === tonightPickId) || null : null),
    [tonightPickId, watchlist]
  );

  const toggleExpandCard = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Adding a title that's already saved: bring a watched one back instead of making a copy.
  const handleExistingTitle = async (existing) => {
    const status = normalizeWatchStatus(existing);
    if (status !== 'Watched' && !isArchivedWatchItem(existing)) {
      window.alert(`"${existing.title}" is already on your list (${status}).`);
      return;
    }
    const stars = getUserStars(existing);
    const ok = window.confirm(
      `You've already watched "${existing.title}"${stars > 0 ? ` and rated it ${stars}★` : ''}.\n\n` +
        'Move it back to To Watch instead of adding a copy? Your rating and notes stay.'
    );
    if (!ok) return;
    await updateDoc(doc(db, 'watchlist', existing.id), {
      status: 'To Watch',
      watchedAt: null,
      archived: false,
      archivedAt: null,
    });
    setTitle('');
    setNotes('');
    setUrl('');
  };

  const handleAddWatchItem = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || !user || isAdding) return;

    const selectedTypeForCheck = normalizeMediaType({ mediaType });
    const typedMatch = findExistingWatchItem(watchlist, {
      title: cleanTitle,
      imdbId: selectedTypeForCheck === 'Book' ? '' : extractImdbId(url) || extractImdbId(cleanTitle),
      mediaType: selectedTypeForCheck,
    });
    if (typedMatch) {
      await handleExistingTitle(typedMatch);
      return;
    }

    setIsAdding(true);
    try {
      const selectedType = selectedTypeForCheck;
      let omdb = null;
      let bookMeta = null;
      if (selectedType === 'Book') {
        bookMeta = await fetchBookMetadata(cleanTitle, author.trim());
      } else {
        try {
          omdb = await fetchOmdbMetadata({
            title: cleanTitle,
            mediaType: selectedType,
            url: url.trim(),
          });
        } catch {
          // Offline or OMDb unreachable — save user's entry cleanly without blocking
        }
      }

      const isBareImdbId =
        selectedType !== 'Book' && Boolean(extractImdbId(cleanTitle)) && cleanTitle.length <= 14;
      const finalTitle =
        selectedType === 'Book'
          ? bookMeta?.title || cleanTitle
          : isBareImdbId && omdb?.matchedTitle
            ? omdb.matchedTitle
            : omdb?.matchedTitle || cleanTitle;
      const finalType =
        selectedType === 'Book'
          ? 'Book'
          : isBareImdbId || extractImdbId(url)
            ? omdb?.mediaType || selectedType
            : selectedType;

      // Same check again with the IMDb match (catches different spellings of a saved title)
      const matchedExisting = findExistingWatchItem(watchlist, {
        title: finalTitle,
        imdbId: omdb?.imdbId,
        mediaType: finalType,
      });
      if (matchedExisting) {
        await handleExistingTitle(matchedExisting);
        return;
      }

      let seasonEpisodes = null;
      if (finalType === 'Show' && omdb?.imdbId) {
        try {
          seasonEpisodes = await fetchOmdbSeasonEpisodeCounts(omdb.imdbId);
        } catch {
          // Offline or lookup failed — background backfill will retry later
        }
      }

      try {
        await addDoc(collection(db, 'watchlist'), {
          title: finalTitle,
          mediaType: finalType,
          ...(finalType === 'Book' ? { author: author.trim() || bookMeta?.author || '' } : {}),
          status: 'To Watch',
          platform: platform.trim(),
          progress: '',
          notes: notes.trim(),
          url: url.trim() || bookMeta?.url || '',
          rating: 0,
          userRating: 0,
          imdbId: omdb?.imdbId || '',
          imdbRating: omdb?.imdbRating ?? null,
          releaseYear: omdb?.releaseYear || bookMeta?.releaseYear || '',
          releaseDate: omdb?.releaseDate || '',
          genre: omdb?.genre || bookMeta?.genre || '',
          plot: omdb?.plot || bookMeta?.plot || '',
          posterUrl: omdb?.posterUrl || bookMeta?.posterUrl || '',
          ...(Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}),
          userId: user.uid,
          createdAt: Date.now(),
          watchedAt: null,
        });

        setTitle('');
        setAuthor('');
        setPlatform('');
        setNotes('');
        setUrl('');
      } catch (err) {
        console.error('Failed to add watchlist item:', err);
        window.alert('Could not save item right now. Please try again.');
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleSaveShareDraft = async (e) => {
    e.preventDefault();
    if (!shareDraft || !user || isSavingShare) return;
    const cleanTitle = String(shareDraft.title || '').trim();
    if (!cleanTitle) return;

    const selectedType = normalizeMediaType({ mediaType: shareDraft.mediaType });
    const existing = findExistingWatchItem(watchlist, {
      title: cleanTitle,
      imdbId: selectedType === 'Book' ? '' : extractImdbId(shareDraft.url) || extractImdbId(cleanTitle),
      mediaType: selectedType,
    });
    if (existing) {
      await handleExistingTitle(existing);
      setShareDraft(null);
      setActiveMediaTab(selectedType);
      setMediaType(selectedType);
      return;
    }

    setIsSavingShare(true);
    try {
      let omdb = null;
      let bookMeta = null;
      if (selectedType === 'Book') {
        try {
          bookMeta = await fetchBookMetadata(cleanTitle, String(shareDraft.author || '').trim());
        } catch {
          // Offline or Open Library unreachable
        }
      } else {
        try {
          omdb = await fetchOmdbMetadata({
            title: cleanTitle,
            mediaType: selectedType,
            url: String(shareDraft.url || '').trim(),
          });
        } catch {
          // Offline or OMDb unreachable
        }
      }

      const finalTitle =
        selectedType === 'Book'
          ? bookMeta?.title || cleanTitle
          : omdb?.matchedTitle || cleanTitle;

      // Re-check after metadata resolution to catch different spellings or IMDb ID matches
      const matchedExisting = findExistingWatchItem(watchlist, {
        title: finalTitle,
        imdbId: selectedType === 'Book' ? '' : omdb?.imdbId,
        mediaType: selectedType,
      });
      if (matchedExisting) {
        await handleExistingTitle(matchedExisting);
        setShareDraft(null);
        setActiveMediaTab(selectedType);
        setMediaType(selectedType);
        return;
      }

      let seasonEpisodes = null;
      if (selectedType === 'Show' && omdb?.imdbId) {
        try {
          seasonEpisodes = await fetchOmdbSeasonEpisodeCounts(omdb.imdbId);
        } catch {
          // Ignore season fetch failures
        }
      }

      try {
        await addDoc(collection(db, 'watchlist'), {
          title: finalTitle,
          mediaType: selectedType,
          ...(selectedType === 'Book'
            ? { author: String(shareDraft.author || '').trim() || bookMeta?.author || '' }
            : {}),
          status: 'To Watch',
          platform: String(shareDraft.platform || '').trim(),
          progress: '',
          notes: String(shareDraft.notes || '').trim(),
          url: String(shareDraft.url || '').trim() || bookMeta?.url || '',
          rating: 0,
          userRating: 0,
          imdbId: omdb?.imdbId || '',
          imdbRating: omdb?.imdbRating ?? null,
          releaseYear: omdb?.releaseYear || bookMeta?.releaseYear || '',
          releaseDate: omdb?.releaseDate || '',
          genre: omdb?.genre || bookMeta?.genre || '',
          plot: omdb?.plot || bookMeta?.plot || '',
          posterUrl: omdb?.posterUrl || bookMeta?.posterUrl || '',
          ...(Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}),
          userId: user.uid,
          createdAt: Date.now(),
          watchedAt: null,
        });

        setActiveMediaTab(selectedType);
        setMediaType(selectedType);
        setShareDraft(null);
      } catch (err) {
        console.error('Failed to save shared watchlist item:', err);
        window.alert('Could not save item right now. Please try again.');
      }
    } finally {
      setIsSavingShare(false);
    }
  };

  const handleSyncSingleItem = async (item) => {
    if (!item?.id || syncingItemIds[item.id]) return;
    setSyncingItemIds((prev) => ({ ...prev, [item.id]: true }));
    try {
      const omdb = await fetchOmdbMetadata({
        title: item.title,
        mediaType: normalizeMediaType(item),
        url: item.url,
        imdbId: item.imdbId,
      });
      if (!omdb) return;
      const isShow = normalizeMediaType(item) === 'Show';
      const seasonEpisodes =
        isShow && omdb.imdbId
          ? await fetchOmdbSeasonEpisodeCounts(omdb.imdbId).catch(() => null)
          : null;
      await updateDoc(doc(db, 'watchlist', item.id), {
        imdbId: omdb.imdbId || '',
        imdbRating: omdb.imdbRating ?? null,
        releaseYear: omdb.releaseYear || '',
        releaseDate: omdb.releaseDate || '',
        genre: omdb.genre || '',
        plot: omdb.plot || '',
        posterUrl: omdb.posterUrl || '',
        ...(Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}),
      });
    } finally {
      setSyncingItemIds((prev) => ({ ...prev, [item.id]: false }));
    }
  };

  const handleSyncMissingImdb = async () => {
    if (unsyncedItems.length === 0 || isSyncingAll) return;
    setIsSyncingAll(true);
    try {
      for (const item of unsyncedItems) {
        try {
          const omdb = await fetchOmdbMetadata({
            title: item.title,
            mediaType: normalizeMediaType(item),
            url: item.url,
            imdbId: item.imdbId,
          });
          if (omdb) {
            const isShow = normalizeMediaType(item) === 'Show';
            const seasonEpisodes =
              isShow && omdb.imdbId
                ? await fetchOmdbSeasonEpisodeCounts(omdb.imdbId).catch(() => null)
                : null;
            await updateDoc(doc(db, 'watchlist', item.id), {
              imdbId: omdb.imdbId || '',
              imdbRating: omdb.imdbRating ?? null,
              releaseYear: omdb.releaseYear || '',
              releaseDate: omdb.releaseDate || '',
              genre: omdb.genre || '',
              plot: omdb.plot || '',
              posterUrl: omdb.posterUrl || '',
              ...(Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}),
            });
          }
        } catch {
          // Continue syncing remaining items
        }
      }
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleToggleWatched = async (item) => {
    const currentStatus = normalizeWatchStatus(item);
    const nextStatus = currentStatus === 'Watched' ? 'To Watch' : 'Watched';
    await updateDoc(doc(db, 'watchlist', item.id), {
      status: nextStatus,
      watchedAt: nextStatus === 'Watched' ? Date.now() : null,
      // Un-ticking an archived (older "cleared") title puts it back on the list too.
      ...(isArchivedWatchItem(item) ? { archived: false, archivedAt: null } : {}),
    });
    // Ask how it was, so the rating feeds your genre averages.
    if (nextStatus === 'Watched') setRatingPromptId(item.id);
  };

  const ratingPromptItem = useMemo(
    () => (ratingPromptId ? watchlist.find((i) => i.id === ratingPromptId) || null : null),
    [ratingPromptId, watchlist]
  );

  // ── One-time release-date lookup for titles saved before dates were stored ──
  const releaseLookupTried = useRef(new Set());
  useEffect(() => {
    if (!user) return;
    const due = watchlist
      .filter((item) => needsReleaseDateLookup(item) && !releaseLookupTried.current.has(item.id))
      .slice(0, 6);
    if (due.length === 0) return;
    due.forEach((item) => releaseLookupTried.current.add(item.id));
    (async () => {
      for (const item of due) {
        try {
          const meta = await fetchOmdbById(item.imdbId, { fallbackMediaType: normalizeMediaType(item) });
          if (meta) {
            await updateDoc(doc(db, 'watchlist', item.id), { releaseDate: meta.releaseDate || 'TBA' });
          }
        } catch {
          // Offline: try again next visit
        }
      }
    })();
  }, [watchlist, user]);

  // ── One-time per-season episode count lookup for active saved TV shows ──
  const seasonEpisodesTried = useRef(new Set());
  useEffect(() => {
    if (!user) return;
    const due = watchlist
      .filter(
        (item) =>
          normalizeMediaType(item) === 'Show' &&
          normalizeWatchStatus(item) !== 'Watched' &&
          !isArchivedWatchItem(item) &&
          Boolean(item.imdbId) &&
          !Array.isArray(item.seasonEpisodes) &&
          !seasonEpisodesTried.current.has(item.id)
      )
      .slice(0, 6);
    if (due.length === 0) return;
    due.forEach((item) => seasonEpisodesTried.current.add(item.id));
    (async () => {
      for (const item of due) {
        try {
          const counts = await fetchOmdbSeasonEpisodeCounts(item.imdbId);
          if (Array.isArray(counts)) {
            const updates = { seasonEpisodes: counts };
            const rawSeason = clampSeason(item.season);
            if (rawSeason && counts.length > 0) {
              const rawEp = clampEpisode(item.episode) ?? 0;
              const clamped = clampProgressToSeasonEpisodes(
                { season: rawSeason, episode: rawEp },
                counts
              );
              if (clamped.season !== rawSeason || clamped.episode !== rawEp) {
                updates.season = clamped.season;
                updates.episode = clamped.episode;
              }
            }
            await updateDoc(doc(db, 'watchlist', item.id), updates);
          }
        } catch {
          // Offline: try again next visit
        }
      }
    })();
  }, [watchlist, user]);


  const [dismissedSeasonAlerts, setDismissedSeasonAlerts] = useState(() => {
    try {
      return new Set(JSON.parse(window.localStorage.getItem('dayboard_season_alerts_dismissed') || '[]'));
    } catch {
      return new Set();
    }
  });
  const seasonAlerts = useMemo(
    () => getSeasonAlerts(watchlist, Date.now(), dismissedSeasonAlerts),
    [watchlist, dismissedSeasonAlerts]
  );
  const episodeNotices = useMemo(
    () => getShowNotices(watchlist).filter((n) => n.kind === 'episode' && !dismissedSeasonAlerts.has(n.key)),
    [watchlist, dismissedSeasonAlerts]
  );
  const dismissSeasonAlert = (key) => {
    setDismissedSeasonAlerts((prev) => {
      const next = new Set(prev);
      next.add(key);
      try {
        window.localStorage.setItem(
          'dayboard_season_alerts_dismissed',
          JSON.stringify(Array.from(next).slice(-200))
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const formatPremiere = (dateKey) => {
    if (!dateKey) return 'date not announced yet';
    const [y, m, d] = dateKey.split('-').map(Number);
    return `returns ${new Date(y, m - 1, d).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
  };

  const handleSaveWatchRating = async (item, stars) => {
    setRatingPromptId(null);
    await updateDoc(doc(db, 'watchlist', item.id), ratingFieldsFromStars(stars));
  };

  const handleToggleWatching = async (item) => {
    const currentStatus = normalizeWatchStatus(item);
    const nextStatus = currentStatus === 'Watching' ? 'To Watch' : 'Watching';
    await updateDoc(doc(db, 'watchlist', item.id), {
      status: nextStatus,
      watchedAt: null,
    });
  };


  const handleDeleteItem = async (item) => {
    const message = isArchivedWatchItem(item)
      ? `Permanently delete "${item.title}"? This can't be undone.`
      : `Delete "${item.title}" from your watchlist? This can't be undone.`;
    if (!window.confirm(message)) return;
    await deleteDoc(doc(db, 'watchlist', item.id));
  };

  const saveEpisodeProgress = async (item, next, extraUpdates = {}) => {
    if (!next) return;
    const updates = { ...extraUpdates, season: next.season, episode: next.episode };
    // Logging an episode on a show you haven't started moves it to Watching.
    if (normalizeWatchStatus(item) === 'To Watch' && next.episode > 0) {
      updates.status = 'Watching';
      updates.watchedAt = null;
    }
    await updateDoc(doc(db, 'watchlist', item.id), updates);
  };

  const handleNextEpisode = async (item) => {
    let workingItem = item;
    let extraUpdates = {};
    if (!Array.isArray(item.seasonEpisodes) && item.imdbId) {
      const counts = await fetchOmdbSeasonEpisodeCounts(item.imdbId).catch(() => null);
      if (Array.isArray(counts)) {
        workingItem = { ...item, seasonEpisodes: counts };
        extraUpdates = { seasonEpisodes: counts };
      }
    }
    const next = getNextEpisodeProgress(workingItem);
    if (!next) {
      if (extraUpdates.seasonEpisodes) {
        await updateDoc(doc(db, 'watchlist', item.id), extraUpdates);
      }
      return;
    }
    await saveEpisodeProgress(workingItem, next, extraUpdates);
  };

  const handlePickTonight = () => {
    // Skips titles that aren't released yet; falls back to the whole list if the filter leaves none.
    const picked =
      pickRandomToWatch(unwatchedFilteredPool, tonightPickId) || pickRandomToWatch(activeItems, tonightPickId);
    setTonightPickId(picked ? picked.id : null);
  };

  const handleDownloadForGemini = () => {
    const markdown = buildGeminiWatchlistExport(watchlist);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const urlObj = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    a.href = urlObj;
    a.download = `dayboard-taste-export-${dateSlug}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(urlObj);
  };

  const handleCopyForGemini = async () => {
    const markdown = buildGeminiWatchlistExport(watchlist);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedForGemini(true);
      window.setTimeout(() => setCopiedForGemini(false), 2000);
    } catch {
      handleDownloadForGemini();
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditTitle(item.title || '');
    setEditAuthor(item.author || '');
    setEditMediaType(normalizeMediaType(item));
    setEditStatus(normalizeWatchStatus(item));
    setEditPlatform(item.platform || '');
    setEditProgress(item.progress || '');
    const episodeProgress = getEpisodeProgress(item);
    setEditSeason(episodeProgress ? String(episodeProgress.season) : '');
    setEditEpisode(episodeProgress ? String(episodeProgress.episode) : '');
    setEditNotes(item.notes || '');
    setEditUrl(item.url || '');
    setEditRating(getUserStars(item));
    setEditOmdbMeta({
      imdbId: item.imdbId || '',
      imdbRating: hasValidImdbRating(item.imdbRating) ? Number(item.imdbRating) : null,
      releaseYear: item.releaseYear || '',
      releaseDate: item.releaseDate || '',
      genre: item.genre || '',
      plot: item.plot || '',
      posterUrl: item.posterUrl || '',
      seasonEpisodes: Array.isArray(item.seasonEpisodes) ? item.seasonEpisodes : null,
    });
    setImdbCandidates([]);
    setCandidateSearchError('');
  };

  const handleSearchImdbMatches = async () => {
    const queryStr = editTitle.trim();
    if (!queryStr || isSearchingCandidates) return;
    setIsSearchingCandidates(true);
    setCandidateSearchError('');
    try {
      const matches = await searchOmdbCandidates(queryStr);
      setImdbCandidates(matches);
      if (matches.length === 0) {
        setCandidateSearchError('No IMDb matches found for that title.');
      }
    } catch {
      setCandidateSearchError('Could not reach OMDb right now.');
    } finally {
      setIsSearchingCandidates(false);
    }
  };

  const handleSelectCandidate = async (candidate) => {
    setIsSearchingCandidates(true);
    setCandidateSearchError('');
    try {
      const full = await fetchOmdbById(candidate.imdbId, {
        fallbackMediaType: candidate.mediaType,
      });
      if (full) {
        const nextType = full.mediaType || candidate.mediaType;
        const seasonEpisodes =
          nextType === 'Show' && full.imdbId
            ? await fetchOmdbSeasonEpisodeCounts(full.imdbId).catch(() => null)
            : null;
        if (full.matchedTitle) setEditTitle(full.matchedTitle);
        if (full.mediaType) setEditMediaType(full.mediaType);
        setEditOmdbMeta({
          imdbId: full.imdbId || '',
          imdbRating: full.imdbRating ?? null,
          releaseYear: full.releaseYear || '',
          releaseDate: full.releaseDate || '',
          genre: full.genre || '',
          plot: full.plot || '',
          posterUrl: full.posterUrl || '',
          seasonEpisodes: Array.isArray(seasonEpisodes) ? seasonEpisodes : null,
        });
        setImdbCandidates([]);
      }
    } finally {
      setIsSearchingCandidates(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem || !editTitle.trim()) return;
    const prevStatus = normalizeWatchStatus(editingItem);
    const nextWatchedAt =
      editStatus === 'Watched'
        ? prevStatus === 'Watched' && editingItem.watchedAt
          ? editingItem.watchedAt
          : Date.now()
        : null;

    let metaToSave = editOmdbMeta;
    const titleChanged = editTitle.trim().toLowerCase() !== String(editingItem.title || '').trim().toLowerCase();
    if (editMediaType === 'Book' && titleChanged && !metaToSave?.posterUrl) {
      const bookMeta = await fetchBookMetadata(editTitle.trim(), editAuthor.trim());
      if (bookMeta) {
        metaToSave = {
          imdbId: '',
          imdbRating: null,
          releaseYear: bookMeta.releaseYear || '',
          releaseDate: '',
          genre: bookMeta.genre || '',
          plot: bookMeta.plot || '',
          posterUrl: bookMeta.posterUrl || '',
        };
      }
    } else if (editMediaType !== 'Book' && !metaToSave?.imdbId && titleChanged) {
      try {
        const fetched = await fetchOmdbMetadata({
          title: editTitle.trim(),
          mediaType: editMediaType,
          url: editUrl.trim(),
        });
        if (fetched) {
          metaToSave = {
            imdbId: fetched.imdbId || '',
            imdbRating: fetched.imdbRating ?? null,
            releaseYear: fetched.releaseYear || '',
            releaseDate: fetched.releaseDate || '',
            genre: fetched.genre || '',
            plot: fetched.plot || '',
            posterUrl: fetched.posterUrl || '',
          };
        }
      } catch {
        // Keep existing metadata
      }
    }

    const isShow = editMediaType === 'Show';
    let seasonCountsToSave = isShow ? normalizeSeasonEpisodes(metaToSave?.seasonEpisodes) : null;
    if (isShow && !seasonCountsToSave && metaToSave?.imdbId) {
      seasonCountsToSave = await fetchOmdbSeasonEpisodeCounts(metaToSave.imdbId).catch(() => null);
    }
    const rawSeason = isShow ? clampSeason(editSeason) : null;
    const rawEpisode = rawSeason ? clampEpisode(editEpisode) ?? 0 : null;
    const clampedProgress =
      isShow && rawSeason
        ? clampProgressToSeasonEpisodes(
            { season: rawSeason, episode: rawEpisode },
            seasonCountsToSave
          )
        : null;
    const savedSeason = clampedProgress ? clampedProgress.season : rawSeason;
    const savedEpisode = clampedProgress ? clampedProgress.episode : rawEpisode;
    // Once a show has real season/episode numbers, the old "S2 E4" text is redundant.
    const savedProgress =
      isShow && savedSeason && getEpisodeProgress({ progress: editProgress })
        ? ''
        : editProgress.trim();

    await updateDoc(doc(db, 'watchlist', editingItem.id), {
      title: editTitle.trim(),
      mediaType: normalizeMediaType({ mediaType: editMediaType }),
      author: editMediaType === 'Book' ? editAuthor.trim() : '',
      status: WATCH_STATUSES.includes(editStatus) ? editStatus : 'To Watch',
      platform: editPlatform.trim(),
      progress: savedProgress,
      season: savedSeason,
      episode: savedEpisode,
      ...(isShow && Array.isArray(seasonCountsToSave) ? { seasonEpisodes: seasonCountsToSave } : {}),
      notes: editNotes.trim(),
      url: editUrl.trim(),
      ...ratingFieldsFromStars(editRating),
      imdbId: metaToSave?.imdbId || '',
      imdbRating: metaToSave?.imdbRating ?? null,
      releaseYear: metaToSave?.releaseYear || '',
      releaseDate: metaToSave?.releaseDate || '',
      genre: metaToSave?.genre || '',
      plot: metaToSave?.plot || '',
      posterUrl: metaToSave?.posterUrl || '',
      watchedAt: nextWatchedAt,
    });
    setEditingItem(null);
  };

  const isFiltered =
    Boolean(searchQuery.trim()) ||
    statusFilter !== DEFAULT_STATUS_FILTER ||
    platformFilter !== 'all';

  const renderItemCard = (item) => {
    const status = normalizeWatchStatus(item);
    const isWatched = status === 'Watched';
    const isWatching = status === 'Watching';
    const isExpanded = Boolean(expandedIds[item.id]);
    const safeHref = normalizeWatchlistUrl(item.url);
    const imdbHref = item.imdbId ? `https://www.imdb.com/title/${item.imdbId}/` : '';
    const rating = getUserStars(item);
    const showImdbRating = hasValidImdbRating(item.imdbRating);
    const isSyncingItem = Boolean(syncingItemIds[item.id]);
    const isArchived = isArchivedWatchItem(item);
    const isShowItem = normalizeMediaType(item) === 'Show';
    const isBookItem = normalizeMediaType(item) === 'Book';
    const currentEp = isShowItem ? getEpisodeProgress(item) : null;
    const currentSeasonMax =
      isShowItem && currentEp ? getSeasonMaxEpisodes(item, currentEp.season) : null;
    const episodeLabel = isShowItem ? formatEpisodeProgress(currentEp, currentSeasonMax) : '';
    // Hide old "S2 E4" text when it's already shown as the episode badge.
    const progressText = episodeLabel && getEpisodeProgress({ progress: item.progress }) ? '' : item.progress;
    const releaseInfo = getReleaseInfo(item);
    const hasNoAiredEpisodes =
      releaseInfo.unreleased ||
      (Array.isArray(item.seasonEpisodes) && item.seasonEpisodes.length === 0);
    const nextEp = isShowItem && !hasNoAiredEpisodes ? getNextEpisodeProgress(item) : null;
    const nextEpSeasonMax =
      isShowItem && nextEp ? getSeasonMaxEpisodes(item, nextEp.season) : null;
    const tasteMatch =
      !isWatched && !isArchived && !releaseInfo.unreleased ? predictTasteMatch(item, tasteProfile) : null;

    return (
      <div
        key={item.id}
        onClick={() => toggleExpandCard(item.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleExpandCard(item.id);
          }
        }}
        aria-expanded={isExpanded}
        className={`hover-lift bg-paper border rounded-xl p-3 mb-2.5 shadow-2xs cursor-pointer transition select-none ${
          isWatching
            ? 'border-violet/40 ring-1 ring-violet/15'
            : isExpanded
              ? 'border-violet/45'
              : 'border-line hover:border-violet/35'
        } ${isWatched ? 'opacity-65 bg-mist/40' : ''}`}
      >
        <div className="flex items-start gap-3 min-h-[116px]">
          <PosterThumb
            posterUrl={item.posterUrl}
            title={item.title}
            mediaType={normalizeMediaType(item)}
            className="w-[77px] h-[116px] flex-none"
          />

          <div className="min-w-0 flex-1 min-h-[116px] flex flex-col justify-between gap-2 py-0.5">
            {/* Top section: Full-width Title (clamped to 2 lines) + single-line IMDb/Genre */}
            <div className="min-w-0">
              <div className="flex items-start gap-2 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleWatched(item);
                  }}
                  aria-label={isWatched ? `Mark ${item.title} unwatched` : `Mark ${item.title} watched`}
                  title={isWatched ? 'Mark unwatched' : 'Mark watched'}
                  className={`mt-0.5 w-[18px] h-[18px] rounded-md border-2 flex items-center justify-center flex-none transition active:scale-90 cursor-pointer ${
                    isWatched
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-line hover:border-violet'
                  }`}
                >
                  {isWatched && <span className="text-[10px] font-bold">✓</span>}
                </button>

                <div className="min-w-0 flex-1 flex items-start gap-1">
                  <span
                    title={item.title}
                    className={`text-sm font-semibold leading-snug line-clamp-2 ${
                      isWatched ? 'line-through text-ink-faint' : 'text-ink'
                    }`}
                  >
                    {item.title}
                  </span>
                  {safeHref && (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open link for ${item.title}`}
                      title="Open saved link"
                      className="inline-flex items-center text-violet hover:underline p-0.5 flex-none mt-0.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Single-line Author + Year + IMDb rating + Genre */}
              {(item.author || item.releaseYear || showImdbRating || item.genre) && (
                <div className="flex items-center gap-1.5 mt-1.5 min-w-0 flex-wrap">
                  {item.author && (
                    <span className="text-[11px] font-semibold text-ink-soft truncate max-w-[160px]">
                      by {item.author}
                    </span>
                  )}
                  {item.releaseYear && (
                    <span className="font-mono text-[11px] text-ink-faint flex-none">
                      ({item.releaseYear})
                    </span>
                  )}
                  {showImdbRating &&
                    (imdbHref ? (
                      <a
                        href={imdbHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Open on IMDb"
                        className="inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark hover:brightness-95 transition flex-none"
                      >
                        <span>IMDb</span>
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>{Number(item.imdbRating).toFixed(1)}</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark flex-none">
                        <span>IMDb</span>
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>{Number(item.imdbRating).toFixed(1)}</span>
                      </span>
                    ))}
                  {item.genre && (
                    <span
                      title={item.genre}
                      className="text-[11px] text-ink-soft font-medium truncate min-w-0 flex-1"
                    >
                      {item.genre}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Bottom row: badges on the left; they wrap, and the buttons drop to their own line when the column is narrow */}
            <div className="flex flex-wrap items-center justify-end gap-x-1.5 gap-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1 min-w-0 mr-auto">
                {isWatching && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-soft px-2 py-0.5 text-[10px] font-bold text-violet flex-none">
                    <Play className="w-2.5 h-2.5 fill-current" />
                    Watching
                  </span>
                )}
                {item.platform && (
                  <span className="rounded-md bg-mist border border-line/80 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-soft truncate">
                    {item.platform}
                  </span>
                )}
                {episodeLabel && (
                  <span
                    className="rounded-md bg-violet-soft/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet flex-none"
                    title="Last episode watched"
                  >
                    {episodeLabel}
                  </span>
                )}
                {progressText && (
                  <span className="rounded-md bg-violet-soft/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet flex-none">
                    {progressText}
                  </span>
                )}
                {releaseInfo.unreleased && !isWatched && (
                  <span
                    className="rounded-md bg-teal/10 border border-teal/30 px-1.5 py-0.5 text-[10px] font-bold text-teal flex-none"
                    title="Not released yet, so it's left out of Tonight's pick"
                  >
                    {releaseInfo.date ? `Out ${formatShortDate(releaseInfo.date)}` : 'Coming soon'}
                  </span>
                )}
                {tasteMatch && (
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold flex-none ${
                      tasteMatch.predicted >= 7
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        : 'bg-mist border border-line/80 text-ink-faint'
                    }`}
                    title={`Predicted for you: ${tasteMatch.predicted}/10 = ${
                      tasteMatch.imdbRating !== null ? '½ × ' : ''
                    }your ${
                      tasteMatch.usedOverallAverage ? 'overall average' : 'genre rating'
                    } ${tasteMatch.genreScore}${
                      tasteMatch.imdbRating !== null ? ` + ½ × IMDb ${tasteMatch.imdbRating}` : ' (no IMDb rating)'
                    }`}
                  >
                    <span aria-hidden="true">♥</span>
                    {tasteMatch.predicted.toFixed(1)}
                  </span>
                )}
                {rating > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-md bg-mist border border-line/80 px-1.5 py-0.5 text-[10px] font-bold text-ink-soft flex-none"
                    aria-label={`Your rating: ${rating} out of 5`}
                    title="Your rating"
                  >
                    <Star className="w-2.5 h-2.5 fill-current text-amber" />
                    <span>{rating}/5</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-0.5 flex-none ml-auto">
                {isShowItem && !isWatched && !isArchived && !hasNoAiredEpisodes && (
                  <button
                    type="button"
                    disabled={!nextEp}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (nextEp) handleNextEpisode(item);
                    }}
                    aria-label={
                      nextEp
                        ? `Log next episode of ${item.title}`
                        : `All aired episodes of ${item.title} watched`
                    }
                    title={
                      nextEp
                        ? currentEp && nextEp.season > currentEp.season
                          ? `Start Season ${nextEp.season} (${formatEpisodeProgress(nextEp, nextEpSeasonMax)})`
                          : `Watched next episode (${formatEpisodeProgress(nextEp, nextEpSeasonMax)})`
                        : 'Caught up on all aired episodes'
                    }
                    className={`inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg text-[10.5px] font-bold transition ${
                      nextEp
                        ? 'text-ink-faint hover:bg-violet-soft hover:text-violet active:scale-90 cursor-pointer'
                        : 'text-ink-faint/40 cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-3 h-3" />
                    <span>Ep</span>
                  </button>
                )}
                {!isWatched && !isArchived && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleWatching(item);
                    }}
                    aria-label={
                      isWatching
                        ? `Move ${item.title} back to ${isBookItem ? 'To Read' : 'To Watch'}`
                        : `Mark ${item.title} currently ${isBookItem ? 'reading' : 'watching'}`
                    }
                    title={
                      isWatching
                        ? isBookItem
                          ? 'Pause reading'
                          : 'Pause watching'
                        : isBookItem
                          ? 'Mark currently reading'
                          : 'Mark currently watching'
                    }
                    className={`p-1.5 rounded-lg text-xs transition active:scale-90 cursor-pointer ${
                      isWatching
                        ? 'bg-violet text-white'
                        : 'text-ink-faint hover:bg-violet-soft hover:text-violet'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(item);
                  }}
                  aria-label={`Edit ${item.title}`}
                  title="Edit details or change IMDb match"
                  className="p-1.5 rounded-lg text-ink-faint hover:bg-mist hover:text-ink transition active:scale-90 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteItem(item);
                  }}
                  className="text-xs text-coral font-bold px-1.5 py-1 rounded-lg hover:bg-coral-soft/60 transition cursor-pointer"
                  aria-label={`Delete ${item.title}`}
                  title="Remove"
                >
                  ✕
                </button>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-ink-faint ml-0.5 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-violet' : ''
                  }`}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Click-to-view Description & Notes Drawer */}
        {isExpanded && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-3 pt-2.5 border-t border-line/70 text-xs text-ink-soft select-text cursor-default"
          >
            {item.plot ? (
              <p className="leading-relaxed text-ink m-0">{item.plot}</p>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="italic text-ink-faint">
                  No IMDb description saved for this title yet.
                </span>
                <button
                  type="button"
                  onClick={() => handleSyncSingleItem(item)}
                  disabled={isSyncingItem}
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-soft px-2.5 py-1 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncingItem ? 'animate-spin' : ''}`} />
                  <span>{isSyncingItem ? 'Fetching...' : 'Fetch IMDb info'}</span>
                </button>
              </div>
            )}

            {item.notes && (
              <p className="mt-2 rounded-lg bg-mist/70 border border-line/60 px-2.5 py-1.5 text-[11.5px] text-ink-soft m-0">
                <span className="font-semibold text-ink">Note:</span> {item.notes}
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {imdbHref && (
                  <a
                    href={imdbHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-dark hover:underline"
                  >
                    <span>View on IMDb</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {safeHref && (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet hover:underline"
                  >
                    <span>{isInstagramUrl(safeHref) ? 'Open Instagram' : 'Open link'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => openEditModal(item)}
                className="text-[11px] font-semibold text-ink-soft hover:text-violet transition cursor-pointer"
              >
                Edit / Change IMDb match
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const watchedMoviesCount = useMemo(
    () =>
      activeItems.filter(
        (i) => normalizeMediaType(i) === 'Movie' && normalizeWatchStatus(i) === 'Watched'
      ).length,
    [activeItems]
  );

  const watchedShowsCount = useMemo(
    () =>
      activeItems.filter(
        (i) => normalizeMediaType(i) === 'Show' && normalizeWatchStatus(i) === 'Watched'
      ).length,
    [activeItems]
  );

  const watchedBooksCount = useMemo(
    () =>
      activeItems.filter(
        (i) => normalizeMediaType(i) === 'Book' && normalizeWatchStatus(i) === 'Watched'
      ).length,
    [activeItems]
  );

  return (
    <div className="w-full max-w-[840px] mx-auto">
      <div className="board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3.5 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line">
          <div className="flex items-center gap-3.5">
            <span className="p-2.5 bg-violet-soft rounded-2xl border border-violet/20 text-violet flex items-center justify-center">
              <Clapperboard className="w-6 h-6" strokeWidth={2.1} />
            </span>
            <div>
              <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0">
                Movies & Shows
              </h2>
              <p className="text-xs text-ink-faint font-mono mt-0.5">
                {stats.total === 0
                  ? 'Auto-fetches IMDb rating, poster, genre & plot'
                  : `${stats.toWatch} to watch · ${stats.watching} watching · ${stats.watched} watched`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {unsyncedItems.length > 0 && (
              <button
                type="button"
                onClick={handleSyncMissingImdb}
                disabled={isSyncingAll}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-soft border border-amber/35 px-3 py-2 text-xs font-semibold text-amber-dark hover:bg-amber hover:text-white transition active:scale-95 disabled:opacity-55 cursor-pointer"
                title="Fetch IMDb rating, poster, genre & plot for items missing metadata"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAll ? 'animate-spin' : ''}`} />
                <span>
                  {isSyncingAll ? 'Syncing IMDb...' : `Sync IMDb (${unsyncedItems.length})`}
                </span>
              </button>
            )}

            {stats.watched > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleDownloadForGemini}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-paper border border-line px-3 py-2 text-xs font-semibold text-ink-soft hover:border-violet/40 hover:text-ink transition active:scale-95 cursor-pointer"
                  title="Download completed Books, Movies & Shows with ratings as .md for Gemini"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export for Gemini</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyForGemini}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-paper border border-line px-3 py-2 text-xs font-semibold text-ink-soft hover:border-violet/40 hover:text-ink transition active:scale-95 cursor-pointer"
                  title="Copy completed Books, Movies & Shows with ratings to paste into Gemini"
                >
                  {copiedForGemini ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedForGemini ? 'Copied!' : 'Copy'}</span>
                </button>
              </>
            )}

            {stats.toWatch + stats.watching > 0 && (
              <button
                type="button"
                onClick={handlePickTonight}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-soft border border-violet/25 px-3.5 py-2 text-xs font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 cursor-pointer"
                title="Randomly pick something unwatched"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Pick for Tonight</span>
              </button>
            )}
          </div>
        </div>

        {/* New / returning season banner */}
        {(seasonAlerts.live.length > 0 || seasonAlerts.upcoming.length > 0 || episodeNotices.length > 0) && (
          <div className="mb-6 rounded-2xl border border-teal/30 bg-teal/10 p-3.5 sm:p-4 flex flex-col gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest font-bold text-teal flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5" /> Returning seasons
            </span>
            {seasonAlerts.live.map((item) => {
              const key = getSeasonAlertKey(item, 'live');
              return (
                <div key={key} className="flex items-center justify-between gap-2 text-sm text-ink">
                  <span className="min-w-0">
                    <span className="font-semibold">{item.title}</span>: Season {item.knownSeasons} is out.
                    <span className="text-ink-soft"> Moved back to To Watch.</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => dismissSeasonAlert(key)}
                    aria-label={`Dismiss alert for ${item.title}`}
                    className="flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
            {episodeNotices.map((n) => (
              <div key={n.key} className="flex items-center justify-between gap-2 text-sm text-ink">
                <span className="min-w-0">{n.message}</span>
                <button
                  type="button"
                  onClick={() => dismissSeasonAlert(n.key)}
                  aria-label="Dismiss episode reminder"
                  className="flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ))}
            {seasonAlerts.upcoming.map((item) => {
              const key = getSeasonAlertKey(item, 'upcoming');
              return (
                <div key={key} className="flex items-center justify-between gap-2 text-sm text-ink">
                  <span className="min-w-0">
                    <span className="font-semibold">{item.title}</span>: Season {item.upcomingSeason}{' '}
                    <span className="text-ink-soft">{formatPremiere(item.upcomingSeasonDate)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => dismissSeasonAlert(key)}
                    aria-label={`Dismiss alert for ${item.title}`}
                    className="flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Random Tonight Pick Spotlight */}
        {tonightPick && normalizeWatchStatus(tonightPick) !== 'Watched' && (
          <div className="mb-6 rounded-2xl border border-violet/30 bg-violet-soft/45 p-3.5 sm:p-4 flex items-stretch gap-3.5 sm:gap-4">
            <PosterThumb
              posterUrl={tonightPick.posterUrl}
              title={tonightPick.title}
              mediaType={normalizeMediaType(tonightPick)}
              className="w-24 sm:w-32 min-h-[144px] sm:min-h-[168px] self-stretch"
            />

            <div className="min-w-0 flex-1 flex flex-col justify-center py-0.5">
              {/* Top row: Label + Title on left, Action buttons on right */}
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest font-bold text-violet block">
                    Tonight&apos;s Pick · {normalizeMediaType(tonightPick)}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-[17px] text-ink leading-snug mt-0.5 m-0">
                    {tonightPick.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 flex-none">
                  <button
                    type="button"
                    onClick={handlePickTonight}
                    className="rounded-xl bg-paper border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition active:scale-95 cursor-pointer"
                  >
                    Spin again
                  </button>
                  {normalizeWatchStatus(tonightPick) !== 'Watching' && (
                    <button
                      type="button"
                      onClick={() => handleToggleWatching(tonightPick)}
                      className="rounded-xl bg-violet px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 cursor-pointer"
                    >
                      Start watching
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTonightPickId(null)}
                    aria-label="Dismiss tonight's pick"
                    className="w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Badges & Genre */}
              <div className="flex items-center gap-2 flex-wrap mt-2">
                {tonightPick.releaseYear && (
                  <span className="font-mono text-xs text-ink-faint">
                    ({tonightPick.releaseYear})
                  </span>
                )}
                {hasValidImdbRating(tonightPick.imdbRating) && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-dark">
                    IMDb ★ {Number(tonightPick.imdbRating).toFixed(1)}
                  </span>
                )}
                {tonightPick.platform && (
                  <span className="rounded-md bg-paper border border-line px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                    {tonightPick.platform}
                  </span>
                )}
                {tonightPick.genre && (
                  <span className="text-xs text-ink-soft font-medium">
                    · {tonightPick.genre}
                  </span>
                )}
              </div>

              {/* Full-width description extending below the buttons */}
              {tonightPick.plot && (
                <p className="text-xs sm:text-[13px] text-ink-soft mt-2 leading-relaxed m-0">
                  {tonightPick.plot}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Quick Add Form */}
        <form
          onSubmit={handleAddWatchItem}
          className="bg-mist/60 border border-line rounded-2xl p-4 sm:p-5 mb-6 flex flex-col gap-3"
        >
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder={
                mediaType === 'Book'
                  ? 'Book title (e.g. Atomic Habits)...'
                  : 'Movie/show title or IMDb ID (e.g. tt3896198)...'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={300}
              className="min-w-0 flex-[2_1_220px] bg-paper border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              required
            />
            {mediaType === 'Book' && (
              <input
                type="text"
                placeholder="Author (Optional)"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={200}
                className="min-w-0 flex-[1_1_150px] bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
              />
            )}
            <select
              value={mediaType}
              onChange={(e) => {
                const nextType = e.target.value;
                setMediaType(nextType);
                setActiveMediaTab(nextType);
              }}
              aria-label="Media type"
              className="min-w-0 shrink-0 bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink font-semibold focus:outline-none focus:border-violet transition"
            >
              <option value="Movie">🎬 Movie</option>
              <option value="Show">📺 TV Show</option>
              <option value="Book">📚 Book</option>
            </select>
            <input
              type="text"
              list="watchlist-platforms"
              placeholder={
                mediaType === 'Book' ? 'Format (e.g. Kindle, Paperback)' : 'Platform (e.g. Netflix)'
              }
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              maxLength={100}
              className="min-w-0 flex-[1_1_160px] bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
            />
            <datalist id="watchlist-platforms">
              {platformAutocompleteOptions.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <button
              type="submit"
              disabled={isAdding}
              className="px-6 py-3 bg-violet text-white font-semibold text-sm rounded-xl hover:brightness-105 transition active:scale-95 shrink-0 disabled:opacity-60 cursor-pointer"
            >
              {isAdding ? 'Adding...' : 'Add'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowMoreFields((prev) => !prev)}
              className="text-xs font-semibold text-ink-soft hover:text-violet transition cursor-pointer"
            >
              {showMoreFields ? '− Hide notes & link' : '+ Add note, recommendation, or IMDb link'}
            </button>
            <span className="text-[11px] text-ink-faint">
              Click any saved card to view its plot description
            </span>
          </div>

          {showMoreFields && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <input
                type="text"
                placeholder="Note (e.g. Recommended by Rahul)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={1000}
                className="min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition"
              />
              <input
                type="text"
                placeholder="Link or IMDb URL (Optional, e.g. imdb.com/title/tt...)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                maxLength={2048}
                className="min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition"
              />
            </div>
          )}
        </form>

        {/* Search, Filters & Sort */}
        {watchlist.length > 0 && (
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex items-center gap-2 flex-1 rounded-2xl border border-line bg-mist/45 px-3 py-1.5">
                <span className="px-1 text-ink-faint" aria-hidden="true">
                  ⌕
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, genre, platform, or notes..."
                  aria-label="Search watchlist"
                  className="min-w-0 flex-1 bg-transparent px-1 py-1 text-sm text-ink outline-none placeholder:text-ink-faint"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {availablePlatforms.length > 1 && (
                  <select
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value)}
                    aria-label="Filter by streaming platform"
                    className="rounded-2xl border border-line bg-mist/45 px-3.5 py-2 text-xs font-semibold text-ink-soft focus:border-violet focus:outline-none"
                  >
                    <option value="all">All platforms</option>
                    {availablePlatforms.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort watchlist"
                  className="rounded-2xl border border-line bg-mist/45 px-3.5 py-2 text-xs font-semibold text-ink-soft focus:border-violet focus:outline-none"
                >
                  <option value={WATCHLIST_SORT_OPTIONS.DEFAULT}>Sort: Recently added</option>
                  <option value={WATCHLIST_SORT_OPTIONS.IMDB_HIGH}>Sort: Highest IMDb ★</option>
                  {tasteProfile.ready && (
                    <option value={WATCHLIST_SORT_OPTIONS.TASTE_MATCH}>Sort: Best match for you</option>
                  )}
                </select>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter watchlist by status"
            >
              {STATUS_FILTER_TABS.map((tab) => {
                const isActive = statusFilter === tab.id;
                const count =
                  tab.id === 'all'
                    ? stats.total
                    : tab.id === 'unwatched'
                      ? stats.toWatch + stats.watching
                      : tab.id === 'To Watch'
                      ? stats.toWatch
                      : tab.id === 'Watching'
                        ? stats.watching
                        : stats.watched;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    aria-pressed={isActive}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 cursor-pointer ${
                      isActive
                        ? 'bg-violet text-white border-violet shadow-2xs'
                        : 'bg-mist/70 text-ink-soft border-line hover:text-ink'
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}

              {isFiltered && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter(DEFAULT_STATUS_FILTER);
                    setPlatformFilter('all');
                  }}
                  className="ml-auto text-xs font-semibold text-ink-faint hover:text-ink transition cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>

            {tasteProfile.ready ? (
              tasteProfile.topGenres.length > 0 && (
                <p className="text-[11px] text-ink-faint m-0">
                  Your top genres: <span className="font-semibold text-ink-soft">{tasteProfile.topGenres.join(', ')}</span>{' '}
                  (from {tasteProfile.ratedCount} rating{tasteProfile.ratedCount === 1 ? '' : 's'}). ♥ = your predicted
                  score out of 10.
                </p>
              )
            ) : (
              <p className="text-[11px] text-ink-faint m-0">
                Tick a title as watched and rate it to get predicted scores based on your favourite genres.
              </p>
            )}
          </div>
        )}

        {/* Gliding Pill Switcher: Movies / Shows / Books */}
        <div
          role="tablist"
          aria-label="Watchlist category"
          className="relative grid grid-cols-3 rounded-2xl bg-mist border border-line p-1 mb-5 select-none"
        >
          <div
            aria-hidden="true"
            className="absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-xl bg-violet shadow-sm transition-transform duration-300 ease-out"
            style={{
              transform: `translateX(${
                activeMediaTab === 'Show' ? 100 : activeMediaTab === 'Book' ? 200 : 0
              }%)`,
            }}
          />
          {[
            { id: 'Movie', label: 'Movies', count: movies.length, Icon: Film },
            { id: 'Show', label: 'Shows', count: shows.length, Icon: Tv },
            { id: 'Book', label: 'Books', count: books.length, Icon: BookOpen },
          ].map(({ id, label, count, Icon }) => {
            const active = activeMediaTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveMediaTab(id);
                  setMediaType(id);
                }}
                className={`relative z-10 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer ${
                  active ? 'text-white' : 'text-ink-soft hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none ${
                    active ? 'bg-white/20 text-white' : 'bg-paper border border-line text-ink-soft'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Category Panel */}
        {(() => {
          const activeList =
            activeMediaTab === 'Show' ? shows : activeMediaTab === 'Book' ? books : movies;
          const activeLabel =
            activeMediaTab === 'Show'
              ? 'TV Shows'
              : activeMediaTab === 'Book'
                ? 'Books to Read'
                : 'Movies';
          const ActiveIcon =
            activeMediaTab === 'Show' ? Tv : activeMediaTab === 'Book' ? BookOpen : Film;
          const watchedCountForTab =
            activeMediaTab === 'Show'
              ? watchedShowsCount
              : activeMediaTab === 'Book'
                ? watchedBooksCount
                : watchedMoviesCount;
          const emptyMsg = isFiltered
            ? `No ${activeLabel.toLowerCase()} match this filter.`
            : watchedCountForTab > 0 || archivedItems.some((i) => normalizeMediaType(i) === activeMediaTab)
              ? `All caught up! Completed ${activeLabel.toLowerCase()} are under the Watched tab.`
              : `No ${activeLabel.toLowerCase()} saved yet.`;

          return (
            <div className="bg-mist/30 border border-line rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                  <ActiveIcon
                    className={`w-4 h-4 ${
                      activeMediaTab === 'Show'
                        ? 'text-teal'
                        : activeMediaTab === 'Book'
                          ? 'text-amber-dark'
                          : 'text-violet'
                    }`}
                    strokeWidth={2.2}
                  />
                  <h3 className="font-bold text-sm text-ink m-0">{activeLabel}</h3>
                  <span className="rounded-full bg-mist border border-line px-2 py-0.5 font-mono text-[11px] font-bold text-ink-soft">
                    {activeList.length}
                  </span>
                </div>
              </div>

              {activeList.length === 0 ? (
                <p className="text-xs text-ink-faint py-8 text-center">{emptyMsg}</p>
              ) : (
                activeList.map(renderItemCard)
              )}
            </div>
          );
        })()}
      </div>

      {/* Rate-after-watching prompt */}
      <ModalShell
        isOpen={Boolean(ratingPromptItem)}
        onClose={() => setRatingPromptId(null)}
        ariaLabel="Rate this title"
        maxWidthClass="max-w-sm"
      >
        {ratingPromptItem && (
          <div className="text-center">
            <h3 className="font-display font-bold text-lg text-ink m-0">How was it?</h3>
            <p className="text-sm text-ink-soft mt-1 mb-4 line-clamp-2">{ratingPromptItem.title}</p>
            <div className="flex items-center justify-center gap-1.5" role="group" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= getUserStars(ratingPromptItem);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleSaveWatchRating(ratingPromptItem, star)}
                    aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                    className={`p-2 rounded-xl border transition active:scale-90 cursor-pointer ${
                      active
                        ? 'bg-amber-soft border-amber/40 text-amber-dark'
                        : 'bg-mist border-line text-ink-faint hover:text-amber-dark hover:border-amber/40'
                    }`}
                  >
                    <Star className={`w-6 h-6 ${active ? 'fill-current' : ''}`} />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setRatingPromptId(null)}
              className="mt-4 text-xs font-semibold text-ink-faint hover:text-ink cursor-pointer"
            >
              Skip for now
            </button>
          </div>
        )}
      </ModalShell>

      {/* Edit Watchlist Item & IMDb Match Modal */}
      <ModalShell
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        ariaLabel="Edit watchlist item"
        maxWidthClass="max-w-md"
      >
        {editingItem && (
          <>
            <h3 className="font-display font-bold text-lg mb-1 text-ink">
              Edit {editMediaType === 'Show' ? 'TV Show' : editMediaType === 'Book' ? 'Book' : 'Movie'}
            </h3>

            {/* Current IMDb Metadata Preview */}
            {editOmdbMeta && (editOmdbMeta.imdbId || editOmdbMeta.posterUrl || editOmdbMeta.plot) && (
              <div className="mt-3 rounded-2xl border border-line bg-mist/45 p-3 flex items-start gap-3">
                <PosterThumb
                  posterUrl={editOmdbMeta.posterUrl}
                  title={editTitle}
                  mediaType={editMediaType}
                  className="w-14 min-h-[82px] self-stretch"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {hasValidImdbRating(editOmdbMeta.imdbRating) && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark">
                        IMDb ★ {Number(editOmdbMeta.imdbRating).toFixed(1)}
                      </span>
                    )}
                    {editOmdbMeta.releaseYear && (
                      <span className="font-mono text-[11px] text-ink-faint">
                        {editOmdbMeta.releaseYear}
                      </span>
                    )}
                    {editOmdbMeta.genre && (
                      <span className="text-[11px] text-ink-soft font-medium truncate">
                        · {editOmdbMeta.genre}
                      </span>
                    )}
                  </div>
                  {editOmdbMeta.plot && (
                    <p className="text-[11.5px] text-ink-soft mt-1 line-clamp-3 m-0">
                      {editOmdbMeta.plot}
                    </p>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3.5 mt-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint">
                    Title
                  </label>
                  <button
                    type="button"
                    onClick={handleSearchImdbMatches}
                    disabled={isSearchingCandidates || !editTitle.trim()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    <Search className="w-3 h-3" />
                    <span>{isSearchingCandidates ? 'Searching IMDb...' : 'Search IMDb matches'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Title or IMDb ID (tt...)"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  maxLength={300}
                  className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  required
                />

                {candidateSearchError && (
                  <p className="text-xs text-coral mt-1.5 m-0">{candidateSearchError}</p>
                )}

                {imdbCandidates.length > 0 && (
                  <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-line bg-mist/60 p-1.5 flex flex-col gap-1">
                    {imdbCandidates.map((cand) => (
                      <button
                        key={cand.imdbId}
                        type="button"
                        onClick={() => handleSelectCandidate(cand)}
                        className="w-full text-left rounded-lg bg-paper hover:bg-violet-soft/50 border border-line/60 p-2 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <PosterThumb
                          posterUrl={cand.posterUrl}
                          title={cand.title}
                          mediaType={cand.mediaType}
                          className="w-8 h-11"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-ink truncate">
                            {cand.title}
                          </div>
                          <div className="text-[10.5px] font-mono text-ink-faint">
                            {cand.mediaType === 'Show' ? 'TV Show' : 'Movie'}
                            {cand.year ? ` · ${cand.year}` : ''} · {cand.imdbId}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Type
                  </label>
                  <select
                    value={editMediaType}
                    onChange={(e) => setEditMediaType(e.target.value)}
                    className="w-full bg-mist border border-line rounded-xl px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-violet"
                  >
                    {MEDIA_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t === 'Show' ? 'TV Show' : t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-mist border border-line rounded-xl px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-violet"
                  >
                    {WATCH_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {getWatchStatusLabel(s, editMediaType)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {editMediaType === 'Book' && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. James Clear"
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    maxLength={200}
                    className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Platform
                  </label>
                  <input
                    type="text"
                    list="watchlist-platforms"
                    placeholder="e.g. Netflix, Prime Video"
                    value={editPlatform}
                    onChange={(e) => setEditPlatform(e.target.value)}
                    maxLength={100}
                    className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  />
                </div>

                {editMediaType === 'Show' ? (
                  (() => {
                    const knownCounts = normalizeSeasonEpisodes(editOmdbMeta?.seasonEpisodes);
                    const maxKnownSeason =
                      knownCounts && knownCounts.length > 0 ? knownCounts.length : MAX_SEASON;
                    const parsedEditSeason = clampSeason(editSeason);
                    const maxKnownEpisode =
                      knownCounts && knownCounts.length > 0 && parsedEditSeason
                        ? knownCounts[parsedEditSeason - 1] || MAX_EPISODE
                        : MAX_EPISODE;
                    return (
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                          Last watched
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={maxKnownSeason}
                            placeholder="Season"
                            aria-label="Season"
                            value={editSeason}
                            onChange={(e) => setEditSeason(e.target.value)}
                            className="w-0 flex-1 bg-mist border border-line rounded-xl px-2.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                          />
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={maxKnownEpisode}
                            placeholder="Ep"
                            aria-label="Episode"
                            value={editEpisode}
                            onChange={(e) => setEditEpisode(e.target.value)}
                            className="w-0 flex-1 bg-mist border border-line rounded-xl px-2.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = getNextSeasonProgress({
                                season: editSeason,
                                episode: editEpisode,
                                seasonEpisodes: knownCounts,
                              });
                              setEditSeason(String(next.season));
                              setEditEpisode(String(next.episode));
                            }}
                            title="Start next season"
                            className="flex-none rounded-xl bg-violet-soft px-2.5 py-2.5 text-[11px] font-bold text-violet hover:bg-violet hover:text-white transition cursor-pointer"
                          >
                            +S
                          </button>
                        </div>
                        {knownCounts && knownCounts.length > 0 && (
                          <p className="text-[10.5px] font-mono text-ink-faint mt-1 m-0">
                            {parsedEditSeason && knownCounts[parsedEditSeason - 1]
                              ? `S${parsedEditSeason} has ${knownCounts[parsedEditSeason - 1]} eps · `
                              : ''}
                            {knownCounts.length} aired season{knownCounts.length === 1 ? '' : 's'}
                          </p>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                      Progress (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 45m in"
                      value={editProgress}
                      onChange={(e) => setEditProgress(e.target.value)}
                      maxLength={100}
                      className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= editRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEditRating((curr) => (curr === star ? 0 : star))}
                        aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                        className={`p-1.5 rounded-lg border transition active:scale-90 cursor-pointer ${
                          active
                            ? 'bg-amber-soft border-amber/40 text-amber-dark'
                            : 'bg-mist border-line text-ink-faint hover:text-ink'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${active ? 'fill-current' : ''}`} />
                      </button>
                    );
                  })}
                  {editRating > 0 && (
                    <button
                      type="button"
                      onClick={() => setEditRating(0)}
                      className="ml-1 text-xs font-semibold text-ink-faint hover:text-ink cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                  Notes / Recommended By
                </label>
                <textarea
                  rows={2}
                  placeholder="Who recommended it or thoughts..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  maxLength={1000}
                  className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet resize-y"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                  Custom Link URL
                </label>
                <input
                  type="text"
                  placeholder="Optional streaming link (e.g. netflix.com/watch/...)"
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                  maxLength={2048}
                  className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold text-ink active:scale-95 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-violet text-white rounded-xl text-sm font-semibold active:scale-95 transition cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </>
        )}
      </ModalShell>

      <ModalShell
        isOpen={Boolean(shareDraft)}
        onClose={() => !isSavingShare && setShareDraft(null)}
        ariaLabel="Save shared link to watchlist"
        maxWidthClass="max-w-md"
        cardClassName="max-h-[90vh] overflow-y-auto"
      >
        {shareDraft && (
          <>
            <div className="flex items-start justify-between gap-3 pb-3 mb-4 border-b border-line">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-soft text-violet font-bold mb-1">
                  {shareDraft.isInstagram ? 'Instagram Share' : 'Shared Link'}
                </span>
                <h3 className="font-display font-bold text-lg text-ink m-0">Save to Watchlist</h3>
              </div>
              <button
                type="button"
                onClick={() => !isSavingShare && setShareDraft(null)}
                className="w-8 h-8 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center font-bold cursor-pointer"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveShareDraft} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1.5">
                  Save As
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {MEDIA_TYPES.map((type) => {
                    const active = shareDraft.mediaType === type;
                    const Icon = type === 'Book' ? BookOpen : type === 'Show' ? Tv : Film;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() =>
                          setShareDraft((prev) => ({
                            ...prev,
                            mediaType: type,
                          }))
                        }
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'bg-violet text-white border-violet shadow-xs'
                            : 'bg-mist/60 text-ink-soft border-line hover:text-ink'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{type === 'Show' ? 'TV Show' : type}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  maxLength={300}
                  value={shareDraft.title}
                  onChange={(e) => setShareDraft((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder={
                    shareDraft.mediaType === 'Book'
                      ? 'Book title from the reel...'
                      : shareDraft.mediaType === 'Show'
                        ? 'TV show title from the reel...'
                        : 'Movie title from the reel...'
                  }
                  className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                />
              </div>

              {shareDraft.mediaType === 'Book' && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Author (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={shareDraft.author}
                    onChange={(e) => setShareDraft((prev) => ({ ...prev, author: e.target.value }))}
                    placeholder="e.g. James Clear"
                    className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    {shareDraft.mediaType === 'Book' ? 'Format / Source' : 'Platform / Source'}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    list="watchlist-platforms"
                    value={shareDraft.platform}
                    onChange={(e) => setShareDraft((prev) => ({ ...prev, platform: e.target.value }))}
                    placeholder={shareDraft.isInstagram ? 'Instagram' : 'e.g. Netflix, Kindle'}
                    className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    maxLength={1000}
                    value={shareDraft.notes}
                    onChange={(e) => setShareDraft((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Optional note..."
                    className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1">
                  Shared Link
                </label>
                <input
                  type="text"
                  maxLength={2048}
                  value={shareDraft.url}
                  onChange={(e) => setShareDraft((prev) => ({ ...prev, url: e.target.value }))}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-xs font-mono text-ink focus:outline-none focus:border-violet"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isSavingShare}
                  onClick={() => setShareDraft(null)}
                  className="flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold text-ink active:scale-95 transition cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingShare || !shareDraft.title.trim()}
                  className="flex-1 py-2.5 bg-violet text-white rounded-xl text-sm font-semibold active:scale-95 transition cursor-pointer disabled:opacity-50"
                >
                  {isSavingShare ? 'Saving...' : 'Save to Watchlist'}
                </button>
              </div>
            </form>
          </>
        )}
      </ModalShell>
    </div>
  );
}
