import { describe, expect, it } from 'vitest';
import {
  calculateBearingDegrees,
  calculateSceneBearingDegrees,
  cardinalDirection,
  compensateScreenOrientation,
  formatDistance,
  getGpsAccuracyStatus,
  getRelativeDirectionLabel,
  haversineDistanceMeters,
  normalizeBearing,
  shortestAngleDelta,
} from '../src/utils/geo';

describe('Geographic and bearing utilities', () => {
  it('normalizes angles cleanly to [0, 360)', () => {
    expect(normalizeBearing(0)).toBe(0);
    expect(normalizeBearing(360)).toBe(0);
    expect(normalizeBearing(-90)).toBe(270);
    expect(normalizeBearing(450)).toBe(90);
  });

  it('computes shortest signed angle delta across north wraparound', () => {
    expect(shortestAngleDelta(10, 350)).toBeCloseTo(20, 5);
    expect(shortestAngleDelta(350, 10)).toBeCloseTo(-20, 5);
    expect(shortestAngleDelta(180, 0)).toBeCloseTo(180, 5);
    expect(shortestAngleDelta(90, 90)).toBeCloseTo(0, 5);
  });

  it('calculates haversine distance accurately for known coordinates', () => {
    // ~111.195 km per 1 degree latitude at equator
    const d = haversineDistanceMeters(
      { latitude: 0, longitude: 0 },
      { latitude: 1, longitude: 0 },
    );
    expect(d).toBeGreaterThan(111000);
    expect(d).toBeLessThan(111400);
    expect(haversineDistanceMeters({ latitude: 11, longitude: 77 }, { latitude: 11, longitude: 77 })).toBe(0);
  });

  it('computes geographic forward bearing for cardinal moves', () => {
    expect(calculateBearingDegrees({ latitude: 10, longitude: 77 }, { latitude: 11, longitude: 77 })).toBeCloseTo(0, 1);
    expect(calculateBearingDegrees({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeCloseTo(90, 1);
    expect(calculateBearingDegrees({ latitude: 11, longitude: 77 }, { latitude: 10, longitude: 77 })).toBeCloseTo(180, 1);
  });

  it('computes scene XZ bearing where -Z is North and +X is East', () => {
    expect(calculateSceneBearingDegrees({ x: 0, z: 0 }, { x: 0, z: -10 })).toBeCloseTo(0, 5);
    expect(calculateSceneBearingDegrees({ x: 0, z: 0 }, { x: 10, z: 0 })).toBeCloseTo(90, 5);
    expect(calculateSceneBearingDegrees({ x: 0, z: 0 }, { x: 0, z: 10 })).toBeCloseTo(180, 5);
    expect(calculateSceneBearingDegrees({ x: 0, z: 0 }, { x: -10, z: 0 })).toBeCloseTo(270, 5);
  });

  it('compensates screen rotation and labels direction & accuracy', () => {
    expect(compensateScreenOrientation(350, 90)).toBe(80);
    expect(getRelativeDirectionLabel(0)).toBe('Straight Ahead');
    expect(getRelativeDirectionLabel(90)).toBe('Turn Right');
    expect(getRelativeDirectionLabel(-90)).toBe('Turn Left');
    expect(getRelativeDirectionLabel(175)).toBe('Turn Around');
    expect(cardinalDirection(45)).toBe('NE');
    expect(formatDistance(420)).toBe('420 m');
    expect(formatDistance(1450)).toBe('1.45 km');
    expect(getGpsAccuracyStatus(8).level).toBe('high');
    expect(getGpsAccuracyStatus(25).level).toBe('medium');
    expect(getGpsAccuracyStatus(60).level).toBe('low');
    expect(getGpsAccuracyStatus(null).level).toBe('none');
  });
});
