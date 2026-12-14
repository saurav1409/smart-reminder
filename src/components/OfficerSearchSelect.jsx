import { useEffect, useMemo, useRef, useState } from 'react';

const formatOfficerName = (officer) => {
  if (!officer) return '';
  return `${officer.salutation ? `${officer.salutation} ` : ''}${officer.name || ''}`.trim();
};

const formatOfficerSub = (officer) =>
  [officer.file_no, officer.station, officer.hq_designation].filter(Boolean).join(' · ');

export default function OfficerSearchSelect({
  officers = [],
  value = '',
  onChange,
  disabled = false,
  placeholder = 'Select officer…',
  emptyLabel = 'No officer (unlink)',
  autoOpen = false,
  ariaLabel = 'Select PA-II officer',
  align = 'left',
  size = 'sm',
}) {
  const [isOpen, setIsOpen] = useState(Boolean(autoOpen));
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const selectedOfficer = useMemo(
    () => (value !== '' && value != null ? officers.find((o) => String(o.id) === String(value)) || null : null),
    [officers, value]
  );

  const filteredOfficers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return officers;
    return officers.filter((o) => {
      const hay = `${o.salutation || ''} ${o.name || ''} ${o.file_no || ''} ${o.station || ''} ${o.hq_designation || ''} ${o.mission_designation || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [officers, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const selectValue = (nextIdStr) => {
    onChange?.(nextIdStr);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOfficers.length === 0 ? 0 : (prev + 1) % filteredOfficers.length
      );
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOfficers.length === 0
          ? 0
          : (prev - 1 + filteredOfficers.length) % filteredOfficers.length
      );
      return;
    }
    if (e.key === 'Enter' && filteredOfficers.length > 0) {
      e.preventDefault();
      const target = filteredOfficers[activeIndex] || filteredOfficers[0];
      if (target) selectValue(String(target.id));
    }
  };

  const padClass = size === 'md' ? 'px-3 py-2 text-sm' : 'px-3 py-1.5 text-xs';

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`w-full flex items-center justify-between gap-2 rounded-xl border bg-paper text-left transition outline-none ${padClass} ${
          selectedOfficer
            ? 'border-officer/30 text-officer-dark font-semibold'
            : 'border-line text-ink-soft font-medium'
        } ${isOpen ? 'border-officer ring-2 ring-officer/20' : 'hover:border-officer/50'} disabled:opacity-50`}
      >
        <span className="min-w-0 truncate">
          {selectedOfficer ? formatOfficerName(selectedOfficer) : placeholder}
        </span>
        <span className="flex items-center gap-1 flex-none text-ink-faint">
          {selectedOfficer && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                selectValue('');
              }}
              title="Unlink officer"
              className="rounded px-1 text-[11px] font-bold text-coral hover:bg-coral-soft"
            >
              ✕
            </span>
          )}
          <span className="text-[10px]" aria-hidden="true">▾</span>
        </span>
      </button>

      {isOpen && (
        <div
          className={`absolute z-50 mt-1.5 w-full min-w-[260px] rounded-2xl border border-line bg-paper shadow-xl overflow-hidden ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="p-2 border-b border-line bg-mist/40">
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search officer name, File No., or station…"
              aria-label="Search officers"
              className="w-full rounded-xl border border-line bg-paper px-3 py-1.5 text-base sm:text-xs text-ink placeholder:text-ink-faint outline-none focus:border-officer"
            />
          </div>

          <div role="listbox" className="max-h-56 overflow-y-auto py-1">
            {value !== '' && value != null && (
              <button
                type="button"
                onClick={() => selectValue('')}
                className="w-full px-3 py-2 text-left text-xs font-semibold text-coral hover:bg-coral-soft/50 border-b border-line/60 transition"
              >
                ✕ {emptyLabel}
              </button>
            )}

            {filteredOfficers.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-ink-faint">
                No officers matching "{query.trim()}"
              </div>
            ) : (
              filteredOfficers.map((officer, idx) => {
                const isSelected = String(officer.id) === String(value);
                const isActive = idx === activeIndex;
                const sub = formatOfficerSub(officer);
                return (
                  <button
                    key={officer.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectValue(String(officer.id))}
                    className={`w-full px-3 py-2 text-left transition flex flex-col ${
                      isSelected
                        ? 'bg-officer-soft text-officer-dark'
                        : isActive
                          ? 'bg-mist/80 text-ink'
                          : 'text-ink hover:bg-mist/60'
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">
                      {formatOfficerName(officer)}
                    </span>
                    {sub && (
                      <span className="text-[10.5px] font-mono text-ink-faint truncate">
                        {sub}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
