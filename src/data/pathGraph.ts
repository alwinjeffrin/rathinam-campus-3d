import type { PathEdge, PathNode } from '../types/campus';

/**
 * Pedestrian & campus road navigation graph.
 * Every building entrance (`entranceNodeId` in `buildings.ts`) maps cleanly to a node
 * placed on a defined walkway outside that building so routes never clip through structures.
 *
 * All geographic coordinates are `null` pending a real GPS survey.
 */
export const PATH_NODES: PathNode[] = [
  // East / Pollachi Rd Entrances
  { id: 'n-gate-1', x: 64, z: 3, label: 'Main Gate (Entrance I)', buildingId: 'main-gate', latitude: null, longitude: null },
  { id: 'n-gate-2', x: 52, z: 24, label: 'Entrance II (KPM Gate)', latitude: null, longitude: null },
  { id: 'n-gate-3', x: 32, z: 40, label: 'Entrance III (South Gate)', latitude: null, longitude: null },

  // East Corporate / IT Park Spine
  { id: 'n-east-jct', x: 53, z: 3, label: 'IT Park I Plaza', latitude: null, longitude: null },
  { id: 'n-it-1', x: 54, z: 9, label: 'IT Park I Entrance', buildingId: 'it-park-1', latitude: null, longitude: null },
  { id: 'n-it-2', x: 54, z: -6, label: 'IT Park II Plaza', buildingId: 'it-park-2', latitude: null, longitude: null },
  { id: 'n-girls-hostel', x: 65, z: -11, label: 'Girls & NRI Hostel Path', buildingId: 'girls-hostel', latitude: null, longitude: null },
  { id: 'n-it-3', x: 46, z: -12, label: 'IT Park III Junction', buildingId: 'it-park-3', latitude: null, longitude: null },
  { id: 'n-arts-south', x: 49, z: -18, label: 'Arts Avenue', latitude: null, longitude: null },
  { id: 'n-arts', x: 52, z: -21, label: 'Arts College Entrance', buildingId: 'arts-college', latitude: null, longitude: null },

  // Central Dining & Hangout Promenade
  { id: 'n-canteen', x: 41, z: 3, label: 'Food Court / Chillis', buildingId: 'canteen', latitude: null, longitude: null },
  { id: 'n-prom-east', x: 30, z: 2, label: 'East Promenade', latitude: null, longitude: null },
  { id: 'n-chill-yard', x: 13, z: -2, label: 'Chill Yard Circle', buildingId: 'chill-yard', latitude: null, longitude: null },

  // North Academic Spine (RTC Engineering, Library, Labs, Temple, Admin)
  { id: 'n-lib-south', x: 25, z: -5, label: 'Library Promenade', latitude: null, longitude: null },
  { id: 'n-library', x: 25, z: -9, label: 'Central Library Entrance', buildingId: 'library', latitude: null, longitude: null },
  { id: 'n-academic-jct', x: 21, z: -16, label: 'Academic Crossroads', latitude: null, longitude: null },
  { id: 'n-rtc', x: 17, z: -20, label: 'Engineering College (D3)', buildingId: 'engineering-block', latitude: null, longitude: null },
  { id: 'n-labs', x: 33, z: -17, label: 'Engineering Labs & TI Wing', buildingId: 'labs-complex', latitude: null, longitude: null },
  { id: 'n-temple-jct', x: 40, z: -25, label: 'Temple Garden Path', latitude: null, longitude: null },
  { id: 'n-temple', x: 37, z: -30, label: 'Campus Temple Entrance', buildingId: 'temple', latitude: null, longitude: null },

  // Admin & Auditorium
  { id: 'n-north-mid', x: 4, z: -18, label: 'Central North Walk', latitude: null, longitude: null },
  { id: 'n-admin-east', x: 4, z: -23, label: 'Auditorium Lawn Path', latitude: null, longitude: null },
  { id: 'n-admin', x: -7, z: -22, label: 'Admin & Auditorium (D2)', buildingId: 'admin-block', latitude: null, longitude: null },

  // Central Hub & South SEZ Avenue
  { id: 'n-hub-east', x: 6, z: 3, label: 'Incubation East Walk', latitude: null, longitude: null },
  { id: 'n-hub', x: -4, z: 9, label: 'MBA / Arch / ATAL Hub', buildingId: 'incubation-hub', latitude: null, longitude: null },
  { id: 'n-hub-west', x: -19, z: 2, label: 'Housing East Junction', latitude: null, longitude: null },
  { id: 'n-kpm', x: 41, z: 16, label: 'KPM School Gate', buildingId: 'kpm-school', latitude: null, longitude: null },
  { id: 'n-south-east', x: 31, z: 18, label: 'South East Connector', latitude: null, longitude: null },
  { id: 'n-sez-north', x: 18, z: 18, label: 'SEZ Avenue North', latitude: null, longitude: null },
  { id: 'n-sez', x: 14, z: 21, label: 'SEZ IT Park Plaza', buildingId: 'sez-park', latitude: null, longitude: null },
  { id: 'n-warehouse', x: -14, z: 19, label: 'Warehouse Avenue', buildingId: 'warehouse', latitude: null, longitude: null },

  // West Corridor (L&T, Housing, Sports Grounds, Boys Hostel, Entrance IV)
  { id: 'n-lt', x: -20, z: -11, label: 'L&T Skill Centre Walk', buildingId: 'lt-skill-centre', latitude: null, longitude: null },
  { id: 'n-west-mid', x: -34, z: -8, label: 'Villas North Boulevard', latitude: null, longitude: null },
  { id: 'n-west-south', x: -40, z: 12, label: 'Housing South Road', latitude: null, longitude: null },
  { id: 'n-west-jct', x: -58, z: -5, label: 'Sports Park East Gate', latitude: null, longitude: null },
  { id: 'n-sports', x: -66, z: -8, label: 'Sports Grounds & RIPS Courts', buildingId: 'sports-grounds', latitude: null, longitude: null },
  { id: 'n-boys-hostel', x: -78, z: -20, label: 'Boys Hostel / ICICI Academy', buildingId: 'boys-hostel', latitude: null, longitude: null },
  { id: 'n-pool', x: -70, z: 12, label: 'Swimming Pool Walkway', latitude: null, longitude: null },
];

export const PATH_EDGES: PathEdge[] = [
  // East arrival & IT Park loop
  { from: 'n-gate-1', to: 'n-east-jct', kind: 'road' },
  { from: 'n-east-jct', to: 'n-it-1', kind: 'walkway' },
  { from: 'n-east-jct', to: 'n-canteen', kind: 'walkway' },
  { from: 'n-east-jct', to: 'n-it-2', kind: 'road' },
  { from: 'n-it-2', to: 'n-girls-hostel', kind: 'walkway' },
  { from: 'n-it-2', to: 'n-it-3', kind: 'walkway' },
  { from: 'n-it-3', to: 'n-arts-south', kind: 'walkway' },
  { from: 'n-arts-south', to: 'n-arts', kind: 'walkway' },
  { from: 'n-it-1', to: 'n-kpm', kind: 'road' },
  { from: 'n-gate-2', to: 'n-kpm', kind: 'road' },

  // Dining -> Chill Yard -> Library -> Academic Spine
  { from: 'n-canteen', to: 'n-prom-east', kind: 'walkway' },
  { from: 'n-canteen', to: 'n-it-2', kind: 'walkway' },
  { from: 'n-prom-east', to: 'n-chill-yard', kind: 'plaza' },
  { from: 'n-prom-east', to: 'n-lib-south', kind: 'walkway' },
  { from: 'n-chill-yard', to: 'n-lib-south', kind: 'plaza' },
  { from: 'n-lib-south', to: 'n-library', kind: 'plaza' },
  { from: 'n-library', to: 'n-academic-jct', kind: 'walkway' },
  { from: 'n-academic-jct', to: 'n-rtc', kind: 'walkway' },
  { from: 'n-library', to: 'n-labs', kind: 'walkway' },
  { from: 'n-rtc', to: 'n-labs', kind: 'walkway' },
  { from: 'n-labs', to: 'n-it-3', kind: 'walkway' },
  { from: 'n-labs', to: 'n-temple-jct', kind: 'walkway' },
  { from: 'n-temple-jct', to: 'n-temple', kind: 'walkway' },
  { from: 'n-temple-jct', to: 'n-arts', kind: 'road' },

  // Chill Yard <-> Admin / Auditorium <-> L&T
  { from: 'n-chill-yard', to: 'n-north-mid', kind: 'walkway' },
  { from: 'n-rtc', to: 'n-admin-east', kind: 'walkway' },
  { from: 'n-north-mid', to: 'n-admin-east', kind: 'walkway' },
  { from: 'n-north-mid', to: 'n-academic-jct', kind: 'walkway' },
  { from: 'n-admin-east', to: 'n-admin', kind: 'walkway' },
  { from: 'n-admin', to: 'n-lt', kind: 'walkway' },
  { from: 'n-north-mid', to: 'n-lt', kind: 'walkway' },

  // Central Hub & South SEZ Avenue
  { from: 'n-chill-yard', to: 'n-hub-east', kind: 'plaza' },
  { from: 'n-hub-east', to: 'n-hub', kind: 'walkway' },
  { from: 'n-hub', to: 'n-sez-north', kind: 'walkway' },
  { from: 'n-hub', to: 'n-hub-west', kind: 'road' },
  { from: 'n-hub-west', to: 'n-lt', kind: 'walkway' },
  { from: 'n-hub-west', to: 'n-warehouse', kind: 'road' },
  { from: 'n-kpm', to: 'n-south-east', kind: 'road' },
  { from: 'n-prom-east', to: 'n-south-east', kind: 'road' },
  { from: 'n-south-east', to: 'n-sez-north', kind: 'road' },
  { from: 'n-sez-north', to: 'n-sez', kind: 'walkway' },
  { from: 'n-sez', to: 'n-gate-3', kind: 'road' },
  { from: 'n-south-east', to: 'n-gate-3', kind: 'road' },
  { from: 'n-sez', to: 'n-warehouse', kind: 'road' },

  // West Corridor (Villas, Sports Grounds, Pool, Boys Hostel)
  { from: 'n-lt', to: 'n-west-mid', kind: 'road' },
  { from: 'n-hub-west', to: 'n-west-mid', kind: 'road' },
  { from: 'n-warehouse', to: 'n-west-south', kind: 'road' },
  { from: 'n-hub-west', to: 'n-west-south', kind: 'road' },
  { from: 'n-west-mid', to: 'n-west-jct', kind: 'road' },
  { from: 'n-west-south', to: 'n-pool', kind: 'road' },
  { from: 'n-west-jct', to: 'n-sports', kind: 'walkway' },
  { from: 'n-pool', to: 'n-sports', kind: 'walkway' },
  { from: 'n-sports', to: 'n-boys-hostel', kind: 'road' },
];

export const PATH_NODE_BY_ID = new Map<string, PathNode>(PATH_NODES.map((n) => [n.id, n]));
