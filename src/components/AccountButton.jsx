import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Sparkles, Upload } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { linkWithPopup, signInWithPopup } from 'firebase/auth';
import { getSolarSkyState, SAVED_CITIES } from '../utils/skyUtils';
import { MAX_COLUMN_OPACITY, MIN_COLUMN_OPACITY } from '../utils/appearanceUtils';

export async function linkOrSignInWithGoogle(user) {
  if (!user?.isAnonymous) {
    await signInWithPopup(auth, googleProvider);
    return;
  }

  try {
    await linkWithPopup(user, googleProvider);
  } catch (error) {
    console.error('Error saving guest account:', error);
    if (error.code === 'auth/credential-already-in-use') {
      const shouldSwitch = window.confirm(
        'This Google account already has a saved Dayboard. Signing into it will switch away from your current guest session without merging guest tasks. Continue?'
      );
      if (shouldSwitch) {
        await signInWithPopup(auth, googleProvider);
      }
      return;
    }
    if (error.code === 'auth/popup-blocked') {
      alert('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      return;
    }
    if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
      alert('Unable to save your board right now. Please try again.');
    }
  }
}

export default function AccountButton({
  user,
  className = '',
  showLabel = false,
  menuPlacement = 'right',
  skyPrefs = null,
  onUpdateSkyPrefs = null,
  appearancePrefs = null,
  onUpdateAppearance = null,
  now = null,
  onExportExcel = null,
  onImportExcel = null,
  onRemoveDuplicates = null,
}) {
  const excelFileInputRef = useRef(null);
  const hasDataActions = Boolean(onExportExcel || onImportExcel || onRemoveDuplicates);
  const runDataAction = (action) => {
    setMenuOpen(false);
    action?.();
  };
  const [isBusy, setIsBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);
  const isGuest = Boolean(user?.isAnonymous);

  const solarSummary = useMemo(() => {
    if (!menuOpen || !skyPrefs?.enabled) return null;
    return getSolarSkyState(now || new Date(), { lat: skyPrefs.lat, lon: skyPrefs.lon });
  }, [menuOpen, skyPrefs?.enabled, skyPrefs?.lat, skyPrefs?.lon, now]);

  const handleUseMyLocation = () => {
    if (!onUpdateSkyPrefs) return;
    if (!navigator?.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        onUpdateSkyPrefs({
          ...skyPrefs,
          enabled: true,
          mode: 'geo',
          cityId: null,
          lat,
          lon,
          label: 'My Location',
        });
        setLocating(false);
      },
      () => {
        setGeoError('Location access denied. Pick a saved city instead.');
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600_000 }
    );
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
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
    if (
      isGuest &&
      !window.confirm('Sign out of your guest session? Unsaved guest tasks will not be accessible after signing out.')
    ) {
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

  const initial = (user?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase();
  const shortLabel =
    user?.displayName?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Account';
  const popoverPositionClass =
    menuPlacement === 'bottom-right'
      ? 'right-0 top-full mt-2'
      : 'left-full bottom-0 ml-3';

  return (
    <div ref={containerRef} className="relative group/account">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        disabled={isBusy}
        className={className}
        title={isGuest ? 'Guest mode · Sign in with Google' : user?.email || 'Account'}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={isGuest ? 'Guest account menu' : 'Account menu'}
      >
        {isBusy ? (
          '...'
        ) : showLabel ? (
          isGuest ? (
            'Guest · Sign in'
          ) : (
            <span className="inline-flex items-center gap-1 max-w-[110px]">
              <span className="truncate">{shortLabel}</span>
              <span className="flex-none">▾</span>
            </span>
          )
        ) : isGuest ? (
          'G'
        ) : (
          initial
        )}
      </button>

      {!showLabel && !menuOpen && (
        <span className="pointer-events-none absolute left-full ml-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-xl opacity-0 group-hover/account:opacity-100 transition shadow-lg z-50 hidden sm:block">
          {isGuest ? 'Guest · Save with Google' : user?.email || 'Account'}
        </span>
      )}

      {menuOpen && (
        <div
          role="menu"
          className={`absolute ${popoverPositionClass} w-64 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-line bg-paper p-3.5 shadow-xl z-50 text-left`}
        >
          <div className="pb-2.5 mb-2.5 border-b border-line/70">
            <p className="text-xs font-bold text-ink truncate">
              {isGuest ? 'Guest session' : user?.displayName || 'Signed in'}
            </p>
            <p className="text-[11px] text-ink-faint truncate mt-0.5">
              {isGuest ? 'Only saved in this browser' : user?.email}
            </p>
          </div>

          {skyPrefs && onUpdateSkyPrefs && (
            <div className="pb-2.5 mb-2.5 border-b border-line/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {skyPrefs.enabled ? '☀ Sky backdrop' : 'Sky backdrop'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={skyPrefs.enabled}
                  onClick={() => onUpdateSkyPrefs({ ...skyPrefs, enabled: !skyPrefs.enabled })}
                  className={`relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors cursor-pointer ${
                    skyPrefs.enabled ? 'bg-violet' : 'bg-line'
                  }`}
                  aria-label="Toggle dynamic sky backdrop"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                      skyPrefs.enabled ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {skyPrefs.enabled && (
                <div className="mt-2.5 flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Saved city for sunrise and sunset"
                      value={skyPrefs.mode === 'city' ? (skyPrefs.cityId || '') : ''}
                      onChange={(e) => {
                        const city = SAVED_CITIES.find((c) => c.id === e.target.value);
                        if (!city) return;
                        setGeoError('');
                        onUpdateSkyPrefs({
                          ...skyPrefs,
                          mode: 'city',
                          cityId: city.id,
                          lat: city.lat,
                          lon: city.lon,
                          label: city.name,
                        });
                      }}
                      className="min-w-0 flex-1 rounded-lg border border-line bg-mist/60 px-2 py-1 text-[11px] font-medium text-ink outline-none focus:border-violet"
                    >
                      {skyPrefs.mode === 'geo' && (
                        <option value="">📍 {skyPrefs.label || 'My Location'}</option>
                      )}
                      {SAVED_CITIES.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleUseMyLocation}
                      disabled={locating}
                      title="Use browser location for exact sunrise/sunset"
                      className="flex-none rounded-lg border border-line bg-mist px-2 py-1 text-[11px] font-semibold text-ink-soft hover:text-ink hover:bg-line/50 transition active:scale-95 disabled:opacity-50"
                    >
                      {locating ? '...' : '📍 GPS'}
                    </button>
                  </div>
                  {geoError && <p className="text-[10.5px] text-coral m-0">{geoError}</p>}
                  {solarSummary && (
                    <p className="font-mono text-[10px] text-ink-faint m-0">
                      ↑ {solarSummary.sunriseLabel} · ☀ {solarSummary.solarNoonLabel} · ↓ {solarSummary.sunsetLabel}
                    </p>
                  )}
                </div>
              )}

              {appearancePrefs && onUpdateAppearance && (
                <div className="mt-3 pt-2.5 border-t border-line/60">
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="account-column-opacity"
                      className="text-[11px] font-semibold text-ink-soft"
                    >
                      ✨ Column opacity
                    </label>
                    <span className="font-mono text-[10.5px] font-bold text-violet">
                      {appearancePrefs.columnOpacity}%
                    </span>
                  </div>
                  <input
                    id="account-column-opacity"
                    type="range"
                    min={MIN_COLUMN_OPACITY}
                    max={MAX_COLUMN_OPACITY}
                    step={1}
                    value={appearancePrefs.columnOpacity}
                    onChange={(e) =>
                      onUpdateAppearance({
                        ...appearancePrefs,
                        columnOpacity: Number(e.target.value),
                      })
                    }
                    className="w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                  />
                </div>
              )}
            </div>
          )}

          {hasDataActions && (
            <div className="pb-2.5 mb-2.5 border-b border-line/70 flex flex-col gap-0.5">
              <span className="px-1 pb-1 font-mono text-[10px] uppercase tracking-wider font-bold text-ink-faint">
                Data
              </span>
              {onExportExcel && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runDataAction(onExportExcel)}
                  className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left"
                >
                  <Download className="w-3.5 h-3.5 flex-none" strokeWidth={2} />
                  Export backup (Excel)
                </button>
              )}
              {onImportExcel && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runDataAction(() => excelFileInputRef.current?.click())}
                  className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left"
                >
                  <Upload className="w-3.5 h-3.5 flex-none" strokeWidth={2} />
                  Import backup (Excel)
                </button>
              )}
              {onRemoveDuplicates && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runDataAction(onRemoveDuplicates)}
                  className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist hover:text-ink transition text-left"
                >
                  <Sparkles className="w-3.5 h-3.5 flex-none" strokeWidth={2} />
                  Remove duplicate tasks
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            {isGuest && (
              <button
                type="button"
                role="menuitem"
                onClick={handleLinkGoogle}
                disabled={isBusy}
                className="w-full rounded-xl bg-violet px-3 py-2 text-xs font-semibold text-white hover:brightness-105 transition active:scale-95 text-center"
              >
                {isBusy ? 'Connecting...' : 'Sign in with Google'}
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={isBusy}
              className="w-full rounded-xl bg-coral-soft px-3 py-2 text-xs font-semibold text-coral hover:bg-coral hover:text-white transition active:scale-95 text-center"
            >
              Sign out
            </button>
          </div>
        </div>
      )}

      {onImportExcel && (
        <input
          type="file"
          ref={excelFileInputRef}
          onChange={onImportExcel}
          accept=".xlsx,.xls"
          className="hidden"
        />
      )}
    </div>
  );
}
