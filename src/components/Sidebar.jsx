import { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  History,
  Clapperboard,
  Dumbbell,
  FolderHeart,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Pill,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import AccountButton from './AccountButton';

const NAV_ITEMS = [
  { view: 'board', Icon: LayoutGrid, label: 'Board' },
  { view: 'exercises', Icon: Dumbbell, label: 'Exercises' },
  { view: 'medicines', Icon: Pill, label: 'Medicines' },
  { view: 'habits', Icon: Trophy, label: 'Rewards' },
  { view: 'completed', Icon: CheckCircle2, label: 'Completed' },
  { view: 'history', Icon: History, label: 'History' },
  { view: 'all', Icon: Layers, label: 'All Tasks' },
  { view: 'projects', Icon: FolderHeart, label: 'Projects' },
  { view: 'links', Icon: Bookmark, label: 'Links & Shop' },
  { view: 'watchlist', Icon: Clapperboard, label: 'Watchlist' },
  { view: 'templates', Icon: LayoutTemplate, label: 'Templates' },
  { view: 'trash', Icon: Trash2, label: 'Trash' },
];

export default function Sidebar({
  currentView,
  setCurrentView,
  activeTabMeta,
  linksAndLists,
  watchlistCount = 0,
  bodyCheckinDue = false,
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
  now = null,
}) {
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const mobileOpen = setIsMobileOpen ? isMobileOpen : internalMobileOpen;
  const updateMobileOpen = setIsMobileOpen || setInternalMobileOpen;

  const handleSelectView = (view) => {
    setCurrentView(view);
    updateMobileOpen(false);
  };

  const renderNav = (labeled = false) => (
    <>
      <button
        type="button"
        onClick={() => handleSelectView('board')}
        title="Dayboard"
        aria-label="Go to Dayboard"
        className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-sm mb-5 [@media(max-height:820px)]:mb-3 flex-none shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer ${labeled ? 'ml-1' : ''}`}
        style={{
          backgroundColor: activeTabMeta.themeColor,
          boxShadow: `0 6px 16px -4px ${activeTabMeta.themeColor}88`,
        }}
      >
        {activeTabMeta.Icon ? (
          <activeTabMeta.Icon className="w-5 h-5" strokeWidth={2.2} />
        ) : (
          activeTabMeta.icon
        )}
      </button>

      <div className={`flex flex-col gap-1.5 [@media(max-height:820px)]:gap-0.5 flex-1 ${labeled ? 'items-stretch' : 'items-center'}`}>
        {NAV_ITEMS.map(({ view, Icon, label }) => {
          const isActive = currentView === view;
          return (
            <div key={view} className={`relative group/nav ${labeled ? 'w-full' : ''}`}>
              <button
                type="button"
                onClick={() => handleSelectView(view)}
                className={`${labeled ? 'w-full h-11 px-3 justify-start gap-3' : 'w-11 h-11 [@media(max-height:820px)]:w-10 [@media(max-height:820px)]:h-10 justify-center'} rounded-2xl flex items-center transition-all duration-200 relative cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-violet-soft text-violet shadow-xs scale-[1.03]'
                    : 'text-ink-faint hover:bg-mist/80 hover:text-ink'
                }`}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="w-[19px] h-[19px] flex-none" strokeWidth={isActive ? 2.25 : 1.9} />
                {labeled && <span className="text-sm font-semibold">{label}</span>}
                {view === 'links' && linksAndLists.length > 0 && (
                  <span className={`absolute w-2 h-2 rounded-full bg-coral ring-2 ring-paper ${labeled ? 'right-3 top-1/2 -translate-y-1/2' : 'top-2 right-2'}`} />
                )}
                {view === 'watchlist' && watchlistCount > 0 && (
                  <span className={`absolute w-2 h-2 rounded-full bg-violet ring-2 ring-paper ${labeled ? 'right-3 top-1/2 -translate-y-1/2' : 'top-2 right-2'}`} />
                )}
                {view === 'exercises' && bodyCheckinDue && (
                  <span className={`absolute w-2 h-2 rounded-full bg-amber ring-2 ring-paper ${labeled ? 'right-3 top-1/2 -translate-y-1/2' : 'top-2 right-2'}`} />
                )}
                {view === 'medicines' && dueMedicineCount > 0 && (
                  <span className={`absolute min-w-[17px] h-[17px] px-1 rounded-full bg-coral text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-paper ${labeled ? 'right-3 top-1/2 -translate-y-1/2' : 'top-1 right-1'}`}>
                    {dueMedicineCount}
                  </span>
                )}
              </button>
              <span className={`pointer-events-none absolute left-full ml-3.5 top-1/2 -translate-y-1/2 whitespace-nowrap bg-ink text-paper text-[11px] font-semibold px-2.5 py-1 rounded-xl opacity-0 group-hover/nav:opacity-100 transition shadow-lg z-50 ${labeled ? 'hidden' : 'hidden sm:block'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <div className={`flex flex-col gap-1.5 [@media(max-height:820px)]:gap-0.5 pt-3 border-t border-line/70 ${labeled ? 'items-stretch' : 'items-center'}`}>
        <AccountButton
          user={user}
          skyPrefs={skyPrefs}
          onUpdateSkyPrefs={onUpdateSkyPrefs}
          appearancePrefs={appearancePrefs}
          onUpdateAppearance={onUpdateAppearance}
          now={now}
          onExportExcel={onExportExcel}
          onImportExcel={onImportExcel}
          onRemoveDuplicates={onRemoveDuplicates}
          className="w-10 h-10 rounded-full bg-mist flex items-center justify-center text-xs font-semibold text-ink-soft hover:bg-violet-soft hover:text-violet transition shadow-2xs cursor-pointer"
        />
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Floating Frosted-Glass Dock */}
      <div className="hidden sm:flex flex-none sticky top-0 h-screen py-4 pl-3.5 pr-1 z-30 pointer-events-none">
        <aside className="board-glass pointer-events-auto flex flex-col items-center w-[72px] py-4 [@media(max-height:820px)]:py-2.5 gap-1 rounded-[28px] border border-line/80 shadow-lg overflow-visible">
          {renderNav(false)}
        </aside>
      </div>

      {/* Mobile collapsible glass drawer */}
      {mobileOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-200"
            onClick={() => updateMobileOpen(false)}
          />
          <aside className="board-glass relative flex flex-col items-stretch w-64 max-w-[80vw] px-3 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] gap-1 border-r border-line/80 h-full overflow-y-auto shadow-2xl drawer-slide-in">
            <button
              type="button"
              onClick={() => updateMobileOpen(false)}
              className="absolute right-3 top-5 w-10 h-10 rounded-full bg-paper border border-line shadow-sm flex items-center justify-center text-ink-faint hover:text-ink active:scale-95 transition"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
            {renderNav(true)}
          </aside>
        </div>
      )}

    </>
  );
}
