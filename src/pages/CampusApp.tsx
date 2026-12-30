import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Compass, Info } from 'lucide-react';
import { BuildingPanel } from '../components/BuildingPanel';
import { CameraControlsHUD } from '../components/CameraControlsHUD';
import { GuidedTourHUD } from '../components/GuidedTourHUD';
import { LoadingScreen } from '../components/LoadingScreen';
import { MiniMap } from '../components/MiniMap';
import { RoutePlannerPanel } from '../components/RoutePlannerPanel';
import { TopNav } from '../components/TopNav';
import { BUILDING_BY_ID, CAMPUS_BUILDINGS } from '../data/buildings';
import { CAMERA_PRESETS, CAMPUS_META } from '../data/campusMeta';
import { PATH_EDGES, PATH_NODES } from '../data/pathGraph';
import { DEFAULT_TOUR_STOPS } from '../data/tourStops';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { LiveNavigateView } from '../navigation/LiveNavigateView';
import type { CameraGoal } from '../scene/CameraController';
import type {
  AppMode,
  Building,
  CameraPreset,
  CameraSnapshot,
  PathAlgorithm,
  RouteResult,
  TourStop,
} from '../types/campus';
import { computeCampusRoute } from '../utils/pathfinding';

// Lazy-load the heavy 3D WebGL bundle for faster initial shell paint
const CampusScene = lazy(() =>
  import('../scene/CampusScene').then((m) => ({ default: m.CampusScene })),
);

export function CampusApp() {
  const [mode, setMode] = useState<AppMode>('explore');
  const [isNight, setIsNight] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);

  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [cameraGoal, setCameraGoal] = useState<CameraGoal | null>(null);
  const [cameraSnapshot, setCameraSnapshot] = useState<CameraSnapshot | null>(null);
  const cameraTokenRef = useRef(0);

  // Route planner state
  const [routePlannerOpen, setRoutePlannerOpen] = useState(false);
  const [startBuildingId, setStartBuildingId] = useState('main-gate');
  const [endBuildingId, setEndBuildingId] = useState('library');
  const [routeActive, setRouteActive] = useState(false);
  const [algorithm, setAlgorithm] = useState<PathAlgorithm>('astar');

  // Guided tour state
  const [tourStops, setTourStops] = useState<TourStop[]>(DEFAULT_TOUR_STOPS);
  const [tourIndex, setTourIndex] = useState(0);
  const [tourPlaying, setTourPlaying] = useState(false);

  // Subtle toast notifications
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  const flyTo = useCallback((position: { x: number; y: number; z: number }, target: { x: number; y: number; z: number }) => {
    cameraTokenRef.current += 1;
    setCameraGoal({ position, target, token: cameraTokenRef.current });
  }, []);

  const focusBuilding = useCallback(
    (building: Building, tight = false) => {
      setSelectedBuilding(building);
      const scale = tight ? 0.68 : 1;
      flyTo(
        {
          x: building.position.x + building.cameraOffset.x * scale,
          y: Math.max(5.5, building.position.y + building.cameraOffset.y * scale),
          z: building.position.z + building.cameraOffset.z * scale,
        },
        {
          x: building.position.x,
          y: Math.max(2, building.modelDimensions.height * 0.4),
          z: building.position.z,
        },
      );
    },
    [flyTo],
  );

  // Active pedestrian route
  const computedRoute: RouteResult | null = useMemo(() => {
    if (!routeActive && !routePlannerOpen) return null;
    const startB = BUILDING_BY_ID.get(startBuildingId);
    const endB = BUILDING_BY_ID.get(endBuildingId);
    if (!startB || !endB) return null;
    return computeCampusRoute(startB.entranceNodeId, endB.entranceNodeId, PATH_NODES, PATH_EDGES, {
      algorithm,
    });
  }, [routeActive, routePlannerOpen, startBuildingId, endBuildingId, algorithm]);

  const handlePreset = useCallback(
    (preset: CameraPreset) => {
      const cfg =
        preset === 'entrance'
          ? CAMERA_PRESETS.entrance
          : preset === 'walk'
            ? CAMERA_PRESETS.walk
            : CAMERA_PRESETS.aerial;
      flyTo(cfg.position, cfg.target);
    },
    [flyTo],
  );

  // Guided Tour transitions
  const goToTourStop = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(tourStops.length - 1, index));
      setTourIndex(clamped);
      const stop = tourStops[clamped];
      if (!stop) return;
      const b = BUILDING_BY_ID.get(stop.buildingId);
      setSelectedBuilding(b ?? null);
      flyTo(stop.cameraPosition, stop.cameraTarget);
    },
    [tourStops, flyTo],
  );

  useEffect(() => {
    if (mode !== 'tour' || !tourPlaying) return;
    const current = tourStops[tourIndex];
    const delayMs = (current?.durationSeconds ?? 7) * 1000;
    const timer = window.setTimeout(() => {
      if (tourIndex < tourStops.length - 1) {
        goToTourStop(tourIndex + 1);
      } else {
        setTourPlaying(false);
        showToast('Guided tour complete!');
      }
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [mode, tourPlaying, tourIndex, tourStops, goToTourStop, showToast]);

  const handleModeChange = useCallback(
    (nextMode: AppMode) => {
      setMode(nextMode);
      if (nextMode === 'tour') {
        setRoutePlannerOpen(false);
        setTourPlaying(false);
        goToTourStop(0);
      } else if (nextMode === 'explore') {
        setTourPlaying(false);
      } else if (nextMode === 'navigate') {
        setTourPlaying(false);
        setRoutePlannerOpen(false);
      }
    },
    [goToTourStop],
  );

  const handleAddToTour = useCallback(
    (building: Building) => {
      if (tourStops.some((s) => s.buildingId === building.id)) {
        showToast(`${building.shortName} is already in the tour`);
        return;
      }
      const nextStop: TourStop = {
        id: `custom-${building.id}`,
        buildingId: building.id,
        orderIndex: tourStops.length,
        title: building.name,
        narration: building.description,
        highlightFact: building.locationLabel,
        cameraPosition: {
          x: building.position.x + building.cameraOffset.x,
          y: Math.max(6, building.cameraOffset.y),
          z: building.position.z + building.cameraOffset.z,
        },
        cameraTarget: {
          x: building.position.x,
          y: Math.max(2, building.modelDimensions.height * 0.4),
          z: building.position.z,
        },
        durationSeconds: 7,
      };
      setTourStops((prev) => [...prev, nextStop]);
      showToast(`Added ${building.shortName} to Guided Tour`);
    },
    [tourStops, showToast],
  );

  const handlePlanRouteTo = useCallback(
    (building: Building) => {
      setEndBuildingId(building.id);
      if (startBuildingId === building.id) {
        setStartBuildingId(building.id === 'main-gate' ? 'chill-yard' : 'main-gate');
      }
      setRouteActive(true);
      setRoutePlannerOpen(true);
      setMode('explore');
    },
    [startBuildingId],
  );

  const handleNavigateHere = useCallback((building: Building) => {
    setSelectedBuilding(building);
    setEndBuildingId(building.id);
    setMode('navigate');
  }, []);

  const handleClearRoute = useCallback(() => {
    setRouteActive(false);
    setRoutePlannerOpen(false);
    showToast('Route cleared');
  }, [showToast]);

  const handleEscape = useCallback(() => {
    if (mode === 'tour') {
      setTourPlaying(false);
      setMode('explore');
    } else if (routePlannerOpen) {
      setRoutePlannerOpen(false);
    } else if (selectedBuilding) {
      setSelectedBuilding(null);
    }
  }, [mode, routePlannerOpen, selectedBuilding]);

  useKeyboardShortcuts({
    onEscape: handleEscape,
    onResetCamera: () => handlePreset('reset'),
    onToggleTheme: () => setIsNight((prev) => !prev),
    onFocusSearch: () => searchInputRef.current?.focus(),
  });

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Fallback dismiss in case WebGL takes longer or headless browsers defer onCreated
  useEffect(() => {
    const id = window.setTimeout(() => setSceneReady(true), 2400);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-navy-950 font-sans text-slate-100">
        {/* Loading Overlay */}
        <AnimatePresence>{!sceneReady && <LoadingScreen />}</AnimatePresence>

        {/* Top Navigation Bar */}
        <TopNav
          mode={mode}
          isNight={isNight}
          buildings={CAMPUS_BUILDINGS}
          searchInputRef={searchInputRef}
          onChangeMode={handleModeChange}
          onToggleTheme={() => setIsNight((p) => !p)}
          onSelectBuilding={(b) => {
            if (mode !== 'explore') setMode('explore');
            focusBuilding(b);
          }}
        />

        {/* Main Interactive Stage */}
        <main className="relative min-h-0 flex-1 overflow-hidden">
          {mode === 'navigate' ? (
            <div className="absolute inset-0">
              <LiveNavigateView
                initialDestination={selectedBuilding}
                onExit={() => setMode('explore')}
                onSelectDestination={(b) => setSelectedBuilding(b)}
              />
            </div>
          ) : (
            <>
              {/* 3D Canvas Layer */}
              <div className="absolute inset-0">
                <Suspense fallback={null}>
                  <CampusScene
                    selectedBuildingId={selectedBuilding?.id ?? null}
                    activeRoute={routeActive || routePlannerOpen ? computedRoute : null}
                    cameraGoal={cameraGoal}
                    isNight={isNight}
                    showLabels={showLabels}
                    onSelectBuilding={(b) => {
                      focusBuilding(b);
                    }}
                    onClearSelection={() => {
                      if (mode === 'explore') setSelectedBuilding(null);
                    }}
                    onCameraUpdate={setCameraSnapshot}
                    onSceneReady={handleSceneReady}
                  />
                </Suspense>
              </div>

              {/* Floating UI Overlay Container */}
              <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
                {/* Top HUD Row: Illustrative Layout Badge & Left/Right Drawers */}
                <div className="flex min-h-0 flex-1 items-start justify-between gap-3 overflow-hidden">
                  {/* Left Side: Route Planner Drawer OR Quick Start Badge */}
                  <div
                    className={
                      routePlannerOpen && mode === 'explore'
                        ? 'absolute inset-x-3 top-3 bottom-16 z-30 flex min-h-0 flex-col sm:static sm:inset-auto sm:max-h-full'
                        : 'flex max-h-full min-h-0 flex-col gap-2'
                    }
                  >
                    <AnimatePresence mode="wait">
                      {routePlannerOpen && mode === 'explore' ? (
                        <RoutePlannerPanel
                          key="route-panel"
                          buildings={CAMPUS_BUILDINGS}
                          startBuildingId={startBuildingId}
                          endBuildingId={endBuildingId}
                          algorithm={algorithm}
                          route={computedRoute}
                          onChangeStart={(id) => {
                            setStartBuildingId(id);
                            setRouteActive(true);
                          }}
                          onChangeEnd={(id) => {
                            setEndBuildingId(id);
                            setRouteActive(true);
                          }}
                          onChangeAlgorithm={setAlgorithm}
                          onSwap={() => {
                            setStartBuildingId(endBuildingId);
                            setEndBuildingId(startBuildingId);
                            setRouteActive(true);
                          }}
                          onClear={handleClearRoute}
                          onLaunchLiveNav={() => {
                            const dest = BUILDING_BY_ID.get(endBuildingId) ?? null;
                            if (dest) handleNavigateHere(dest);
                          }}
                          onClose={() => setRoutePlannerOpen(false)}
                        />
                      ) : (
                        mode === 'explore' && (
                          <motion.div
                            key="meta-badge"
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="pointer-events-auto hidden flex-col gap-1.5 sm:flex"
                          >
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-navy-950/90 px-3 py-1 text-[10px] font-medium text-amber-200 shadow-md backdrop-blur-md">
                              <Info className="h-3 w-3 shrink-0" />
                              <span>
                                Illustrative 3D layout · Ref: campus_map.pdf
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleModeChange('tour')}
                              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cyan-400/50 bg-navy-950/90 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 shadow-md backdrop-blur-md transition hover:bg-cyan-500/25"
                            >
                              <Compass className="h-3.5 w-3.5 text-cyan-300" />
                              Start Guided Tour ({tourStops.length} Stops)
                            </button>
                          </motion.div>
                        )
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Right Side: Building Info Drawer OR Camera Controls */}
                  <div className="flex max-h-full min-h-0 items-start gap-2.5">
                    <AnimatePresence>
                      {selectedBuilding && mode === 'explore' && (
                        <div className="absolute inset-x-3 top-3 bottom-16 z-30 flex min-h-0 flex-col sm:static sm:inset-auto sm:max-h-full">
                          <BuildingPanel
                            building={selectedBuilding}
                            isInTour={tourStops.some((s) => s.buildingId === selectedBuilding.id)}
                            onClose={() => setSelectedBuilding(null)}
                            onExploreBuilding={(b) => focusBuilding(b, true)}
                            onNavigateHere={handleNavigateHere}
                            onPlanRouteTo={handlePlanRouteTo}
                            onAddToTour={handleAddToTour}
                          />
                        </div>
                      )}
                    </AnimatePresence>

                    <div className="hidden sm:block">
                      <CameraControlsHUD
                        showLabels={showLabels}
                        routePlannerOpen={routePlannerOpen}
                        onPreset={handlePreset}
                        onToggleLabels={() => setShowLabels((p) => !p)}
                        onToggleRoutePlanner={() => {
                          setMode('explore');
                          setRoutePlannerOpen((prev) => {
                            const next = !prev;
                            if (next) setRouteActive(true);
                            return next;
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom HUD Row: Guided Tour Bar OR Mini-map & Compact Mobile Controls */}
                <div className="mt-2 flex items-end justify-between gap-3">
                  {mode === 'tour' ? (
                    <div className="flex-1">
                      <GuidedTourHUD
                        stops={tourStops}
                        currentIndex={tourIndex}
                        isPlaying={tourPlaying}
                        onPrev={() => goToTourStop(tourIndex - 1)}
                        onNext={() => goToTourStop(tourIndex + 1)}
                        onTogglePlay={() => setTourPlaying((p) => !p)}
                        onJumpTo={(idx) => goToTourStop(idx)}
                        onExit={() => {
                          setTourPlaying(false);
                          setMode('explore');
                        }}
                      />
                    </div>
                  ) : (
                    <>
                      {/* Mobile-only compact camera toolbar */}
                      <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl border border-white/15 bg-navy-950/80 p-1 backdrop-blur-md sm:hidden">
                        {(['aerial', 'entrance', 'reset'] as CameraPreset[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => handlePreset(p)}
                            className="rounded-lg px-2.5 py-1.5 text-[10px] font-medium capitalize text-slate-200 hover:bg-white/10"
                          >
                            {p}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setRoutePlannerOpen((prev) => !prev);
                            setRouteActive(true);
                          }}
                          className="rounded-lg bg-teal-500/25 px-2.5 py-1.5 text-[10px] font-semibold text-teal-200"
                        >
                          Route
                        </button>
                      </div>

                      <div className="hidden text-[10px] text-slate-400/90 sm:block">
                        <span className="rounded-lg border border-white/10 bg-navy-950/65 px-2.5 py-1 backdrop-blur-md">
                          {CAMPUS_META.ecosystem} · Drag to rotate · Scroll to zoom ·{' '}
                          <kbd className="text-slate-300">R</kbd> reset ·{' '}
                          <kbd className="text-slate-300">N</kbd> day/night
                        </span>
                      </div>

                      <div className="pointer-events-auto hidden sm:block">
                        <MiniMap
                          buildings={CAMPUS_BUILDINGS}
                          selectedId={selectedBuilding?.id ?? null}
                          route={routeActive || routePlannerOpen ? computedRoute : null}
                          cameraSnapshot={cameraSnapshot}
                          onSelectBuilding={(b) => focusBuilding(b)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Toast Feedback Banner */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-cyan-400/40 bg-navy-900/95 px-4 py-1.5 text-xs font-medium text-cyan-100 shadow-glass backdrop-blur-xl"
                role="status"
                aria-live="polite"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
