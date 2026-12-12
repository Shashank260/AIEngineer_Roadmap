import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import { toLocalDateString } from '@/lib/dateUtils';
import type { Language, Topic } from '@/types/models';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  return await Notification.requestPermission();
}

export function showLocalStudyReminder(params: {
  language: Language;
  activeTopic: Topic | null;
  dueReviewsCount: number;
}): boolean {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  const t = TRANSLATIONS[params.language];
  const lines: string[] = [];

  if (params.activeTopic) {
    lines.push(
      formatMessage(t.more.reminderBodyActive, {
        id: params.activeTopic.id,
        title: params.activeTopic.title,
      }),
    );
  }

  if (params.dueReviewsCount > 0) {
    lines.push(
      formatMessage(t.more.reminderBodyReviews, {
        count: params.dueReviewsCount,
      }),
    );
  }

  if (lines.length === 0) return false;

  try {
    new Notification(t.appName, {
      body: lines.join('\n'),
      icon: '/icon-192.png',
      tag: `study-reminder-${toLocalDateString()}`,
    });
    return true;
  } catch {
    return false;
  }
}

export function isPastReminderTime(
  reminderTimeHHMM: string,
  now: Date = new Date(),
): boolean {
  const [hStr, mStr] = reminderTimeHHMM.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = h * 60 + m;
  return nowMinutes >= targetMinutes;
}
