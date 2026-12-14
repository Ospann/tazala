import type { MediaGroup } from '@/db/categories-repository';
import type { MediaItem } from '@/db/media-item';
import { suggestedFromGroups } from '@/features/categories/suggestions';

function item(id: string): MediaItem {
  return {
    id,
    uri: `ph://${id}`,
    mediaType: 'photo',
    fileSize: 1,
    createdAt: 0,
    width: 1,
    height: 1,
    duration: null,
    blurScore: null,
  };
}

function group(kind: MediaGroup['kind'], best: string, ids: string[]): MediaGroup {
  return { kind, groupId: 0, bestAssetId: best, items: ids.map(item) };
}

describe('suggestedFromGroups', () => {
  it('suggests everything except the best photo of each group', () => {
    expect(suggestedFromGroups([group('similar', 'b', ['a', 'b', 'c'])]).sort()).toEqual([
      'a',
      'c',
    ]);
  });

  it('never suggests a photo that is the best of another group', () => {
    const groups = [group('duplicate', 'a', ['a', 'b']), group('similar', 'c', ['a', 'b', 'c'])];
    expect(suggestedFromGroups(groups)).toEqual(['b']);
  });

  it('keeps at least one photo in every group', () => {
    const groups = [group('duplicate', 'a', ['a', 'b']), group('similar', 'b', ['a', 'b'])];
    expect(suggestedFromGroups(groups)).toEqual([]);
  });
});
