import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { CAMPUS_BUILDINGS } from '../data/buildings';
import { CAMERA_PRESETS } from '../data/campusMeta';
import type { Building, CameraSnapshot, RouteResult } from '../types/campus';
import { WebGLFallback } from '../components/WebGLFallback';
import { BuildingLabels } from './BuildingLabels';
import { BuildingMesh } from './BuildingMesh';
import { CameraController, type CameraGoal } from './CameraController';
import { GroundAndRoads } from './GroundAndRoads';
import { RouteOverlay3D } from './RouteOverlay3D';
import { TreesAndProps } from './TreesAndProps';

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

interface CampusSceneProps {
  selectedBuildingId: string | null;
  activeRoute: RouteResult | null;
  cameraGoal: CameraGoal | null;
  isNight: boolean;
  showLabels: boolean;
  onSelectBuilding: (building: Building) => void;
  onClearSelection: () => void;
  onCameraUpdate: (snapshot: CameraSnapshot) => void;
  onSceneReady: () => void;
}

export function CampusScene({
  selectedBuildingId,
  activeRoute,
  cameraGoal,
  isNight,
  showLabels,
  onSelectBuilding,
  onClearSelection,
  onCameraUpdate,
  onSceneReady,
}: CampusSceneProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglSupported] = useState(() => detectWebGL());

  useEffect(() => {
    if (!webglSupported) onSceneReady();
  }, [webglSupported, onSceneReady]);

  if (!webglSupported) {
    return (
      <WebGLFallback
        buildings={CAMPUS_BUILDINGS}
        selectedBuildingId={selectedBuildingId}
        onSelectBuilding={onSelectBuilding}
      />
    );
  }

  const fallbackUI = (
    <WebGLFallback
      buildings={CAMPUS_BUILDINGS}
      selectedBuildingId={selectedBuildingId}
      onSelectBuilding={onSelectBuilding}
    />
  );

  return (
    <SceneErrorBoundary fallback={fallbackUI}>
      <div className="relative h-full w-full" role="region" aria-label="Interactive 3D Campus Map">
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{
            position: [
              CAMERA_PRESETS.aerial.position.x,
              CAMERA_PRESETS.aerial.position.y,
              CAMERA_PRESETS.aerial.position.z,
            ],
            fov: 36,
            near: 0.5,
            far: 520,
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: isNight ? 1.05 : 1.02,
          }}
          onCreated={() => onSceneReady()}
          onPointerMissed={() => onClearSelection()}
        >
          {/* Realistic Sky & Soft Aerial Perspective Fog */}
          <color attach="background" args={[isNight ? '#162133' : '#c9dceb']} />
          <fog attach="fog" args={[isNight ? '#213048' : '#d8e4ed', 145, 360]} />

          {isNight ? (
            /* Warm Blue-Hour Twilight Sky */
            <Sky
              distance={420}
              sunPosition={[-110, 4, -75]}
              turbidity={8}
              rayleigh={2.8}
              mieCoefficient={0.01}
              mieDirectionalG={0.86}
            />
          ) : (
            /* Crisp Golden Late-Afternoon Coimbatore Sky */
            <Sky
              distance={420}
              sunPosition={[95, 38, 65]}
              turbidity={5.5}
              rayleigh={1.35}
              mieCoefficient={0.005}
              mieDirectionalG={0.8}
            />
          )}

          {/* Zero-download Procedural IBL Environment for Realistic Glass & Metal Reflections */}
          <Environment resolution={128} frames={1} environmentIntensity={isNight ? 0.48 : 0.72}>
            <Lightformer
              form="rect"
              intensity={isNight ? 0.8 : 1.6}
              color={isNight ? '#4c6ea0' : '#d4e9ff'}
              position={[0, 12, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[36, 36, 1]}
            />
            <Lightformer
              form="circle"
              intensity={isNight ? 2.1 : 3.2}
              color={isNight ? '#f0b67a' : '#fff1d1'}
              position={isNight ? [-18, 3, -12] : [18, 9, 12]}
              scale={10}
            />
            <Lightformer
              form="rect"
              intensity={isNight ? 0.45 : 0.65}
              color={isNight ? '#2d3b32' : '#768f63'}
              position={[0, -6, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[40, 40, 1]}
            />
          </Environment>

          {/* Calibrated Architectural Lighting Rig */}
          <ambientLight intensity={isNight ? 0.24 : 0.34} color={isNight ? '#9db6db' : '#f4f7fa'} />
          <hemisphereLight
            args={
              isNight
                ? ['#5b7db0', '#2b241d', 0.58]
                : ['#d4e8ff', '#627350', 0.78]
            }
          />
          <directionalLight
            position={isNight ? [-68, 34, -42] : [82, 62, 58]}
            intensity={isNight ? 0.72 : 2.35}
            color={isNight ? '#a6c4f0' : '#fff0d4'}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-115}
            shadow-camera-right={115}
            shadow-camera-top={85}
            shadow-camera-bottom={-85}
            shadow-camera-near={12}
            shadow-camera-far={260}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
            shadow-radius={3}
          />
          {/* Warm evening dusk rim fill from west horizon */}
          {isNight ? (
            <>
              <directionalLight position={[-85, 16, 40]} intensity={0.48} color="#f0ae72" />
              <pointLight position={[13, 6.5, -2]} intensity={18} distance={34} color="#ffd08a" />
              <pointLight position={[68, 6.5, 6]} intensity={14} distance={28} color="#ffd599" />
            </>
          ) : (
            <directionalLight position={[-70, 28, -50]} intensity={0.42} color="#c2dcf5" />
          )}

          <Suspense fallback={null}>
            <GroundAndRoads isNight={isNight} />
            <TreesAndProps isNight={isNight} />

            {CAMPUS_BUILDINGS.map((b) => (
              <BuildingMesh
                key={b.id}
                building={b}
                isSelected={selectedBuildingId === b.id}
                isHovered={hoveredId === b.id}
                isNight={isNight}
                onSelect={onSelectBuilding}
                onHover={setHoveredId}
              />
            ))}

            <RouteOverlay3D route={activeRoute} />

            <BuildingLabels
              buildings={CAMPUS_BUILDINGS}
              selectedId={selectedBuildingId}
              hoveredId={hoveredId}
              visible={showLabels}
              onSelect={onSelectBuilding}
            />
          </Suspense>

          <CameraController goal={cameraGoal} onCameraUpdate={onCameraUpdate} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
