export const REMINDER_INTERVAL_SECONDS = 14 * 24 * 60 * 60;
export const MIN_REMINDER_BYTES = 50 * 1024 * 1024;

export interface ReminderInput {
  quickCleanBytes: number;
  screenshotCount: number;
  screenshotBytes: number;
}

export type ReminderPlan =
  | { kind: 'none' }
  | { kind: 'screenshots'; count: number; bytes: number }
  | { kind: 'cleanable'; bytes: number };

export function planReminder(input: ReminderInput): ReminderPlan {
  const total = input.quickCleanBytes + input.screenshotBytes;
  if (total < MIN_REMINDER_BYTES) return { kind: 'none' };
  if (input.screenshotBytes >= input.quickCleanBytes && input.screenshotCount > 0) {
    return { kind: 'screenshots', count: input.screenshotCount, bytes: input.screenshotBytes };
  }
  return { kind: 'cleanable', bytes: total };
}
