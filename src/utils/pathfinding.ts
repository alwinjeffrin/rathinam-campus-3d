import { CAMPUS_META } from '../data/campusMeta';
import type { PathAlgorithm, PathEdge, PathNode, RouteResult, RouteStep } from '../types/campus';

interface AdjacencyEntry {
  to: string;
  cost: number;
}

function euclidean(a: { x: number; z: number }, b: { x: number; z: number }): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

/**
 * Builds an undirected weighted adjacency list from nodes & edges.
 */
export function buildAdjacency(
  nodes: PathNode[],
  edges: PathEdge[],
): { nodeMap: Map<string, PathNode>; adj: Map<string, AdjacencyEntry[]> } {
  const nodeMap = new Map<string, PathNode>(nodes.map((n) => [n.id, n]));
  const adj = new Map<string, AdjacencyEntry[]>();

  for (const node of nodes) {
    adj.set(node.id, []);
  }

  for (const edge of edges) {
    const a = nodeMap.get(edge.from);
    const b = nodeMap.get(edge.to);
    if (!a || !b) continue;
    const cost = edge.weight ?? euclidean(a, b);
    adj.get(edge.from)?.push({ to: edge.to, cost });
    adj.get(edge.to)?.push({ to: edge.from, cost });
  }

  return { nodeMap, adj };
}

/**
 * Shortest-path solver supporting both A* and Dijkstra on the pedestrian graph.
 * Returns `null` if either node doesn't exist or no path connects them.
 */
export function findPathNodeIds(
  startId: string,
  endId: string,
  nodes: PathNode[],
  edges: PathEdge[],
  algorithm: PathAlgorithm = 'astar',
): { nodeIds: string[]; totalCost: number } | null {
  const { nodeMap, adj } = buildAdjacency(nodes, edges);
  const start = nodeMap.get(startId);
  const end = nodeMap.get(endId);
  if (!start || !end) return null;

  if (startId === endId) {
    return { nodeIds: [startId], totalCost: 0 };
  }

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const open = new Set<string>([startId]);
  const closed = new Set<string>();

  for (const n of nodes) {
    gScore.set(n.id, Infinity);
    fScore.set(n.id, Infinity);
  }
  gScore.set(startId, 0);
  fScore.set(startId, algorithm === 'astar' ? euclidean(start, end) : 0);

  while (open.size > 0) {
    let current = '';
    let bestScore = Infinity;
    for (const id of open) {
      const score = fScore.get(id) ?? Infinity;
      if (score < bestScore) {
        bestScore = score;
        current = id;
      }
    }

    if (!current || bestScore === Infinity) break;
    if (current === endId) {
      const path: string[] = [current];
      let cursor = current;
      while (cameFrom.has(cursor)) {
        cursor = cameFrom.get(cursor)!;
        path.unshift(cursor);
      }
      return { nodeIds: path, totalCost: gScore.get(endId) ?? 0 };
    }

    open.delete(current);
    closed.add(current);

    for (const neighbor of adj.get(current) ?? []) {
      if (closed.has(neighbor.to)) continue;
      const tentativeG = (gScore.get(current) ?? Infinity) + neighbor.cost;
      if (tentativeG < (gScore.get(neighbor.to) ?? Infinity)) {
        cameFrom.set(neighbor.to, current);
        gScore.set(neighbor.to, tentativeG);
        const h =
          algorithm === 'astar' ? euclidean(nodeMap.get(neighbor.to)!, end) : 0;
        fScore.set(neighbor.to, tentativeG + h);
        open.add(neighbor.to);
      }
    }
  }

  return null;
}

function computeTurnType(
  prev: { x: number; z: number },
  curr: { x: number; z: number },
  next: { x: number; z: number },
): 'straight' | 'left' | 'right' {
  const v1x = curr.x - prev.x;
  const v1z = curr.z - prev.z;
  const v2x = next.x - curr.x;
  const v2z = next.z - curr.z;
  const mag1 = Math.hypot(v1x, v1z);
  const mag2 = Math.hypot(v2x, v2z);
  if (mag1 < 0.001 || mag2 < 0.001) return 'straight';

  const dot = (v1x * v2x + v1z * v2z) / (mag1 * mag2);
  const clamped = Math.max(-1, Math.min(1, dot));
  const angleDeg = (Math.acos(clamped) * 180) / Math.PI;
  if (angleDeg < 28) return 'straight';

  // In XZ plane where +X is East and +Z is South (Y up), cross.y = v1z*v2x - v1x*v2z
  // Positive cross.y => turning LEFT (counter-clockwise when viewed from above)
  const crossY = v1z * v2x - v1x * v2z;
  return crossY > 0 ? 'left' : 'right';
}

export function buildRouteSteps(
  nodeIds: string[],
  nodeMap: Map<string, PathNode>,
  unitToMeters = CAMPUS_META.sceneUnitToMeters,
): RouteStep[] {
  if (nodeIds.length === 0) return [];
  const steps: RouteStep[] = [];

  for (let i = 0; i < nodeIds.length; i++) {
    const curr = nodeMap.get(nodeIds[i]);
    if (!curr) continue;

    if (i === 0) {
      steps.push({
        nodeId: curr.id,
        position: { x: curr.x, z: curr.z },
        instruction: `Start at ${curr.label ?? curr.id}`,
        distanceMeters: 0,
        turnType: 'start',
        landmarkHint: curr.label,
      });
      continue;
    }

    const prev = nodeMap.get(nodeIds[i - 1])!;
    const segMeters = Math.round(euclidean(prev, curr) * unitToMeters);

    if (i === nodeIds.length - 1) {
      steps.push({
        nodeId: curr.id,
        position: { x: curr.x, z: curr.z },
        instruction: `Arrive at ${curr.label ?? curr.id}`,
        distanceMeters: segMeters,
        turnType: 'arrive',
        landmarkHint: curr.label,
      });
      continue;
    }

    const next = nodeMap.get(nodeIds[i + 1])!;
    const turn = computeTurnType(prev, curr, next);
    const label = curr.label ? ` at ${curr.label}` : '';
    const instruction =
      turn === 'left'
        ? `Turn left${label}`
        : turn === 'right'
          ? `Turn right${label}`
          : `Continue straight${curr.label ? ` past ${curr.label}` : ''}`;

    steps.push({
      nodeId: curr.id,
      position: { x: curr.x, z: curr.z },
      instruction,
      distanceMeters: segMeters,
      turnType: turn,
      landmarkHint: curr.label,
    });
  }

  return steps;
}

/**
 * Full high-level route calculation returning geometry points, distance estimates,
 * walking time, and human-friendly step-by-step directions.
 */
export function computeCampusRoute(
  startNodeId: string,
  endNodeId: string,
  nodes: PathNode[],
  edges: PathEdge[],
  options?: {
    algorithm?: PathAlgorithm;
    unitToMeters?: number;
    walkingSpeedMps?: number;
    isIllustrative?: boolean;
  },
): RouteResult | null {
  const algorithm = options?.algorithm ?? 'astar';
  const unitToMeters = options?.unitToMeters ?? CAMPUS_META.sceneUnitToMeters;
  const speedMps = options?.walkingSpeedMps ?? CAMPUS_META.walkingSpeedMps;
  const isIllustrativeEstimate = options?.isIllustrative ?? CAMPUS_META.isIllustrativeLayout;

  const solved = findPathNodeIds(startNodeId, endNodeId, nodes, edges, algorithm);
  if (!solved) return null;

  const nodeMap = new Map<string, PathNode>(nodes.map((n) => [n.id, n]));
  const points = solved.nodeIds
    .map((id) => nodeMap.get(id))
    .filter((n): n is PathNode => Boolean(n))
    .map((n) => ({ x: n.x, z: n.z }));

  const estimatedDistanceMeters = Math.round(solved.totalCost * unitToMeters);
  const estimatedWalkMinutes =
    estimatedDistanceMeters === 0
      ? 0
      : Math.max(1, Math.round(estimatedDistanceMeters / (speedMps * 60)));

  return {
    startId: startNodeId,
    endId: endNodeId,
    algorithm,
    nodeIds: solved.nodeIds,
    points,
    totalSceneUnits: Number(solved.totalCost.toFixed(2)),
    estimatedDistanceMeters,
    estimatedWalkMinutes,
    steps: buildRouteSteps(solved.nodeIds, nodeMap, unitToMeters),
    isIllustrativeEstimate,
  };
}
