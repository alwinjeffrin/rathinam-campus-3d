import type { TourStop } from '../types/campus';

/**
 * Editable default Guided Virtual Tour.
 * Users can also append extra buildings dynamically during their session via "Add to Guided Tour".
 */
export const DEFAULT_TOUR_STOPS: TourStop[] = [
  {
    id: 'stop-main-gate',
    buildingId: 'main-gate',
    orderIndex: 0,
    title: 'Welcome at Main Gate (Entrance I)',
    narration:
      'Begin your journey off Pollachi–Coimbatore NH-209. Entrance I connects directly to the IT Park towers, Food Court, and the central academic promenade.',
    highlightFact: 'Gateway to the 70-acre integrated Rathinam Techzone Campus.',
    cameraPosition: { x: 88, y: 12, z: 22 },
    cameraTarget: { x: 68, y: 3, z: 6 },
    durationSeconds: 7,
  },
  {
    id: 'stop-engineering',
    buildingId: 'engineering-block',
    orderIndex: 1,
    title: 'Engineering College — RTC (D3)',
    narration:
      'Rathinam Technical Campus sits along the northern academic spine with core engineering departments, seminar halls, examination offices, and leadership suites.',
    highlightFact: 'Houses Physics, Chemistry, ECE & Electrical labs alongside CoE offices.',
    cameraPosition: { x: 30, y: 16, z: -2 },
    cameraTarget: { x: 17, y: 5, z: -26 },
    durationSeconds: 8,
  },
  {
    id: 'stop-library',
    buildingId: 'library',
    orderIndex: 2,
    title: 'Central Library Atrium',
    narration:
      'Just south of the engineering block, the Central Library blends quiet study floors, digital journal terminals, and open collaborative reading terraces.',
    highlightFact: 'Quick 1-minute walk from both Chill Yard Circle and RTC Block.',
    cameraPosition: { x: 40, y: 12, z: 4 },
    cameraTarget: { x: 26, y: 3.5, z: -12 },
    durationSeconds: 7,
  },
  {
    id: 'stop-labs',
    buildingId: 'labs-complex',
    orderIndex: 3,
    title: 'Engineering Labs & TI Lab Wing',
    narration:
      'Innovation happens hands-on here — featuring the Texas Instruments Lab, Electrical Machines, Soil & Fluid Mechanics, and the Mechanical Workshop.',
    highlightFact: 'Industry-aligned prototyping spaces adjacent to Block D3.',
    cameraPosition: { x: 50, y: 12, z: -6 },
    cameraTarget: { x: 35, y: 3.2, z: -22 },
    durationSeconds: 7,
  },
  {
    id: 'stop-chill-yard',
    buildingId: 'chill-yard',
    orderIndex: 4,
    title: 'Chill Yard Circle',
    narration:
      'The vibrant social crossroads of campus — an open circular plaza hosting student meetups, pop-up talks, and the IT HAPPENS @ RAALE #19 hackathon.',
    highlightFact: 'Central hub connecting RTC, Library, Auditorium, and Food Court.',
    cameraPosition: { x: 27, y: 10, z: 12 },
    cameraTarget: { x: 13, y: 1.5, z: -2 },
    durationSeconds: 7,
  },
  {
    id: 'stop-admin-auditorium',
    buildingId: 'admin-block',
    orderIndex: 5,
    title: 'Admin Block & Main Auditorium (D2)',
    narration:
      'Home to the Chairman, CEO, HR, and Transport offices paired with the signature vaulted Main Auditorium for symposiums and campus events.',
    highlightFact: 'Central administration hub positioned west of the RTC Engineering wing.',
    cameraPosition: { x: 8, y: 16, z: -5 },
    cameraTarget: { x: -8, y: 4.5, z: -29 },
    durationSeconds: 8,
  },
  {
    id: 'stop-canteen',
    buildingId: 'canteen',
    orderIndex: 6,
    title: 'Food Court & Chillis Restaurant',
    narration:
      'Recharge between classes and hackathons with multi-cuisine options, Kanchana Bakery treats, shaded pergola seating, and adjacent student amenities.',
    highlightFact: 'Strategically placed between IT Park Plaza and Chill Yard Circle.',
    cameraPosition: { x: 55, y: 11, z: 14 },
    cameraTarget: { x: 42, y: 2.5, z: -1 },
    durationSeconds: 7,
  },
  {
    id: 'stop-sports',
    buildingId: 'sports-grounds',
    orderIndex: 7,
    title: 'Sports Grounds & RIPS Complex',
    narration:
      'Wrap up on the lush western campus edge featuring football, basketball, tennis courts, cricket practice nets, and the adjacent swimming pool.',
    highlightFact: 'Full athletic complex bordering RIPS (B1) and Boys Hostel (F1/F2).',
    cameraPosition: { x: -48, y: 18, z: 14 },
    cameraTarget: { x: -72, y: 2, z: -8 },
    durationSeconds: 8,
  },
];
