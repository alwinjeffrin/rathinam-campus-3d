import { useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { Building } from '../types/campus';
import {
  getBasketballCourtTexture,
  getFacadePBR,
  getFootballPitchTexture,
  getGateSignTexture,
  getSolarPanelTexture,
  getTennisCourtTexture,
  type FacadeKind,
} from './textures';

interface BuildingMeshProps {
  building: Building;
  isSelected: boolean;
  isHovered: boolean;
  isNight: boolean;
  onSelect: (building: Building) => void;
  onHover: (buildingId: string | null) => void;
}

/** Reusable rooftop solar array rack */
function SolarArray({
  x,
  y,
  z,
  cols = 2,
  rows = 1,
  solarTex,
}: {
  x: number;
  y: number;
  z: number;
  cols?: number;
  rows?: number;
  solarTex: THREE.CanvasTexture;
}) {
  const panels: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      panels.push([(c - (cols - 1) / 2) * 1.9, (r - (rows - 1) / 2) * 1.4]);
    }
  }
  return (
    <group position={[x, y, z]}>
      {panels.map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.25, pz]} rotation={[-0.36, 0, 0]} castShadow>
          <boxGeometry args={[1.65, 0.06, 1.05]} />
          <meshStandardMaterial
            map={solarTex}
            roughness={0.22}
            metalness={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Reusable architectural rooftop parapet rim + mechanical penthouse */
function RoofParapet({
  w,
  d,
  y,
  wallColor,
  deckColor,
  hasMechanical = true,
  hasSolar = false,
  solarTex,
}: {
  w: number;
  d: number;
  y: number;
  wallColor: string;
  deckColor: string;
  hasMechanical?: boolean;
  hasSolar?: boolean;
  solarTex: THREE.CanvasTexture;
}) {
  const ph = 0.55;
  const pt = 0.34;
  return (
    <group position={[0, y, 0]}>
      {/* Recessed dark roof membrane */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[w - 0.1, 0.12, d - 0.1]} />
        <meshStandardMaterial color={deckColor} roughness={0.92} />
      </mesh>
      {/* 4 coping parapet walls */}
      <mesh position={[0, ph / 2, d / 2 - pt / 2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.12, ph, pt]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, ph / 2, -d / 2 + pt / 2]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.12, ph, pt]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[-w / 2 + pt / 2, ph / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[pt, ph, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[w / 2 - pt / 2, ph / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[pt, ph, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      {/* Mechanical / Lift penthouse + HVAC chillers */}
      {hasMechanical && (
        <group position={[-w * 0.24, 0.1, -d * 0.18]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.min(3.2, w * 0.28), 1.44, Math.min(2.6, d * 0.3)]} />
            <meshStandardMaterial color={wallColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[Math.min(3.4, w * 0.3), 0.12, Math.min(2.8, d * 0.32)]} />
            <meshStandardMaterial color="#404852" roughness={0.75} />
          </mesh>
          {/* HVAC Unit */}
          <mesh position={[2.1, 0.38, 0.2]} castShadow>
            <boxGeometry args={[1.1, 0.76, 0.85]} />
            <meshStandardMaterial color="#6e7780" metalness={0.35} roughness={0.55} />
          </mesh>
        </group>
      )}
      {hasSolar && (
        <SolarArray x={w * 0.2} y={0.12} z={0} cols={Math.max(2, Math.floor(w / 5.5))} rows={Math.max(1, Math.floor(d / 4.5))} solarTex={solarTex} />
      )}
    </group>
  );
}

/** Reusable projecting floor-by-floor horizontal cornice/sunshade ledges */
function FloorLedges({
  w,
  d,
  h,
  floors,
  color,
}: {
  w: number;
  d: number;
  h: number;
  floors: number;
  color: string;
}) {
  const bands: number[] = [];
  for (let i = 1; i < floors; i++) {
    bands.push((i / floors) * h);
  }
  return (
    <group>
      {bands.map((by, idx) => (
        <mesh key={idx} position={[0, by, 0]} castShadow receiveShadow>
          <boxGeometry args={[w + 0.36, 0.18, d + 0.36]} />
          <meshStandardMaterial color={color} roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

/** Reusable ground-floor recessed glass entry lobby + cantilevered canopy */
function EntryCanopy({
  x = 0,
  z,
  width = 4.2,
  isNight,
}: {
  x?: number;
  z: number;
  width?: number;
  isNight: boolean;
}) {
  return (
    <group position={[x, 0, z]}>
      {/* Entry concrete steps */}
      <mesh position={[0, 0.2, 0.95]} receiveShadow>
        <boxGeometry args={[width + 0.8, 0.24, 1.5]} />
        <meshStandardMaterial color="#bdb7ac" roughness={0.9} />
      </mesh>
      {/* Recessed dark glass double doors */}
      <mesh position={[0, 1.25, 0.08]}>
        <boxGeometry args={[width * 0.72, 2.1, 0.18]} />
        <meshPhysicalMaterial
          color="#1d3042"
          roughness={0.12}
          metalness={0.25}
          reflectivity={0.9}
          emissive={isNight ? '#ffdc9e' : '#000000'}
          emissiveIntensity={isNight ? 0.55 : 0}
        />
      </mesh>
      {/* Vertical bronze center mullion */}
      <mesh position={[0, 1.25, 0.18]}>
        <boxGeometry args={[0.12, 2.12, 0.08]} />
        <meshStandardMaterial color="#2a2f36" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Cantilevered architectural canopy */}
      <mesh position={[0, 2.55, 0.95]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.6, 0.22, 1.9]} />
        <meshStandardMaterial color="#2f3640" metalness={0.45} roughness={0.42} />
      </mesh>
      {/* Subtle slender support columns */}
      <mesh position={[-width * 0.44, 1.35, 1.7]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 2.35, 8]} />
        <meshStandardMaterial color="#3c444e" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[width * 0.44, 1.35, 1.7]} castShadow>
        <cylinderGeometry args={[0.09, 0.09, 2.35, 8]} />
        <meshStandardMaterial color="#3c444e" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Detailed architectural 3D building renderer with PBR facades, balconies, floor ledges,
 * recessed glazing, parapets, rooftop HVAC/solar arrays, realistic campus signage,
 * mowed sports turf, and warm evening illumination.
 */
export function BuildingMesh({
  building,
  isSelected,
  isHovered,
  isNight,
  onSelect,
  onHover,
}: BuildingMeshProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const [localHover, setLocalHover] = useState(false);

  const active = isSelected || isHovered || localHover;
  const { width: w, height: h, depth: d } = building.modelDimensions;

  const facadeKind: FacadeKind = useMemo(() => {
    if (
      building.style === 'glass_tower' ||
      building.style === 'sez_complex' ||
      building.style === 'library_atrium'
    ) {
      return 'glass';
    }
    if (building.style === 'hostel_tower') return 'hostel';
    if (building.style === 'dining_pavilion' || building.style === 'temple_shrine') return 'warm';
    if (building.style === 'warehouse_hall' || building.style === 'skill_pavilion') return 'concrete';
    return 'academic';
  }, [building.style]);

  const pbr = useMemo(() => getFacadePBR(facadeKind, isNight), [facadeKind, isNight]);
  const solarTex = useMemo(() => getSolarPanelTexture(), []);
  const gateSignTex = useMemo(() => getGateSignTexture(), []);
  const pitchTex = useMemo(() => getFootballPitchTexture(), []);
  const bballTex = useMemo(() => getBasketballCourtTexture(), []);
  const tennisTex = useMemo(() => getTennisCourtTexture(), []);

  useFrame((state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (isSelected ? 0.65 : 0.25);
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.0) * 0.03;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = h + 2.5 + Math.sin(state.clock.elapsedTime * 2.8) * 0.38;
      beaconRef.current.rotation.y += delta * 1.1;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(building);
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setLocalHover(true);
    onHover(building.id);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setLocalHover(false);
    onHover(null);
    document.body.style.cursor = 'auto';
  };

  const isGlass = facadeKind === 'glass';
  const wallMatProps = {
    map: pbr.map,
    bumpMap: pbr.bumpMap,
    bumpScale: isGlass ? 0.06 : 0.14,
    roughnessMap: pbr.roughnessMap,
    roughness: isGlass ? 0.38 : 0.86,
    metalness: isGlass ? 0.42 : 0.05,
    emissive: isSelected ? '#38bdf8' : isNight ? '#ffffff' : '#000000',
    emissiveMap: isNight && !isSelected ? pbr.emissiveMap : undefined,
    emissiveIntensity: isSelected ? 0.16 : isNight ? 0.85 : 0,
  };

  const trimColor = isNight ? '#8f8b84' : '#cfc9bd';
  const darkMetal = '#262d36';
  const deckColor = isNight ? '#34383e' : '#585f66';
  const plinthColor = isNight ? '#4c5158' : '#b8b2a6';
  const floors = building.floors ?? 3;
  const plinthRadius = Math.max(w, d) * 0.57 + 1.1;

  return (
    <group
      position={[building.position.x, building.position.y, building.position.z]}
      rotation={[0, building.rotationY ?? 0, 0]}
      onClick={handleClick}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      name={`building-${building.id}`}
    >
      {/* Grounded stone perimeter plinth apron */}
      {building.style !== 'chill_yard' && building.style !== 'sports_complex' && (
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[w + 2.2, 0.28, d + 2.2]} />
          <meshStandardMaterial color={plinthColor} roughness={0.92} />
        </mesh>
      )}

      {/* --- 1. MAIN ENTRANCE GATE WITH RATHINAM SIGNAGE --- */}
      {building.style === 'gate' && (
        <group>
          {/* Clad stone monumental side piers */}
          {[-w * 0.42, w * 0.42].map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.1, h, 2.5]} />
                <meshStandardMaterial color="#d4cec2" roughness={0.86} />
              </mesh>
              <mesh position={[0, h * 0.5, 0]}>
                <boxGeometry args={[2.28, 0.5, 2.68]} />
                <meshStandardMaterial color="#2f3640" roughness={0.5} metalness={0.35} />
              </mesh>
            </group>
          ))}
          {/* Sleek horizontal arch fascia with Rathinam signboard on both sides */}
          <mesh position={[0, h - 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 2.6, 2.0, 2.8]} />
            <meshStandardMaterial color="#1d242c" roughness={0.48} metalness={0.32} />
          </mesh>
          {/* Floating slim canopy roof over signboard */}
          <mesh position={[0, h + 0.45, 0]} castShadow>
            <boxGeometry args={[w + 3.8, 0.28, 3.8]} />
            <meshStandardMaterial color="#2b323b" roughness={0.42} metalness={0.4} />
          </mesh>
          {/* Signboard front (facing NH-209) */}
          <mesh position={[0, h - 0.72, 1.43]}>
            <planeGeometry args={[w * 0.96, 1.78]} />
            <meshStandardMaterial
              map={gateSignTex}
              roughness={0.35}
              metalness={0.2}
              emissive={isNight ? '#ffdfa8' : '#ffffff'}
              emissiveMap={gateSignTex}
              emissiveIntensity={isNight ? 0.55 : 0.08}
            />
          </mesh>
          {/* Signboard rear (facing campus interior) */}
          <mesh position={[0, h - 0.72, -1.43]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[w * 0.96, 1.78]} />
            <meshStandardMaterial
              map={gateSignTex}
              roughness={0.35}
              metalness={0.2}
              emissive={isNight ? '#ffdfa8' : '#ffffff'}
              emissiveMap={gateSignTex}
              emissiveIntensity={isNight ? 0.55 : 0.08}
            />
          </mesh>
          {/* Guard booth with glass window wrap */}
          <group position={[w * 0.62, 0, 1.0]}>
            <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 2.9, 2.5]} />
              <meshStandardMaterial color="#ddd7cc" roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.65, 0]}>
              <boxGeometry args={[2.56, 1.05, 2.56]} />
              <meshPhysicalMaterial
                color="#2c4356"
                roughness={0.14}
                metalness={0.25}
                emissive={isNight ? '#ffcf82' : '#000000'}
                emissiveIntensity={isNight ? 0.5 : 0}
              />
            </mesh>
            <mesh position={[0, 3.0, 0]} castShadow>
              <boxGeometry args={[3.1, 0.24, 3.1]} />
              <meshStandardMaterial color="#252c35" roughness={0.48} />
            </mesh>
          </group>
          {/* Subtle red/white traffic boom barriers */}
          <mesh position={[-2.2, 1.05, 0.8]} rotation={[0, 0, 0.02]} castShadow>
            <boxGeometry args={[3.8, 0.1, 0.1]} />
            <meshStandardMaterial color="#d8d4cc" roughness={0.5} />
          </mesh>
          <mesh position={[2.2, 1.05, -0.8]} rotation={[0, 0, 0.02]} castShadow>
            <boxGeometry args={[3.8, 0.1, 0.1]} />
            <meshStandardMaterial color="#d8d4cc" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* --- 2. ACADEMIC QUAD (RTC D3 & Arts G1/G2) --- */}
      {building.style === 'academic_quad' && (
        <group>
          {/* Main rear spine */}
          <group position={[0, 0, -d * 0.24]}>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d * 0.5]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <FloorLedges w={w} d={d * 0.5} h={h} floors={floors} color={trimColor} />
            <RoofParapet w={w} d={d * 0.5} y={h} wallColor={trimColor} deckColor={deckColor} hasSolar solarTex={solarTex} />
          </group>

          {/* Left & Right forward wings */}
          {[-w * 0.36, w * 0.36].map((wx, i) => (
            <group key={i} position={[wx, 0, d * 0.2]}>
              <mesh position={[0, h * 0.44, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.28, h * 0.88, d * 0.54]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
              <FloorLedges w={w * 0.28} d={d * 0.54} h={h * 0.88} floors={Math.max(2, floors - 1)} color={trimColor} />
              <RoofParapet w={w * 0.28} d={d * 0.54} y={h * 0.88} wallColor={trimColor} deckColor={deckColor} hasMechanical={i === 0} solarTex={solarTex} />
            </group>
          ))}

          {/* Recessed double-height central glass atrium lobby */}
          <mesh position={[0, h * 0.36, d * 0.08]} castShadow>
            <boxGeometry args={[w * 0.34, h * 0.72, d * 0.3]} />
            <meshPhysicalMaterial
              color="#3a5d7a"
              roughness={0.14}
              metalness={0.4}
              reflectivity={0.9}
              emissive={isNight ? '#ffdfa8' : '#000000'}
              emissiveIntensity={isNight ? 0.38 : 0}
            />
          </mesh>
          {/* Vertical sun-shading bronze fins across atrium */}
          {[-2.2, -1.1, 0, 1.1, 2.2].map((fx, i) => (
            <mesh key={i} position={[fx, h * 0.36, d * 0.24]} castShadow>
              <boxGeometry args={[0.14, h * 0.68, 0.32]} />
              <meshStandardMaterial color="#4c433b" roughness={0.58} metalness={0.35} />
            </mesh>
          ))}
          {/* Rooftop atrium cap */}
          <mesh position={[0, h * 0.73, d * 0.08]} castShadow>
            <boxGeometry args={[w * 0.38, 0.28, d * 0.38]} />
            <meshStandardMaterial color={trimColor} roughness={0.82} />
          </mesh>
          {/* Courtyard lawn strip & entry canopy */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, d * 0.34]} receiveShadow>
            <planeGeometry args={[w * 0.4, d * 0.28]} />
            <meshStandardMaterial color="#587a46" roughness={0.94} />
          </mesh>
          <EntryCanopy z={d * 0.24} width={4.6} isNight={isNight} />
        </group>
      )}

      {/* --- 3. CENTRAL LIBRARY (Sculptural Cantilevered Atrium) --- */}
      {building.style === 'library_atrium' && (
        <group>
          <mesh position={[0, h * 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.92, h * 0.76, d * 0.92]} />
            <meshStandardMaterial color="#d8d1c5" roughness={0.88} />
          </mesh>
          {/* Upper cantilevered full-height glass reading gallery */}
          <mesh position={[0, h * 0.78, 0.35]} castShadow>
            <boxGeometry args={[w + 1.0, h * 0.38, d + 0.8]} />
            <meshPhysicalMaterial
              color="#3a607c"
              roughness={0.14}
              metalness={0.42}
              reflectivity={0.92}
              emissive={isNight ? '#ffdfa0' : '#000000'}
              emissiveIntensity={isNight ? 0.45 : 0}
            />
          </mesh>
          {/* Warm timber/bronze architectural vertical brise-soleil louvers */}
          {[-4.4, -3.2, -2.0, -0.8, 0.4, 1.6, 2.8, 4.0].map((lx, i) => (
            <mesh key={i} position={[lx, h * 0.78, d * 0.5 + 0.78]} castShadow>
              <boxGeometry args={[0.14, h * 0.38, 0.38]} />
              <meshStandardMaterial color="#70553e" roughness={0.68} />
            </mesh>
          ))}
          <RoofParapet w={w + 1.3} d={d + 1.1} y={h * 0.98} wallColor={trimColor} deckColor={deckColor} hasMechanical={false} hasSolar solarTex={solarTex} />
          {/* Circular glazed skylight dome over atrium */}
          <mesh position={[-1.4, h + 0.35, 0.1]} castShadow>
            <cylinderGeometry args={[2.0, 2.4, 0.65, 24]} />
            <meshPhysicalMaterial
              color="#6e99b8"
              roughness={0.12}
              metalness={0.35}
              emissive={isNight ? '#ffda96' : '#000000'}
              emissiveIntensity={isNight ? 0.35 : 0}
            />
          </mesh>
          <EntryCanopy z={d * 0.46} width={4.0} isNight={isNight} />
        </group>
      )}

      {/* --- 4. ENGINEERING LABS & TI LAB (Saw-tooth North-Light Roof) --- */}
      {building.style === 'labs_wing' && (
        <group>
          <mesh position={[0, h * 0.46, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.92, d]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <FloorLedges w={w} d={d} h={h * 0.92} floors={2} color={trimColor} />
          {/* Realistic saw-tooth workshop bays with vertical clerestory glazing */}
          {[-w * 0.3, 0, w * 0.3].map((xOff, i) => (
            <group key={i} position={[xOff, h * 0.92, 0]}>
              <mesh position={[0, 0.65, 0]} rotation={[0, 0, -0.26]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.3, 0.25, d - 0.5]} />
                <meshStandardMaterial color="#4e5861" roughness={0.62} metalness={0.35} />
              </mesh>
              <mesh position={[w * 0.13, 0.45, 0]}>
                <boxGeometry args={[0.12, 0.72, d - 0.8]} />
                <meshPhysicalMaterial
                  color="#486b82"
                  roughness={0.18}
                  metalness={0.35}
                  emissive={isNight ? '#ffdb9e' : '#000000'}
                  emissiveIntensity={isNight ? 0.35 : 0}
                />
              </mesh>
            </group>
          ))}
          {/* Rooftop ventilation duct */}
          <mesh position={[-w * 0.38, h + 0.5, -d * 0.3]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 1.5, 10]} />
            <meshStandardMaterial color="#707880" metalness={0.5} roughness={0.4} />
          </mesh>
          <EntryCanopy z={d * 0.5} width={4.2} isNight={isNight} />
        </group>
      )}

      {/* --- 5. ADMIN BLOCK & MAIN AUDITORIUM (D2 — Vaulted Roof + Colonnade) --- */}
      {building.style === 'auditorium_hall' && (
        <group>
          {/* Main front administrative wing */}
          <group position={[0, 0, d * 0.17]}>
            <mesh position={[0, h * 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.92, d * 0.56]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <FloorLedges w={w} d={d * 0.56} h={h * 0.92} floors={floors} color={trimColor} />
            <RoofParapet w={w} d={d * 0.56} y={h * 0.92} wallColor={trimColor} deckColor={deckColor} hasSolar solarTex={solarTex} />
          </group>

          {/* Grand vaulted Main Auditorium standing-seam roof on north edge */}
          <group position={[0, 0, -d * 0.26]}>
            <mesh position={[0, h * 0.36, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.68, h * 0.72, d * 0.62]} />
              <meshStandardMaterial color="#d9d3c7" roughness={0.86} />
            </mesh>
            <mesh position={[0, h * 0.66, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
              <cylinderGeometry args={[d * 0.35, d * 0.35, w * 0.68, 28, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#48535e" metalness={0.42} roughness={0.44} />
            </mesh>
          </group>

          {/* Classical-modern entrance portico colonnade */}
          <group position={[0, 0, d * 0.49]}>
            <mesh position={[0, 3.0, 0.75]} castShadow receiveShadow>
              <boxGeometry args={[8.4, 0.42, 2.2]} />
              <meshStandardMaterial color={trimColor} roughness={0.8} />
            </mesh>
            {[-3.4, -1.7, 1.7, 3.4].map((cx, i) => (
              <mesh key={i} position={[cx, 1.5, 1.45]} castShadow>
                <cylinderGeometry args={[0.2, 0.24, 2.9, 12]} />
                <meshStandardMaterial color="#dfd9ce" roughness={0.84} />
              </mesh>
            ))}
            <EntryCanopy z={-0.1} width={4.6} isNight={isNight} />
          </group>
        </group>
      )}

      {/* --- 6. FOOD COURT & CHILLIS (Warm Timber Pavilion + Café Terrace) --- */}
      {building.style === 'dining_pavilion' && (
        <group>
          <mesh position={[0, h * 0.46, -0.7]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.94, h * 0.92, d * 0.66]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          {/* Warm timber-soffit cantilevered roof */}
          <mesh position={[0, h + 0.08, 0.35]} castShadow receiveShadow>
            <boxGeometry args={[w + 1.4, 0.36, d + 1.3]} />
            <meshStandardMaterial color="#6e4b34" roughness={0.78} />
          </mesh>
          <mesh position={[0, h + 0.3, 0.35]}>
            <boxGeometry args={[w + 1.6, 0.16, d + 1.5]} />
            <meshStandardMaterial color="#363c42" roughness={0.62} metalness={0.3} />
          </mesh>
          {/* Outdoor patio umbrellas in muted café colors */}
          {[-3.4, 0, 3.4].map((xOff, i) => (
            <group key={i} position={[xOff, 0.15, d * 0.56]}>
              <mesh position={[0, 0.42, 0]} castShadow>
                <cylinderGeometry args={[0.55, 0.55, 0.12, 12]} />
                <meshStandardMaterial color="#6b5039" roughness={0.85} />
              </mesh>
              <mesh position={[0, 1.05, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 2.0, 6]} />
                <meshStandardMaterial color="#2f363e" />
              </mesh>
              <mesh position={[0, 2.1, 0]} castShadow>
                <coneGeometry args={[1.35, 0.48, 8]} />
                <meshStandardMaterial
                  color={i === 1 ? '#8c4b36' : '#ddd6c7'}
                  roughness={0.88}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* --- 7. IT PARKS I–III (Sleek Corporate Curtain-Wall Glass Towers) --- */}
      {building.style === 'glass_tower' && (
        <group>
          {/* Ground stone podium lobby */}
          <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.5, 2.9, d + 0.5]} />
            <meshStandardMaterial color="#c4bfb5" roughness={0.85} />
          </mesh>
          {/* Main glass curtain wall tower */}
          <mesh position={[0, 2.9 + (h - 2.9) * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h - 2.9, d]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          {/* Vertical aluminum mullion pilasters */}
          {[-w * 0.32, 0, w * 0.32].map((px, i) => (
            <mesh key={i} position={[px, h * 0.56, d * 0.5 + 0.08]} castShadow>
              <boxGeometry args={[0.22, h - 3.0, 0.24]} />
              <meshStandardMaterial color={darkMetal} metalness={0.62} roughness={0.35} />
            </mesh>
          ))}
          <RoofParapet w={w} d={d} y={h} wallColor="#353d47" deckColor={deckColor} hasMechanical solarTex={solarTex} />
          <EntryCanopy z={d * 0.5 + 0.25} width={4.8} isNight={isNight} />
        </group>
      )}

      {/* --- 8. INCUBATION HUB H2–H5 (Stepped Modern Studio Cluster) --- */}
      {building.style === 'innovation_cluster' && (
        <group>
          {[
            { x: -8.3, z: -1.4, bw: 4.8, bh: h * 0.9, bd: 8.6 },
            { x: -2.8, z: -0.4, bw: 4.9, bh: h * 1.05, bd: 9.0 },
            { x: 2.8, z: 0.6, bw: 4.9, bh: h * 0.85, bd: 8.2 },
            { x: 8.3, z: 1.4, bw: 4.5, bh: h * 1.12, bd: 7.8 },
          ].map((blk, i) => (
            <group key={i} position={[blk.x, 0, blk.z]}>
              <mesh position={[0, blk.bh * 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[blk.bw, blk.bh, blk.bd]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
              <FloorLedges w={blk.bw} d={blk.bd} h={blk.bh} floors={3} color={trimColor} />
              <RoofParapet w={blk.bw} d={blk.bd} y={blk.bh} wallColor={trimColor} deckColor={deckColor} hasMechanical={i % 2 === 0} hasSolar={i === 1} solarTex={solarTex} />
              {/* Elevated glass sky-bridge between adjacent blocks */}
              {i < 3 && (
                <mesh position={[blk.bw * 0.5 + 0.45, blk.bh * 0.5, 0.2]} castShadow>
                  <boxGeometry args={[1.05, 1.5, 2.2]} />
                  <meshPhysicalMaterial color="#3c607b" roughness={0.18} metalness={0.35} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      )}

      {/* --- 9. SEZ MAIN COMPLEX (L-shaped Corporate Glass Campus) --- */}
      {building.style === 'sez_complex' && (
        <group>
          <group position={[0, 0, -d * 0.12]}>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d * 0.52]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <FloorLedges w={w} d={d * 0.52} h={h} floors={4} color="#2e3640" />
            <RoofParapet w={w} d={d * 0.52} y={h} wallColor="#323a44" deckColor={deckColor} hasSolar solarTex={solarTex} />
          </group>
          <group position={[w * 0.26, 0, d * 0.24]}>
            <mesh position={[0, h * 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.48, h * 0.88, d * 0.5]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <FloorLedges w={w * 0.48} d={d * 0.5} h={h * 0.88} floors={4} color="#2e3640" />
            <RoofParapet w={w * 0.48} d={d * 0.5} y={h * 0.88} wallColor="#323a44" deckColor={deckColor} hasMechanical={false} solarTex={solarTex} />
          </group>
          <EntryCanopy x={-w * 0.24} z={d * 0.14} width={5.0} isNight={isNight} />
        </group>
      )}

      {/* --- 10. HOSTEL TOWERS (Balcony Galleries + Water Tanks + Solar Heaters) --- */}
      {building.style === 'hostel_tower' && (
        <group>
          <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          {/* Protruding realistic balcony decks along front & rear */}
          <FloorLedges w={w} d={d + 0.35} h={h} floors={floors} color="#cfc5b8" />
          <RoofParapet w={w} d={d} y={h} wallColor={trimColor} deckColor={deckColor} hasSolar solarTex={solarTex} />
          {/* Rooftop overhead water tanks */}
          {[-w * 0.32, -w * 0.18].map((tx, i) => (
            <mesh key={i} position={[tx, h + 0.8, d * 0.2]} castShadow>
              <cylinderGeometry args={[0.62, 0.62, 1.2, 14]} />
              <meshStandardMaterial color="#cfd5db" roughness={0.62} />
            </mesh>
          ))}
          <EntryCanopy z={d * 0.5} width={3.6} isNight={isNight} />
        </group>
      )}

      {/* --- 11. KPM SCHOOL & AUDITORIUM (B2) --- */}
      {building.style === 'school_complex' && (
        <group>
          <group position={[-1.4, 0, 0]}>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.72, h, d]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <FloorLedges w={w * 0.72} d={d} h={h} floors={2} color={trimColor} />
            <RoofParapet w={w * 0.72} d={d} y={h} wallColor={trimColor} deckColor={deckColor} hasSolar solarTex={solarTex} />
          </group>
          <group position={[w * 0.36, 0, -0.8]}>
            <mesh position={[0, h * 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.6, h * 0.88, d * 0.68]} />
              <meshStandardMaterial color="#d4cec2" roughness={0.85} />
            </mesh>
            <mesh position={[0, h * 0.9, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.25, 1, 1]}>
              <cylinderGeometry args={[d * 0.36, d * 0.36, 4.6, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#4e5862" metalness={0.35} roughness={0.5} />
            </mesh>
          </group>
          <EntryCanopy x={-1.4} z={d * 0.5} width={3.8} isNight={isNight} />
        </group>
      )}

      {/* --- 12. WAREHOUSE (I1 — Gabled Industrial Hall + Loading Apron) --- */}
      {building.style === 'warehouse_hall' && (
        <group>
          <mesh position={[0, h * 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.88, d]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          {/* Gabled standing-seam steel roof */}
          <mesh position={[0, h * 0.95, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.3, 1, 1]} castShadow>
            <cylinderGeometry args={[d * 0.54, d * 0.54, w + 0.6, 3]} />
            <meshStandardMaterial color="#4f5a63" metalness={0.42} roughness={0.52} />
          </mesh>
          {/* Roll-up steel loading shutters */}
          {[-4.2, 0, 4.2].map((sx, i) => (
            <mesh key={i} position={[sx, 1.45, d * 0.5 + 0.06]}>
              <boxGeometry args={[2.6, 2.5, 0.14]} />
              <meshStandardMaterial color="#4a535c" metalness={0.55} roughness={0.45} />
            </mesh>
          ))}
        </group>
      )}

      {/* --- 13. L&T SKILL PAVILION --- */}
      {building.style === 'skill_pavilion' && (
        <group>
          <mesh position={[0, h * 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.96, d]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <RoofParapet w={w} d={d} y={h * 0.96} wallColor={trimColor} deckColor="#4a5758" hasSolar solarTex={solarTex} />
          <EntryCanopy z={d * 0.5} width={4.0} isNight={isNight} />
        </group>
      )}

      {/* --- 14. CHILL YARD CIRCLE (Sandstone Amphitheater Plaza) --- */}
      {building.style === 'chill_yard' && (
        <group>
          {/* Stepped natural granite & sandstone plaza tiers */}
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <cylinderGeometry args={[6.8, 7.2, 0.28, 40]} />
            <meshStandardMaterial color={isNight ? '#4c5158' : '#b8b1a4'} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.36, 0]} receiveShadow>
            <cylinderGeometry args={[5.3, 5.6, 0.24, 40]} />
            <meshStandardMaterial color={isNight ? '#5c6066' : '#cfc8bb'} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.58, 0]} receiveShadow>
            <cylinderGeometry args={[3.6, 3.85, 0.24, 36]} />
            <meshStandardMaterial color={isNight ? '#4b525a' : '#ddd7ca'} roughness={0.82} />
          </mesh>
          {/* Reflecting circular water basin */}
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[2.35, 2.35, 0.08, 36]} />
            <meshPhysicalMaterial
              color={isNight ? '#1d4d63' : '#35748c'}
              roughness={0.08}
              metalness={0.18}
              reflectivity={0.92}
              clearcoat={1}
              emissive={isNight ? '#217e96' : '#000000'}
              emissiveIntensity={isNight ? 0.38 : 0}
            />
          </mesh>
          {/* Subtle architectural brass ring sculpture centerpiece */}
          <mesh position={[0, 1.5, 0]} rotation={[0, 0.5, 0.25]} castShadow>
            <torusGeometry args={[0.85, 0.09, 12, 32]} />
            <meshStandardMaterial
              color="#c8a15a"
              metalness={0.78}
              roughness={0.28}
              emissive={isNight ? '#f0c06c' : '#000000'}
              emissiveIntensity={isNight ? 0.35 : 0}
            />
          </mesh>
          {/* Curved timber seating benches along amphitheater edge */}
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
            <mesh
              key={i}
              position={[Math.cos(ang + 0.78) * 5.8, 0.42, Math.sin(ang + 0.78) * 5.8]}
              rotation={[0, -(ang + 0.78), 0]}
              castShadow
            >
              <boxGeometry args={[0.55, 0.28, 2.2]} />
              <meshStandardMaterial color="#70513b" roughness={0.82} />
            </mesh>
          ))}
        </group>
      )}

      {/* --- 15. SPORTS GROUNDS (Mowed Striped Football Turf, Courts, Goals, Stands) --- */}
      {building.style === 'sports_complex' && (
        <group>
          {/* Mowed striped football field */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.14, 0]} receiveShadow>
            <planeGeometry args={[14.5, 11.2]} />
            <meshStandardMaterial map={pitchTex} roughness={0.95} />
          </mesh>
          {/* 3D football goalposts */}
          {[-10.6, 2.6].map((gx, i) => (
            <group key={i} position={[gx, 0.14, 0]}>
              <mesh position={[0, 0.6, -1.2]}>
                <cylinderGeometry args={[0.06, 0.06, 1.2, 6]} />
                <meshStandardMaterial color="#f5f5f5" />
              </mesh>
              <mesh position={[0, 0.6, 1.2]}>
                <cylinderGeometry args={[0.06, 0.06, 1.2, 6]} />
                <meshStandardMaterial color="#f5f5f5" />
              </mesh>
              <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 2.48, 6]} />
                <meshStandardMaterial color="#f5f5f5" />
              </mesh>
            </group>
          ))}
          {/* Acrylic basketball court */}
          <mesh position={[6.8, 0.16, -2.6]} receiveShadow>
            <boxGeometry args={[5.8, 0.12, 4.4]} />
            <meshStandardMaterial map={bballTex} roughness={0.82} />
          </mesh>
          {/* Clay tennis court + subtle net */}
          <mesh position={[6.8, 0.16, 2.8]} receiveShadow>
            <boxGeometry args={[5.8, 0.12, 4.4]} />
            <meshStandardMaterial map={tennisTex} roughness={0.88} />
          </mesh>
          <mesh position={[6.8, 0.42, 2.8]}>
            <boxGeometry args={[0.06, 0.42, 3.6]} />
            <meshStandardMaterial color="#dcdcdc" transparent opacity={0.7} />
          </mesh>
          {/* Spectator bleacher pavilion */}
          <mesh position={[-4, 0.9, -6.7]} castShadow receiveShadow>
            <boxGeometry args={[10.5, 1.5, 1.9]} />
            <meshStandardMaterial color="#c4beb2" roughness={0.88} />
          </mesh>
          <mesh position={[-4, 2.1, -6.8]} castShadow>
            <boxGeometry args={[11.2, 0.2, 2.5]} />
            <meshStandardMaterial color="#3c4652" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* --- 16. CAMPUS TEMPLE (Warm Sandstone Stepped Gopuram) --- */}
      {building.style === 'temple_shrine' && (
        <group>
          <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 2.9, d]} />
            <meshStandardMaterial color="#dfd1b8" roughness={0.86} />
          </mesh>
          <mesh position={[0, 3.35, 0]} castShadow>
            <boxGeometry args={[w * 0.72, 1.25, d * 0.72]} />
            <meshStandardMaterial color="#c99e63" roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.5, 0]} castShadow>
            <boxGeometry args={[w * 0.48, 1.15, d * 0.48]} />
            <meshStandardMaterial color="#b5834a" roughness={0.76} />
          </mesh>
          <mesh position={[0, 5.75, 0]} castShadow>
            <coneGeometry args={[1.35, 1.65, 4]} />
            <meshStandardMaterial color="#c49a4c" metalness={0.58} roughness={0.34} />
          </mesh>
        </group>
      )}

      {/* --- SUBTLE REFINED SELECTION / HOVER RING --- */}
      {active && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.32, 0]}>
          <ringGeometry args={[plinthRadius - 0.38, plinthRadius, 48]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={isSelected ? 1.8 : 0.9}
            transparent
            opacity={isSelected ? 0.88 : 0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {isSelected && (
        <mesh ref={beaconRef} position={[0, h + 2.5, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.8}
          />
        </mesh>
      )}
    </group>
  );
}
