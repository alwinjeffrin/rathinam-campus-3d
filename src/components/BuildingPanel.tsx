import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Eye,
  Info,
  MapPin,
  Navigation,
  Plus,
  Route,
  X,
} from 'lucide-react';
import { CATEGORY_CONFIG } from '../data/campusMeta';
import type { Building } from '../types/campus';

interface BuildingPanelProps {
  building: Building;
  isInTour: boolean;
  onClose: () => void;
  onExploreBuilding: (building: Building) => void;
  onNavigateHere: (building: Building) => void;
  onPlanRouteTo: (building: Building) => void;
  onAddToTour: (building: Building) => void;
}

export function BuildingPanel({
  building,
  isInTour,
  onClose,
  onExploreBuilding,
  onNavigateHere,
  onPlanRouteTo,
  onAddToTour,
}: BuildingPanelProps) {
  const cat = CATEGORY_CONFIG[building.category];

  return (
    <motion.aside
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 28 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      aria-label={`${building.name} details`}
      className="pointer-events-auto flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-navy-900/95 shadow-glass backdrop-blur-xl sm:w-[360px]"
    >
      {/* Header Banner */}
      <div className="relative border-b border-white/10 bg-gradient-to-br from-navy-800/90 to-navy-950/90 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cat.bgClass} ${cat.textClass} ${cat.borderClass}`}
              >
                {cat.label}
              </span>
              {building.code && (
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-200">
                  {building.code}
                </span>
              )}
              {building.floors && (
                <span className="text-[10px] text-slate-400">{building.floors} Floors</span>
              )}
            </div>
            <h2 className="mt-2 font-display text-lg font-bold leading-snug text-white">
              {building.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span>{building.locationLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close building info panel"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {/* Optional Photo or Architectural Placeholder */}
        {building.image ? (
          <img
            src={building.image}
            alt={building.name}
            className="h-36 w-full rounded-xl object-cover ring-1 ring-white/10"
          />
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-navy-950/60 px-3 py-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: building.accentColor }}
              />
              <span>3D Architectural Preview Active</span>
            </div>
            <span className="text-[10px] text-slate-500">Photo optional</span>
          </div>
        )}

        <p className="text-sm leading-relaxed text-slate-200">{building.description}</p>

        {/* Facilities */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Available Facilities
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {building.facilities.map((facility) => (
              <span
                key={facility}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200"
              >
                {facility}
              </span>
            ))}
          </div>
        </div>

        {/* Data Verification Transparency */}
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-100/90">
          <div className="flex items-center gap-1.5 font-semibold text-amber-200">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              Coordinate Status:{' '}
              {building.coordinateVerificationStatus === 'verified'
                ? 'Survey Verified (WGS84)'
                : 'Illustrative 3D Layout'}
            </span>
          </div>
          <p className="mt-1 text-amber-100/80">{building.dataSourceNote}</p>
          <div className="mt-1.5 font-mono text-[10px] text-slate-400">
            Scene XZ: ({building.position.x}, {building.position.z}) · GPS:{' '}
            {building.latitude !== null && building.longitude !== null
              ? `${building.latitude.toFixed(5)}, ${building.longitude.toFixed(5)}`
              : 'Not yet surveyed'}
          </div>
        </div>
      </div>

      {/* Primary Actions Footer */}
      <div className="space-y-2 border-t border-white/10 bg-navy-950/70 p-3.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onExploreBuilding(building)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Eye className="h-3.5 w-3.5" />
            Explore Building
          </button>
          <button
            type="button"
            onClick={() => onNavigateHere(building)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-navy-950 transition hover:bg-cyan-400"
          >
            <Navigation className="h-3.5 w-3.5" />
            Navigate Here
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onPlanRouteTo(building)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Route className="h-3.5 w-3.5 text-teal-300" />
            Plan Route
          </button>
          <button
            type="button"
            onClick={() => onAddToTour(building)}
            disabled={isInTour}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:border-emerald-400/30 disabled:bg-emerald-500/10 disabled:text-emerald-200"
          >
            {isInTour ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                In Guided Tour
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5 text-amber-300" />
                Add to Tour
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subtle shortcut hint */}
      <div className="hidden items-center justify-center gap-2 border-t border-white/5 bg-navy-950/90 py-1.5 text-[10px] text-slate-500 sm:flex">
        <Compass className="h-3 w-3" /> Drag to orbit · Scroll to zoom · Esc to close
      </div>
    </motion.aside>
  );
}
