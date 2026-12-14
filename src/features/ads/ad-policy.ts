export const MIN_SUCCESSFUL_DELETES_FOR_AD = 2;
export const AD_INTERVAL_MS = 10 * 60 * 1000;

export function shouldShowAd(
  successfulDeletes: number,
  lastShownAt: number | null,
  now: number,
): boolean {
  if (successfulDeletes < MIN_SUCCESSFUL_DELETES_FOR_AD) return false;
  return lastShownAt === null || now - lastShownAt >= AD_INTERVAL_MS;
}
