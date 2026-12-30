import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORY_CONFIG } from '../data/campusMeta';
import type { Building, BuildingCategory } from '../types/campus';
import { searchBuildings } from '../utils/search';

interface SearchBarProps {
  buildings: Building[];
  onSelectBuilding: (building: Building) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
}

const QUICK_CATEGORIES: Array<BuildingCategory | 'All'> = [
  'All',
  'Academic',
  'Library',
  'Labs',
  'Auditorium',
  'Dining',
  'Innovation',
  'Hostel',
  'Sports',
  'Hangout',
];

export function SearchBar({ buildings, onSelectBuilding, inputRef }: SearchBarProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? internalRef;
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BuildingCategory | 'All'>('All');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(
    () => searchBuildings(buildings, query, category),
    [buildings, query, category],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, category]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const choose = (building: Building) => {
    setQuery(building.shortName);
    setIsOpen(false);
    onSelectBuilding(building);
    ref.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      choose(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      ref.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-navy-900/80 px-3 py-2 text-sm shadow-inner backdrop-blur-md transition focus-within:border-cyan-400/70 focus-within:ring-2 focus-within:ring-cyan-400/20">
        <Search className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <input
          ref={ref}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search buildings, labs, hostel, canteen…"
          aria-label="Search campus buildings and facilities"
          aria-expanded={isOpen}
          aria-controls="campus-search-results"
          role="combobox"
          autoComplete="off"
          className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-400 focus:outline-none sm:text-sm"
        />
        {(query || category !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              ref.current?.focus();
            }}
            aria-label="Clear search"
            className="rounded-md p-0.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <kbd className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400 lg:inline-block">
          /
        </kbd>
      </div>

      {/* Dropdown Suggestions + Category Filter Pills */}
      {isOpen && (
        <div
          id="campus-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-cyan-400/25 bg-navy-900/95 shadow-glass backdrop-blur-xl"
        >
          {/* Category Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2 scrollbar-none">
            {QUICK_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat === 'All' ? 'All' : CATEGORY_CONFIG[cat].label}
                </button>
              );
            })}
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5">
            {results.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm font-medium text-slate-200">No locations found</p>
                <p className="mt-1 text-xs text-slate-400">
                  Try searching for Library, RTC, TI Lab, Canteen, Hostel, or Auditorium.
                </p>
              </div>
            ) : (
              results.map((b, idx) => {
                const cat = CATEGORY_CONFIG[b.category];
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => choose(b)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                      isActive ? 'bg-cyan-500/20 text-white' : 'text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate text-xs font-semibold sm:text-sm">
                          {b.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate pl-4 text-[11px] text-slate-400">
                        {b.locationLabel}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${cat.bgClass} ${cat.textClass} ${cat.borderClass}`}
                    >
                      {cat.label}
                    </span>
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
