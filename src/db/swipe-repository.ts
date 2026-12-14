import type { SQLiteDatabase } from 'expo-sqlite';

import {
  MEDIA_ITEM_COLUMNS,
  toMediaItem,
  type MediaFilter,
  type MediaItem,
  type MediaItemRow,
} from './media-item';

export type SwipeDecision = 'keep' | 'trash';

export interface SwipeMonth {
  month: string;
  total: number;
  reviewed: number;
}

export type SwipeDeck = 'random' | 'largest' | 'on-this-day';

export const SWIPE_DECKS: readonly SwipeDeck[] = ['random', 'largest', 'on-this-day'];

export function isSwipeDeck(value: string): value is SwipeDeck {
  return (SWIPE_DECKS as readonly string[]).includes(value);
}

const DAY_EXPRESSION = "strftime('%m-%d', a.created_at / 1000, 'unixepoch', 'localtime')";
const YEAR_EXPRESSION = "strftime('%Y', a.created_at / 1000, 'unixepoch', 'localtime')";
const ON_THIS_DAY = `${DAY_EXPRESSION} = strftime('%m-%d', 'now', 'localtime') AND ${YEAR_EXPRESSION} < strftime('%Y', 'now', 'localtime')`;

const MONTH_EXPRESSION = "strftime('%Y-%m', a.created_at / 1000, 'unixepoch', 'localtime')";

function mediaTypeClause(filter: MediaFilter): { sql: string; params: string[] } {
  return filter === 'all'
    ? { sql: '', params: [] }
    : { sql: ' AND a.media_type = ?', params: [filter] };
}

export async function getSwipeMonths(
  db: SQLiteDatabase,
  filter: MediaFilter = 'all',
): Promise<SwipeMonth[]> {
  const mediaType = mediaTypeClause(filter);
  return db.getAllAsync<SwipeMonth>(
    `SELECT ${MONTH_EXPRESSION} AS month,
      COUNT(*) AS total,
      SUM(CASE WHEN d.asset_id IS NOT NULL OR t.asset_id IS NOT NULL THEN 1 ELSE 0 END) AS reviewed
    FROM assets a
    LEFT JOIN swipe_decisions d ON d.asset_id = a.id
    LEFT JOIN trash t ON t.asset_id = a.id
    WHERE a.created_at > 0${mediaType.sql}
    GROUP BY month
    ORDER BY month DESC`,
    mediaType.params,
  );
}

export async function getOnThisDayCount(
  db: SQLiteDatabase,
  filter: MediaFilter = 'all',
): Promise<number> {
  const mediaType = mediaTypeClause(filter);
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) AS total FROM assets a
    WHERE a.created_at > 0 AND ${ON_THIS_DAY}
      AND a.id NOT IN (SELECT asset_id FROM swipe_decisions)
      AND a.id NOT IN (SELECT asset_id FROM trash)${mediaType.sql}`,
    mediaType.params,
  );
  return row?.total ?? 0;
}

export async function getSwipeQueue(
  db: SQLiteDatabase,
  month: string,
  filter: MediaFilter = 'all',
): Promise<MediaItem[]> {
  const mediaType = mediaTypeClause(filter);
  const base = `SELECT ${MEDIA_ITEM_COLUMNS}, NULL AS blur_score
    FROM assets a
    WHERE a.id NOT IN (SELECT asset_id FROM swipe_decisions)
      AND a.id NOT IN (SELECT asset_id FROM trash)${mediaType.sql}`;
  let rows: MediaItemRow[];
  if (month === 'random') {
    rows = await db.getAllAsync<MediaItemRow>(
      `${base} ORDER BY RANDOM() LIMIT 200`,
      mediaType.params,
    );
  } else if (month === 'largest') {
    rows = await db.getAllAsync<MediaItemRow>(
      `${base} ORDER BY a.file_size DESC, a.id LIMIT 200`,
      mediaType.params,
    );
  } else if (month === 'on-this-day') {
    rows = await db.getAllAsync<MediaItemRow>(
      `${base} AND a.created_at > 0 AND ${ON_THIS_DAY} ORDER BY a.created_at DESC, a.id`,
      mediaType.params,
    );
  } else {
    rows = await db.getAllAsync<MediaItemRow>(
      `${base} AND ${MONTH_EXPRESSION} = ? ORDER BY a.created_at, a.id`,
      [...mediaType.params, month],
    );
  }
  return rows.map(toMediaItem);
}

export async function recordDecision(
  db: SQLiteDatabase,
  assetId: string,
  decision: SwipeDecision,
  decidedAt: number,
): Promise<void> {
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync(
      `INSERT INTO swipe_decisions (asset_id, decision, decided_at) VALUES (?, ?, ?)
      ON CONFLICT(asset_id) DO UPDATE SET decision = excluded.decision, decided_at = excluded.decided_at`,
      assetId,
      decision,
      decidedAt,
    );
    if (decision === 'trash') {
      await txn.runAsync(
        "INSERT OR IGNORE INTO trash (asset_id, added_at, source) VALUES (?, ?, 'swipe')",
        assetId,
        decidedAt,
      );
    }
  });
}

export async function undoDecision(db: SQLiteDatabase, assetId: string): Promise<void> {
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync('DELETE FROM swipe_decisions WHERE asset_id = ?', assetId);
    await txn.runAsync("DELETE FROM trash WHERE asset_id = ? AND source = 'swipe'", assetId);
  });
}

export async function resetSwipeDecisions(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM swipe_decisions');
}
