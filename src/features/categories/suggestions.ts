import type { MediaGroup } from '@/db/categories-repository';

export function suggestedFromGroups(groups: readonly MediaGroup[]): string[] {
  const keep = new Set(groups.map((group) => group.bestAssetId));
  const suggested = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      if (!keep.has(item.id)) suggested.add(item.id);
    }
  }
  return [...suggested];
}
