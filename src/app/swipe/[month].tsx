import { Redirect, useLocalSearchParams } from 'expo-router';

import { isSwipeDeck } from '@/db/swipe-repository';
import { SwipeDeckScreen } from '@/features/swipe/swipe-deck-screen';

export default function SwipeDeckRoute() {
  const { month } = useLocalSearchParams<{ month: string }>();
  if (!month || (!isSwipeDeck(month) && !/^\d{4}-\d{2}$/.test(month))) {
    return <Redirect href="/swipe" />;
  }
  return <SwipeDeckScreen month={month} />;
}
