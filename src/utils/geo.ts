const EARTH_RADIUS_METERS = 6_371_000;

export interface LatLng {
  latitude: number;
  longitude: number;
}

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Normalize an angle into [0, 360) degrees */
export function normalizeBearing(degrees: number): number {
  const mod = degrees % 360;
  return mod < 0 ? mod + 360 : mod;
}

/** Signed shortest angular difference in [-180, 180] degrees (target - current) */
export function shortestAngleDelta(targetBearingDeg: number, currentHeadingDeg: number): number {
  let delta = normalizeBearing(targetBearingDeg) - normalizeBearing(currentHeadingDeg);
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta;
}

/** Great-circle Haversine distance in meters between two WGS84 coordinates */
export function haversineDistanceMeters(from: LatLng, to: LatLng): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/** Initial forward geographic bearing in [0, 360) degrees clockwise from True North */
export function calculateBearingDegrees(from: LatLng, to: LatLng): number {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const dLon = toRadians(to.longitude - from.longitude);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return normalizeBearing(toDegrees(Math.atan2(y, x)));
}

/**
 * Computes bearing in [0, 360) degrees in the illustrative 3D scene XZ plane
 * where -Z is North (0°), +X is East (90°), +Z is South (180°), -X is West (270°).
 */
export function calculateSceneBearingDegrees(
  from: { x: number; z: number },
  to: { x: number; z: number },
): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  // atan2(dx, -dz) yields 0 for North (-Z), 90 for East (+X), 180 for South (+Z)
  return normalizeBearing(toDegrees(Math.atan2(dx, -dz)));
}

/**
 * Adjusts raw compass heading for device screen rotation (landscape vs portrait).
 */
export function compensateScreenOrientation(
  compassHeadingDeg: number,
  screenAngleDeg: number,
): number {
  return normalizeBearing(compassHeadingDeg + screenAngleDeg);
}

/** Human-friendly relative direction label based on angle delta [-180, 180] */
export function getRelativeDirectionLabel(deltaDeg: number): string {
  const abs = Math.abs(deltaDeg);
  if (abs <= 20) return 'Straight Ahead';
  if (abs <= 55) return deltaDeg > 0 ? 'Slight Right' : 'Slight Left';
  if (abs <= 125) return deltaDeg > 0 ? 'Turn Right' : 'Turn Left';
  if (abs <= 160) return deltaDeg > 0 ? 'Sharp Right' : 'Sharp Left';
  return 'Turn Around';
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function getGpsAccuracyStatus(
  accuracyMeters: number | null,
): { level: 'high' | 'medium' | 'low' | 'none'; label: string } {
  if (accuracyMeters === null || !Number.isFinite(accuracyMeters)) {
    return { level: 'none', label: 'No Signal' };
  }
  if (accuracyMeters <= 12) return { level: 'high', label: `Good (±${Math.round(accuracyMeters)}m)` };
  if (accuracyMeters <= 35) return { level: 'medium', label: `Fair (±${Math.round(accuracyMeters)}m)` };
  return { level: 'low', label: `Weak (±${Math.round(accuracyMeters)}m)` };
}

export function cardinalDirection(bearingDeg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalizeBearing(bearingDeg) / 45) % 8;
  return dirs[idx];
}
