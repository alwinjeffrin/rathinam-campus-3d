import { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { CATEGORY_CONFIG } from '../data/campusMeta';
import { PATH_EDGES, PATH_NODE_BY_ID } from '../data/pathGraph';
import type { Building, CameraSnapshot, RouteResult } from '../types/campus';

interface MiniMapProps {
  buildings: Building[];
  selectedId: string | null;
  route: RouteResult | null;
  cameraSnapshot: CameraSnapshot | null;
  userPosition?: { x: number; z: number } | null;
  userHeadingDeg?: number | null;
  onSelectBuilding: (building: Building) => void;
}

const WORLD_MIN_X = -105;
const WORLD_MAX_X = 95;
const WORLD_MIN_Z = -48;
const WORLD_MAX_Z = 48;

function toSvgX(x: number, w: number) {
  return ((x - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * w;
}

function toSvgY(z: number, h: number) {
  return ((z - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * h;
}

/**
 * Interactive 2D SVG campus overview mini-map with expand/collapse toggle.
 * Displays walkways, buildings, active route, destination, camera FOV cone,
 * and optional live/simulated user marker.
 */
export function MiniMap({
  buildings,
  selectedId,
  route,
  cameraSnapshot,
  userPosition,
  userHeadingDeg,
  onSelectBuilding,
}: MiniMapProps) {
  const [expanded, setExpanded] = useState(false);

  const width = expanded ? 320 : 188;
  const height = expanded ? 186 : 112;

  const camX = cameraSnapshot ? toSvgX(cameraSnapshot.position.x, width) : null;
  const camY = cameraSnapshot ? toSvgY(cameraSnapshot.position.z, height) : null;

  // Convert azimuth into SVG angle (pointing toward camera target)
  let fovPath: string | null = null;
  if (cameraSnapshot && camX !== null && camY !== null) {
    const dx = cameraSnapshot.target.x - cameraSnapshot.position.x;
    const dz = cameraSnapshot.target.z - cameraSnapshot.position.z;
    const angle = Math.atan2(dz, dx);
    const len = expanded ? 48 : 30;
    const spread = 0.42;
    const x1 = camX + Math.cos(angle - spread) * len;
    const y1 = camY + Math.sin(angle - spread) * len;
    const x2 = camX + Math.cos(angle + spread) * len;
    const y2 = camY + Math.sin(angle + spread) * len;
    fovPath = `M ${camX} ${camY} L ${x1} ${y1} L ${x2} ${y2} Z`;
  }

  const routePointsAttr = route
    ? route.points.map((p) => `${toSvgX(p.x, width)},${toSvgY(p.z, height)}`).join(' ')
    : '';

  return (
    <div
      className="overflow-hidden rounded-2xl border border-cyan-400/30 bg-navy-950/90 shadow-glass backdrop-blur-xl transition-all duration-200"
      aria-label="Campus mini-map"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-200">
            Campus Map
          </span>
          <span className="rounded bg-white/10 px-1 py-0.5 text-[8px] uppercase text-slate-300">
            N↑
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label={expanded ? 'Collapse mini-map' : 'Expand mini-map'}
          className="rounded p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block select-none"
      >
        {/* Background campus plate */}
        <rect x={0} y={0} width={width} height={height} fill="#071225" />

        {/* Railway line */}
        <line
          x1={0}
          y1={toSvgY(-46, height)}
          x2={width}
          y2={toSvgY(-46, height)}
          stroke="rgba(148,163,184,0.45)"
          strokeWidth={1.5}
          strokeDasharray="3 3"
        />

        {/* NH-209 Pollachi Rd hint */}
        <line
          x1={toSvgX(86, width)}
          y1={toSvgY(-36, height)}
          x2={toSvgX(42, width)}
          y2={toSvgY(48, height)}
          stroke="rgba(245,158,11,0.35)"
          strokeWidth={3}
        />

        {/* Walkway graph lines */}
        {PATH_EDGES.map((edge, idx) => {
          const a = PATH_NODE_BY_ID.get(edge.from);
          const b = PATH_NODE_BY_ID.get(edge.to);
          if (!a || !b) return null;
          return (
            <line
              key={idx}
              x1={toSvgX(a.x, width)}
              y1={toSvgY(a.z, height)}
              x2={toSvgX(b.x, width)}
              y2={toSvgY(b.z, height)}
              stroke="rgba(56,189,248,0.22)"
              strokeWidth={edge.kind === 'road' ? 1.5 : 1}
            />
          );
        })}

        {/* Active pedestrian route */}
        {routePointsAttr && (
          <polyline
            points={routePointsAttr}
            fill="none"
            stroke="#22d3ee"
            strokeWidth={expanded ? 3 : 2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Camera FOV cone in Explore 3D mode */}
        {fovPath && <path d={fovPath} fill="rgba(34,211,238,0.18)" stroke="rgba(34,211,238,0.45)" strokeWidth={0.8} />}
        {camX !== null && camY !== null && (
          <circle
            cx={Math.max(4, Math.min(width - 4, camX))}
            cy={Math.max(4, Math.min(height - 4, camY))}
            r={2.8}
            fill="#67e8f9"
          />
        )}

        {/* Buildings */}
        {buildings.map((b) => {
          const bx = toSvgX(b.position.x, width);
          const by = toSvgY(b.position.z, height);
          const isSelected = b.id === selectedId;
          const cat = CATEGORY_CONFIG[b.category];
          return (
            <g
              key={b.id}
              onClick={() => onSelectBuilding(b)}
              className="cursor-pointer"
            >
              <title>{b.name}</title>
              <circle
                cx={bx}
                cy={by}
                r={isSelected ? (expanded ? 6 : 4.5) : expanded ? 4 : 2.8}
                fill={isSelected ? '#22d3ee' : cat.color}
                stroke={isSelected ? '#ffffff' : 'rgba(5,11,24,0.85)'}
                strokeWidth={isSelected ? 1.5 : 0.8}
              />
              {expanded && (isSelected || ['engineering-block', 'chill-yard', 'main-gate', 'admin-block', 'sez-park', 'sports-grounds'].includes(b.id)) && (
                <text
                  x={bx}
                  y={by + (b.id === 'chill-yard' ? 11 : -7)}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="7"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  {b.shortName}
                </text>
              )}
            </g>
          );
        })}

        {/* User live or simulated position dot */}
        {userPosition && (
          <g
            transform={`translate(${toSvgX(userPosition.x, width)}, ${toSvgY(userPosition.z, height)}) rotate(${userHeadingDeg ?? 0})`}
          >
            <circle r={6} fill="rgba(16,185,129,0.28)" />
            <polygon points="0,-6 4,4 0,2 -4,4" fill="#34d399" stroke="#052e16" strokeWidth={0.8} />
          </g>
        )}
      </svg>
    </div>
  );
}
