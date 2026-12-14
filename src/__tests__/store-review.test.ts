jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn() }));
jest.mock('expo-store-review', () => ({}));

const { shouldRequestReview } = jest.requireActual<typeof import('@/features/review/store-review')>(
  '@/features/review/store-review',
);

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;

describe('shouldRequestReview', () => {
  it('waits for the second successful delete', () => {
    expect(shouldRequestReview(0, null, NOW)).toBe(false);
    expect(shouldRequestReview(1, null, NOW)).toBe(false);
    expect(shouldRequestReview(2, null, NOW)).toBe(true);
  });

  it('asks again only after 60 days', () => {
    expect(shouldRequestReview(5, NOW - 59 * DAY_MS, NOW)).toBe(false);
    expect(shouldRequestReview(5, NOW - 60 * DAY_MS, NOW)).toBe(true);
  });
});
