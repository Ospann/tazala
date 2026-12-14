import { Platform } from 'react-native';

import type { IconName } from '@/components/icon';
import type { CategoryKind } from '@/db/categories-repository';

const allCategories: CategoryKind[] = [
  'similar',
  'duplicates',
  'screenshots',
  'oldScreenshots',
  'blurry',
  'videos',
  'recordings',
  'messengers',
];

export const categoryOrder: CategoryKind[] = allCategories.filter(
  (kind) => kind !== 'messengers' || Platform.OS === 'android',
);

export const analysisCategories: ReadonlySet<CategoryKind> = new Set([
  'similar',
  'duplicates',
  'blurry',
]);

export const optionalCategories: ReadonlySet<CategoryKind> = new Set([
  'oldScreenshots',
  'recordings',
  'messengers',
]);

export const videoCategories: ReadonlySet<CategoryKind> = new Set(['videos', 'recordings']);

export const categoryIcons: Record<CategoryKind, IconName> = {
  similar: 'albums-outline',
  duplicates: 'copy-outline',
  screenshots: 'phone-portrait-outline',
  oldScreenshots: 'time-outline',
  blurry: 'eye-off-outline',
  videos: 'videocam-outline',
  recordings: 'recording-outline',
  messengers: 'chatbubbles-outline',
};

export const quickCleanIcon: IconName = 'sparkles-outline';
