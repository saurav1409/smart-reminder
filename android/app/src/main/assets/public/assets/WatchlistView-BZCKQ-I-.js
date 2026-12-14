import { r as reactExports, j as jsxRuntimeExports } from "./react-vendor-CciThgMB.js";
import { o as updateDoc, j as doc, B as addDoc, k as collection, y as deleteDoc } from "./firebase-vendor-DC1CDvxu.js";
import { A as createLucideIcon, B as WATCHLIST_SORT_OPTIONS, D as splitArchivedWatchItems, E as buildTasteProfile, F as normalizeWatchStatus, G as getDistinctPlatforms, P as PLATFORM_SUGGESTIONS, H as filterWatchlistItems, I as sortByTasteMatch, J as sortWatchlistItems, K as normalizeMediaType, L as isArchivedWatchItem, N as needsReleaseDateLookup, Q as fetchOmdbById, d as db, R as fetchOmdbSeasonEpisodeCounts, S as clampSeason, T as clampEpisode, U as clampProgressToSeasonEpisodes, V as getSeasonAlerts, Y as getShowNotices, Z as Clapperboard, _ as getSeasonAlertKey, M as ModalShell, $ as getUserStars, a0 as Search, a1 as MEDIA_TYPES, a2 as WATCH_STATUSES, a3 as normalizeSeasonEpisodes, a4 as MAX_SEASON, a5 as MAX_EPISODE, a6 as getNextSeasonProgress, a7 as findExistingWatchItem, a8 as extractImdbId, a9 as fetchOmdbMetadata, aa as pickRandomToWatch, ab as searchOmdbCandidates, ac as getEpisodeProgress, ad as normalizeWatchlistUrl, ae as getSeasonMaxEpisodes, af as formatEpisodeProgress, ag as getReleaseInfo, ah as getNextEpisodeProgress, ai as predictTasteMatch, aj as Play, ak as Plus, al as ratingFieldsFromStars } from "./index-CZ0g91ur.js";
const __iconData$7 = {
  name: "chevron-down",
  size: 24,
  node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
};
__iconData$7.node;
const ChevronDown = createLucideIcon(__iconData$7);
const __iconData$6 = {
  name: "external-link",
  size: 24,
  node: [
    ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
    ["path", { d: "M10 14 21 3", key: "gplh6r" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
  ]
};
__iconData$6.node;
const ExternalLink = createLucideIcon(__iconData$6);
const __iconData$5 = {
  name: "film",
  size: 24,
  node: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
    ["path", { d: "M7 3v18", key: "bbkbws" }],
    ["path", { d: "M3 7.5h4", key: "zfgn84" }],
    ["path", { d: "M3 12h18", key: "1i2n21" }],
    ["path", { d: "M3 16.5h4", key: "1230mu" }],
    ["path", { d: "M17 3v18", key: "in4fa5" }],
    ["path", { d: "M17 7.5h4", key: "myr1c1" }],
    ["path", { d: "M17 16.5h4", key: "go4c1d" }]
  ]
};
__iconData$5.node;
const Film = createLucideIcon(__iconData$5);
const __iconData$4 = {
  name: "pencil",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
        key: "1a8usu"
      }
    ],
    ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
  ]
};
__iconData$4.node;
const Pencil = createLucideIcon(__iconData$4);
const __iconData$3 = {
  name: "refresh-cw",
  size: 24,
  node: [
    ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
    ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
    ["path", { d: "M8 16H3v5", key: "1cv678" }]
  ]
};
__iconData$3.node;
const RefreshCw = createLucideIcon(__iconData$3);
const __iconData$2 = {
  name: "shuffle",
  size: 24,
  node: [
    ["path", { d: "m18 14 4 4-4 4", key: "10pe0f" }],
    ["path", { d: "m18 2 4 4-4 4", key: "pucp1d" }],
    ["path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22", key: "1ailkh" }],
    ["path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2", key: "km57vx" }],
    ["path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45", key: "os18l9" }]
  ]
};
__iconData$2.node;
const Shuffle = createLucideIcon(__iconData$2);
const __iconData$1 = {
  name: "star",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
        key: "1ijqcx"
      }
    ]
  ]
};
__iconData$1.node;
const Star = createLucideIcon(__iconData$1);
const __iconData = {
  name: "tv",
  size: 24,
  node: [
    ["path", { d: "m17 2-5 5-5-5", key: "16satq" }],
    ["rect", { width: "20", height: "15", x: "2", y: "7", rx: "2", key: "1e6viu" }]
  ]
};
__iconData.node;
const Tv = createLucideIcon(__iconData);
const DEFAULT_STATUS_FILTER = "unwatched";
const formatShortDate = (dateKey) => {
  const [y, m, d] = String(dateKey).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(void 0, { day: "numeric", month: "short", year: "numeric" });
};
const STATUS_FILTER_TABS = [
  { id: "unwatched", label: "Up next" },
  { id: "To Watch", label: "To Watch" },
  { id: "Watching", label: "Watching" },
  { id: "Watched", label: "Watched" },
  { id: "all", label: "All" }
];
const hasValidImdbRating = (val) => val !== null && val !== void 0 && val !== "" && Number.isFinite(Number(val)) && Number(val) > 0;
function PosterThumb({
  posterUrl,
  title,
  mediaType = "Movie",
  className = "w-16 sm:w-[74px] min-h-[100px] self-stretch"
}) {
  const [broken, setBroken] = reactExports.useState(false);
  const FallbackIcon = mediaType === "Show" ? Tv : Film;
  if (!posterUrl || broken) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: `${className} rounded-xl bg-mist border border-line/80 flex items-center justify-center text-ink-faint flex-none`,
        "aria-hidden": "true",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(FallbackIcon, { className: "w-5 h-5 opacity-70" })
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: `${className} relative rounded-xl overflow-hidden border border-line/70 shadow-2xs flex-none bg-mist`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: posterUrl,
          alt: `${title} poster`,
          loading: "lazy",
          onError: () => setBroken(true),
          className: "absolute inset-0 w-full h-full object-cover"
        }
      )
    }
  );
}
function WatchlistView({ user, watchlist = [] }) {
  const [title, setTitle] = reactExports.useState("");
  const [mediaType, setMediaType] = reactExports.useState("Movie");
  const [platform, setPlatform] = reactExports.useState("");
  const [notes, setNotes] = reactExports.useState("");
  const [url, setUrl] = reactExports.useState("");
  const [showMoreFields, setShowMoreFields] = reactExports.useState(false);
  const [isAdding, setIsAdding] = reactExports.useState(false);
  const [isSyncingAll, setIsSyncingAll] = reactExports.useState(false);
  const [syncingItemIds, setSyncingItemIds] = reactExports.useState({});
  const [expandedIds, setExpandedIds] = reactExports.useState({});
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [statusFilter, setStatusFilter] = reactExports.useState(DEFAULT_STATUS_FILTER);
  const [platformFilter, setPlatformFilter] = reactExports.useState("all");
  const [sortBy, setSortBy] = reactExports.useState(WATCHLIST_SORT_OPTIONS.DEFAULT);
  const [tonightPickId, setTonightPickId] = reactExports.useState(null);
  const [editingItem, setEditingItem] = reactExports.useState(null);
  const [editTitle, setEditTitle] = reactExports.useState("");
  const [editMediaType, setEditMediaType] = reactExports.useState("Movie");
  const [editStatus, setEditStatus] = reactExports.useState("To Watch");
  const [editPlatform, setEditPlatform] = reactExports.useState("");
  const [editProgress, setEditProgress] = reactExports.useState("");
  const [editSeason, setEditSeason] = reactExports.useState("");
  const [editEpisode, setEditEpisode] = reactExports.useState("");
  const [editNotes, setEditNotes] = reactExports.useState("");
  const [editUrl, setEditUrl] = reactExports.useState("");
  const [editRating, setEditRating] = reactExports.useState(0);
  const [ratingPromptId, setRatingPromptId] = reactExports.useState(null);
  const [editOmdbMeta, setEditOmdbMeta] = reactExports.useState(null);
  const [imdbCandidates, setImdbCandidates] = reactExports.useState([]);
  const [isSearchingCandidates, setIsSearchingCandidates] = reactExports.useState(false);
  const [candidateSearchError, setCandidateSearchError] = reactExports.useState("");
  const { active: activeItems, archived: archivedItems } = reactExports.useMemo(
    () => splitArchivedWatchItems(watchlist),
    [watchlist]
  );
  const includesArchived = statusFilter === "Watched" || statusFilter === "all";
  const tasteProfile = reactExports.useMemo(() => buildTasteProfile(watchlist), [watchlist]);
  const isTasteSort = sortBy === WATCHLIST_SORT_OPTIONS.TASTE_MATCH && tasteProfile.ready;
  const stats = reactExports.useMemo(() => {
    let toWatch = 0;
    let watching = 0;
    let watched = 0;
    activeItems.forEach((item) => {
      const s = normalizeWatchStatus(item);
      if (s === "Watching") watching += 1;
      else if (s === "Watched") watched += 1;
      else toWatch += 1;
    });
    return {
      toWatch,
      watching,
      watched: watched + archivedItems.length,
      total: activeItems.length + archivedItems.length
    };
  }, [activeItems, archivedItems]);
  const unsyncedItems = reactExports.useMemo(
    () => watchlist.filter((item) => !item.imdbId && !hasValidImdbRating(item.imdbRating) && !item.plot),
    [watchlist]
  );
  const availablePlatforms = reactExports.useMemo(() => getDistinctPlatforms(watchlist), [watchlist]);
  const platformAutocompleteOptions = reactExports.useMemo(() => {
    const merged = /* @__PURE__ */ new Map();
    [...PLATFORM_SUGGESTIONS, ...availablePlatforms].forEach((p) => {
      const clean = String(p || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!merged.has(key)) merged.set(key, clean);
    });
    return Array.from(merged.values());
  }, [availablePlatforms]);
  const filteredItems = reactExports.useMemo(() => {
    const matching = filterWatchlistItems(includesArchived ? watchlist : activeItems, {
      query: searchQuery,
      // Searching from the default view also finds titles you've watched.
      statusFilter: statusFilter === "Watched" ? "all" : statusFilter === DEFAULT_STATUS_FILTER && searchQuery.trim() ? "all" : statusFilter,
      platformFilter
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
    tasteProfile
  ]);
  const movies = reactExports.useMemo(
    () => filteredItems.filter((item) => normalizeMediaType(item) === "Movie"),
    [filteredItems]
  );
  const shows = reactExports.useMemo(
    () => filteredItems.filter((item) => normalizeMediaType(item) === "Show"),
    [filteredItems]
  );
  const unwatchedFilteredPool = reactExports.useMemo(
    () => filteredItems.filter((item) => normalizeWatchStatus(item) !== "Watched" && !isArchivedWatchItem(item)),
    [filteredItems]
  );
  const tonightPick = reactExports.useMemo(
    () => tonightPickId ? watchlist.find((i) => i.id === tonightPickId) || null : null,
    [tonightPickId, watchlist]
  );
  const toggleExpandCard = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const handleExistingTitle = async (existing) => {
    const status = normalizeWatchStatus(existing);
    if (status !== "Watched" && !isArchivedWatchItem(existing)) {
      window.alert(`"${existing.title}" is already on your list (${status}).`);
      return;
    }
    const stars = getUserStars(existing);
    const ok = window.confirm(
      `You've already watched "${existing.title}"${stars > 0 ? ` and rated it ${stars}★` : ""}.

Move it back to To Watch instead of adding a copy? Your rating and notes stay.`
    );
    if (!ok) return;
    await updateDoc(doc(db, "watchlist", existing.id), {
      status: "To Watch",
      watchedAt: null,
      archived: false,
      archivedAt: null
    });
    setTitle("");
    setNotes("");
    setUrl("");
  };
  const handleAddWatchItem = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || !user || isAdding) return;
    const selectedTypeForCheck = mediaType === "Show" ? "Show" : "Movie";
    const typedMatch = findExistingWatchItem(watchlist, {
      title: cleanTitle,
      imdbId: extractImdbId(url) || extractImdbId(cleanTitle),
      mediaType: selectedTypeForCheck
    });
    if (typedMatch) {
      await handleExistingTitle(typedMatch);
      return;
    }
    setIsAdding(true);
    try {
      const selectedType = mediaType === "Show" ? "Show" : "Movie";
      let omdb = null;
      try {
        omdb = await fetchOmdbMetadata({
          title: cleanTitle,
          mediaType: selectedType,
          url: url.trim()
        });
      } catch {
      }
      const isBareImdbId = Boolean(extractImdbId(cleanTitle)) && cleanTitle.length <= 14;
      const finalTitle = isBareImdbId && (omdb == null ? void 0 : omdb.matchedTitle) ? omdb.matchedTitle : (omdb == null ? void 0 : omdb.matchedTitle) || cleanTitle;
      const finalType = isBareImdbId || extractImdbId(url) ? (omdb == null ? void 0 : omdb.mediaType) || selectedType : selectedType;
      const matchedExisting = findExistingWatchItem(watchlist, {
        title: finalTitle,
        imdbId: omdb == null ? void 0 : omdb.imdbId,
        mediaType: finalType
      });
      if (matchedExisting) {
        await handleExistingTitle(matchedExisting);
        return;
      }
      let seasonEpisodes = null;
      if (finalType === "Show" && (omdb == null ? void 0 : omdb.imdbId)) {
        try {
          seasonEpisodes = await fetchOmdbSeasonEpisodeCounts(omdb.imdbId);
        } catch {
        }
      }
      await addDoc(collection(db, "watchlist"), {
        title: finalTitle,
        mediaType: finalType,
        status: "To Watch",
        platform: platform.trim(),
        progress: "",
        notes: notes.trim(),
        url: url.trim(),
        rating: 0,
        userRating: 0,
        imdbId: (omdb == null ? void 0 : omdb.imdbId) || "",
        imdbRating: (omdb == null ? void 0 : omdb.imdbRating) ?? null,
        releaseYear: (omdb == null ? void 0 : omdb.releaseYear) || "",
        releaseDate: (omdb == null ? void 0 : omdb.releaseDate) || "",
        genre: (omdb == null ? void 0 : omdb.genre) || "",
        plot: (omdb == null ? void 0 : omdb.plot) || "",
        posterUrl: (omdb == null ? void 0 : omdb.posterUrl) || "",
        ...Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {},
        userId: user.uid,
        createdAt: Date.now(),
        watchedAt: null
      });
      setTitle("");
      setNotes("");
      setUrl("");
    } finally {
      setIsAdding(false);
    }
  };
  const handleSyncSingleItem = async (item) => {
    if (!(item == null ? void 0 : item.id) || syncingItemIds[item.id]) return;
    setSyncingItemIds((prev) => ({ ...prev, [item.id]: true }));
    try {
      const omdb = await fetchOmdbMetadata({
        title: item.title,
        mediaType: normalizeMediaType(item),
        url: item.url,
        imdbId: item.imdbId
      });
      if (!omdb) return;
      const isShow = normalizeMediaType(item) === "Show";
      const seasonEpisodes = isShow && omdb.imdbId ? await fetchOmdbSeasonEpisodeCounts(omdb.imdbId).catch(() => null) : null;
      await updateDoc(doc(db, "watchlist", item.id), {
        imdbId: omdb.imdbId || "",
        imdbRating: omdb.imdbRating ?? null,
        releaseYear: omdb.releaseYear || "",
        releaseDate: omdb.releaseDate || "",
        genre: omdb.genre || "",
        plot: omdb.plot || "",
        posterUrl: omdb.posterUrl || "",
        ...Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}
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
            imdbId: item.imdbId
          });
          if (omdb) {
            const isShow = normalizeMediaType(item) === "Show";
            const seasonEpisodes = isShow && omdb.imdbId ? await fetchOmdbSeasonEpisodeCounts(omdb.imdbId).catch(() => null) : null;
            await updateDoc(doc(db, "watchlist", item.id), {
              imdbId: omdb.imdbId || "",
              imdbRating: omdb.imdbRating ?? null,
              releaseYear: omdb.releaseYear || "",
              releaseDate: omdb.releaseDate || "",
              genre: omdb.genre || "",
              plot: omdb.plot || "",
              posterUrl: omdb.posterUrl || "",
              ...Array.isArray(seasonEpisodes) ? { seasonEpisodes } : {}
            });
          }
        } catch {
        }
      }
    } finally {
      setIsSyncingAll(false);
    }
  };
  const handleToggleWatched = async (item) => {
    const currentStatus = normalizeWatchStatus(item);
    const nextStatus = currentStatus === "Watched" ? "To Watch" : "Watched";
    await updateDoc(doc(db, "watchlist", item.id), {
      status: nextStatus,
      watchedAt: nextStatus === "Watched" ? Date.now() : null,
      // Un-ticking an archived (older "cleared") title puts it back on the list too.
      ...isArchivedWatchItem(item) ? { archived: false, archivedAt: null } : {}
    });
    if (nextStatus === "Watched") setRatingPromptId(item.id);
  };
  const ratingPromptItem = reactExports.useMemo(
    () => ratingPromptId ? watchlist.find((i) => i.id === ratingPromptId) || null : null,
    [ratingPromptId, watchlist]
  );
  const releaseLookupTried = reactExports.useRef(/* @__PURE__ */ new Set());
  reactExports.useEffect(() => {
    if (!user) return;
    const due = watchlist.filter((item) => needsReleaseDateLookup(item) && !releaseLookupTried.current.has(item.id)).slice(0, 6);
    if (due.length === 0) return;
    due.forEach((item) => releaseLookupTried.current.add(item.id));
    (async () => {
      for (const item of due) {
        try {
          const meta = await fetchOmdbById(item.imdbId, { fallbackMediaType: normalizeMediaType(item) });
          if (meta) {
            await updateDoc(doc(db, "watchlist", item.id), { releaseDate: meta.releaseDate || "TBA" });
          }
        } catch {
        }
      }
    })();
  }, [watchlist, user]);
  const seasonEpisodesTried = reactExports.useRef(/* @__PURE__ */ new Set());
  reactExports.useEffect(() => {
    if (!user) return;
    const due = watchlist.filter(
      (item) => normalizeMediaType(item) === "Show" && normalizeWatchStatus(item) !== "Watched" && !isArchivedWatchItem(item) && Boolean(item.imdbId) && !Array.isArray(item.seasonEpisodes) && !seasonEpisodesTried.current.has(item.id)
    ).slice(0, 6);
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
            await updateDoc(doc(db, "watchlist", item.id), updates);
          }
        } catch {
        }
      }
    })();
  }, [watchlist, user]);
  const [dismissedSeasonAlerts, setDismissedSeasonAlerts] = reactExports.useState(() => {
    try {
      return new Set(JSON.parse(window.localStorage.getItem("dayboard_season_alerts_dismissed") || "[]"));
    } catch {
      return /* @__PURE__ */ new Set();
    }
  });
  const seasonAlerts = reactExports.useMemo(
    () => getSeasonAlerts(watchlist, Date.now(), dismissedSeasonAlerts),
    [watchlist, dismissedSeasonAlerts]
  );
  const episodeNotices = reactExports.useMemo(
    () => getShowNotices(watchlist).filter((n) => n.kind === "episode" && !dismissedSeasonAlerts.has(n.key)),
    [watchlist, dismissedSeasonAlerts]
  );
  const dismissSeasonAlert = (key) => {
    setDismissedSeasonAlerts((prev) => {
      const next = new Set(prev);
      next.add(key);
      try {
        window.localStorage.setItem(
          "dayboard_season_alerts_dismissed",
          JSON.stringify(Array.from(next).slice(-200))
        );
      } catch {
      }
      return next;
    });
  };
  const formatPremiere = (dateKey) => {
    if (!dateKey) return "date not announced yet";
    const [y, m, d] = dateKey.split("-").map(Number);
    return `returns ${new Date(y, m - 1, d).toLocaleDateString(void 0, {
      day: "numeric",
      month: "short",
      year: "numeric"
    })}`;
  };
  const handleSaveWatchRating = async (item, stars) => {
    setRatingPromptId(null);
    await updateDoc(doc(db, "watchlist", item.id), ratingFieldsFromStars(stars));
  };
  const handleToggleWatching = async (item) => {
    const currentStatus = normalizeWatchStatus(item);
    const nextStatus = currentStatus === "Watching" ? "To Watch" : "Watching";
    await updateDoc(doc(db, "watchlist", item.id), {
      status: nextStatus,
      watchedAt: null
    });
  };
  const handleDeleteItem = async (item) => {
    const message = isArchivedWatchItem(item) ? `Permanently delete "${item.title}"? This can't be undone.` : `Delete "${item.title}" from your watchlist? This can't be undone.`;
    if (!window.confirm(message)) return;
    await deleteDoc(doc(db, "watchlist", item.id));
  };
  const saveEpisodeProgress = async (item, next, extraUpdates = {}) => {
    if (!next) return;
    const updates = { ...extraUpdates, season: next.season, episode: next.episode };
    if (normalizeWatchStatus(item) === "To Watch" && next.episode > 0) {
      updates.status = "Watching";
      updates.watchedAt = null;
    }
    await updateDoc(doc(db, "watchlist", item.id), updates);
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
        await updateDoc(doc(db, "watchlist", item.id), extraUpdates);
      }
      return;
    }
    await saveEpisodeProgress(workingItem, next, extraUpdates);
  };
  const handlePickTonight = () => {
    const picked = pickRandomToWatch(unwatchedFilteredPool, tonightPickId) || pickRandomToWatch(activeItems, tonightPickId);
    setTonightPickId(picked ? picked.id : null);
  };
  const openEditModal = (item) => {
    setEditingItem(item);
    setEditTitle(item.title || "");
    setEditMediaType(normalizeMediaType(item));
    setEditStatus(normalizeWatchStatus(item));
    setEditPlatform(item.platform || "");
    setEditProgress(item.progress || "");
    const episodeProgress = getEpisodeProgress(item);
    setEditSeason(episodeProgress ? String(episodeProgress.season) : "");
    setEditEpisode(episodeProgress ? String(episodeProgress.episode) : "");
    setEditNotes(item.notes || "");
    setEditUrl(item.url || "");
    setEditRating(getUserStars(item));
    setEditOmdbMeta({
      imdbId: item.imdbId || "",
      imdbRating: hasValidImdbRating(item.imdbRating) ? Number(item.imdbRating) : null,
      releaseYear: item.releaseYear || "",
      releaseDate: item.releaseDate || "",
      genre: item.genre || "",
      plot: item.plot || "",
      posterUrl: item.posterUrl || "",
      seasonEpisodes: Array.isArray(item.seasonEpisodes) ? item.seasonEpisodes : null
    });
    setImdbCandidates([]);
    setCandidateSearchError("");
  };
  const handleSearchImdbMatches = async () => {
    const queryStr = editTitle.trim();
    if (!queryStr || isSearchingCandidates) return;
    setIsSearchingCandidates(true);
    setCandidateSearchError("");
    try {
      const matches = await searchOmdbCandidates(queryStr);
      setImdbCandidates(matches);
      if (matches.length === 0) {
        setCandidateSearchError("No IMDb matches found for that title.");
      }
    } catch {
      setCandidateSearchError("Could not reach OMDb right now.");
    } finally {
      setIsSearchingCandidates(false);
    }
  };
  const handleSelectCandidate = async (candidate) => {
    setIsSearchingCandidates(true);
    setCandidateSearchError("");
    try {
      const full = await fetchOmdbById(candidate.imdbId, {
        fallbackMediaType: candidate.mediaType
      });
      if (full) {
        const nextType = full.mediaType || candidate.mediaType;
        const seasonEpisodes = nextType === "Show" && full.imdbId ? await fetchOmdbSeasonEpisodeCounts(full.imdbId).catch(() => null) : null;
        if (full.matchedTitle) setEditTitle(full.matchedTitle);
        if (full.mediaType) setEditMediaType(full.mediaType);
        setEditOmdbMeta({
          imdbId: full.imdbId || "",
          imdbRating: full.imdbRating ?? null,
          releaseYear: full.releaseYear || "",
          releaseDate: full.releaseDate || "",
          genre: full.genre || "",
          plot: full.plot || "",
          posterUrl: full.posterUrl || "",
          seasonEpisodes: Array.isArray(seasonEpisodes) ? seasonEpisodes : null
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
    const nextWatchedAt = editStatus === "Watched" ? prevStatus === "Watched" && editingItem.watchedAt ? editingItem.watchedAt : Date.now() : null;
    let metaToSave = editOmdbMeta;
    const titleChanged = editTitle.trim().toLowerCase() !== String(editingItem.title || "").trim().toLowerCase();
    if (!(metaToSave == null ? void 0 : metaToSave.imdbId) && titleChanged) {
      try {
        const fetched = await fetchOmdbMetadata({
          title: editTitle.trim(),
          mediaType: editMediaType,
          url: editUrl.trim()
        });
        if (fetched) {
          metaToSave = {
            imdbId: fetched.imdbId || "",
            imdbRating: fetched.imdbRating ?? null,
            releaseYear: fetched.releaseYear || "",
            releaseDate: fetched.releaseDate || "",
            genre: fetched.genre || "",
            plot: fetched.plot || "",
            posterUrl: fetched.posterUrl || ""
          };
        }
      } catch {
      }
    }
    const isShow = editMediaType === "Show";
    let seasonCountsToSave = isShow ? normalizeSeasonEpisodes(metaToSave == null ? void 0 : metaToSave.seasonEpisodes) : null;
    if (isShow && !seasonCountsToSave && (metaToSave == null ? void 0 : metaToSave.imdbId)) {
      seasonCountsToSave = await fetchOmdbSeasonEpisodeCounts(metaToSave.imdbId).catch(() => null);
    }
    const rawSeason = isShow ? clampSeason(editSeason) : null;
    const rawEpisode = rawSeason ? clampEpisode(editEpisode) ?? 0 : null;
    const clampedProgress = isShow && rawSeason ? clampProgressToSeasonEpisodes(
      { season: rawSeason, episode: rawEpisode },
      seasonCountsToSave
    ) : null;
    const savedSeason = clampedProgress ? clampedProgress.season : rawSeason;
    const savedEpisode = clampedProgress ? clampedProgress.episode : rawEpisode;
    const savedProgress = isShow && savedSeason && getEpisodeProgress({ progress: editProgress }) ? "" : editProgress.trim();
    await updateDoc(doc(db, "watchlist", editingItem.id), {
      title: editTitle.trim(),
      mediaType: editMediaType === "Show" ? "Show" : "Movie",
      status: WATCH_STATUSES.includes(editStatus) ? editStatus : "To Watch",
      platform: editPlatform.trim(),
      progress: savedProgress,
      season: savedSeason,
      episode: savedEpisode,
      ...isShow && Array.isArray(seasonCountsToSave) ? { seasonEpisodes: seasonCountsToSave } : {},
      notes: editNotes.trim(),
      url: editUrl.trim(),
      ...ratingFieldsFromStars(editRating),
      imdbId: (metaToSave == null ? void 0 : metaToSave.imdbId) || "",
      imdbRating: (metaToSave == null ? void 0 : metaToSave.imdbRating) ?? null,
      releaseYear: (metaToSave == null ? void 0 : metaToSave.releaseYear) || "",
      releaseDate: (metaToSave == null ? void 0 : metaToSave.releaseDate) || "",
      genre: (metaToSave == null ? void 0 : metaToSave.genre) || "",
      plot: (metaToSave == null ? void 0 : metaToSave.plot) || "",
      posterUrl: (metaToSave == null ? void 0 : metaToSave.posterUrl) || "",
      watchedAt: nextWatchedAt
    });
    setEditingItem(null);
  };
  const isFiltered = Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_STATUS_FILTER || platformFilter !== "all";
  const renderItemCard = (item) => {
    const status = normalizeWatchStatus(item);
    const isWatched = status === "Watched";
    const isWatching = status === "Watching";
    const isExpanded = Boolean(expandedIds[item.id]);
    const safeHref = normalizeWatchlistUrl(item.url);
    const imdbHref = item.imdbId ? `https://www.imdb.com/title/${item.imdbId}/` : "";
    const rating = getUserStars(item);
    const showImdbRating = hasValidImdbRating(item.imdbRating);
    const isSyncingItem = Boolean(syncingItemIds[item.id]);
    const isArchived = isArchivedWatchItem(item);
    const isShowItem = normalizeMediaType(item) === "Show";
    const currentEp = isShowItem ? getEpisodeProgress(item) : null;
    const currentSeasonMax = isShowItem && currentEp ? getSeasonMaxEpisodes(item, currentEp.season) : null;
    const episodeLabel = isShowItem ? formatEpisodeProgress(currentEp, currentSeasonMax) : "";
    const progressText = episodeLabel && getEpisodeProgress({ progress: item.progress }) ? "" : item.progress;
    const releaseInfo = getReleaseInfo(item);
    const hasNoAiredEpisodes = releaseInfo.unreleased || Array.isArray(item.seasonEpisodes) && item.seasonEpisodes.length === 0;
    const nextEp = isShowItem && !hasNoAiredEpisodes ? getNextEpisodeProgress(item) : null;
    const nextEpSeasonMax = isShowItem && nextEp ? getSeasonMaxEpisodes(item, nextEp.season) : null;
    const tasteMatch = !isWatched && !isArchived && !releaseInfo.unreleased ? predictTasteMatch(item, tasteProfile) : null;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        onClick: () => toggleExpandCard(item.id),
        role: "button",
        tabIndex: 0,
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleExpandCard(item.id);
          }
        },
        "aria-expanded": isExpanded,
        className: `hover-lift bg-paper border rounded-xl p-3 mb-2.5 shadow-2xs cursor-pointer transition select-none ${isWatching ? "border-violet/40 ring-1 ring-violet/15" : isExpanded ? "border-violet/45" : "border-line hover:border-violet/35"} ${isWatched ? "opacity-65 bg-mist/40" : ""}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3 min-h-[116px]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              PosterThumb,
              {
                posterUrl: item.posterUrl,
                title: item.title,
                mediaType: normalizeMediaType(item),
                className: "w-[77px] h-[116px] flex-none"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 min-h-[116px] flex flex-col justify-between gap-2 py-0.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        handleToggleWatched(item);
                      },
                      "aria-label": isWatched ? `Mark ${item.title} unwatched` : `Mark ${item.title} watched`,
                      title: isWatched ? "Mark unwatched" : "Mark watched",
                      className: `mt-0.5 w-[18px] h-[18px] rounded-md border-2 flex items-center justify-center flex-none transition active:scale-90 cursor-pointer ${isWatched ? "bg-emerald-500 border-emerald-500 text-white" : "border-line hover:border-violet"}`,
                      children: isWatched && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold", children: "✓" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 flex items-start gap-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        title: item.title,
                        className: `text-sm font-semibold leading-snug line-clamp-2 ${isWatched ? "line-through text-ink-faint" : "text-ink"}`,
                        children: item.title
                      }
                    ),
                    safeHref && /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "a",
                      {
                        href: safeHref,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        onClick: (e) => e.stopPropagation(),
                        "aria-label": `Open link for ${item.title}`,
                        title: "Open saved link",
                        className: "inline-flex items-center text-violet hover:underline p-0.5 flex-none mt-0.5",
                        children: /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "w-3.5 h-3.5" })
                      }
                    )
                  ] })
                ] }),
                (item.releaseYear || showImdbRating || item.genre) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 mt-1.5 min-w-0", children: [
                  item.releaseYear && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[11px] text-ink-faint flex-none", children: [
                    "(",
                    item.releaseYear,
                    ")"
                  ] }),
                  showImdbRating && (imdbHref ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "a",
                    {
                      href: imdbHref,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      onClick: (e) => e.stopPropagation(),
                      title: "Open on IMDb",
                      className: "inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark hover:brightness-95 transition flex-none",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "IMDb" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-2.5 h-2.5 fill-current" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: Number(item.imdbRating).toFixed(1) })
                      ]
                    }
                  ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark flex-none", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "IMDb" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-2.5 h-2.5 fill-current" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: Number(item.imdbRating).toFixed(1) })
                  ] })),
                  item.genre && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      title: item.genre,
                      className: "text-[11px] text-ink-soft font-medium truncate min-w-0 flex-1",
                      children: item.genre
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-end gap-x-1.5 gap-y-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1 min-w-0 mr-auto", children: [
                  isWatching && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-full bg-violet-soft px-2 py-0.5 text-[10px] font-bold text-violet flex-none", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-2.5 h-2.5 fill-current" }),
                    "Watching"
                  ] }),
                  item.platform && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-md bg-mist border border-line/80 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-soft truncate", children: item.platform }),
                  episodeLabel && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "rounded-md bg-violet-soft/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet flex-none",
                      title: "Last episode watched",
                      children: episodeLabel
                    }
                  ),
                  progressText && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-md bg-violet-soft/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet flex-none", children: progressText }),
                  releaseInfo.unreleased && !isWatched && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "rounded-md bg-teal/10 border border-teal/30 px-1.5 py-0.5 text-[10px] font-bold text-teal flex-none",
                      title: "Not released yet, so it's left out of Tonight's pick",
                      children: releaseInfo.date ? `Out ${formatShortDate(releaseInfo.date)}` : "Coming soon"
                    }
                  ),
                  tasteMatch && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: `inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold flex-none ${tasteMatch.predicted >= 7 ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-mist border border-line/80 text-ink-faint"}`,
                      title: `Predicted for you: ${tasteMatch.predicted}/10 = ${tasteMatch.imdbRating !== null ? "½ × " : ""}your ${tasteMatch.usedOverallAverage ? "overall average" : "genre rating"} ${tasteMatch.genreScore}${tasteMatch.imdbRating !== null ? ` + ½ × IMDb ${tasteMatch.imdbRating}` : " (no IMDb rating)"}`,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { "aria-hidden": "true", children: "♥" }),
                        tasteMatch.predicted.toFixed(1)
                      ]
                    }
                  ),
                  rating > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: "inline-flex items-center gap-0.5 rounded-md bg-mist border border-line/80 px-1.5 py-0.5 text-[10px] font-bold text-ink-soft flex-none",
                      "aria-label": `Your rating: ${rating} out of 5`,
                      title: "Your rating",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-2.5 h-2.5 fill-current text-amber" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                          rating,
                          "/5"
                        ] })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5 flex-none ml-auto", children: [
                  isShowItem && !isWatched && !isArchived && !hasNoAiredEpisodes && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: !nextEp,
                      onClick: (e) => {
                        e.stopPropagation();
                        if (nextEp) handleNextEpisode(item);
                      },
                      "aria-label": nextEp ? `Log next episode of ${item.title}` : `All aired episodes of ${item.title} watched`,
                      title: nextEp ? currentEp && nextEp.season > currentEp.season ? `Start Season ${nextEp.season} (${formatEpisodeProgress(nextEp, nextEpSeasonMax)})` : `Watched next episode (${formatEpisodeProgress(nextEp, nextEpSeasonMax)})` : "Caught up on all aired episodes",
                      className: `inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg text-[10.5px] font-bold transition ${nextEp ? "text-ink-faint hover:bg-violet-soft hover:text-violet active:scale-90 cursor-pointer" : "text-ink-faint/40 cursor-not-allowed"}`,
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Ep" })
                      ]
                    }
                  ),
                  !isWatched && !isArchived && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        handleToggleWatching(item);
                      },
                      "aria-label": isWatching ? `Move ${item.title} back to To Watch` : `Mark ${item.title} currently watching`,
                      title: isWatching ? "Pause watching" : "Mark currently watching",
                      className: `p-1.5 rounded-lg text-xs transition active:scale-90 cursor-pointer ${isWatching ? "bg-violet text-white" : "text-ink-faint hover:bg-violet-soft hover:text-violet"}`,
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3 h-3 fill-current" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        openEditModal(item);
                      },
                      "aria-label": `Edit ${item.title}`,
                      title: "Edit details or change IMDb match",
                      className: "p-1.5 rounded-lg text-ink-faint hover:bg-mist hover:text-ink transition active:scale-90 cursor-pointer",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "w-3.5 h-3.5" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: (e) => {
                        e.stopPropagation();
                        handleDeleteItem(item);
                      },
                      className: "text-xs text-coral font-bold px-1.5 py-1 rounded-lg hover:bg-coral-soft/60 transition cursor-pointer",
                      "aria-label": `Delete ${item.title}`,
                      title: "Remove",
                      children: "✕"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ChevronDown,
                    {
                      className: `w-3.5 h-3.5 text-ink-faint ml-0.5 transition-transform duration-200 ${isExpanded ? "rotate-180 text-violet" : ""}`,
                      "aria-hidden": "true"
                    }
                  )
                ] })
              ] })
            ] })
          ] }),
          isExpanded && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              onClick: (e) => e.stopPropagation(),
              className: "mt-3 pt-2.5 border-t border-line/70 text-xs text-ink-soft select-text cursor-default",
              children: [
                item.plot ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "leading-relaxed text-ink m-0", children: item.plot }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "italic text-ink-faint", children: "No IMDb description saved for this title yet." }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleSyncSingleItem(item),
                      disabled: isSyncingItem,
                      className: "inline-flex items-center gap-1 rounded-lg bg-violet-soft px-2.5 py-1 text-[11px] font-semibold text-violet hover:bg-violet hover:text-white transition disabled:opacity-50 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: `w-3 h-3 ${isSyncingItem ? "animate-spin" : ""}` }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSyncingItem ? "Fetching..." : "Fetch IMDb info" })
                      ]
                    }
                  )
                ] }),
                item.notes && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 rounded-lg bg-mist/70 border border-line/60 px-2.5 py-1.5 text-[11.5px] text-ink-soft m-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-ink", children: "Note:" }),
                  " ",
                  item.notes
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 flex flex-wrap items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                    imdbHref && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "a",
                      {
                        href: imdbHref,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "inline-flex items-center gap-1 text-[11px] font-semibold text-amber-dark hover:underline",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "View on IMDb" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "w-3 h-3" })
                        ]
                      }
                    ),
                    safeHref && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "a",
                      {
                        href: safeHref,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "inline-flex items-center gap-1 text-[11px] font-semibold text-violet hover:underline",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Open link" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "w-3 h-3" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => openEditModal(item),
                      className: "text-[11px] font-semibold text-ink-soft hover:text-violet transition cursor-pointer",
                      children: "Edit / Change IMDb match"
                    }
                  )
                ] })
              ]
            }
          )
        ]
      },
      item.id
    );
  };
  const watchedMoviesCount = reactExports.useMemo(
    () => activeItems.filter(
      (i) => normalizeMediaType(i) === "Movie" && normalizeWatchStatus(i) === "Watched"
    ).length,
    [activeItems]
  );
  const watchedShowsCount = reactExports.useMemo(
    () => activeItems.filter(
      (i) => normalizeMediaType(i) === "Show" && normalizeWatchStatus(i) === "Watched"
    ).length,
    [activeItems]
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-[840px] mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "board-glass task-column-slide bg-paper border border-line rounded-3xl sm:rounded-[28px] p-4 sm:p-9 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3.5 pb-5 mb-6 sm:pb-6 sm:mb-7 border-b border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "p-2.5 bg-violet-soft rounded-2xl border border-violet/20 text-violet flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clapperboard, { className: "w-6 h-6", strokeWidth: 2.1 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-ink m-0", children: "Movies & Shows" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint font-mono mt-0.5", children: stats.total === 0 ? "Auto-fetches IMDb rating, poster, genre & plot" : `${stats.toWatch} to watch · ${stats.watching} watching · ${stats.watched} watched` })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
          unsyncedItems.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handleSyncMissingImdb,
              disabled: isSyncingAll,
              className: "inline-flex items-center gap-1.5 rounded-xl bg-amber-soft border border-amber/35 px-3 py-2 text-xs font-semibold text-amber-dark hover:bg-amber hover:text-white transition active:scale-95 disabled:opacity-55 cursor-pointer",
              title: "Fetch IMDb rating, poster, genre & plot for items missing metadata",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: `w-3.5 h-3.5 ${isSyncingAll ? "animate-spin" : ""}` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSyncingAll ? "Syncing IMDb..." : `Sync IMDb (${unsyncedItems.length})` })
              ]
            }
          ),
          stats.toWatch + stats.watching > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: handlePickTonight,
              className: "inline-flex items-center gap-1.5 rounded-xl bg-violet-soft border border-violet/25 px-3.5 py-2 text-xs font-semibold text-violet hover:bg-violet hover:text-white transition active:scale-95 cursor-pointer",
              title: "Randomly pick something unwatched",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Shuffle, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Pick for Tonight" })
              ]
            }
          )
        ] })
      ] }),
      (seasonAlerts.live.length > 0 || seasonAlerts.upcoming.length > 0 || episodeNotices.length > 0) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 rounded-2xl border border-teal/30 bg-teal/10 p-3.5 sm:p-4 flex flex-col gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10px] uppercase tracking-widest font-bold text-teal flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Tv, { className: "w-3.5 h-3.5" }),
          " Returning seasons"
        ] }),
        seasonAlerts.live.map((item) => {
          const key = getSeasonAlertKey(item, "live");
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-sm text-ink", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: item.title }),
              ": Season ",
              item.knownSeasons,
              " is out.",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: " Moved back to To Watch." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => dismissSeasonAlert(key),
                "aria-label": `Dismiss alert for ${item.title}`,
                className: "flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer",
                children: "✕"
              }
            )
          ] }, key);
        }),
        episodeNotices.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-sm text-ink", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-0", children: n.message }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => dismissSeasonAlert(n.key),
              "aria-label": "Dismiss episode reminder",
              className: "flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer",
              children: "✕"
            }
          )
        ] }, n.key)),
        seasonAlerts.upcoming.map((item) => {
          const key = getSeasonAlertKey(item, "upcoming");
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 text-sm text-ink", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: item.title }),
              ": Season ",
              item.upcomingSeason,
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-ink-soft", children: formatPremiere(item.upcomingSeasonDate) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => dismissSeasonAlert(key),
                "aria-label": `Dismiss alert for ${item.title}`,
                className: "flex-none w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer",
                children: "✕"
              }
            )
          ] }, key);
        })
      ] }),
      tonightPick && normalizeWatchStatus(tonightPick) !== "Watched" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 rounded-2xl border border-violet/30 bg-violet-soft/45 p-3.5 sm:p-4 flex items-stretch gap-3.5 sm:gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          PosterThumb,
          {
            posterUrl: tonightPick.posterUrl,
            title: tonightPick.title,
            mediaType: normalizeMediaType(tonightPick),
            className: "w-24 sm:w-32 min-h-[144px] sm:min-h-[168px] self-stretch"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 flex flex-col justify-center py-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-start justify-between gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-[10px] uppercase tracking-widest font-bold text-violet block", children: [
                "Tonight's Pick · ",
                normalizeMediaType(tonightPick)
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-base sm:text-[17px] text-ink leading-snug mt-0.5 m-0", children: tonightPick.title })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-none", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handlePickTonight,
                  className: "rounded-xl bg-paper border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:text-ink transition active:scale-95 cursor-pointer",
                  children: "Spin again"
                }
              ),
              normalizeWatchStatus(tonightPick) !== "Watching" && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleToggleWatching(tonightPick),
                  className: "rounded-xl bg-violet px-3 py-1.5 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 cursor-pointer",
                  children: "Start watching"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTonightPickId(null),
                  "aria-label": "Dismiss tonight's pick",
                  className: "w-7 h-7 rounded-lg text-xs font-bold text-ink-faint hover:text-ink flex items-center justify-center cursor-pointer",
                  children: "✕"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap mt-2", children: [
            tonightPick.releaseYear && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs text-ink-faint", children: [
              "(",
              tonightPick.releaseYear,
              ")"
            ] }),
            hasValidImdbRating(tonightPick.imdbRating) && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-dark", children: [
              "IMDb ★ ",
              Number(tonightPick.imdbRating).toFixed(1)
            ] }),
            tonightPick.platform && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-md bg-paper border border-line px-2 py-0.5 text-[11px] font-semibold text-ink-soft", children: tonightPick.platform }),
            tonightPick.genre && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-ink-soft font-medium", children: [
              "· ",
              tonightPick.genre
            ] })
          ] }),
          tonightPick.plot && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-[13px] text-ink-soft mt-2 leading-relaxed m-0", children: tonightPick.plot })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          onSubmit: handleAddWatchItem,
          className: "bg-mist/60 border border-line rounded-2xl p-4 sm:p-5 mb-6 flex flex-col gap-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "Movie/show title or IMDb ID (e.g. tt3896198)...",
                  value: title,
                  onChange: (e) => setTitle(e.target.value),
                  maxLength: 300,
                  className: "min-w-0 lg:flex-[1.6] bg-paper border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition",
                  required: true
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: mediaType,
                  onChange: (e) => setMediaType(e.target.value),
                  "aria-label": "Media type",
                  className: "min-w-0 bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink font-semibold focus:outline-none focus:border-violet transition",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Movie", children: "🎬 Movie" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Show", children: "📺 TV Show" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  list: "watchlist-platforms",
                  placeholder: "Platform (e.g. Netflix)",
                  value: platform,
                  onChange: (e) => setPlatform(e.target.value),
                  maxLength: 100,
                  className: "min-w-0 lg:flex-1 bg-paper border border-line rounded-xl px-3.5 py-3 text-base sm:text-sm text-ink focus:outline-none focus:border-violet transition"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("datalist", { id: "watchlist-platforms", children: platformAutocompleteOptions.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: p }, p)) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: isAdding,
                  className: "px-6 py-3 bg-violet text-white font-semibold text-sm rounded-xl hover:brightness-105 transition active:scale-95 shrink-0 disabled:opacity-60 cursor-pointer",
                  children: isAdding ? "Adding..." : "Add"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowMoreFields((prev) => !prev),
                  className: "text-xs font-semibold text-ink-soft hover:text-violet transition cursor-pointer",
                  children: showMoreFields ? "− Hide notes & link" : "+ Add note, recommendation, or IMDb link"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-ink-faint", children: "Click any saved card to view its plot description" })
            ] }),
            showMoreFields && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "Note (e.g. Recommended by Rahul)",
                  value: notes,
                  onChange: (e) => setNotes(e.target.value),
                  maxLength: 1e3,
                  className: "min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "Link or IMDb URL (Optional, e.g. imdb.com/title/tt...)",
                  value: url,
                  onChange: (e) => setUrl(e.target.value),
                  maxLength: 2048,
                  className: "min-w-0 bg-paper border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet transition"
                }
              )
            ] })
          ]
        }
      ),
      watchlist.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 flex flex-col gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-1 rounded-2xl border border-line bg-mist/45 px-3 py-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1 text-ink-faint", "aria-hidden": "true", children: "⌕" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "search",
                value: searchQuery,
                onChange: (e) => setSearchQuery(e.target.value),
                placeholder: "Search title, genre, platform, or notes...",
                "aria-label": "Search watchlist",
                className: "min-w-0 flex-1 bg-transparent px-1 py-1 text-sm text-ink outline-none placeholder:text-ink-faint"
              }
            ),
            searchQuery && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSearchQuery(""),
                className: "rounded-xl bg-paper border border-line px-2.5 py-1 text-xs font-semibold text-ink-soft hover:text-ink transition cursor-pointer",
                children: "Clear"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            availablePlatforms.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: platformFilter,
                onChange: (e) => setPlatformFilter(e.target.value),
                "aria-label": "Filter by streaming platform",
                className: "rounded-2xl border border-line bg-mist/45 px-3.5 py-2 text-xs font-semibold text-ink-soft focus:border-violet focus:outline-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "All platforms" }),
                  availablePlatforms.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: p, children: p }, p))
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "select",
              {
                value: sortBy,
                onChange: (e) => setSortBy(e.target.value),
                "aria-label": "Sort watchlist",
                className: "rounded-2xl border border-line bg-mist/45 px-3.5 py-2 text-xs font-semibold text-ink-soft focus:border-violet focus:outline-none",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: WATCHLIST_SORT_OPTIONS.DEFAULT, children: "Sort: Recently added" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: WATCHLIST_SORT_OPTIONS.IMDB_HIGH, children: "Sort: Highest IMDb ★" }),
                  tasteProfile.ready && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: WATCHLIST_SORT_OPTIONS.TASTE_MATCH, children: "Sort: Best match for you" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-wrap items-center gap-1.5",
            role: "group",
            "aria-label": "Filter watchlist by status",
            children: [
              STATUS_FILTER_TABS.map((tab) => {
                const isActive = statusFilter === tab.id;
                const count = tab.id === "all" ? stats.total : tab.id === "unwatched" ? stats.toWatch + stats.watching : tab.id === "To Watch" ? stats.toWatch : tab.id === "Watching" ? stats.watching : stats.watched;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setStatusFilter(tab.id),
                    "aria-pressed": isActive,
                    className: `rounded-full px-3 py-1 text-xs font-semibold border transition active:scale-95 cursor-pointer ${isActive ? "bg-violet text-white border-violet shadow-2xs" : "bg-mist/70 text-ink-soft border-line hover:text-ink"}`,
                    children: [
                      tab.label,
                      " (",
                      count,
                      ")"
                    ]
                  },
                  tab.id
                );
              }),
              isFiltered && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setSearchQuery("");
                    setStatusFilter(DEFAULT_STATUS_FILTER);
                    setPlatformFilter("all");
                  },
                  className: "ml-auto text-xs font-semibold text-ink-faint hover:text-ink transition cursor-pointer",
                  children: "Reset filters"
                }
              )
            ]
          }
        ),
        tasteProfile.ready ? tasteProfile.topGenres.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-ink-faint m-0", children: [
          "Your top genres: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-ink-soft", children: tasteProfile.topGenres.join(", ") }),
          " ",
          "(from ",
          tasteProfile.ratedCount,
          " rating",
          tasteProfile.ratedCount === 1 ? "" : "s",
          "). ♥ = your predicted score out of 10."
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-ink-faint m-0", children: "Tick a title as watched and rate it to get predicted scores based on your favourite genres." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/30 border border-line rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2 mb-3.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Film, { className: "w-4 h-4 text-violet", strokeWidth: 2.2 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-ink m-0", children: "Movies" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-mist border border-line px-2 py-0.5 font-mono text-[11px] font-bold text-ink-soft", children: movies.length })
          ] }) }),
          movies.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint py-8 text-center", children: isFiltered ? "No movies match this filter." : watchedMoviesCount > 0 || archivedItems.some((i) => normalizeMediaType(i) === "Movie") ? "All caught up! Watched movies are under the Watched tab." : "No movies saved yet." }) : movies.map(renderItemCard)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-mist/30 border border-line rounded-2xl p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-2 mb-3.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Tv, { className: "w-4 h-4 text-teal", strokeWidth: 2.2 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-ink m-0", children: "TV Shows" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-mist border border-line px-2 py-0.5 font-mono text-[11px] font-bold text-ink-soft", children: shows.length })
          ] }) }),
          shows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-ink-faint py-8 text-center", children: isFiltered ? "No TV shows match this filter." : watchedShowsCount > 0 || archivedItems.some((i) => normalizeMediaType(i) === "Show") ? "All caught up! Watched shows are under the Watched tab." : "No TV shows saved yet." }) : shows.map(renderItemCard)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ModalShell,
      {
        isOpen: Boolean(ratingPromptItem),
        onClose: () => setRatingPromptId(null),
        ariaLabel: "Rate this title",
        maxWidthClass: "max-w-sm",
        children: ratingPromptItem && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-bold text-lg text-ink m-0", children: "How was it?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-ink-soft mt-1 mb-4 line-clamp-2", children: ratingPromptItem.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center gap-1.5", role: "group", "aria-label": "Your rating", children: [1, 2, 3, 4, 5].map((star) => {
            const active = star <= getUserStars(ratingPromptItem);
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleSaveWatchRating(ratingPromptItem, star),
                "aria-label": `Rate ${star} star${star === 1 ? "" : "s"}`,
                className: `p-2 rounded-xl border transition active:scale-90 cursor-pointer ${active ? "bg-amber-soft border-amber/40 text-amber-dark" : "bg-mist border-line text-ink-faint hover:text-amber-dark hover:border-amber/40"}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: `w-6 h-6 ${active ? "fill-current" : ""}` })
              },
              star
            );
          }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setRatingPromptId(null),
              className: "mt-4 text-xs font-semibold text-ink-faint hover:text-ink cursor-pointer",
              children: "Skip for now"
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ModalShell,
      {
        isOpen: Boolean(editingItem),
        onClose: () => setEditingItem(null),
        ariaLabel: "Edit watchlist item",
        maxWidthClass: "max-w-md",
        children: editingItem && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-display font-bold text-lg mb-1 text-ink", children: [
            "Edit ",
            editMediaType === "Show" ? "TV Show" : "Movie"
          ] }),
          editOmdbMeta && (editOmdbMeta.imdbId || editOmdbMeta.posterUrl || editOmdbMeta.plot) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 rounded-2xl border border-line bg-mist/45 p-3 flex items-start gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              PosterThumb,
              {
                posterUrl: editOmdbMeta.posterUrl,
                title: editTitle,
                mediaType: editMediaType,
                className: "w-14 min-h-[82px] self-stretch"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
                hasValidImdbRating(editOmdbMeta.imdbRating) && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-md bg-amber-soft border border-amber/35 px-1.5 py-0.5 text-[10.5px] font-extrabold text-amber-dark", children: [
                  "IMDb ★ ",
                  Number(editOmdbMeta.imdbRating).toFixed(1)
                ] }),
                editOmdbMeta.releaseYear && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-[11px] text-ink-faint", children: editOmdbMeta.releaseYear }),
                editOmdbMeta.genre && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-ink-soft font-medium truncate", children: [
                  "· ",
                  editOmdbMeta.genre
                ] })
              ] }),
              editOmdbMeta.plot && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11.5px] text-ink-soft mt-1 line-clamp-3 m-0", children: editOmdbMeta.plot })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSaveEdit, className: "flex flex-col gap-3.5 mt-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint", children: "Title" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleSearchImdbMatches,
                    disabled: isSearchingCandidates || !editTitle.trim(),
                    className: "inline-flex items-center gap-1 text-[11px] font-semibold text-violet hover:underline disabled:opacity-50 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-3 h-3" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSearchingCandidates ? "Searching IMDb..." : "Search IMDb matches" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "Title or IMDb ID (tt...)",
                  value: editTitle,
                  onChange: (e) => setEditTitle(e.target.value),
                  maxLength: 300,
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet",
                  required: true
                }
              ),
              candidateSearchError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-coral mt-1.5 m-0", children: candidateSearchError }),
              imdbCandidates.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 max-h-48 overflow-y-auto rounded-xl border border-line bg-mist/60 p-1.5 flex flex-col gap-1", children: imdbCandidates.map((cand) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleSelectCandidate(cand),
                  className: "w-full text-left rounded-lg bg-paper hover:bg-violet-soft/50 border border-line/60 p-2 flex items-center gap-2.5 transition cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      PosterThumb,
                      {
                        posterUrl: cand.posterUrl,
                        title: cand.title,
                        mediaType: cand.mediaType,
                        className: "w-8 h-11"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-semibold text-ink truncate", children: cand.title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[10.5px] font-mono text-ink-faint", children: [
                        cand.mediaType === "Show" ? "TV Show" : "Movie",
                        cand.year ? ` · ${cand.year}` : "",
                        " · ",
                        cand.imdbId
                      ] })
                    ] })
                  ]
                },
                cand.imdbId
              )) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Type" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    value: editMediaType,
                    onChange: (e) => setEditMediaType(e.target.value),
                    className: "w-full bg-mist border border-line rounded-xl px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-violet",
                    children: MEDIA_TYPES.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: t, children: t === "Show" ? "TV Show" : "Movie" }, t))
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Status" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    value: editStatus,
                    onChange: (e) => setEditStatus(e.target.value),
                    className: "w-full bg-mist border border-line rounded-xl px-3 py-2.5 text-sm font-medium text-ink focus:outline-none focus:border-violet",
                    children: WATCH_STATUSES.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: s, children: s }, s))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Platform" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "text",
                    list: "watchlist-platforms",
                    placeholder: "e.g. Netflix, Prime Video",
                    value: editPlatform,
                    onChange: (e) => setEditPlatform(e.target.value),
                    maxLength: 100,
                    className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  }
                )
              ] }),
              editMediaType === "Show" ? (() => {
                const knownCounts = normalizeSeasonEpisodes(editOmdbMeta == null ? void 0 : editOmdbMeta.seasonEpisodes);
                const maxKnownSeason = knownCounts && knownCounts.length > 0 ? knownCounts.length : MAX_SEASON;
                const parsedEditSeason = clampSeason(editSeason);
                const maxKnownEpisode = knownCounts && knownCounts.length > 0 && parsedEditSeason ? knownCounts[parsedEditSeason - 1] || MAX_EPISODE : MAX_EPISODE;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Last watched" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "number",
                        inputMode: "numeric",
                        min: 1,
                        max: maxKnownSeason,
                        placeholder: "Season",
                        "aria-label": "Season",
                        value: editSeason,
                        onChange: (e) => setEditSeason(e.target.value),
                        className: "w-0 flex-1 bg-mist border border-line rounded-xl px-2.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "number",
                        inputMode: "numeric",
                        min: 0,
                        max: maxKnownEpisode,
                        placeholder: "Ep",
                        "aria-label": "Episode",
                        value: editEpisode,
                        onChange: (e) => setEditEpisode(e.target.value),
                        className: "w-0 flex-1 bg-mist border border-line rounded-xl px-2.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          const next = getNextSeasonProgress({
                            season: editSeason,
                            episode: editEpisode,
                            seasonEpisodes: knownCounts
                          });
                          setEditSeason(String(next.season));
                          setEditEpisode(String(next.episode));
                        },
                        title: "Start next season",
                        className: "flex-none rounded-xl bg-violet-soft px-2.5 py-2.5 text-[11px] font-bold text-violet hover:bg-violet hover:text-white transition cursor-pointer",
                        children: "+S"
                      }
                    )
                  ] }),
                  knownCounts && knownCounts.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10.5px] font-mono text-ink-faint mt-1 m-0", children: [
                    parsedEditSeason && knownCounts[parsedEditSeason - 1] ? `S${parsedEditSeason} has ${knownCounts[parsedEditSeason - 1]} eps · ` : "",
                    knownCounts.length,
                    " aired season",
                    knownCounts.length === 1 ? "" : "s"
                  ] })
                ] });
              })() : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Progress (Optional)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "text",
                    placeholder: "e.g. 45m in",
                    value: editProgress,
                    onChange: (e) => setEditProgress(e.target.value),
                    maxLength: 100,
                    className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Your Rating" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                [1, 2, 3, 4, 5].map((star) => {
                  const active = star <= editRating;
                  return /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setEditRating((curr) => curr === star ? 0 : star),
                      "aria-label": `Rate ${star} star${star === 1 ? "" : "s"}`,
                      className: `p-1.5 rounded-lg border transition active:scale-90 cursor-pointer ${active ? "bg-amber-soft border-amber/40 text-amber-dark" : "bg-mist border-line text-ink-faint hover:text-ink"}`,
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: `w-4 h-4 ${active ? "fill-current" : ""}` })
                    },
                    star
                  );
                }),
                editRating > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setEditRating(0),
                    className: "ml-1 text-xs font-semibold text-ink-faint hover:text-ink cursor-pointer",
                    children: "Clear"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Notes / Recommended By" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "textarea",
                {
                  rows: 2,
                  placeholder: "Who recommended it or thoughts...",
                  value: editNotes,
                  onChange: (e) => setEditNotes(e.target.value),
                  maxLength: 1e3,
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet resize-y"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-[11px] font-mono uppercase tracking-wider font-bold text-ink-faint mb-1", children: "Custom Link URL" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "Optional streaming link (e.g. netflix.com/watch/...)",
                  value: editUrl,
                  onChange: (e) => setEditUrl(e.target.value),
                  maxLength: 2048,
                  className: "w-full bg-mist border border-line rounded-xl px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-violet"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setEditingItem(null),
                  className: "flex-1 py-2.5 bg-mist rounded-xl text-sm font-semibold text-ink active:scale-95 transition cursor-pointer",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "flex-1 py-2.5 bg-violet text-white rounded-xl text-sm font-semibold active:scale-95 transition cursor-pointer",
                  children: "Save"
                }
              )
            ] })
          ] })
        ] })
      }
    )
  ] });
}
export {
  WatchlistView as default
};
