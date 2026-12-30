import { useMemo } from 'react';
import { PATH_EDGES, PATH_NODE_BY_ID } from '../data/pathGraph';
import { getAsphaltPBR, getGrassPBR, getPaverTexture } from './textures';

interface GroundAndRoadsProps {
  isNight: boolean;
}

interface Segment {
  x: number;
  z: number;
  length: number;
  angle: number;
  width: number;
  kind: 'road' | 'walkway' | 'plaza';
}

/**
 * Architectural terrain, weathered asphalt roads with raised curbs & lane markings,
 * concrete paver sidewalks/promenades synced with `pathGraph.ts`, landscaped gardens,
 * NH-209 highway, Palakkad road, Cochin–Salem railway line, swimming pool & cricket nets.
 */
export function GroundAndRoads({ isNight }: GroundAndRoadsProps) {
  const grass = useMemo(() => getGrassPBR(isNight), [isNight]);
  const asphalt = useMemo(() => getAsphaltPBR(isNight), [isNight]);
  const paverMap = useMemo(() => getPaverTexture(isNight), [isNight]);

  const segments = useMemo<Segment[]>(() => {
    return PATH_EDGES.map((edge) => {
      const a = PATH_NODE_BY_ID.get(edge.from);
      const b = PATH_NODE_BY_ID.get(edge.to);
      if (!a || !b) return null;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const length = Math.hypot(dx, dz) + 1.1;
      const angle = Math.atan2(dx, dz);
      const kind = edge.kind ?? 'walkway';
      const width = kind === 'road' ? 3.8 : kind === 'plaza' ? 3.1 : 1.9;
      return {
        x: (a.x + b.x) / 2,
        z: (a.z + b.z) / 2,
        length,
        angle,
        width,
        kind,
      };
    }).filter((s): s is Segment => s !== null);
  }, []);

  const sleepers = useMemo(() => {
    const arr: number[] = [];
    for (let x = -114; x <= 114; x += 2.1) arr.push(x);
    return arr;
  }, []);

  // Natural lawn variation beds (muted meadow greens & landscaped courtyards)
  const lawnPatches = useMemo(
    () => [
      { x: 18, z: -12, w: 42, d: 28, tint: '#638451' },
      { x: -12, z: -24, w: 32, d: 18, tint: '#5a7d4a' },
      { x: 52, z: -22, w: 26, d: 22, tint: '#678754' },
      { x: -62, z: -8, w: 44, d: 34, tint: '#587b49' },
      { x: 12, z: 14, w: 36, d: 18, tint: '#61824f' },
      { x: 44, z: 14, w: 28, d: 22, tint: '#5d7e4c' },
    ],
    [],
  );

  // Ornamental landscaped garden planter beds with stone curbs
  const gardenBeds = useMemo(
    () => [
      { x: 60, z: 0.5, w: 5.5, d: 2.2, rot: -0.45 },
      { x: 35, z: -3.5, w: 6.2, d: 2.4, rot: -0.15 },
      { x: 20, z: -5.5, w: 5.0, d: 2.4, rot: 0.08 },
      { x: 7, z: -11, w: 5.5, d: 2.2, rot: 0.1 },
      { x: 17, z: -14.5, w: 6.0, d: 1.9, rot: 0 },
      { x: -2, z: -18, w: 5.8, d: 2.0, rot: 0 },
      { x: 22, z: 11, w: 7.5, d: 2.4, rot: -0.35 },
      { x: -18, z: 13, w: 6.8, d: 2.2, rot: -0.2 },
    ],
    [],
  );

  // Road dashed centerline helper
  const makeDashes = (len: number) => {
    const dashes: number[] = [];
    const usable = len - 2.6;
    if (usable <= 1.2) return dashes;
    for (let z = -usable / 2; z <= usable / 2; z += 2.8) {
      dashes.push(z);
    }
    return dashes;
  };

  const curbColor = isNight ? '#585f69' : '#c6c0b4';
  const outerGround = isNight ? '#1a261f' : '#53684b';

  return (
    <group name="campus-ground-and-roads">
      {/* Expansive surrounding Coimbatore terrain horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.24, 0]} receiveShadow>
        <planeGeometry args={[480, 380]} />
        <meshStandardMaterial color={outerGround} roughness={0.98} metalness={0.0} />
      </mesh>

      {/* Main Campus Terrain Slab with PBR Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[244, 132]} />
        <meshStandardMaterial
          map={grass.map}
          bumpMap={grass.bumpMap}
          bumpScale={0.18}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* Subtle landscaped lawn tonal patches */}
      {lawnPatches.map((p, i) => (
        <mesh
          key={`lawn-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[p.x, -0.015, p.z]}
          receiveShadow
        >
          <planeGeometry args={[p.w, p.d]} />
          <meshStandardMaterial
            color={isNight ? '#213527' : p.tint}
            bumpMap={grass.bumpMap}
            bumpScale={0.1}
            roughness={0.96}
            transparent
            opacity={0.45}
          />
        </mesh>
      ))}

      {/* Ornamental stone-curbed garden beds */}
      {gardenBeds.map((g, i) => (
        <group key={`garden-${i}`} position={[g.x, 0.08, g.z]} rotation={[0, g.rot, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[g.w + 0.35, 0.2, g.d + 0.35]} />
            <meshStandardMaterial color={curbColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[g.w, 0.14, g.d]} />
            <meshStandardMaterial color={isNight ? '#2f2922' : '#4a3d31'} roughness={0.98} />
          </mesh>
          {/* Low manicured hedge mounds */}
          {[-g.w * 0.28, 0, g.w * 0.28].map((xOff, j) => (
            <mesh key={j} position={[xOff, 0.32, 0]} castShadow receiveShadow scale={[1.25, 0.55, 0.9]}>
              <dodecahedronGeometry args={[0.68, 1]} />
              <meshStandardMaterial
                color={
                  isNight
                    ? '#23422b'
                    : j === 1
                      ? '#708949'
                      : '#47683d'
                }
                roughness={0.92}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Asphalt roads with concrete sidewalks/curbs + interlocking paver pedestrian walkways */}
      {segments.map((seg, i) => {
        if (seg.kind === 'road') {
          const dashes = makeDashes(seg.length);
          return (
            <group key={`seg-${i}`} position={[seg.x, 0.04, seg.z]} rotation={[0, seg.angle, 0]}>
              {/* Concrete sidewalk apron underneath extending wider than road */}
              <mesh position={[0, 0.01, 0]} receiveShadow>
                <boxGeometry args={[seg.width + 1.5, 0.08, seg.length]} />
                <meshStandardMaterial color={curbColor} roughness={0.92} />
              </mesh>
              {/* Asphalt carriageway */}
              <mesh position={[0, 0.035, 0]} receiveShadow>
                <boxGeometry args={[seg.width, 0.06, seg.length]} />
                <meshStandardMaterial
                  map={asphalt.map}
                  bumpMap={asphalt.bumpMap}
                  bumpScale={0.05}
                  roughness={0.86}
                  metalness={0.04}
                />
              </mesh>
              {/* Subtle painted edge lines */}
              <mesh position={[-seg.width * 0.44, 0.072, 0]}>
                <boxGeometry args={[0.09, 0.01, Math.max(0.8, seg.length - 1.4)]} />
                <meshStandardMaterial color={isNight ? '#94a3b8' : '#e6e2d8'} roughness={0.75} />
              </mesh>
              <mesh position={[seg.width * 0.44, 0.072, 0]}>
                <boxGeometry args={[0.09, 0.01, Math.max(0.8, seg.length - 1.4)]} />
                <meshStandardMaterial color={isNight ? '#94a3b8' : '#e6e2d8'} roughness={0.75} />
              </mesh>
              {/* Crisp dashed centerline */}
              {dashes.map((dz, di) => (
                <mesh key={di} position={[0, 0.072, dz]}>
                  <boxGeometry args={[0.12, 0.01, 1.3]} />
                  <meshStandardMaterial color={isNight ? '#d6cfc2' : '#ece8dc'} roughness={0.72} />
                </mesh>
              ))}
            </group>
          );
        }

        // Pedestrian paver walkway or plaza
        const y = seg.kind === 'plaza' ? 0.07 : 0.058;
        return (
          <group key={`seg-${i}`} position={[seg.x, y, seg.z]} rotation={[0, seg.angle, 0]}>
            {/* Low stone border */}
            <mesh receiveShadow>
              <boxGeometry args={[seg.width + 0.28, 0.08, seg.length]} />
              <meshStandardMaterial color={isNight ? '#3c424a' : '#9c968b'} roughness={0.92} />
            </mesh>
            {/* Interlocking paver core */}
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <boxGeometry args={[seg.width, 0.07, seg.length]} />
              <meshStandardMaterial
                map={paverMap}
                roughness={0.86}
                metalness={0.02}
              />
            </mesh>
          </group>
        );
      })}

      {/* Roundabout / Intersection aprons so paths join organically */}
      {Array.from(PATH_NODE_BY_ID.values()).map((node) => (
        <mesh
          key={`pad-${node.id}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[node.x, 0.095, node.z]}
          receiveShadow
        >
          <circleGeometry args={[1.65, 20]} />
          <meshStandardMaterial map={paverMap} roughness={0.88} />
        </mesh>
      ))}

      {/* Zebra crosswalk strips near Main Gate Plaza & Academic Spine */}
      {[
        { pos: [60.5, 0.095, 3] as [number, number, number], rot: Math.PI / 2 },
        { pos: [50.5, 0.095, 3] as [number, number, number], rot: Math.PI / 2 },
        { pos: [21, 0.095, -16] as [number, number, number], rot: 0 },
      ].map((zw, idx) => (
        <group key={`zw-${idx}`} position={zw.pos} rotation={[0, zw.rot, 0]}>
          {[-1.1, -0.55, 0, 0.55, 1.1].map((ox, j) => (
            <mesh key={j} position={[ox, 0, 0]}>
              <boxGeometry args={[0.28, 0.015, 2.2]} />
              <meshStandardMaterial color="#ece8dc" roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Pollachi – Coimbatore NH-209 Highway (East/Southeast boundary) */}
      <group position={[67, 0.04, 18]} rotation={[0, 0.56, 0]}>
        {/* Gravel / shoulder embankment */}
        <mesh receiveShadow>
          <boxGeometry args={[15.5, 0.1, 146]} />
          <meshStandardMaterial color={isNight ? '#343638' : '#948e82'} roughness={0.96} />
        </mesh>
        {/* Dual carriageway asphalt */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[12.4, 0.09, 146]} />
          <meshStandardMaterial
            map={asphalt.map}
            bumpMap={asphalt.bumpMap}
            bumpScale={0.05}
            roughness={0.85}
          />
        </mesh>
        {/* Raised concrete highway median */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.24, 144]} />
          <meshStandardMaterial color={isNight ? '#4b5058' : '#b8b2a6'} roughness={0.9} />
        </mesh>
        {/* Subtle median amber strip */}
        <mesh position={[0, 0.27, 0]}>
          <boxGeometry args={[0.24, 0.02, 144]} />
          <meshStandardMaterial color="#d49d37" roughness={0.68} />
        </mesh>
        {/* White edge shoulder lines */}
        <mesh position={[-5.7, 0.09, 0]}>
          <boxGeometry args={[0.18, 0.015, 144]} />
          <meshStandardMaterial color="#e8e4da" roughness={0.72} />
        </mesh>
        <mesh position={[5.7, 0.09, 0]}>
          <boxGeometry args={[0.18, 0.015, 144]} />
          <meshStandardMaterial color="#e8e4da" roughness={0.72} />
        </mesh>
        {/* Dashed lane dividers on both carriageways */}
        {makeDashes(140).map((dz, di) => (
          <group key={di}>
            <mesh position={[-2.9, 0.09, dz]}>
              <boxGeometry args={[0.14, 0.015, 2.0]} />
              <meshStandardMaterial color="#e8e4da" roughness={0.72} />
            </mesh>
            <mesh position={[2.9, 0.09, dz]}>
              <boxGeometry args={[0.14, 0.015, 2.0]} />
              <meshStandardMaterial color="#e8e4da" roughness={0.72} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Palakkad – Coimbatore Main Road (far northwest corner) */}
      <group position={[-96, 0.04, -38]} rotation={[0, 1.32, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[9.4, 0.1, 74]} />
          <meshStandardMaterial
            map={asphalt.map}
            bumpMap={asphalt.bumpMap}
            bumpScale={0.05}
            roughness={0.86}
          />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.18, 0.015, 72]} />
          <meshStandardMaterial color="#d8d4c8" roughness={0.72} />
        </mesh>
      </group>

      {/* Cochin – Salem Railway Line along North boundary (z = -46) */}
      <group position={[0, 0.02, -46]}>
        {/* Crushed stone ballast embankment */}
        <mesh receiveShadow>
          <boxGeometry args={[242, 0.28, 5.8]} />
          <meshStandardMaterial color={isNight ? '#3d3c3a' : '#7a756c'} roughness={0.98} />
        </mesh>
        {/* Twin steel rails */}
        <mesh position={[0, 0.26, -0.95]}>
          <boxGeometry args={[242, 0.12, 0.18]} />
          <meshStandardMaterial color="#8c949c" metalness={0.78} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.26, 0.95]}>
          <boxGeometry args={[242, 0.12, 0.18]} />
          <meshStandardMaterial color="#8c949c" metalness={0.78} roughness={0.34} />
        </mesh>
        {/* Weathered timber/concrete sleepers */}
        {sleepers.map((x, idx) => (
          <mesh key={`slp-${idx}`} position={[x, 0.18, 0]} receiveShadow>
            <boxGeometry args={[0.36, 0.08, 2.75]} />
            <meshStandardMaterial color={isNight ? '#362e29' : '#665445'} roughness={0.94} />
          </mesh>
        ))}
      </group>

      {/* Architectural compound perimeter walls with stone piers */}
      <mesh position={[0, 0.45, -42.2]} castShadow receiveShadow>
        <boxGeometry args={[188, 0.9, 0.45]} />
        <meshStandardMaterial color={isNight ? '#585b60' : '#cfc8bb'} roughness={0.92} />
      </mesh>
      <mesh position={[-34, 0.45, 42]} castShadow receiveShadow>
        <boxGeometry args={[126, 0.9, 0.45]} />
        <meshStandardMaterial color={isNight ? '#585b60' : '#cfc8bb'} roughness={0.92} />
      </mesh>

      {/* Swimming Pool (E2 — Southwest near Sports Complex) */}
      <group position={[-74, 0.14, 13]} rotation={[0, -0.35, 0]}>
        {/* Travertine pool deck */}
        <mesh receiveShadow castShadow>
          <boxGeometry args={[15.0, 0.26, 9.0]} />
          <meshStandardMaterial color={isNight ? '#606366' : '#d5cfc2'} roughness={0.86} />
        </mesh>
        {/* Coping rim */}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[11.8, 0.08, 6.0]} />
          <meshStandardMaterial color={isNight ? '#7a7d80' : '#e6e1d6'} roughness={0.8} />
        </mesh>
        {/* Clear pool water */}
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[11.0, 0.06, 5.2]} />
          <meshPhysicalMaterial
            color={isNight ? '#1b5f7a' : '#2e8da8'}
            roughness={0.08}
            metalness={0.12}
            reflectivity={0.85}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive={isNight ? '#1c6d85' : '#000000'}
            emissiveIntensity={isNight ? 0.42 : 0}
          />
        </mesh>
        {/* Lane lines */}
        {[-1.3, 0, 1.3].map((zOff, i) => (
          <mesh key={`lane-${i}`} position={[0, 0.19, zOff]}>
            <boxGeometry args={[10.4, 0.015, 0.1]} />
            <meshStandardMaterial color="#e8f3f8" roughness={0.5} />
          </mesh>
        ))}
        {/* Small pool deck loungers */}
        {[-4.5, -2.5, 2.5, 4.5].map((xOff, i) => (
          <mesh key={`ch-${i}`} position={[xOff, 0.24, 3.6]} castShadow>
            <boxGeometry args={[0.9, 0.18, 1.5]} />
            <meshStandardMaterial color="#dfd8cb" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Cricket Practice Net (North-Center between Admin & RTC) */}
      <group position={[4, 0.08, -36]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[13.6, 6.8]} />
          <meshStandardMaterial color={isNight ? '#28452e' : '#4a7240'} roughness={0.94} />
        </mesh>
        {/* Concrete pitch strip */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[10.5, 1.5]} />
          <meshStandardMaterial color="#c9be9e" roughness={0.92} />
        </mesh>
        {/* Steel net frame cage */}
        <mesh position={[0, 1.3, 0]}>
          <boxGeometry args={[12.5, 2.5, 5.8]} />
          <meshStandardMaterial color="#485652" wireframe transparent opacity={0.42} />
        </mesh>
      </group>

      {/* Secondary Entrances II, III, IV architectural piers */}
      {[
        { pos: [54, 0, 26] as [number, number, number], rot: 0.56 },
        { pos: [33, 0, 42] as [number, number, number], rot: 0.56 },
        { pos: [-96, 0, -28] as [number, number, number], rot: -0.35 },
      ].map((g, i) => (
        <group key={`sec-gate-${i}`} position={g.pos} rotation={[0, g.rot, 0]}>
          <mesh position={[-3.6, 1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 3.8, 1.1]} />
            <meshStandardMaterial color="#cfc8bb" roughness={0.88} />
          </mesh>
          <mesh position={[3.6, 1.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 3.8, 1.1]} />
            <meshStandardMaterial color="#cfc8bb" roughness={0.88} />
          </mesh>
          <mesh position={[0, 3.55, 0]} castShadow>
            <boxGeometry args={[8.6, 0.65, 1.25]} />
            <meshStandardMaterial color="#252c35" roughness={0.5} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
