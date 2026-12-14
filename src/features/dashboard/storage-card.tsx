import { Paths } from 'expo-file-system';
import { useMemo } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { createStyles } from '@/theme/theme-provider';
import { useFormat } from '@/utils/use-format';

interface DiskSpace {
  total: number;
  available: number;
}

function readDiskSpace(): DiskSpace | null {
  try {
    const total = Paths.totalDiskSpace;
    const available = Paths.availableDiskSpace;
    if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(available)) return null;
    return { total, available: Math.min(Math.max(available, 0), total) };
  } catch (error) {
    if (__DEV__) console.warn(error);
    return null;
  }
}

interface StorageCardProps {
  mediaBytes: number;
  revision: number;
}

export function StorageCard({ mediaBytes, revision }: StorageCardProps) {
  const styles = useStyles();
  const { t } = useTranslation();
  const format = useFormat();
  const disk = useMemo(() => (revision >= 0 ? readDiskSpace() : null), [revision]);

  if (!disk) return null;

  const used = disk.total - disk.available;
  const usedLabel = t('dashboard.storageUsed', {
    used: format.bytes(used),
    total: format.bytes(disk.total),
  });

  return (
    <Animated.View entering={FadeInDown.delay(40).duration(450)} style={styles.card}>
      <View style={styles.row}>
        <Icon name="phone-portrait-outline" size={18} color="primary" />
        <AppText variant="bodyStrong" style={styles.flex}>
          {t('dashboard.storageTitle')}
        </AppText>
        <AppText variant="caption" tone="secondary">
          {t('dashboard.storageFree', { size: format.bytes(disk.available) })}
        </AppText>
      </View>
      <ProgressBar progress={used / disk.total} accessibilityLabel={usedLabel} />
      <AppText variant="caption" tone="secondary">
        {usedLabel}
        {mediaBytes > 0
          ? ` · ${t('dashboard.storageMedia', { size: format.bytes(mediaBytes) })}`
          : ''}
      </AppText>
    </Animated.View>
  );
}

const useStyles = createStyles((theme) => ({
  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  flex: {
    flex: 1,
  },
}));
