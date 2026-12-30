import { Camera, Compass, MapPin, ShieldCheck, PlayCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface PermissionGateProps {
  destinationName: string;
  onStartLive: () => void;
  onStartSimulation: () => void;
  onCancel: () => void;
  isStarting: boolean;
}

/**
 * Transparent permission explanation screen shown BEFORE requesting
 * camera, GPS, or iOS orientation permissions.
 */
export function PermissionGate({
  destinationName,
  onStartLive,
  onStartSimulation,
  onCancel,
  isStarting,
}: PermissionGateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="mx-auto w-full max-w-md rounded-2xl border border-cyan-400/30 bg-navy-900/95 p-5 shadow-glass backdrop-blur-xl"
      role="dialog"
      aria-labelledby="perm-title"
    >
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h2 id="perm-title" className="font-display text-lg font-semibold text-white">
            Live Camera Navigation
          </h2>
          <p className="text-xs text-slate-300">Destination: {destinationName}</p>
        </div>
      </div>

      <p className="mb-4 text-sm leading-relaxed text-slate-300">
        To show directional arrows over your rear camera view, Rathinam Campus 3D needs temporary
        access to the sensors below. Nothing is recorded or uploaded.
      </p>

      <ul className="mb-3.5 space-y-2 text-xs text-slate-200">
        <li className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
          <Camera className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <div>
            <strong className="font-medium text-white">Rear Camera</strong> — Live visual backdrop
            for camera-assisted wayfinding.
          </div>
        </li>
        <li className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
          <div>
            <strong className="font-medium text-white">Location (GPS)</strong> — Tracks your outdoor
            position and calculates remaining distance.
          </div>
        </li>
        <li className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
          <div>
            <strong className="font-medium text-white">Device Orientation</strong> — Rotates the
            guidance arrow as you turn your phone.
          </div>
        </li>
      </ul>

      <div className="mb-3.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-100">
        <strong className="font-semibold text-amber-200">Illustrative Data Notice:</strong> Verified
        building-level GPS coordinates are not yet loaded. Real GPS readings are never silently
        replaced — use <strong className="text-white">Simulation Mode</strong> below to test
        turn-by-turn guidance indoors or on desktop.
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onStartLive}
          disabled={isStarting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-cyan-400 disabled:opacity-60"
        >
          <Camera className="h-4 w-4" />
          {isStarting ? 'Requesting Sensors…' : 'Allow Sensors & Start Live Mode'}
        </button>
        <button
          type="button"
          onClick={onStartSimulation}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-2.5 text-sm font-medium text-teal-200 transition hover:bg-teal-500/25"
        >
          <PlayCircle className="h-4 w-4" />
          Try Simulation Mode (Desktop / Indoors)
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-xl px-4 py-2 text-xs font-medium text-slate-400 transition hover:text-white"
        >
          Back to Explore 3D
        </button>
      </div>
    </motion.div>
  );
}
