import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useLibraryStore } from '@/stores/library-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useScanStore } from '@/stores/scan-store';
import { useFormat } from '@/utils/use-format';

import { planReminder } from './reminder-plan';
import { cancelReminder, scheduleReminder } from './reminders';

const DEBOUNCE_MS = 2000;

export function useReminderScheduler(): void {
  const { t } = useTranslation();
  const format = useFormat();
  const enabled = useSettingsStore((state) => state.remindersEnabled);
  const loaded = useLibraryStore((state) => state.loaded);
  const revision = useLibraryStore((state) => state.revision);
  const scanning = useScanStore((state) => state.phase !== 'idle');

  useEffect(() => {
    if (!enabled) {
      void cancelReminder().catch(() => undefined);
      return;
    }
    if (!loaded || scanning) return;
    const timer = setTimeout(() => {
      const library = useLibraryStore.getState();
      const screenshots = library.categories?.screenshots;
      const plan = planReminder({
        quickCleanBytes: library.quickClean.bytes,
        screenshotCount: screenshots?.count ?? 0,
        screenshotBytes: screenshots?.bytes ?? 0,
      });
      const task =
        plan.kind === 'none'
          ? cancelReminder()
          : scheduleReminder(
              {
                title: t('reminders.title'),
                body:
                  plan.kind === 'screenshots'
                    ? t('reminders.screenshotsBody', {
                        count: plan.count,
                        formatted: format.number(plan.count),
                        size: format.bytes(plan.bytes),
                      })
                    : t('reminders.cleanableBody', { size: format.bytes(plan.bytes) }),
              },
              t('reminders.channel'),
            );
      void task.catch((error: unknown) => {
        if (__DEV__) console.warn(error);
      });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [enabled, format, loaded, revision, scanning, t]);
}
