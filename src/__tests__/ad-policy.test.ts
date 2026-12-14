import { AD_INTERVAL_MS, shouldShowAd } from '@/features/ads/ad-policy';

const NOW = 1_800_000_000_000;

describe('shouldShowAd', () => {
  it('skips the first successful delete', () => {
    expect(shouldShowAd(1, null, NOW)).toBe(false);
    expect(shouldShowAd(2, null, NOW)).toBe(true);
  });

  it('waits ten minutes between ads', () => {
    expect(shouldShowAd(5, NOW - AD_INTERVAL_MS + 1, NOW)).toBe(false);
    expect(shouldShowAd(5, NOW - AD_INTERVAL_MS, NOW)).toBe(true);
  });
});
