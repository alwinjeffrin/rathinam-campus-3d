import { AlertCircle, MapPin } from 'lucide-react';
import { CATEGORY_CONFIG } from '../data/campusMeta';
import type { Building } from '../types/campus';

interface WebGLFallbackProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  onSelectBuilding: (building: Building) => void;
}

/**
 * Accessible fallback rendered if WebGL is disabled or unavailable on the user's device.
 * Keeps building discovery and route exploration functional without crashing.
 */
export function WebGLFallback({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
}: WebGLFallbackProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-navy-950 p-6">
      <div className="w-full max-w-3xl rounded-2xl border border-amber-400/30 bg-navy-900/90 p-6 shadow-glass">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" />
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              3D Graphics (WebGL) Unavailable
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Your browser or device does not currently allow WebGL rendering. You can still browse
              every campus building, inspect facilities, and use the Route Planner below.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {buildings.map((b) => {
            const cat = CATEGORY_CONFIG[b.category];
            const selected = b.id === selectedBuildingId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBuilding(b)}
                className={`rounded-xl border p-3 text-left transition ${
                  selected
                    ? 'border-cyan-400 bg-cyan-500/15'
                    : 'border-white/10 bg-navy-950/70 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: cat.color }} />
                  <span className="truncate text-xs font-semibold text-white">{b.shortName}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{cat.label}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
