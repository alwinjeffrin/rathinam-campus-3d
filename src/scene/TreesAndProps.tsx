import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getRoofTileTexture } from './textures';

interface TreesAndPropsProps {
  isNight: boolean;
}

/**
 * High-realism instanced landscape props:
 * - Organic multi-cluster canopy trees in 3 natural foliage shades (ficus / neem / olive)
 * - Slender tropical palm trees flanking the Main Gate boulevard & Chill Yard
 * - Terracotta clay-tile Rathinam Housing villas with eaves & stone plinths
 * - Curved-arm architectural street lamps with warm evening luminaire glow
 */
export function TreesAndProps({ isNight }: TreesAndPropsProps) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownARef = useRef<THREE.InstancedMesh>(null);
  const crownBRef = useRef<THREE.InstancedMesh>(null);
  const crownCRef = useRef<THREE.InstancedMesh>(null);

  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmFrondRef = useRef<THREE.InstancedMesh>(null);

  const villaWallRef = useRef<THREE.InstancedMesh>(null);
  const villaRoofRef = useRef<THREE.InstancedMesh>(null);

  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  const roofTileTex = useMemo(() => getRoofTileTexture(), []);

  // Natural canopy tree placements framing avenues, campus edges, and courtyards
  const treeData = useMemo(() => {
    const pts: Array<{ x: number; z: number; s: number; rot: number }> = [];
    const add = (x: number, z: number, s = 1, rot = 0) => pts.push({ x, z, s, rot });

    // Lush northern railway buffer belt
    for (let x = -104; x <= 82; x += 8.2) {
      add(x, -40.2 + Math.sin(x * 0.2) * 0.8, 0.88 + ((Math.abs(x) * 7) % 9) * 0.04, x * 0.4);
      if (Math.abs(x) % 16 < 8) {
        add(x + 3.5, -38.8, 0.72, x * 0.9);
      }
    }

    // Central lawns & academic courtyard framing
    const clusters: Array<[number, number, number]> = [
      [5.5, -9.8, 1.08],
      [8.2, -13.5, 0.82],
      [19.5, -6.5, 0.92],
      [33.5, -7.8, 1.02],
      [35.2, -11.5, 0.76],
      [17.5, 8.8, 1.05],
      [21.2, 10.6, 0.8],
      [32.5, 8.8, 1.08],
      [27.8, 22.0, 0.95],
      [3.5, 24.5, 1.05],
      [1.2, 27.2, 0.8],
      // East Pollachi Rd green buffer
      [75.5, 15.0, 1.18],
      [79.0, 2.5, 1.05],
      [70.2, -2.5, 0.92],
      [65.5, -18.5, 1.08],
      [47.0, -34.2, 1.15],
      [29.5, -35.5, 0.94],
      [-23.5, -29.5, 1.15],
      [-27.5, -26.5, 0.85],
      [-36.5, -24.0, 1.08],
      [-40.0, -21.0, 0.8],
      // West sports & residential edges
      [-54.5, -22.5, 1.08],
      [-58.5, -20.5, 0.82],
      [-60.5, 4.5, 1.12],
      [-55.0, 16.5, 0.98],
      [-86.5, -4.5, 1.15],
      [-87.2, 11.5, 1.02],
      [-62.0, 22.5, 0.95],
      [-46.0, 28.0, 1.08],
      [-34.0, 32.0, 0.96],
      // Arts & IT park pockets
      [42.0, -31.5, 0.92],
      [68.5, -29.0, 1.08],
      [71.5, -25.0, 0.82],
      [49.8, 2.2, 0.82],
      // Southern green edge
      [-48, 37.5, 1.0],
      [-35, 38.2, 1.1],
      [-22, 37.0, 0.92],
      [-9, 38.4, 1.05],
      [5, 37.5, 0.96],
      [18, 38.2, 1.02],
      [29, 36.8, 0.9],
    ];
    clusters.forEach(([x, z, s], idx) => add(x, z, s, idx * 1.1));
    return pts;
  }, []);

  // Graceful palms lining Main Gate boulevard, NH-209 approach & Chill Yard plaza
  const palms = useMemo<Array<[number, number, number]>>(
    () => [
      [65.5, 11.2, 1.05],
      [63.2, -2.0, 0.96],
      [57.5, 4.8, 1.0],
      [52.0, 0.2, 0.92],
      [46.5, 5.2, 0.98],
      [39.0, 5.8, 1.02],
      [21.0, -0.5, 0.95],
      [8.5, 3.8, 1.0],
      [16.5, -8.5, 0.96],
      [-66.0, 9.0, 1.0],
      [-80.0, 16.5, 0.95],
    ],
    [],
  );

  // Rathinam Housing / Villas grid (authentic warm cottages matching campus_map.pdf)
  const villas = useMemo(() => {
    const arr: Array<{ x: number; z: number; rot: number }> = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const x = -53 + col * 4.5 + row * 1.1;
        const z = -12 + row * 5.2;
        if (Math.abs(z - 2) < 1.8 && col > 4) continue;
        arr.push({ x, z, rot: -0.35 });
      }
    }
    return arr;
  }, []);

  // Street lamps along key avenues
  const lamps = useMemo<Array<{ x: number; z: number; rot: number }>>(
    () => [
      { x: 60.5, z: 5.2, rot: 0 },
      { x: 48.5, z: 5.2, rot: 0 },
      { x: 35.5, z: 4.5, rot: 0 },
      { x: 22.5, z: 1.5, rot: 0.4 },
      { x: 14.5, z: -7.5, rot: 1.2 },
      { x: 22.5, z: -13.0, rot: 0.5 },
      { x: 16.0, z: -18.2, rot: Math.PI },
      { x: 4.0, z: -18.2, rot: Math.PI },
      { x: -7.0, z: -19.2, rot: Math.PI },
      { x: 32.0, z: -15.2, rot: -0.2 },
      { x: 48.0, z: -14.2, rot: 1.3 },
      { x: 51.0, z: -4.2, rot: 1.5 },
      { x: 44.0, z: 12.2, rot: -0.4 },
      { x: 26.0, z: 18.2, rot: 0 },
      { x: 10.0, z: 18.2, rot: 0 },
      { x: -10.0, z: 18.2, rot: 0 },
      { x: -26.0, z: 4.2, rot: -0.3 },
      { x: -40.0, z: -6.2, rot: -0.3 },
      { x: -56.0, z: -4.2, rot: -0.3 },
      { x: -68.0, z: -2.2, rot: -0.3 },
    ],
    [],
  );

  const FROND_COUNT = 7;

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (
      trunkRef.current &&
      crownARef.current &&
      crownBRef.current &&
      crownCRef.current
    ) {
      treeData.forEach((t, i) => {
        // Tapered bark trunk
        dummy.position.set(t.x, 1.35 * t.s, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        // Multi-cluster asymmetric canopy (eliminates lollipop/sphere look!)
        dummy.position.set(t.x, 3.15 * t.s, t.z);
        dummy.rotation.set(0.15, t.rot, 0.1);
        dummy.scale.set(t.s * 1.18, t.s * 0.78, t.s * 1.05);
        dummy.updateMatrix();
        crownARef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          t.x + Math.cos(t.rot) * 0.78 * t.s,
          2.8 * t.s,
          t.z + Math.sin(t.rot) * 0.72 * t.s,
        );
        dummy.rotation.set(-0.1, t.rot + 1.2, 0.15);
        dummy.scale.set(t.s * 0.9, t.s * 0.68, t.s * 0.85);
        dummy.updateMatrix();
        crownBRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          t.x - Math.cos(t.rot + 0.5) * 0.68 * t.s,
          3.45 * t.s,
          t.z - Math.sin(t.rot + 0.5) * 0.65 * t.s,
        );
        dummy.rotation.set(0.08, t.rot + 2.4, -0.1);
        dummy.scale.set(t.s * 0.78, t.s * 0.62, t.s * 0.76);
        dummy.updateMatrix();
        crownCRef.current!.setMatrixAt(i, dummy.matrix);
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      crownARef.current.instanceMatrix.needsUpdate = true;
      crownBRef.current.instanceMatrix.needsUpdate = true;
      crownCRef.current.instanceMatrix.needsUpdate = true;
    }

    if (palmTrunkRef.current && palmFrondRef.current) {
      let frondIdx = 0;
      palms.forEach(([px, pz, ps], i) => {
        const lean = (i % 2 === 0 ? 1 : -1) * 0.06;
        dummy.position.set(px, 2.7 * ps, pz);
        dummy.rotation.set(lean, i * 0.9, lean * 0.7);
        dummy.scale.set(ps, ps, ps);
        dummy.updateMatrix();
        palmTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        const topX = px + Math.sin(lean) * 2.4 * ps;
        const topY = 5.35 * ps;
        const topZ = pz - Math.sin(lean) * 1.9 * ps;
        for (let f = 0; f < FROND_COUNT; f++) {
          const ang = (f / FROND_COUNT) * Math.PI * 2 + i * 0.3;
          dummy.position.set(
            topX + Math.cos(ang) * 0.95 * ps,
            topY - 0.15 * ps,
            topZ + Math.sin(ang) * 0.95 * ps,
          );
          dummy.rotation.set(0, -ang, -0.52);
          dummy.scale.set(ps, ps, ps);
          dummy.updateMatrix();
          palmFrondRef.current!.setMatrixAt(frondIdx++, dummy.matrix);
        }
      });
      palmTrunkRef.current.instanceMatrix.needsUpdate = true;
      palmFrondRef.current.instanceMatrix.needsUpdate = true;
    }

    if (villaWallRef.current && villaRoofRef.current) {
      villas.forEach((v, i) => {
        dummy.position.set(v.x, 1.08, v.z);
        dummy.rotation.set(0, v.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        villaWallRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(v.x, 2.48, v.z);
        dummy.rotation.set(0, v.rot + Math.PI / 4, 0);
        dummy.updateMatrix();
        villaRoofRef.current!.setMatrixAt(i, dummy.matrix);
      });
      villaWallRef.current.instanceMatrix.needsUpdate = true;
      villaRoofRef.current.instanceMatrix.needsUpdate = true;
    }

    if (poleRef.current && armRef.current && bulbRef.current) {
      lamps.forEach((l, i) => {
        dummy.position.set(l.x, 1.9, l.z);
        dummy.rotation.set(0, l.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(l.x + Math.cos(l.rot) * 0.36, 3.72, l.z + Math.sin(l.rot) * 0.36);
        dummy.rotation.set(0, -l.rot, 0);
        dummy.updateMatrix();
        armRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(l.x + Math.cos(l.rot) * 0.62, 3.64, l.z + Math.sin(l.rot) * 0.62);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        bulbRef.current!.setMatrixAt(i, dummy.matrix);
      });
      poleRef.current.instanceMatrix.needsUpdate = true;
      armRef.current.instanceMatrix.needsUpdate = true;
      bulbRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [treeData, palms, villas, lamps]);

  return (
    <group name="campus-trees-villas-lamps">
      {/* Organic Multi-Cluster Canopy Trees */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, treeData.length]} castShadow>
        <cylinderGeometry args={[0.16, 0.28, 2.7, 7]} />
        <meshStandardMaterial color={isNight ? '#3d3027' : '#5e4938'} roughness={0.96} />
      </instancedMesh>
      <instancedMesh ref={crownARef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial color={isNight ? '#213c2a' : '#3d6338'} roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={crownBRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color={isNight ? '#2a4a33' : '#507843'} roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={crownCRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial color={isNight ? '#2e5135' : '#61894b'} roughness={0.9} />
      </instancedMesh>

      {/* Tropical Boulevard Palms */}
      <instancedMesh ref={palmTrunkRef} args={[undefined, undefined, palms.length]} castShadow>
        <cylinderGeometry args={[0.12, 0.22, 5.4, 7]} />
        <meshStandardMaterial color={isNight ? '#44382f' : '#73604e'} roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={palmFrondRef} args={[undefined, undefined, palms.length * FROND_COUNT]} castShadow>
        <boxGeometry args={[2.1, 0.08, 0.42]} />
        <meshStandardMaterial color={isNight ? '#25442b' : '#4a7239'} roughness={0.88} />
      </instancedMesh>

      {/* Realistic Terracotta Rathinam Housing Villas */}
      <instancedMesh ref={villaWallRef} args={[undefined, undefined, villas.length]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 2.16, 3.0]} />
        <meshStandardMaterial
          color={isNight ? '#9d958c' : '#e6dfd3'}
          emissive={isNight ? '#ffca7a' : '#000000'}
          emissiveIntensity={isNight ? 0.14 : 0}
          roughness={0.88}
        />
      </instancedMesh>
      <instancedMesh ref={villaRoofRef} args={[undefined, undefined, villas.length]} castShadow receiveShadow>
        <coneGeometry args={[2.5, 1.05, 4]} />
        <meshStandardMaterial
          map={roofTileTex}
          color={isNight ? '#7c4c3c' : '#b26b54'}
          roughness={0.86}
        />
      </instancedMesh>

      {/* Curved-arm Architectural Street Lamps */}
      <instancedMesh ref={poleRef} args={[undefined, undefined, lamps.length]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 3.8, 7]} />
        <meshStandardMaterial color="#2c333b" metalness={0.62} roughness={0.38} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[undefined, undefined, lamps.length]}>
        <boxGeometry args={[0.85, 0.06, 0.08]} />
        <meshStandardMaterial color="#2c333b" metalness={0.62} roughness={0.38} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, lamps.length]}>
        <boxGeometry args={[0.26, 0.09, 0.16]} />
        <meshStandardMaterial
          color={isNight ? '#ffebb8' : '#d6dce2'}
          emissive={isNight ? '#ffcf7d' : '#000000'}
          emissiveIntensity={isNight ? 2.4 : 0}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
