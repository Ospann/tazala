import { forwardRef } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { Sparkle } from '@/components/motion/sparkle';
import { createStyles, useTheme } from '@/theme/theme-provider';
import { useFormat } from '@/utils/use-format';

export const SHARE_CARD_SIZE = 320;

interface ShareCardProps {
  freedBytes: number;
}

export const ShareCard = forwardRef<View, ShareCardProps>(function ShareCard({ freedBytes }, ref) {
  const styles = useStyles();
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useFormat();
  const parts = format.bytesParts(freedBytes);

  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <Sparkle size={28} color={theme.colors.coral} style={styles.sparkleTop} twinkle={false} />
      <Sparkle
        size={18}
        color={theme.colors.primarySoft}
        style={styles.sparkleBottom}
        twinkle={false}
      />
      <AppText variant="label" style={styles.text} allowFontScaling={false}>
        {t('share.cardTitle')}
      </AppText>
      <View style={styles.valueRow}>
        <AppText variant="hero" style={styles.text} allowFontScaling={false}>
          {parts.value}
        </AppText>
        <AppText variant="title" style={styles.text} allowFontScaling={false}>
          {parts.unit}
        </AppText>
      </View>
      <AppText variant="body" style={[styles.text, styles.center]} allowFontScaling={false}>
        {t('share.cardBody')}
      </AppText>
      <AppText variant="heading" style={[styles.text, styles.brand]} allowFontScaling={false}>
        Tazala
      </AppText>
    </View>
  );
});

const useStyles = createStyles((theme) => ({
  card: {
    width: SHARE_CARD_SIZE,
    height: SHARE_CARD_SIZE,
    borderRadius: theme.radii.xl,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  text: {
    color: theme.colors.onPrimary,
  },
  center: {
    textAlign: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.sm,
  },
  brand: {
    position: 'absolute',
    bottom: theme.spacing.lg,
  },
  sparkleTop: {
    position: 'absolute',
    top: theme.spacing.xl,
    right: theme.spacing.xl,
  },
  sparkleBottom: {
    position: 'absolute',
    bottom: theme.spacing.xxl,
    left: theme.spacing.xl,
  },
}));
