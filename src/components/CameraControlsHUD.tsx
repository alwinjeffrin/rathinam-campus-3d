import { Eye, Footprints, Globe, RotateCcw, Route, Tag } from 'lucide-react';
import type { CameraPreset } from '../types/campus';

interface CameraControlsHUDProps {
  showLabels: boolean;
  routePlannerOpen: boolean;
  onPreset: (preset: CameraPreset) => void;
  onToggleLabels: () => void;
  onToggleRoutePlanner: () => void;
}

export function CameraControlsHUD({
  showLabels,
  routePlannerOpen,
  onPreset,
  onToggleLabels,
  onToggleRoutePlanner,
}: CameraControlsHUDProps) {
  const buttons = [
    { id: 'aerial' as const, label: 'Aerial', icon: Globe, onClick: () => onPreset('aerial') },
    { id: 'entrance' as const, label: 'Gate', icon: Eye, onClick: () => onPreset('entrance') },
    { id: 'walk' as const, label: 'Walk', icon: Footprints, onClick: () => onPreset('walk') },
    { id: 'reset' as const, label: 'Reset', icon: RotateCcw, onClick: () => onPreset('reset') },
  ];

  return (
    <div
      className="pointer-events-auto flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-navy-950/85 p-1.5 shadow-glass backdrop-blur-xl"
      role="toolbar"
      aria-label="3D camera controls"
    >
      {buttons.map((b) => {
        const Icon = b.icon;
        return (
          <button
            key={b.id}
            type="button"
            onClick={b.onClick}
            title={`${b.label} view`}
            aria-label={`${b.label} camera view`}
            className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-2 text-[10px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-cyan-300"
          >
            <Icon className="h-4 w-4" />
            <span>{b.label}</span>
          </button>
        );
      })}

      <div className="my-0.5 h-px bg-white/10" />

      <button
        type="button"
        onClick={onToggleLabels}
        aria-pressed={showLabels}
        title="Toggle building labels"
        aria-label="Toggle building labels"
        className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-2 text-[10px] font-medium transition ${
          showLabels
            ? 'bg-cyan-500/20 text-cyan-300'
            : 'text-slate-400 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Tag className="h-4 w-4" />
        <span>Labels</span>
      </button>

      <button
        type="button"
        onClick={onToggleRoutePlanner}
        aria-pressed={routePlannerOpen}
        title="Toggle pedestrian route planner"
        aria-label="Toggle route planner"
        className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-2 text-[10px] font-medium transition ${
          routePlannerOpen
            ? 'bg-teal-500/25 text-teal-200 ring-1 ring-teal-400/40'
            : 'text-slate-300 hover:bg-white/10 hover:text-teal-300'
        }`}
      >
        <Route className="h-4 w-4" />
        <span>Route</span>
      </button>
    </div>
  );
}
