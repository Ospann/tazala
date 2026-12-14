import { MIN_REMINDER_BYTES, planReminder } from '@/features/reminders/reminder-plan';

const MB = 1024 * 1024;

describe('planReminder', () => {
  it('stays silent when there is little to clean', () => {
    expect(
      planReminder({ quickCleanBytes: 10 * MB, screenshotCount: 5, screenshotBytes: 10 * MB }),
    ).toEqual({ kind: 'none' });
    expect(MIN_REMINDER_BYTES).toBe(50 * MB);
  });

  it('talks about screenshots when they dominate', () => {
    expect(
      planReminder({ quickCleanBytes: 20 * MB, screenshotCount: 300, screenshotBytes: 400 * MB }),
    ).toEqual({ kind: 'screenshots', count: 300, bytes: 400 * MB });
  });

  it('reports the total otherwise', () => {
    expect(
      planReminder({ quickCleanBytes: 900 * MB, screenshotCount: 10, screenshotBytes: 30 * MB }),
    ).toEqual({ kind: 'cleanable', bytes: 930 * MB });
  });
});
