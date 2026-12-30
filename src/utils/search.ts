import type { Building, BuildingCategory } from '../types/campus';

/**
 * Weighted client-side search across building names, codes, categories,
 * descriptions, location labels, and facility lists.
 */
export function searchBuildings(
  buildings: Building[],
  query: string,
  category: BuildingCategory | 'All' = 'All',
): Building[] {
  const trimmed = query.trim().toLowerCase();

  const pool =
    category === 'All' ? buildings : buildings.filter((b) => b.category === category);

  if (!trimmed) {
    return pool;
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  const scored: Array<{ building: Building; score: number }> = [];

  for (const b of pool) {
    const nameLower = b.name.toLowerCase();
    const shortLower = b.shortName.toLowerCase();
    const codeLower = (b.code ?? '').toLowerCase();
    const catLower = b.category.toLowerCase();
    const locLower = b.locationLabel.toLowerCase();
    const descLower = b.description.toLowerCase();
    const facLower = b.facilities.join(' ').toLowerCase();

    const haystack = `${nameLower} ${shortLower} ${codeLower} ${catLower} ${locLower} ${descLower} ${facLower}`;
    if (!tokens.every((tok) => haystack.includes(tok))) {
      continue;
    }

    let score = 0;
    if (nameLower === trimmed || shortLower === trimmed || codeLower === trimmed) score += 120;
    if (nameLower.startsWith(trimmed) || shortLower.startsWith(trimmed)) score += 70;
    if (catLower.startsWith(trimmed)) score += 45;
    for (const tok of tokens) {
      if (shortLower.includes(tok)) score += 28;
      if (nameLower.includes(tok)) score += 22;
      if (codeLower.includes(tok)) score += 20;
      if (catLower.includes(tok)) score += 18;
      if (facLower.includes(tok)) score += 12;
      if (locLower.includes(tok)) score += 8;
      if (descLower.includes(tok)) score += 5;
    }

    scored.push({ building: b, score });
  }

  return scored.sort((a, b) => b.score - a.score || a.building.name.localeCompare(b.building.name)).map((s) => s.building);
}
