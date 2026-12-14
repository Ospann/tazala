jest.mock('expo-sharing', () => ({}));
jest.mock('expo-store-review', () => ({}));
jest.mock('react-native-view-shot', () => ({}));

const { shareMessage } = jest.requireActual<typeof import('@/features/share/share-result')>(
  '@/features/share/share-result',
);

describe('shareMessage', () => {
  it('appends the store link when it is known', () => {
    expect(shareMessage('Freed 1 GB', 'https://example.com/app')).toBe(
      'Freed 1 GB\nhttps://example.com/app',
    );
  });

  it('sends the text alone without a store link', () => {
    expect(shareMessage('Freed 1 GB', null)).toBe('Freed 1 GB');
  });
});
