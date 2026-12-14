import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';

import { getDatabase } from '@/db/database';
import { readAll, writeValue } from '@/db/key-value-repository';

const MIN_SUCCESSFUL_DELETES = 2;
const PROMPT_INTERVAL_MS = 60 * 24 * 60 * 60 * 1000;

export function shouldRequestReview(
  successfulDeletes: number,
  lastPromptAt: number | null,
  now: number,
): boolean {
  if (successfulDeletes < MIN_SUCCESSFUL_DELETES) return false;
  return lastPromptAt === null || now - lastPromptAt >= PROMPT_INTERVAL_MS;
}

function parseTimestamp(value: string | undefined): number | null {
  if (value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function maybeRequestReview(): Promise<void> {
  try {
    const db = await getDatabase();
    const stats = await readAll(db, 'stats');
    const now = Date.now();
    const successfulDeletes = Number(stats.successfulDeletes ?? 0);
    if (!shouldRequestReview(successfulDeletes, parseTimestamp(stats.lastReviewPromptAt), now)) {
      return;
    }
    if (!(await StoreReview.isAvailableAsync()) || !(await StoreReview.hasAction())) return;
    await writeValue(db, 'stats', 'lastReviewPromptAt', String(now));
    await StoreReview.requestReview();
  } catch (error) {
    if (__DEV__) console.warn(error);
  }
}

export async function openStorePage(): Promise<void> {
  try {
    const url = StoreReview.storeUrl();
    if (url) {
      await Linking.openURL(url);
      return;
    }
    if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
  } catch (error) {
    if (__DEV__) console.warn(error);
  }
}
