import * as Sharing from 'expo-sharing';
import * as StoreReview from 'expo-store-review';
import type { RefObject } from 'react';
import { Platform, Share, type View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';

const CAPTURE_SIZE = 1080;

export function shareMessage(text: string, storeUrl: string | null): string {
  return storeUrl ? `${text}\n${storeUrl}` : text;
}

export async function shareResult(
  card: RefObject<View | null>,
  text: string,
  dialogTitle: string,
): Promise<void> {
  const message = shareMessage(text, StoreReview.storeUrl());
  try {
    const uri = await captureRef(card, {
      format: 'png',
      result: 'tmpfile',
      width: CAPTURE_SIZE,
      height: CAPTURE_SIZE,
    });
    if (Platform.OS === 'ios') {
      await Share.share({ url: uri, message });
      releaseCapture(uri);
      return;
    }
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle });
      return;
    }
    await Share.share({ message }, { dialogTitle });
  } catch (error) {
    if (__DEV__) console.warn(error);
    await Share.share({ message }, { dialogTitle }).catch(() => undefined);
  }
}
