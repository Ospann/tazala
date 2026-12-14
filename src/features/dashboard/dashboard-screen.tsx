import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { isScanRunning, runScan } from '@/features/scan/scan-service';
import { useLibraryStore } from '@/stores/library-store';
import { hasLibraryAccess, usePermissionStore } from '@/stores/permission-store';
import { useScanStore } from '@/stores/scan-store';
import { createStyles } from '@/theme/theme-provider';
import { useFormat } from '@/utils/use-format';

import { CategoryCard } from './category-card';
import { analysisCategories, categoryOrder, optionalCategories } from './category-meta';
import { FreedHero } from './freed-hero';
import { LimitedAccessBanner, PermissionDenied } from './permission-notice';
import { ScanCard } from './scan-card';
import { StorageCard } from './storage-card';

export function DashboardScreen() {
  const styles = useStyles();
  const { t } = useTranslation();
  const format = useFormat();
  const status = usePermissionStore((state) => state.status);
  const library = useLibraryStore();
  const phase = useScanStore((state) => state.phase);
  const hasAccess = hasLibraryAccess(status);

  useEffect(() => {
    void useLibraryStore.getState().refresh();
  }, []);

  useFocusEffect(
    useCallback(() => {
      void useLibraryStore.getState().refresh();
    }, []),
  );

  useEffect(() => {
    if (hasAccess && !isScanRunning()) {
      void runScan();
    }
  }, [hasAccess]);

  const pending = phase !== 'idle' && library.lastScanAt === null;

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.topBar}>
        <AppText variant="heading" tone="accent" accessibilityRole="header">
          Tazala
        </AppText>
        <View style={styles.topActions}>
          <View>
            <IconButton
              icon="trash-outline"
              label={t('trash.openWithCount', { count: library.trash.count })}
              onPress={() => router.push('/trash')}
            />
            {library.trash.count > 0 ? (
              <Animated.View
                key={library.trash.count}
                entering={ZoomIn.springify().damping(12)}
                style={styles.badge}
                pointerEvents="none"
              >
                <AppText variant="caption" tone="onDanger">
                  {library.trash.count > 999 ? '999+' : library.trash.count}
                </AppText>
              </Animated.View>
            ) : null}
          </View>
          <IconButton
            icon="settings-outline"
            label={t('settings.title')}
            onPress={() => router.push('/settings')}
          />
        </View>
      </View>

      {status === 'denied' || status === 'undetermined' ? (
        <PermissionDenied />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={() => void runScan()}
              enabled={phase === 'idle'}
            />
          }
        >
          <FreedHero freedBytes={library.freedBytes} deletedCount={library.deletedCount} />

          <Animated.View entering={FadeInDown.delay(80).duration(450)} style={styles.summary}>
            <SummaryItem
              icon="image-outline"
              value={format.number(library.totals.photoCount)}
              label={t('dashboard.photos', { count: library.totals.photoCount })}
            />
            <SummaryItem
              icon="videocam-outline"
              value={format.number(library.totals.videoCount)}
              label={t('dashboard.videos', { count: library.totals.videoCount })}
            />
            <SummaryItem
              icon="server-outline"
              value={format.bytes(library.totals.totalBytes)}
              label={t('dashboard.occupied')}
            />
          </Animated.View>

          <StorageCard mediaBytes={library.totals.totalBytes} revision={library.revision} />

          {status === 'limited' ? <LimitedAccessBanner /> : null}
          <ScanCard />

          {library.quickClean.count > 0 && phase === 'idle' ? (
            <Animated.View entering={FadeInDown.delay(120).duration(450)}>
              <Button
                label={t('dashboard.quickClean', { size: format.bytes(library.quickClean.bytes) })}
                icon="sparkles-outline"
                size="large"
                variant="secondary"
                accessibilityHint={t('dashboard.quickCleanHint', {
                  count: library.quickClean.count,
                })}
                onPress={() => router.push('/quick-clean')}
              />
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.delay(160).duration(450)}>
            <Button
              label={t('dashboard.swipe')}
              icon="swap-horizontal"
              size="large"
              onPress={() => router.push('/swipe')}
              disabled={library.totals.photoCount === 0}
            />
          </Animated.View>

          <View style={styles.categories}>
            <AppText variant="heading" accessibilityRole="header">
              {t('dashboard.categoriesTitle')}
            </AppText>
            {library.categories
              ? categoryOrder
                  .filter(
                    (kind) => !optionalCategories.has(kind) || library.categories![kind].count > 0,
                  )
                  .map((kind, index) => (
                    <Animated.View
                      key={kind}
                      entering={FadeInDown.delay(220 + index * 70).duration(450)}
                    >
                      <CategoryCard
                        summary={library.categories![kind]}
                        pending={pending && analysisCategories.has(kind)}
                        onPress={() =>
                          router.push({ pathname: '/category/[kind]', params: { kind } })
                        }
                      />
                    </Animated.View>
                  ))
              : null}
          </View>

          {library.analysis.cloudOnly > 0 ? (
            <View style={styles.note}>
              <Icon name="cloud-outline" size={18} color="textSecondary" />
              <AppText variant="caption" tone="secondary" style={styles.flex}>
                {t('dashboard.cloudOnly', { count: library.analysis.cloudOnly })}
              </AppText>
            </View>
          ) : null}

          {__DEV__ ? (
            <Button
              label={t('benchmark.title')}
              variant="ghost"
              icon="speedometer-outline"
              onPress={() => router.push('/benchmark')}
            />
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function SummaryItem({
  icon,
  value,
  label,
}: {
  icon: 'image-outline' | 'videocam-outline' | 'server-outline';
  value: string;
  label: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.summaryItem} accessible accessibilityLabel={`${value} ${label}`}>
      <Icon name={icon} size={18} color="primary" />
      <AppText variant="bodyStrong" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="caption" tone="secondary" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = createStyles((theme) => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.sm,
    minHeight: 56,
  },
  topActions: {
    flexDirection: 'row',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
    gap: theme.spacing.lg,
  },
  summary: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  summaryItem: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 2,
  },
  categories: {
    gap: theme.spacing.sm,
  },
  note: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  flex: {
    flex: 1,
  },
}));
