import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RouteResult } from '../types/campus';

interface RouteOverlay3DProps {
  route: RouteResult | null;
}

/**
 * Renders the calculated A* / Dijkstra pedestrian route as an elevated glowing path
 * ribbon with animated directional pulse beads and Start / Destination pin beacons.
 */
export function RouteOverlay3D({ route }: RouteOverlay3DProps) {
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const startRingRef = useRef<THREE.Mesh>(null);
  const endRingRef = useRef<THREE.Mesh>(null);

  const curveData = useMemo(() => {
    if (!route || route.points.length < 2) return null;
    const pts = route.points.map((p) => new THREE.Vector3(p.x, 0.45, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.14);
    const tubeGeo = new THREE.TubeGeometry(curve, Math.max(24, pts.length * 14), 0.34, 8, false);
    const start = pts[0];
    const end = pts[pts.length - 1];
    return { curve, tubeGeo, start, end };
  }, [route]);

  useFrame((state) => {
    if (!curveData) return;
    const tBase = state.clock.elapsedTime * 0.22;
    const count = 4;
    for (let i = 0; i < count; i++) {
      const mesh = pulseRefs.current[i];
      if (!mesh) continue;
      const u = (tBase + i / count) % 1;
      const pt = curveData.curve.getPointAt(u);
      mesh.position.set(pt.x, pt.y + 0.35, pt.z);
    }

    const s = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.18;
    if (startRingRef.current) startRingRef.current.scale.set(s, s, 1);
    if (endRingRef.current) endRingRef.current.scale.set(s, s, 1);
  });

  if (!curveData) return null;

  return (
    <group name="active-route-overlay">
      {/* Main glowing route tube */}
      <mesh geometry={curveData.tubeGeo}>
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#06b6d4"
          emissiveIntensity={2.2}
          transparent
          opacity={0.92}
          toneMapped={false}
        />
      </mesh>

      {/* Traveling pulse markers showing direction of walk */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`pulse-${i}`}
          ref={(el) => {
            pulseRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.52, 12, 12]} />
          <meshStandardMaterial
            color="#facc15"
            emissive="#facc15"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Start marker (Emerald) */}
      <group position={[curveData.start.x, 0.3, curveData.start.z]}>
        <mesh ref={startRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[1.1, 1.65, 24]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={2.4}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 4.0, 8]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 4.4, 0]}>
          <sphereGeometry args={[0.8, 16, 16]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Destination marker (Cyan / Amber) */}
      <group position={[curveData.end.x, 0.3, curveData.end.z]}>
        <mesh ref={endRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[1.2, 1.9, 24]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#f97316"
            emissiveIntensity={2.5}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 4.8, 8]} />
          <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 5.2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.95, 1.8, 6]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#f97316"
            emissiveIntensity={2.5}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
