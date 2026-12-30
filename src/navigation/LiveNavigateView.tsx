import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CameraOff,
  Compass,
  Footprints,
  MapPin,
  Navigation,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { CAMPUS_BUILDINGS } from '../data/buildings';
import { CAMPUS_META, SIMULATION_PRESETS } from '../data/campusMeta';
import { PATH_NODES, PATH_EDGES, PATH_NODE_BY_ID } from '../data/pathGraph';
import { useCameraStream } from '../hooks/useCameraStream';
import { useDeviceOrientation } from '../hooks/useDeviceOrientation';
import { useGeolocation } from '../hooks/useGeolocation';
import type { Building, RouteResult } from '../types/campus';
import {
  calculateBearingDegrees,
  calculateSceneBearingDegrees,
  cardinalDirection,
  formatDistance,
  getGpsAccuracyStatus,
  haversineDistanceMeters,
  shortestAngleDelta,
} from '../utils/geo';
import { computeCampusRoute } from '../utils/pathfinding';
import { MiniMap } from '../components/MiniMap';
import { DirectionArrow } from './DirectionArrow';
import { PermissionGate } from './PermissionGate';

interface LiveNavigateViewProps {
  initialDestination: Building | null;
  onExit: () => void;
  onSelectDestination: (building: Building) => void;
}

type NavPhase = 'gate' | 'live' | 'simulation';

export function LiveNavigateView({
  initialDestination,
  onExit,
  onSelectDestination,
}: LiveNavigateViewProps) {
  const defaultDest =
    initialDestination ?? CAMPUS_BUILDINGS.find((b) => b.id === 'library') ?? CAMPUS_BUILDINGS[0];

  const [destination, setDestination] = useState<Building>(defaultDest);
  const [phase, setPhase] = useState<NavPhase>('gate');
  const [isStarting, setIsStarting] = useState(false);

  // Simulation Mode explicit state (never mixed silently with real GPS)
  const [simPresetId, setSimPresetId] = useState(SIMULATION_PRESETS[0].id);
  const [simStepIndex, setSimStepIndex] = useState(0);
  const [simHeadingDeg, setSimHeadingDeg] = useState(SIMULATION_PRESETS[0].headingDegrees);

  const camera = useCameraStream();
  const geo = useGeolocation();
  const orientation = useDeviceOrientation();

  const stopAllSensors = () => {
    camera.stop();
    geo.stop();
    orientation.stop();
  };

  useEffect(() => {
    return () => {
      stopAllSensors();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const simPreset =
    SIMULATION_PRESETS.find((p) => p.id === simPresetId) ?? SIMULATION_PRESETS[0];

  // Route computed along the pedestrian graph for simulation mode
  const simRoute: RouteResult | null = useMemo(() => {
    return computeCampusRoute(
      simPreset.nodeId,
      destination.entranceNodeId,
      PATH_NODES,
      PATH_EDGES,
    );
  }, [simPreset.nodeId, destination.entranceNodeId]);

  useEffect(() => {
    setSimStepIndex(0);
  }, [simPresetId, destination.id]);

  const handleStartLive = async () => {
    setIsStarting(true);
    setPhase('live');
    await camera.start();
    geo.start();
    await orientation.start();
    setIsStarting(false);
  };

  const handleStartSimulation = () => {
    stopAllSensors();
    setSimStepIndex(0);
    setSimHeadingDeg(simPreset.headingDegrees);
    setPhase('simulation');
  };

  const handleStopAndExit = () => {
    stopAllSensors();
    onExit();
  };

  // Destination geographic verification check
  const hasVerifiedDestGps =
    destination.coordinateVerificationStatus === 'verified' &&
    destination.latitude !== null &&
    destination.longitude !== null;

  // --- SIMULATION METRICS ---
  const currentSimNodeId =
    simRoute?.nodeIds[Math.min(simStepIndex, (simRoute?.nodeIds.length ?? 1) - 1)] ??
    simPreset.nodeId;
  const currentSimNode = PATH_NODE_BY_ID.get(currentSimNodeId) ?? PATH_NODES[0];
  const nextSimNodeId =
    simRoute && simStepIndex < simRoute.nodeIds.length - 1
      ? simRoute.nodeIds[simStepIndex + 1]
      : currentSimNodeId;
  const nextSimNode = PATH_NODE_BY_ID.get(nextSimNodeId) ?? currentSimNode;

  const simArrived =
    phase === 'simulation' &&
    simRoute !== null &&
    simStepIndex >= simRoute.nodeIds.length - 1;

  const simRemainingMeters = useMemo(() => {
    if (!simRoute || simArrived) return 0;
    let sum = 0;
    for (let i = simStepIndex; i < simRoute.points.length - 1; i++) {
      const a = simRoute.points[i];
      const b = simRoute.points[i + 1];
      sum += Math.hypot(b.x - a.x, b.z - a.z) * CAMPUS_META.sceneUnitToMeters;
    }
    return Math.round(sum);
  }, [simRoute, simStepIndex, simArrived]);

  const simTargetBearing = calculateSceneBearingDegrees(currentSimNode, nextSimNode);
  const simRelativeAngle = shortestAngleDelta(simTargetBearing, simHeadingDeg);

  // --- REAL GPS METRICS (only when destination GPS is verified!) ---
  const liveDistanceMeters =
    hasVerifiedDestGps && geo.reading
      ? haversineDistanceMeters(
          { latitude: geo.reading.latitude, longitude: geo.reading.longitude },
          { latitude: destination.latitude!, longitude: destination.longitude! },
        )
      : null;

  const liveBearingDeg =
    hasVerifiedDestGps && geo.reading
      ? calculateBearingDegrees(
          { latitude: geo.reading.latitude, longitude: geo.reading.longitude },
          { latitude: destination.latitude!, longitude: destination.longitude! },
        )
      : null;

  const liveHeading = orientation.headingDegrees ?? geo.reading?.heading ?? null;
  const liveRelativeAngle =
    liveBearingDeg !== null && liveHeading !== null
      ? shortestAngleDelta(liveBearingDeg, liveHeading)
      : 0;
  const liveArrived = liveDistanceMeters !== null && liveDistanceMeters <= 12;

  const accuracyInfo = getGpsAccuracyStatus(geo.reading?.accuracy ?? null);

  const isSim = phase === 'simulation';
  const activeInstruction = isSim
    ? simArrived
      ? `Arrived at ${destination.name}`
      : simRoute?.steps[Math.min(simStepIndex + 1, (simRoute?.steps.length ?? 1) - 1)]?.instruction ??
        'Follow highlighted walkway'
    : !hasVerifiedDestGps
      ? 'Verified GPS coordinates unavailable for this building — use Simulation Mode or campus map'
      : liveArrived
        ? `Arrived at ${destination.name}`
        : `Head ${liveBearingDeg !== null ? cardinalDirection(liveBearingDeg) : 'forward'} toward ${destination.shortName}`;

  const activeDistanceText = isSim
    ? `~${formatDistance(simRemainingMeters)}`
    : liveDistanceMeters !== null
      ? formatDistance(liveDistanceMeters)
      : 'Unverified';

  const handleAdvanceSimStep = () => {
    if (!simRoute) return;
    const nextIdx = Math.min(simStepIndex + 1, simRoute.nodeIds.length - 1);
    setSimStepIndex(nextIdx);
    if (nextIdx < simRoute.nodeIds.length - 1) {
      const curr = PATH_NODE_BY_ID.get(simRoute.nodeIds[nextIdx]);
      const ahead = PATH_NODE_BY_ID.get(simRoute.nodeIds[nextIdx + 1]);
      if (curr && ahead) {
        setSimHeadingDeg(Math.round(calculateSceneBearingDegrees(curr, ahead)));
      }
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-navy-950">
      {/* Live Rear Camera Feed or Stylized Backdrop */}
      {phase === 'live' && camera.status === 'active' ? (
        <video
          ref={camera.attachVideo}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 h-full w-full bg-[radial-gradient(circle_at_50%_30%,#0e3a57_0%,#08142b_55%,#040914_100%)]">
          {/* Subtle HUD perspective grid */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(34,211,238,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.22) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />
        </div>
      )}

      {/* Subtle dark vignette for HUD legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-950/75 via-transparent to-navy-950/90" />

      {/* PHASE 1: Permission Explanation Gate */}
      {phase === 'gate' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-start overflow-y-auto px-4 py-4 sm:justify-center">
          <div className="mb-2.5 flex w-full max-w-md shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-navy-900/90 px-3 py-2 backdrop-blur-md">
            <MapPin className="h-4 w-4 text-cyan-300" />
            <label htmlFor="live-dest-pick" className="text-xs text-slate-300">
              Destination
            </label>
            <select
              id="live-dest-pick"
              value={destination.id}
              onChange={(e) => {
                const b = CAMPUS_BUILDINGS.find((x) => x.id === e.target.value);
                if (b) {
                  setDestination(b);
                  onSelectDestination(b);
                }
              }}
              className="ml-auto max-w-[60%] rounded-lg border border-white/15 bg-navy-950 px-2.5 py-1 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              {CAMPUS_BUILDINGS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortName}
                </option>
              ))}
            </select>
          </div>
          <PermissionGate
            destinationName={destination.name}
            onStartLive={handleStartLive}
            onStartSimulation={handleStartSimulation}
            onCancel={handleStopAndExit}
            isStarting={isStarting}
          />
        </div>
      )}

      {/* PHASE 2 & 3: Active Live or Simulation Navigation Overlay */}
      {phase !== 'gate' && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between overflow-y-auto p-3 sm:p-5">
          {/* Top Navigation Bar Overlay */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="max-w-sm rounded-2xl border border-cyan-400/35 bg-navy-950/85 px-4 py-3 shadow-glass backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isSim
                      ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                      : 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
                  }`}
                >
                  {isSim ? (
                    <>
                      <PlayCircle className="h-3 w-3" /> Simulation Mode
                    </>
                  ) : (
                    <>
                      <Navigation className="h-3 w-3" /> Live Camera Nav
                    </>
                  )}
                </span>
                <span className="text-[11px] text-slate-300">
                  {isSim ? 'Illustrative path' : accuracyInfo.label}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-base font-semibold text-white">
                {destination.name}
              </h2>
              <p className="text-xs text-cyan-200/90">{activeInstruction}</p>
            </div>

            {/* Right Status Badges & Mode Switcher */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                {!isSim && (
                  <button
                    type="button"
                    onClick={handleStartSimulation}
                    className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-200 backdrop-blur-md transition hover:bg-amber-500/25"
                  >
                    Switch to Simulation
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStopAndExit}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-400/45 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-100 backdrop-blur-md transition hover:bg-rose-500/35"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop Navigation
                </button>
              </div>

              {/* Camera / GPS warning chips if unavailable or denied */}
              {phase === 'live' && camera.status !== 'active' && (
                <div className="flex max-w-xs items-center gap-2 rounded-xl border border-amber-400/35 bg-navy-950/85 px-3 py-1.5 text-[11px] text-amber-200 backdrop-blur-md">
                  <CameraOff className="h-3.5 w-3.5 shrink-0" />
                  <span>{camera.error ?? 'Camera unavailable — using map overlay'}</span>
                </div>
              )}
              {phase === 'live' && geo.error && (
                <div className="flex max-w-xs items-center gap-2 rounded-xl border border-rose-400/35 bg-navy-950/85 px-3 py-1.5 text-[11px] text-rose-200 backdrop-blur-md">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{geo.error}</span>
                </div>
              )}
              {phase === 'live' && !hasVerifiedDestGps && (
                <div className="flex max-w-xs items-center gap-2 rounded-xl border border-amber-400/35 bg-navy-950/85 px-3 py-1.5 text-[11px] text-amber-200 backdrop-blur-md">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Real GPS bearing disabled: building coordinates not survey-verified.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Center Directional Arrow HUD */}
          <div className="my-auto flex flex-col items-center justify-center gap-3 py-2">
            <DirectionArrow
              relativeAngleDeg={isSim ? simRelativeAngle : liveRelativeAngle}
              arrived={isSim ? simArrived : liveArrived}
              sensorAvailable={isSim ? true : liveHeading !== null}
            />

            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-navy-950/70 px-5 py-2.5 text-center backdrop-blur-md">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  {isSim ? 'Est. Remaining' : 'Distance'}
                </div>
                <div className="font-display text-lg font-bold text-white">{activeDistanceText}</div>
              </div>
              <div className="h-7 w-px bg-white/15" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Heading</div>
                <div className="flex items-center justify-center gap-1 font-display text-lg font-bold text-cyan-300">
                  <Compass className="h-4 w-4" />
                  {isSim
                    ? `${Math.round(simHeadingDeg)}° ${cardinalDirection(simHeadingDeg)}`
                    : liveHeading !== null
                      ? `${Math.round(liveHeading)}° ${cardinalDirection(liveHeading)}`
                      : 'N/A'}
                </div>
              </div>
              {isSim && simRoute && (
                <>
                  <div className="h-7 w-px bg-white/15" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Waypoint
                    </div>
                    <div className="font-display text-lg font-bold text-teal-300">
                      {Math.min(simStepIndex + 1, simRoute.nodeIds.length)}/{simRoute.nodeIds.length}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bottom Controls + Mini-map */}
          <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-end">
            {isSim ? (
              <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-navy-950/90 p-3.5 shadow-glass backdrop-blur-xl">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-amber-200">
                    Simulation Controls (Not Real GPS)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Simulated starting point"
                      value={simPresetId}
                      onChange={(e) => setSimPresetId(e.target.value)}
                      className="rounded-lg border border-white/15 bg-navy-900 px-2 py-1 text-[11px] text-white"
                    >
                      {SIMULATION_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          Start: {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Manual heading slider to demonstrate compass rotation */}
                <label className="mb-2 flex items-center gap-3 text-[11px] text-slate-300">
                  <span className="whitespace-nowrap">Phone Heading</span>
                  <input
                    type="range"
                    min={0}
                    max={359}
                    value={simHeadingDeg}
                    onChange={(e) => setSimHeadingDeg(Number(e.target.value))}
                    className="h-1.5 flex-1 accent-cyan-400"
                  />
                  <span className="w-10 text-right font-mono text-cyan-300">{simHeadingDeg}°</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAdvanceSimStep}
                    disabled={simArrived}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-navy-950 transition hover:bg-cyan-400 disabled:opacity-45"
                  >
                    <Footprints className="h-3.5 w-3.5" />
                    {simArrived ? 'Reached Destination' : 'Walk to Next Waypoint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimStepIndex(0);
                      setSimHeadingDeg(simPreset.headingDegrees);
                    }}
                    className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 transition hover:bg-white/10"
                    title="Restart simulation"
                    aria-label="Restart simulation"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-w-md rounded-2xl border border-white/15 bg-navy-950/75 px-4 py-2.5 text-[11px] text-slate-300 backdrop-blur-md">
                Camera-assisted directional navigation uses GPS bearing + compass sensors. For
                accurate building-level outdoor lock, add survey-verified WGS84 coordinates in{' '}
                <code className="text-cyan-300">src/data/buildings.ts</code>.
              </div>
            )}

            {/* Embedded Compact Mini-Map */}
            <div className="self-end">
              <MiniMap
                buildings={CAMPUS_BUILDINGS}
                selectedId={destination.id}
                route={isSim ? simRoute : null}
                cameraSnapshot={null}
                userPosition={
                  isSim
                    ? { x: currentSimNode.x, z: currentSimNode.z }
                    : null
                }
                userHeadingDeg={isSim ? simHeadingDeg : liveHeading}
                onSelectBuilding={(b) => {
                  setDestination(b);
                  onSelectDestination(b);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
