import { describe, expect, it } from 'vitest';
import { CAMPUS_BUILDINGS } from '../src/data/buildings';
import { PATH_EDGES, PATH_NODES } from '../src/data/pathGraph';
import { computeCampusRoute, findPathNodeIds } from '../src/utils/pathfinding';

describe('Campus pedestrian pathfinding', () => {
  it('connects every building entrance to Main Gate', () => {
    const mainGate = CAMPUS_BUILDINGS.find((b) => b.id === 'main-gate')!;
    for (const building of CAMPUS_BUILDINGS) {
      const route = computeCampusRoute(
        mainGate.entranceNodeId,
        building.entranceNodeId,
        PATH_NODES,
        PATH_EDGES,
      );
      expect(route, `Expected reachable route from Main Gate to ${building.id}`).not.toBeNull();
      expect(route!.nodeIds[0]).toBe(mainGate.entranceNodeId);
      expect(route!.nodeIds[route!.nodeIds.length - 1]).toBe(building.entranceNodeId);
    }
  });

  it('produces identical optimal cost for A* and Dijkstra', () => {
    const astar = findPathNodeIds('n-gate-1', 'n-sports', PATH_NODES, PATH_EDGES, 'astar');
    const dijkstra = findPathNodeIds('n-gate-1', 'n-sports', PATH_NODES, PATH_EDGES, 'dijkstra');
    expect(astar).not.toBeNull();
    expect(dijkstra).not.toBeNull();
    expect(astar!.totalCost).toBeCloseTo(dijkstra!.totalCost, 5);
  });

  it('returns single-node route with zero distance when start equals end', () => {
    const route = computeCampusRoute('n-library', 'n-library', PATH_NODES, PATH_EDGES);
    expect(route).not.toBeNull();
    expect(route!.nodeIds).toEqual(['n-library']);
    expect(route!.estimatedDistanceMeters).toBe(0);
    expect(route!.estimatedWalkMinutes).toBe(0);
  });

  it('returns null for unknown or disconnected nodes', () => {
    expect(findPathNodeIds('missing-a', 'n-library', PATH_NODES, PATH_EDGES)).toBeNull();

    const isolatedNodes = [
      ...PATH_NODES,
      { id: 'n-island', x: 500, z: 500, label: 'Isolated Island', latitude: null, longitude: null },
    ];
    expect(findPathNodeIds('n-gate-1', 'n-island', isolatedNodes, PATH_EDGES)).toBeNull();
  });

  it('generates start, turn, and arrive steps with illustrative estimate flag', () => {
    const route = computeCampusRoute('n-gate-1', 'n-admin', PATH_NODES, PATH_EDGES, {
      isIllustrative: true,
    });
    expect(route).not.toBeNull();
    expect(route!.isIllustrativeEstimate).toBe(true);
    expect(route!.steps.length).toBe(route!.nodeIds.length);
    expect(route!.steps[0].turnType).toBe('start');
    expect(route!.steps[route!.steps.length - 1].turnType).toBe('arrive');
    expect(route!.estimatedDistanceMeters).toBeGreaterThan(0);
    expect(route!.estimatedWalkMinutes).toBeGreaterThanOrEqual(1);
  });
});
