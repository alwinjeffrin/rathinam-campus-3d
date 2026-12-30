import { motion } from 'framer-motion';
import {
  ArrowUp,
  Clock,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Footprints,
  Navigation,
  Route,
  Trash2,
  X,
} from 'lucide-react';
import type { Building, PathAlgorithm, RouteResult } from '../types/campus';
import { formatDistance } from '../utils/geo';

interface RoutePlannerPanelProps {
  buildings: Building[];
  startBuildingId: string;
  endBuildingId: string;
  algorithm: PathAlgorithm;
  route: RouteResult | null;
  onChangeStart: (id: string) => void;
  onChangeEnd: (id: string) => void;
  onChangeAlgorithm: (alg: PathAlgorithm) => void;
  onSwap: () => void;
  onClear: () => void;
  onLaunchLiveNav: () => void;
  onClose: () => void;
}

function StepIcon({ type }: { type: RouteResult['steps'][number]['turnType'] }) {
  if (type === 'left') return <CornerUpLeft className="h-3.5 w-3.5 text-cyan-300" />;
  if (type === 'right') return <CornerUpRight className="h-3.5 w-3.5 text-cyan-300" />;
  if (type === 'arrive') return <Flag className="h-3.5 w-3.5 text-orange-300" />;
  if (type === 'start') return <Footprints className="h-3.5 w-3.5 text-emerald-300" />;
  return <ArrowUp className="h-3.5 w-3.5 text-slate-300" />;
}

export function RoutePlannerPanel({
  buildings,
  startBuildingId,
  endBuildingId,
  algorithm,
  route,
  onChangeStart,
  onChangeEnd,
  onChangeAlgorithm,
  onSwap,
  onClear,
  onLaunchLiveNav,
  onClose,
}: RoutePlannerPanelProps) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.2 }}
      aria-label="Campus route planner"
      className="pointer-events-auto flex max-h-full w-full flex-col overflow-hidden rounded-2xl border border-cyan-400/30 bg-navy-900/95 shadow-glass backdrop-blur-xl sm:w-[340px]"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-cyan-300" />
          <h2 className="font-display text-sm font-bold text-white">Pedestrian Route Planner</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close route planner"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 border-b border-white/10 p-4">
        <div className="space-y-2">
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Start Location
            </span>
            <select
              value={startBuildingId}
              onChange={(e) => onChangeStart(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-navy-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortName} ({b.category})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-orange-300">
              <span className="h-2 w-2 rounded-full bg-orange-400" /> Destination
            </span>
            <select
              value={endBuildingId}
              onChange={(e) => onChangeEnd(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-navy-950 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortName} ({b.category})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Algorithm & Quick Swap */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-navy-950 p-0.5">
            {(['astar', 'dijkstra'] as PathAlgorithm[]).map((alg) => (
              <button
                key={alg}
                type="button"
                onClick={() => onChangeAlgorithm(alg)}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase transition ${
                  algorithm === alg ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                {alg === 'astar' ? 'A*' : 'Dijkstra'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onSwap}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 transition hover:bg-white/10"
          >
            Swap
          </button>
        </div>

        {/* Quick popular presets */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Gate → Library', s: 'main-gate', e: 'library' },
            { label: 'Library → Auditorium', s: 'library', e: 'admin-block' },
            { label: 'RTC → Canteen', s: 'engineering-block', e: 'canteen' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onChangeStart(preset.s);
                onChangeEnd(preset.e);
              }}
              className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Route Summary & Directions */}
      {route ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="grid grid-cols-2 gap-2 border-b border-white/10 bg-navy-950/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Footprints className="h-4 w-4 text-cyan-300" />
              <div>
                <div className="text-[10px] uppercase text-slate-400">Est. Distance</div>
                <div className="text-sm font-bold text-white">
                  ~{formatDistance(route.estimatedDistanceMeters)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-300" />
              <div>
                <div className="text-[10px] uppercase text-slate-400">Walk Time</div>
                <div className="text-sm font-bold text-white">
                  ~{route.estimatedWalkMinutes} min
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
            {route.isIllustrativeEstimate && (
              <div className="mb-2 rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1.5 text-[10px] text-amber-200">
                Estimated distance based on illustrative campus scale (~1 unit = 4m).
              </div>
            )}
            {route.steps.map((step, i) => (
              <div
                key={`${step.nodeId}-${i}`}
                className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-white/5 px-3 py-2 text-xs"
              >
                <div className="mt-0.5 shrink-0">
                  <StepIcon type={step.turnType} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-100">{step.instruction}</p>
                  {step.distanceMeters > 0 && (
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      ~{formatDistance(step.distanceMeters)} segment
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 bg-navy-950/75 p-3">
            <button
              type="button"
              onClick={onLaunchLiveNav}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-navy-950 transition hover:bg-cyan-400"
            >
              <Navigation className="h-3.5 w-3.5" />
              Live Navigate
            </button>
            <button
              type="button"
              onClick={onClear}
              className="flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 text-center text-xs text-slate-400">
          Select two campus buildings to compute the shortest pedestrian walkway route.
        </div>
      )}
    </motion.aside>
  );
}
