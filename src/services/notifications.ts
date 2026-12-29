import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { formatINR } from '@/domain/loanMath';
import type { Loan } from '@/types/khata';

function parseTime12hTo24h(timeStr?: string): { hour: number; minute: number } {
  const match = (timeStr || '09:00 AM').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hour: 9, minute: 0 };
  let hour = Number(match[1]) % 12;
  const minute = Math.min(59, Math.max(0, Number(match[2])));
  if (match[3].toUpperCase() === 'PM') {
    hour += 12;
  }
  return { hour, minute };
}

function buildTriggerDate(isoDate: string, offsetDays: number, timeStr?: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  const { hour, minute } = parseTime12hTo24h(timeStr);
  return new Date(y, (m || 1) - 1, (d || 1) + offsetDays, hour, minute, 0, 0);
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function cancelLoanReminders(loanId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of scheduled) {
      if (item.content.data?.loanId === loanId) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }
  } catch {
    // Ignore in environments without notification support
  }
}

export async function syncLoanReminders(
  loan: Loan,
  borrowerName: string,
  totalDuePaise: number
): Promise<void> {
  if (Platform.OS === 'web') return;
  await cancelLoanReminders(loan.id);

  if (loan.status === 'paid' || totalDuePaise <= 0) return;
  const granted = await ensureNotificationPermissions();
  if (!granted) return;

  const dueDate = loan.currentDueOn || loan.dueOn;
  const dueTime = loan.currentDueTime || loan.dueTime || '09:00 AM';
  const amountText = formatINR(totalDuePaise);
  const now = Date.now();

  const offsets: { days: number; title: string; body: string }[] = [
    {
      days: -3,
      title: `Due in 3 days · ${borrowerName}`,
      body: `${amountText} is due on ${dueDate} at ${dueTime}.`,
    },
    {
      days: -2,
      title: `Due in 2 days · ${borrowerName}`,
      body: `${amountText} is due on ${dueDate} at ${dueTime}.`,
    },
    {
      days: 0,
      title: `Due Today · ${borrowerName}`,
      body: `Collect ${amountText} today (${dueTime}).`,
    },
  ];

  for (const item of offsets) {
    const triggerAt = buildTriggerDate(dueDate, item.days, dueTime);
    if (triggerAt.getTime() > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: item.title,
          body: item.body,
          data: { loanId: loan.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerAt,
        },
      });
    }
  }
}
