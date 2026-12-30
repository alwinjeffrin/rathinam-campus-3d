import { Box, Compass, Moon, Navigation, Sun } from 'lucide-react';
import type { AppMode, Building } from '../types/campus';
import { SearchBar } from './SearchBar';

interface TopNavProps {
  mode: AppMode;
  isNight: boolean;
  buildings: Building[];
  searchInputRef: React.RefObject<HTMLInputElement>;
  onChangeMode: (mode: AppMode) => void;
  onToggleTheme: () => void;
  onSelectBuilding: (building: Building) => void;
}

export function TopNav({
  mode,
  isNight,
  buildings,
  searchInputRef,
  onChangeMode,
  onToggleTheme,
  onSelectBuilding,
}: TopNavProps) {
  const navItems: Array<{ id: AppMode; label: string; shortLabel: string; icon: typeof Box }> = [
    { id: 'explore', label: 'Explore 3D', shortLabel: 'Explore', icon: Box },
    { id: 'navigate', label: 'Live Navigate', shortLabel: 'Navigate', icon: Navigation },
    { id: 'tour', label: 'Guided Tour', shortLabel: 'Tour', icon: Compass },
  ];

  return (
    <header className="pointer-events-auto relative z-40 shrink-0 border-b border-white/10 bg-navy-950/90 px-3 py-2.5 backdrop-blur-xl sm:px-5">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5 lg:flex-nowrap">
        {/* Branding */}
        <button
          type="button"
          onClick={() => onChangeMode('explore')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl pr-2"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-navy-950 shadow-glow">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" strokeLinejoin="round" />
              <path d="M3 7l9 5 9-5M12 12v10" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
              Rathinam <span className="text-cyan-300">Campus 3D</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Rathinam Technical Campus · Coimbatore
            </div>
          </div>
        </button>

        {/* Search bar (moves cleanly below on compact mobile widths) */}
        <div className="order-3 w-full lg:order-2 lg:mx-4 lg:max-w-md lg:flex-1">
          <SearchBar
            buildings={buildings}
            onSelectBuilding={onSelectBuilding}
            inputRef={searchInputRef}
          />
        </div>

        {/* Mode Switcher + Day/Night Toggle */}
        <div className="order-2 flex items-center gap-1.5 sm:gap-2 lg:order-3">
          <nav
            aria-label="Primary application modes"
            className="flex items-center rounded-xl border border-white/10 bg-navy-900/80 p-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeMode(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 ${
                    active
                      ? 'bg-cyan-500 text-navy-950 shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isNight ? 'Switch to Sunlit Day Mode' : 'Switch to Warm Evening Mode'}
            title={isNight ? 'Sunlit Day Mode (N)' : 'Warm Evening Mode (N)'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-navy-900/80 text-cyan-300 transition hover:border-cyan-400/50 hover:bg-navy-800"
          >
            {isNight ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-cyan-300" />}
          </button>
        </div>
      </div>
    </header>
  );
}
