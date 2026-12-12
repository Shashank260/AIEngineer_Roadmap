import type { Language } from '@/types/models';

/**
 * Returns local calendar date as YYYY-MM-DD without UTC offset bugs.
 */
export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function addDays(dateStr: string, days: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

export function daysBetween(startDateStr: string, endDateStr: string): number {
  const start = parseLocalDate(startDateStr).getTime();
  const end = parseLocalDate(endDateStr).getTime();
  return Math.round((end - start) / (24 * 60 * 60 * 1000));
}

export function getWeekStart(dateStr: string, weekStartDay = 0): string {
  const date = parseLocalDate(dateStr);
  const currentDay = date.getDay();
  const diff = (currentDay - weekStartDay + 7) % 7;
  date.setDate(date.getDate() - diff);
  return toLocalDateString(date);
}

export function formatDurationHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(
    seconds,
  ).padStart(2, '0')}`;
}

export function formatHumanDuration(totalSeconds: number, lang: Language): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  if (lang === 'kn') {
    if (hours > 0) {
      return `${hours} ಗಂ ${minutes} ನಿ`;
    }
    if (minutes > 0) {
      return `${minutes} ನಿ ${seconds} ಸೆ`;
    }
    return `${seconds} ಸೆ`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function formatMinutesReadable(totalMinutes: number, lang: Language): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (lang === 'kn') {
    if (hours === 0) return `${remMins} ನಿಮಿಷ`;
    if (remMins === 0) return `${hours} ಗಂಟೆ`;
    return `${hours} ಗಂ ${remMins} ನಿ`;
  }
  if (hours === 0) return `${remMins} min`;
  if (remMins === 0) return `${hours} hr`;
  return `${hours}h ${remMins}m`;
}

export function formatReadableDate(dateStr: string, lang: Language): string {
  const date = parseLocalDate(dateStr);
  try {
    return new Intl.DateTimeFormat(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatTimeFromEpoch(epochMs: number, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === 'kn' ? 'kn-IN' : 'en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(epochMs));
  } catch {
    return new Date(epochMs).toLocaleTimeString();
  }
}
