import { useEffect, useRef, type ComponentRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraSnapshot, Vec3 } from '../types/campus';

export interface CameraGoal {
  position: Vec3;
  target: Vec3;
  token: number;
}

interface CameraControllerProps {
  goal: CameraGoal | null;
  onCameraUpdate?: (snapshot: CameraSnapshot) => void;
}

/**
 * Smooth OrbitControls wrapper with non-fighting damped fly-to camera transitions.
 * As soon as the user drags or scrolls, any active transition releases immediately.
 */
export function CameraController({ goal, onCameraUpdate }: CameraControllerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const isAnimating = useRef(false);
  const lastEmitTime = useRef(0);

  useEffect(() => {
    if (!goal) return;
    desiredPos.current = new THREE.Vector3(goal.position.x, goal.position.y, goal.position.z);
    desiredTarget.current = new THREE.Vector3(goal.target.x, goal.target.y, goal.target.z);
    isAnimating.current = true;
  }, [goal]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimating.current && desiredPos.current && desiredTarget.current) {
      const lerpAlpha = 1 - Math.exp(-Math.min(delta, 0.08) * 3.8);
      camera.position.lerp(desiredPos.current, lerpAlpha);
      controls.target.lerp(desiredTarget.current, lerpAlpha);
      controls.update();

      const posDone = camera.position.distanceTo(desiredPos.current) < 0.18;
      const targetDone = controls.target.distanceTo(desiredTarget.current) < 0.18;
      if (posDone && targetDone) {
        isAnimating.current = false;
      }
    }

    // Throttle mini-map camera cone updates to ~15Hz
    if (onCameraUpdate && state.clock.elapsedTime - lastEmitTime.current > 0.065) {
      lastEmitTime.current = state.clock.elapsedTime;
      const dx = controls.target.x - camera.position.x;
      const dz = controls.target.z - camera.position.z;
      const azimuthRad = Math.atan2(dx, dz);
      onCameraUpdate({
        position: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
        target: { x: controls.target.x, y: controls.target.y, z: controls.target.z },
        azimuthRad,
      });
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.62}
      panSpeed={0.85}
      zoomSpeed={0.95}
      minDistance={9}
      maxDistance={155}
      maxPolarAngle={Math.PI / 2 - 0.055}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
