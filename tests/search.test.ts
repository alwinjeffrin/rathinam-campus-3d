import { describe, expect, it } from 'vitest';
import { CAMPUS_BUILDINGS } from '../src/data/buildings';
import { searchBuildings } from '../src/utils/search';

describe('Campus smart search', () => {
  it('finds buildings by name, code, and facility keywords', () => {
    const tiResults = searchBuildings(CAMPUS_BUILDINGS, 'Texas Instruments');
    expect(tiResults.some((b) => b.id === 'labs-complex')).toBe(true);

    const codeResults = searchBuildings(CAMPUS_BUILDINGS, 'D2');
    expect(codeResults[0]?.id).toBe('admin-block');

    const radioResults = searchBuildings(CAMPUS_BUILDINGS, '90.8 FM');
    expect(radioResults.some((b) => b.id === 'arts-college')).toBe(true);
  });

  it('filters strictly by selected category', () => {
    const hostels = searchBuildings(CAMPUS_BUILDINGS, '', 'Hostel');
    expect(hostels.length).toBeGreaterThanOrEqual(2);
    expect(hostels.every((b) => b.category === 'Hostel')).toBe(true);
  });

  it('returns empty list for unmatched queries', () => {
    expect(searchBuildings(CAMPUS_BUILDINGS, 'xyznonexistent')).toEqual([]);
  });
});
