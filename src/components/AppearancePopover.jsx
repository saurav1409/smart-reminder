import { useEffect, useRef, useState } from 'react';
import { Moon, SlidersHorizontal, Sparkles, Sun, X } from 'lucide-react';
import {
  ACCENT_THEMES,
  DEFAULT_CELESTIAL_GLOW,
  DEFAULT_SKY_BRIGHTNESS,
  GLASS_PRESETS,
  MAX_CELESTIAL_GLOW,
  MAX_COLUMN_OPACITY,
  MAX_SKY_BRIGHTNESS,
  MIN_CELESTIAL_GLOW,
  MIN_COLUMN_OPACITY,
  MIN_SKY_BRIGHTNESS,
} from '../utils/appearanceUtils';

const MOTION_OPTIONS = [
  { id: 'lively', label: 'Lively' },
  { id: 'calm', label: 'Calm' },
  { id: 'off', label: 'Off' },
];

const THEME_OPTIONS = [
  { id: 'auto', label: 'Auto', Icon: Sparkles },
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
];

export default function AppearancePopover({
  appearancePrefs,
  onUpdateAppearance,
  skyPrefs = null,
  onUpdateSkyPrefs = null,
  isDark = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const opacity = appearancePrefs?.columnOpacity ?? 88;
  const motionMode = appearancePrefs?.motionMode ?? 'lively';
  const themeMode = appearancePrefs?.themeMode ?? 'auto';
  const accentTheme = appearancePrefs?.accentTheme ?? 'violet';
  const skyBrightness = appearancePrefs?.skyBrightness ?? DEFAULT_SKY_BRIGHTNESS;
  const celestialGlow = appearancePrefs?.celestialGlow ?? DEFAULT_CELESTIAL_GLOW;
  const transparencyPct = 100 - opacity;
  const skyIsCustomized =
    skyBrightness !== DEFAULT_SKY_BRIGHTNESS || celestialGlow !== DEFAULT_CELESTIAL_GLOW;

  const updateField = (patch) => {
    onUpdateAppearance({ ...appearancePrefs, ...patch });
  };

  return (
    <div ref={containerRef} className="relative flex-none">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Board theme, glass transparency & animations"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition active:scale-95 cursor-pointer ${
          open
            ? 'bg-violet text-white border-violet shadow-xs'
            : 'bg-mist/80 border-line/80 text-ink-soft hover:text-ink hover:bg-line/50'
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2.1} />
        {!compact && <span className="hidden sm:inline">Glass</span>}
        <span className="font-mono text-[10.5px] opacity-85">{opacity}%</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Board appearance, theme, and animation settings"
          className="modal-card fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-76 max-h-[80dvh] overflow-y-auto rounded-2xl border border-line bg-paper/95 backdrop-blur-xl p-4 shadow-2xl z-50 text-left"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-line/70">
            <div>
              <span className="font-display font-bold text-xs text-ink block">
                Look, Glass &amp; Motion
              </span>
              <span className="text-[10.5px] text-ink-faint">
                {isDark ? 'Smoked dark glass active' : 'Light frosted glass active'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-6 h-6 rounded-full bg-mist text-ink-faint hover:text-ink flex items-center justify-center transition"
              aria-label="Close appearance settings"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Theme Mode: Auto / Light / Dark */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-ink-soft">Theme</span>
              <span className="font-mono text-[10px] text-ink-faint">
                {themeMode === 'auto' ? 'Follows Sky' : themeMode === 'dark' ? 'Night Glass' : 'Day Glass'}
              </span>
            </div>
            <div
              className="grid grid-cols-3 gap-1 rounded-xl bg-mist p-1 border border-line/70"
              role="group"
              aria-label="Theme mode"
            >
              {THEME_OPTIONS.map(({ id, label, Icon }) => {
                const active = themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateField({ themeMode: id })}
                    aria-pressed={active}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-paper text-violet shadow-2xs'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    <Icon className="w-3 h-3" strokeWidth={2.2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Color Picker */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-ink-soft">Accent Palette</span>
              <span className="font-mono text-[10px] text-ink-faint">
                {ACCENT_THEMES[accentTheme]?.label || 'Violet'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl bg-mist/70 border border-line/70 px-3 py-2">
              {Object.values(ACCENT_THEMES).map((theme) => {
                const active = accentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateField({ accentTheme: theme.id })}
                    aria-label={`${theme.label} accent theme`}
                    aria-pressed={active}
                    title={theme.label}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                      active ? 'scale-110 ring-2 ring-offset-2 ring-offset-paper ring-ink/60' : 'hover:scale-105 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: theme.primary }}
                  >
                    {active && <span className="w-2 h-2 rounded-full bg-white shadow-xs" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Opacity / Transparency Slider */}
          <div className="mb-3.5 pt-3 border-t border-line/70">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="board-column-opacity-slider"
                className="text-[11px] font-semibold text-ink-soft"
              >
                Column Opacity
              </label>
              <span className="font-mono text-[11px] font-bold text-violet">
                {opacity}%{' '}
                <span className="font-normal text-ink-faint">
                  ({transparencyPct === 0 ? 'Solid' : `${transparencyPct}% glass`})
                </span>
              </span>
            </div>

            <input
              id="board-column-opacity-slider"
              type="range"
              min={MIN_COLUMN_OPACITY}
              max={MAX_COLUMN_OPACITY}
              step={1}
              value={opacity}
              onChange={(e) => updateField({ columnOpacity: Number(e.target.value) })}
              className="w-full h-2 rounded-full accent-violet cursor-pointer bg-mist"
            />

            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {GLASS_PRESETS.map((preset) => {
                const isActive = Math.abs(opacity - preset.opacity) <= 2;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateField({ columnOpacity: preset.opacity })}
                    className={`rounded-xl border py-1 text-[11px] font-semibold transition active:scale-95 cursor-pointer ${
                      isActive
                        ? 'bg-violet-soft text-violet border-violet/35'
                        : 'bg-mist/60 text-ink-soft border-line/80 hover:text-ink hover:bg-mist'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motion / Animations Level */}
          <div className="pt-3 border-t border-line/70">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-ink-soft">Board Animations</span>
              <span className="font-mono text-[10px] uppercase text-ink-faint">{motionMode}</span>
            </div>
            <div
              className="grid grid-cols-3 gap-1 rounded-xl bg-mist p-1 border border-line/70"
              role="group"
              aria-label="Animation level"
            >
              {MOTION_OPTIONS.map((opt) => {
                const active = motionMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField({ motionMode: opt.id })}
                    aria-pressed={active}
                    className={`rounded-lg py-1 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-paper text-violet shadow-2xs'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sky backdrop quick switch + brightness & sun/moon glow sliders */}
          {skyPrefs && onUpdateSkyPrefs && (
            <div className="mt-3 pt-3 border-t border-line/70">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-ink-soft">
                  Living Sky Backdrop
                </span>
                <div className="flex items-center gap-2">
                  {skyPrefs.enabled && skyIsCustomized && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField({
                          skyBrightness: DEFAULT_SKY_BRIGHTNESS,
                          celestialGlow: DEFAULT_CELESTIAL_GLOW,
                        })
                      }
                      className="text-[10px] font-mono font-semibold text-violet hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={skyPrefs.enabled}
                    onClick={() => onUpdateSkyPrefs({ ...skyPrefs, enabled: !skyPrefs.enabled })}
                    className={`relative inline-flex h-5 w-9 flex-none items-center rounded-full transition-colors cursor-pointer ${
                      skyPrefs.enabled ? 'bg-violet' : 'bg-line'
                    }`}
                    aria-label="Toggle living sky backdrop"
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        skyPrefs.enabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {skyPrefs.enabled && (
                <div className="mt-3 flex flex-col gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="sky-brightness-slider"
                        className="text-[11px] font-semibold text-ink-soft"
                      >
                        Sky Brightness
                      </label>
                      <span className="font-mono text-[10.5px] font-bold text-violet">
                        {skyBrightness}%{' '}
                        <span className="font-normal text-ink-faint">
                          ({skyBrightness < 95 ? 'Darker' : skyBrightness > 105 ? 'Lighter' : 'Balanced'})
                        </span>
                      </span>
                    </div>
                    <input
                      id="sky-brightness-slider"
                      type="range"
                      min={MIN_SKY_BRIGHTNESS}
                      max={MAX_SKY_BRIGHTNESS}
                      step={2}
                      value={skyBrightness}
                      onChange={(e) => updateField({ skyBrightness: Number(e.target.value) })}
                      className="w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="celestial-glow-slider"
                        className="text-[11px] font-semibold text-ink-soft"
                      >
                        Sun / Moon Light
                      </label>
                      <span className="font-mono text-[10.5px] font-bold text-violet">
                        {celestialGlow}%{' '}
                        <span className="font-normal text-ink-faint">
                          ({celestialGlow < 85 ? 'Soft' : celestialGlow > 125 ? 'Radiant' : 'Normal'})
                        </span>
                      </span>
                    </div>
                    <input
                      id="celestial-glow-slider"
                      type="range"
                      min={MIN_CELESTIAL_GLOW}
                      max={MAX_CELESTIAL_GLOW}
                      step={5}
                      value={celestialGlow}
                      onChange={(e) => updateField({ celestialGlow: Number(e.target.value) })}
                      className="w-full h-1.5 rounded-full accent-violet cursor-pointer bg-mist"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
