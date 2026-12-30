import type { BuildingCategory, SimulationPreset, Vec3 } from '../types/campus';

/**
 * Campus-wide metadata and illustrative scale constants.
 * IMPORTANT: No exact building GPS coordinates are invented here.
 * Replace `latitude` / `longitude` values in `buildings.ts` and `pathGraph.ts`
 * with GPS survey measurements (WGS84 decimal degrees) when deploying for real outdoor use.
 */
export const CAMPUS_META = {
  name: 'Rathinam Campus 3D',
  institution: 'Rathinam Technical Campus',
  ecosystem: 'Rathinam Techzone Campus',
  address: 'Pollachi Road (NH-209), Eachanari, Coimbatore, Tamil Nadu 641021',
  /** Approximate conversion: 1 scene unit ≈ 4 meters (illustrative demonstration scale) */
  sceneUnitToMeters: 4,
  /** Comfortable average campus walking speed in meters per second (~4.5 km/h) */
  walkingSpeedMps: 1.25,
  /** Flag controlling honest labeling across UI, Route Planner, and Live Navigate */
  isIllustrativeLayout: true,
  referenceMapLabel: 'Official Campus Map PDF (campus_map.pdf — Rathinam Techzone)',
  referenceMapUrl: 'https://rathinamcollege.ac.in/wp-content/uploads/2019/04/campus_map.pdf',
  referenceProjectUrl: 'https://rathinam-campus-tour.vercel.app/',
};

export const CAMERA_PRESETS = {
  aerial: {
    position: { x: 26, y: 74, z: 122 } as Vec3,
    target: { x: 2, y: 0, z: -4 } as Vec3,
  },
  entrance: {
    position: { x: 88, y: 9.5, z: 24 } as Vec3,
    target: { x: 66, y: 3.5, z: 4 } as Vec3,
  },
  walk: {
    position: { x: 34, y: 3.8, z: 7 } as Vec3,
    target: { x: 13, y: 2.6, z: -5 } as Vec3,
  },
};

export const CATEGORY_CONFIG: Record<
  BuildingCategory,
  { label: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  Academic: {
    label: 'Academic',
    color: '#22d3ee',
    bgClass: 'bg-cyan-500/15',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/35',
  },
  Library: {
    label: 'Library',
    color: '#38bdf8',
    bgClass: 'bg-sky-500/15',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-400/35',
  },
  Labs: {
    label: 'Labs & Skills',
    color: '#2dd4bf',
    bgClass: 'bg-teal-500/15',
    textClass: 'text-teal-300',
    borderClass: 'border-teal-400/35',
  },
  Auditorium: {
    label: 'Auditorium',
    color: '#a78bfa',
    bgClass: 'bg-violet-500/15',
    textClass: 'text-violet-300',
    borderClass: 'border-violet-400/35',
  },
  Dining: {
    label: 'Dining',
    color: '#fb923c',
    bgClass: 'bg-orange-500/15',
    textClass: 'text-orange-300',
    borderClass: 'border-orange-400/35',
  },
  Hostel: {
    label: 'Hostel',
    color: '#f472b6',
    bgClass: 'bg-pink-500/15',
    textClass: 'text-pink-300',
    borderClass: 'border-pink-400/35',
  },
  Sports: {
    label: 'Sports',
    color: '#4ade80',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-400/35',
  },
  Innovation: {
    label: 'IT Park & SEZ',
    color: '#60a5fa',
    bgClass: 'bg-blue-500/15',
    textClass: 'text-blue-300',
    borderClass: 'border-blue-400/35',
  },
  Hangout: {
    label: 'Hangout',
    color: '#facc15',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-400/35',
  },
  Landmark: {
    label: 'Landmark',
    color: '#cbd5e1',
    bgClass: 'bg-slate-500/15',
    textClass: 'text-slate-200',
    borderClass: 'border-slate-400/35',
  },
};

export const SIMULATION_PRESETS: SimulationPreset[] = [
  {
    id: 'sim-main-gate',
    label: 'Main Gate (Entrance I)',
    nodeId: 'n-gate-1',
    headingDegrees: 270,
    description: 'Standing just inside Entrance I off Pollachi Road NH-209, facing west into campus.',
  },
  {
    id: 'sim-chill-yard',
    label: 'Chill Yard Circle',
    nodeId: 'n-chill-yard',
    headingDegrees: 345,
    description: 'At the central hangout plaza between RTC Engineering, Library, and Admin Block.',
  },
  {
    id: 'sim-library',
    label: 'Central Library Plaza',
    nodeId: 'n-library',
    headingDegrees: 245,
    description: 'Outside the RTC Central Library atrium facing the main academic promenade.',
  },
  {
    id: 'sim-arts',
    label: 'Arts College Junction',
    nodeId: 'n-arts',
    headingDegrees: 225,
    description: 'At the north-east academic junction near Rathina Vani 90.8 FM and Arts Block.',
  },
  {
    id: 'sim-sez',
    label: 'SEZ Avenue',
    nodeId: 'n-sez',
    headingDegrees: 35,
    description: 'Along the southern tech corridor facing the Incubation Hub and Chill Yard.',
  },
];
