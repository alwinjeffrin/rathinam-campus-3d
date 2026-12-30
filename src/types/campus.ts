export type BuildingCategory =
  | 'Academic'
  | 'Library'
  | 'Labs'
  | 'Auditorium'
  | 'Dining'
  | 'Hostel'
  | 'Sports'
  | 'Innovation'
  | 'Hangout'
  | 'Landmark';

export type VerificationStatus = 'verified' | 'illustrative' | 'missing';

export type AppMode = 'explore' | 'navigate' | 'tour';

export type CameraPreset = 'aerial' | 'entrance' | 'walk' | 'reset';

export type PathAlgorithm = 'astar' | 'dijkstra';

export type ArchitecturalStyle =
  | 'gate'
  | 'academic_quad'
  | 'library_atrium'
  | 'labs_wing'
  | 'auditorium_hall'
  | 'dining_pavilion'
  | 'hostel_tower'
  | 'glass_tower'
  | 'innovation_cluster'
  | 'sez_complex'
  | 'warehouse_hall'
  | 'chill_yard'
  | 'sports_complex'
  | 'temple_shrine'
  | 'school_complex'
  | 'skill_pavilion';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BuildingDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface Building {
  id: string;
  code?: string;
  name: string;
  shortName: string;
  category: BuildingCategory;
  description: string;
  facilities: string[];
  /** Scene coordinates (illustrative layout units, ~1 unit = 4m) — kept separate from GPS */
  position: Vec3;
  rotationY?: number;
  modelDimensions: BuildingDimensions;
  style: ArchitecturalStyle;
  accentColor: string;
  roofColor: string;
  wallColor: string;
  /** Offset from building center for ideal camera focus view */
  cameraOffset: Vec3;
  /** Nearest pedestrian graph node ID representing the entrance */
  entranceNodeId: string;
  /** Display zone/area label matching campus_map.pdf */
  locationLabel: string;
  /** Optional photo/preview URL (kept null when no verified local asset exists) */
  image: string | null;
  /** Verified geographic coordinates — null when not survey-verified */
  latitude: number | null;
  longitude: number | null;
  coordinateVerificationStatus: VerificationStatus;
  /** Short note about source reference */
  dataSourceNote: string;
  floors?: number;
}

export interface PathNode {
  id: string;
  x: number;
  z: number;
  label?: string;
  /** Optional building ID if this node is a building entrance */
  buildingId?: string;
  /** Optional verified geographic coordinates — null when illustrative */
  latitude: number | null;
  longitude: number | null;
}

export interface PathEdge {
  from: string;
  to: string;
  /** Optional manual override; otherwise derived from scene distance */
  weight?: number;
  kind?: 'road' | 'walkway' | 'plaza';
}

export interface RouteStep {
  nodeId: string;
  position: { x: number; z: number };
  instruction: string;
  distanceMeters: number;
  turnType: 'start' | 'straight' | 'left' | 'right' | 'arrive';
  landmarkHint?: string;
}

export interface RouteResult {
  startId: string;
  endId: string;
  algorithm: PathAlgorithm;
  nodeIds: string[];
  points: { x: number; z: number }[];
  totalSceneUnits: number;
  estimatedDistanceMeters: number;
  estimatedWalkMinutes: number;
  steps: RouteStep[];
  isIllustrativeEstimate: boolean;
}

export interface TourStop {
  id: string;
  buildingId: string;
  orderIndex: number;
  title: string;
  narration: string;
  highlightFact: string;
  cameraPosition: Vec3;
  cameraTarget: Vec3;
  durationSeconds: number;
}

export interface SimulationPreset {
  id: string;
  label: string;
  nodeId: string;
  headingDegrees: number;
  description: string;
}

export interface CameraSnapshot {
  position: Vec3;
  target: Vec3;
  azimuthRad: number;
}
