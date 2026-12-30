# Rathinam Campus 3D

Interactive 3D virtual campus exploration and camera-assisted outdoor navigation platform built for **Rathinam Technical Campus, Coimbatore** (inspired by the official `campus_map.pdf` layout and the **IT HAPPENS @ RAALE #19** hackathon brief).

> **Illustrative Layout Notice:** Building placements, dimensions, and distances are derived from the schematic `campus_map.pdf` reference at an approximate demonstration scale (`1 scene unit ≈ 4 meters`). Exact building-level GPS survey coordinates are **not** invented — every building keeps `latitude: null`, `longitude: null`, and `coordinateVerificationStatus: 'illustrative'` until replaced with verified WGS84 survey measurements.

---

## Key Features

- **Explore 3D Mode**: Interactive React Three Fiber campus featuring 20 clickable landmarks across Rathinam Techzone (Main Gate E-I, Engineering College D3, Central Library, Labs & TI Lab Wing, Chill Yard Circle, Admin & Main Auditorium D2, Food Court & Chillis, Arts College G1/G2, IT Parks A1–A3, KPM School B2, Incubation Hub H2–H5, L&T Skill Centre, SEZ Complex A4, Warehouse I1, Girls/NRI Hostels, Boys Hostel F1/F2, Sports Grounds B1 & Swimming Pool E2, Temple, instanced Rathinam Housing villas, Pollachi Rd NH-209, and Cochin–Salem Railway Line).
- **Procedural Facades & Day/Night Mode**: Cached HTML5 canvas window grids with warm illuminated night windows, glowing walkways, street lamps, and sky/lighting presets.
- **Smart Search**: Weighted search across names, building codes, categories, zones, and facilities with category chips, keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`), `/` quick-focus shortcut, and smooth camera fly-to.
- **Building Information Panel**: Category badges, floors, facilities, optional photo slot, transparent coordinate verification status, **Explore Building**, **Navigate Here**, **Plan Route**, and **Add to Guided Tour**.
- **Guided Virtual Tour**: Configurable 8-stop tour with smooth transitions, narration captions, progress bar, Prev/Next/Auto-Play/Pause/Exit, dot jump navigation, and dynamic stop additions.
- **Pedestrian Route Planner**: Undirected campus walkway graph with **A\*** and **Dijkstra** pathfinding, glowing elevated 3D path tube with animated directional markers, step-by-step turning instructions, estimated distances (marked illustrative), walk time, quick presets, and Clear Route.
- **Live Camera Navigation & Explicit Simulation Mode**:
  - Pre-permission explanation modal before requesting rear camera (`getUserMedia`), GPS (`watchPosition`), and compass orientation (`DeviceOrientationEvent` with iOS `requestPermission()` handling & screen-rotation compensation).
  - Clean sensor/stream teardown on exit or unmount.
  - Graceful fallbacks for denied permissions, missing cameras, weak GPS signals, or unverified building coordinates.
  - Explicitly labeled **Simulation Mode** with selectable starting presets, manual phone-heading slider, waypoint stepping, and mini-map tracking — never silently substituted for real GPS.
- **Expandable 2D Mini-Map**: Shows walkways, buildings, active route, live camera FOV cone in 3D mode, and user marker in navigation mode.
- **Accessibility & Performance**: Reused textures, `InstancedMesh` trees/villas/lamps, lazy-loaded 3D chunk, `prefers-reduced-motion` support, focus outlines, keyboard shortcuts (`/` search, `R` reset, `N` day/night, `Esc` close), loading screen, and WebGL fallback directory.

---

## Project Architecture

```text
src/
  components/    # TopNav, SearchBar, BuildingPanel, GuidedTourHUD, RoutePlannerPanel, MiniMap, CameraControlsHUD, LoadingScreen, WebGLFallback
  scene/         # CampusScene, GroundAndRoads, BuildingMesh, TreesAndProps, RouteOverlay3D, CameraController, BuildingLabels, textures
  navigation/    # LiveNavigateView, DirectionArrow, PermissionGate
  hooks/         # useCameraStream, useGeolocation, useDeviceOrientation, useKeyboardShortcuts
  data/          # buildings.ts, pathGraph.ts, tourStops.ts, campusMeta.ts (all cleanly editable)
  types/         # campus.ts (full TypeScript models)
  utils/         # pathfinding.ts (A* & Dijkstra), geo.ts (Haversine & bearings), search.ts
  styles/        # index.css
  pages/         # CampusApp.tsx
tests/           # Vitest unit tests (pathfinding, geo, search)
```

---

## Local Development

### Prerequisites
- Node.js 18+ LTS and npm

### Commands

```bash
npm install
npm run dev
```

Other helpful scripts:

```bash
npm run typecheck   # TypeScript verification
npm test            # Run Vitest unit tests (pathfinding, geo, search)
npm run build       # Production build to dist/
npm run preview     # Preview production build locally
```

---

## Replacing Demonstration Data With Real Survey Data

1. **Buildings (`src/data/buildings.ts`)**: Keep 3D `position` values aligned to your scene, then fill in real WGS84 decimal coordinates (`latitude`, `longitude`) and switch `coordinateVerificationStatus: 'verified'`.
2. **Path Graph (`src/data/pathGraph.ts`)**: Add real walkway nodes (`latitude`, `longitude`) and edges. Update `CAMPUS_META.sceneUnitToMeters` and set `isIllustrativeLayout: false` in `src/data/campusMeta.ts` once verified.
3. **Tour Stops (`src/data/tourStops.ts`)**: Reorder stops, adjust narrations, or tune camera angles.
4. **Building Photos**: Set each building's `image` property to a local asset path under `public/images/` or a verified hosted URL.

---

## Camera, GPS & Sensor Requirements

- Browser access to **Rear Camera**, **Geolocation**, and **Device Orientation** requires a **secure context** (`https://` or `http://localhost`).
- On **iOS Safari 13+**, `DeviceOrientationEvent.requestPermission()` must be triggered by a user tap — handled automatically inside **Allow Sensors & Start Live Mode**.
- Live mode implements **camera-assisted directional navigation** using GPS bearing and compass heading; it does not perform visual building recognition or world-locked SLAM/AR tracking.
- Always test real rear-camera and outdoor GPS behavior on a physical mobile device over HTTPS (e.g., deployed on Vercel).

---

## Deployment (Vercel)

This project ships with a ready `vercel.json` including SPA rewrites and `Permissions-Policy` headers for `camera`, `geolocation`, `gyroscope`, `magnetometer`, and `accelerometer`.

1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Confirm Framework Preset = **Vite**, Build Command = `npm run build`, Output Directory = `dist`.
4. Deploy — Vercel provides HTTPS automatically so mobile camera & GPS APIs work out of the box.

---

## Known Limitations

- Building-level WGS84 GPS coordinates are currently unset (`illustrative`), so live compass bearing to real buildings is intentionally disabled until surveyed coordinates are entered.
- 3D building geometry uses clean procedural architectural meshes derived from `campus_map.pdf` rather than photogrammetry or BIM/GLB scans.
- Distance and walking time readouts are estimates based on an approximate scene scale.
- Camera/GPS hardware behavior depends on the physical device and outdoor satellite visibility.

---

## 2-Minute Hackathon Demo Script

1. **0:00–0:20 (Hook & Overview):** Open **Rathinam Campus 3D** in Night Mode — highlight the glowing Chill Yard Circle, Pollachi Rd NH-209, Cochin–Salem Railway Line, and illuminated building windows modeled from `campus_map.pdf`. Orbit, zoom, and press **Day/Night (`N`)**.
2. **0:20–0:45 (Smart Search & Building Info):** Press `/`, search `"Texas Instruments"`, select **Engineering Labs & TI Lab Wing** — show the smooth fly-to camera transition, selected beacon ring, facilities drawer, and transparent illustrative coordinate badge.
3. **0:45–1:10 (Route Planner):** Click **Plan Route** from **Main Gate → Library** (or **Library → Auditorium**), highlight the animated glowing 3D walking tube following actual walkways, toggle **A\* vs Dijkstra**, and show turn-by-turn steps & estimated walk time.
4. **1:10–1:35 (Guided Virtual Tour):** Click **Guided Tour**, step through **Main Gate → RTC Engineering → Library → Chill Yard Circle** (mentioning RAALE #19!), and show **Auto-Play** and **Add to Tour**.
5. **1:35–2:00 (Innovation — Live Navigate & Simulation Mode):** Click **Live Navigate** on any building, walk judges through the honest permission explanation screen, launch **Simulation Mode** indoors, slide the phone heading to rotate the compass arrow live, walk through waypoints to arrival, and expand the mini-map. Close on Vercel HTTPS readiness!
