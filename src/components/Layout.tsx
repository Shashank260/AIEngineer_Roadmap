import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Compass,
  Home,
  Map as MapIcon,
  MoreHorizontal,
  RotateCcw,
  Timer,
  WifiOff,
} from 'lucide-react';
import { MigrationBanner } from '@/components/MigrationBanner';
import { TRANSLATIONS } from '@/i18n/translations';
import { formatDurationHMS, toLocalDateString } from '@/lib/dateUtils';
import {
  computeElapsedMs,
  getDueReviews,
  getNextTopicForTrack,
} from '@/lib/learningEngine';
import {
  isPastReminderTime,
  showLocalStudyReminder,
} from '@/lib/notifications';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

export function Layout() {
  const location = useLocation();
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const activeTimer = useAppStore((s) => s.activeTimer);
  const uiState = useAppStore((s) => s.uiState);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const startTimer = useAppStore((s) => s.startTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resumeTimer = useAppStore((s) => s.resumeTimer);

  const language = settings.language;
  const t = TRANSLATIONS[language];

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [tickNow, setTickNow] = useState(() => Date.now());

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return;
    const id = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTimer]);

  // Global 't' shortcut to toggle stopwatch when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        if (activeTimer?.status === 'running') {
          void pauseTimer();
        } else if (activeTimer?.status === 'paused') {
          void resumeTimer();
        } else if (!activeTimer) {
          const topicMatch = location.pathname.match(/^\/topic\/(.+)$/);
          const candidateId =
            topicMatch?.[1] ??
            (location.pathname === '/roadmap' ? uiState.selectedTopicId : null) ??
            getNextTopicForTrack(topics, 'AI')?.id ??
            getNextTopicForTrack(topics, 'SWE')?.id;
          if (candidateId) {
            void startTimer(candidateId);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTimer,
    location.pathname,
    uiState.selectedTopicId,
    topics,
    startTimer,
    pauseTimer,
    resumeTimer,
  ]);

  // Optional local reminder check while app is open
  useEffect(() => {
    if (!settings.remindersEnabled) return;

    const checkReminder = () => {
      const today = toLocalDateString();
      if (settings.lastReminderDate === today) return;
      if (!isPastReminderTime(settings.reminderTime)) return;

      const activeTopic =
        getNextTopicForTrack(topics, 'AI') ??
        getNextTopicForTrack(topics, 'SWE');
      const due = getDueReviews(topics, today);

      const fired = showLocalStudyReminder({
        language: settings.language,
        activeTopic,
        dueReviewsCount: due.dueToday.length,
      });

      if (fired) {
        void updateSettings({ lastReminderDate: today });
      }
    };

    checkReminder();
    const id = window.setInterval(checkReminder, 60_000);
    return () => window.clearInterval(id);
  }, [
    settings.remindersEnabled,
    settings.reminderTime,
    settings.lastReminderDate,
    settings.language,
    topics,
    updateSettings,
  ]);

  const navItems = [
    { to: '/', label: t.nav.today, icon: Home, end: true },
    { to: '/roadmap', label: t.nav.roadmap, icon: MapIcon, end: false },
    { to: '/review', label: t.nav.review, icon: RotateCcw, end: false },
    { to: '/more', label: t.nav.more, icon: MoreHorizontal, end: false },
  ];

  const miniTimerSeconds = activeTimer
    ? Math.floor(computeElapsedMs(activeTimer, tickNow) / 1000)
    : 0;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Unified Top Bar (tablet/desktop nav + mobile header) */}
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              to="/"
              className="flex min-h-[44px] items-center gap-2 rounded-lg shrink-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Compass className="h-4 w-4" />
              </span>
              <span className="truncate text-base font-semibold">
                {t.appName}
              </span>
            </Link>

            {/* Tablet & Desktop Navigation (>= 768px) */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeTimer &&
              !location.pathname.startsWith(`/topic/${activeTimer.topicId}`) &&
              location.pathname !== '/' && (
                <Link
                  to={`/topic/${activeTimer.topicId}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-primary/35 bg-accent px-2.5 py-1.5 text-xs font-mono font-semibold text-primary tabular-nums"
                  aria-label={`${t.common.topic} ${activeTimer.topicId}`}
                >
                  <Timer className="h-4 w-4" />
                  <span>{activeTimer.topicId}</span>
                  <span>{formatDurationHMS(miniTimerSeconds)}</span>
                </Link>
              )}

            <div
              role="group"
              aria-label={t.more.language}
              className="inline-flex items-center rounded-lg border bg-background p-0.5"
            >
              <button
                type="button"
                onClick={() => void setLanguage('kn')}
                aria-pressed={language === 'kn'}
                className={cn(
                  'min-h-[38px] rounded-md px-2.5 text-xs sm:text-sm font-medium transition-colors',
                  language === 'kn'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => void setLanguage('en')}
                aria-pressed={language === 'en'}
                className={cn(
                  'min-h-[38px] rounded-md px-2.5 text-xs sm:text-sm font-medium transition-colors',
                  language === 'en'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {!isOnline && (
          <div className="border-t bg-accent/60 px-4 py-1.5 text-center text-xs font-medium text-foreground">
            <span className="inline-flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5 text-primary" />
              {t.common.offlineBadge}
            </span>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[960px] flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <MigrationBanner />
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t bg-card/95 backdrop-blur-sm md:hidden"
      >
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium transition-colors',
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                <Icon className="h-5 w-5" />
                <span className="max-w-full truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
