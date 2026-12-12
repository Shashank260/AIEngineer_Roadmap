import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Info,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { StudyTimerCard } from '@/components/StudyTimerCard';
import { TierBadge } from '@/components/TierBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import {
  daysBetween,
  formatHumanDuration,
  formatMinutesReadable,
  formatReadableDate,
  toLocalDateString,
} from '@/lib/dateUtils';
import {
  computeReadinessPercentages,
  computeStudyTimeStats,
  computeWeeklyAndFinishSummary,
  getDueReviews,
  getNextTopicForTrack,
  getTierRank,
  getTopicTier,
} from '@/lib/learningEngine';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Topic } from '@/types/models';

export function TodayPage() {
  const initialized = useAppStore((s) => s.initialized);
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const modules = useAppStore((s) => s.modules);
  const dailyWork = useAppStore((s) => s.dailyWork);
  const activeTimer = useAppStore((s) => s.activeTimer);
  const startTimer = useAppStore((s) => s.startTimer);
  const exportBackup = useAppStore((s) => s.exportBackup);

  const language = settings.language;
  const t = TRANSLATIONS[language];
  const todayDate = toLocalDateString();

  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [ratingsHintOpen, setRatingsHintOpen] = useState(false);
  const [selectedStopwatchTopicId, setSelectedStopwatchTopicId] = useState<
    string | null
  >(null);

  const nextAi = useMemo(() => getNextTopicForTrack(topics, 'AI'), [topics]);
  const nextSwe = useMemo(() => getNextTopicForTrack(topics, 'SWE'), [topics]);

  const aiTierInfo = useMemo(
    () =>
      nextAi
        ? getTopicTier(nextAi, settings.levelRatings, settings.goalMode)
        : null,
    [nextAi, settings.levelRatings, settings.goalMode],
  );
  const sweTierInfo = useMemo(
    () =>
      nextSwe
        ? getTopicTier(nextSwe, settings.levelRatings, settings.goalMode)
        : null,
    [nextSwe, settings.levelRatings, settings.goalMode],
  );

  const higherPriorityTrack: 'AI' | 'SWE' | null = useMemo(() => {
    if (!aiTierInfo || !sweTierInfo) return null;
    const aiRank = getTierRank(aiTierInfo.tier);
    const sweRank = getTierRank(sweTierInfo.tier);
    if (aiRank > sweRank) return 'AI';
    if (sweRank > aiRank) return 'SWE';
    return null;
  }, [aiTierInfo, sweTierInfo]);

  const weeklySummary = useMemo(
    () => computeWeeklyAndFinishSummary(topics, settings, todayDate),
    [topics, settings, todayDate],
  );

  const readiness = useMemo(
    () => computeReadinessPercentages(topics, settings.levelRatings),
    [topics, settings.levelRatings],
  );

  const dueSummary = useMemo(
    () => getDueReviews(topics, todayDate),
    [topics, todayDate],
  );

  const timeStats = useMemo(
    () => computeStudyTimeStats(topics, dailyWork, todayDate),
    [topics, dailyWork, todayDate],
  );

  const backupDaysAgo = useMemo(() => {
    if (!settings.lastBackupAt) return null;
    const backupDate = toLocalDateString(new Date(settings.lastBackupAt));
    return Math.max(0, daysBetween(backupDate, todayDate));
  }, [settings.lastBackupAt, todayDate]);

  const daysSinceStart = Math.max(
    0,
    daysBetween(settings.startDate, todayDate),
  );
  const needsBackupBanner =
    (backupDaysAgo !== null && backupDaysAgo >= 7) ||
    (backupDaysAgo === null && daysSinceStart >= 7);

  const stopwatchTopicId =
    activeTimer?.topicId ??
    selectedStopwatchTopicId ??
    nextAi?.id ??
    nextSwe?.id ??
    topics[0]?.id ??
    'A01';

  const handleStartHeroStopwatch = async (topicId: string) => {
    setSelectedStopwatchTopicId(topicId);
    if (!activeTimer) {
      await startTimer(topicId);
    }
    const el = document.getElementById('home-stopwatch');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleQuickExport = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-kalika-payana-backup-${todayDate}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!initialized) {
    return (
      <div className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-44 animate-pulse rounded-[14px] border bg-card" />
          <div className="h-44 animate-pulse rounded-[14px] border bg-card" />
        </div>
        <div className="h-28 animate-pulse rounded-[14px] border bg-card" />
      </div>
    );
  }

  const renderHeroCard = (
    heading: string,
    topic: Topic | null,
    tierInfo: ReturnType<typeof getTopicTier> | null,
    isHigherPriority: boolean,
  ) => {
    const mod = topic ? modules.find((m) => m.id === topic.moduleId) : null;
    const dots = topic
      ? [
          topic.learned,
          topic.explained && topic.explanationNote.trim().length > 0,
          topic.proven && topic.proofLink.trim().length > 0,
        ]
      : [];

    return (
      <Card
        className="flex flex-col justify-between border-l-4"
        style={{ borderLeftColor: mod?.accentColor ?? '#8EA2FF' }}
      >
        <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
          {topic && tierInfo ? (
            <>
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {heading}
                  </span>
                  <div className="flex items-center gap-2">
                    {isHigherPriority && (
                      <span className="text-xs font-medium text-primary">
                        {t.today.higherPriority}
                      </span>
                    )}
                    <TierBadge tier={tierInfo.tier} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    <strong className="text-foreground tabular-nums">
                      {topic.id}
                    </strong>
                    {mod
                      ? ` · ${language === 'kn' ? mod.nameKn : mod.nameEn}`
                      : ''}
                  </span>
                  <span
                    className="inline-flex items-center gap-1.5"
                    aria-label={`${dots.filter(Boolean).length}/3`}
                  >
                    {dots.map((done, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          'h-2 w-2 rounded-full',
                          done ? 'bg-primary' : 'bg-border',
                        )}
                      />
                    ))}
                  </span>
                </div>

                <h2 className="line-clamp-2 text-base font-semibold leading-snug text-foreground sm:text-lg">
                  {topic.title}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to={`/topic/${topic.id}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                  {t.today.continueBtn}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Button
                  variant="outline"
                  onClick={() => void handleStartHeroStopwatch(topic.id)}
                  className="min-h-[44px]"
                >
                  <Timer className="h-4 w-4" />
                  {t.today.stopwatchBtn}
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 py-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase text-primary">
                  {heading}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t.today.allTrackCompleted}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const weeklyPct =
    weeklySummary.targetPerWeek > 0
      ? Math.min(
          100,
          (weeklySummary.completedThisWeek / weeklySummary.targetPerWeek) * 100,
        )
      : 0;

  const paceText =
    weeklySummary.paceStatus === 'ahead'
      ? formatMessage(t.today.paceAhead, { n: weeklySummary.paceDiff })
      : weeklySummary.paceStatus === 'on_track'
        ? t.today.paceOnTrack
        : formatMessage(t.today.paceBehind, {
            n: Math.abs(weeklySummary.paceDiff),
          });

  const compactStatsLine = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
      <span>
        {t.today.todayStudyTime}:{' '}
        <strong className="text-foreground">
          {formatHumanDuration(timeStats.todaySeconds, language)}
        </strong>
      </span>
      <span>
        {t.today.totalStudyTime}:{' '}
        <strong className="text-foreground">
          {formatMinutesReadable(
            Math.round(timeStats.totalSeconds / 60),
            language,
          )}
        </strong>
      </span>
      <span>
        {t.today.distinctStudyDays}:{' '}
        <strong className="text-foreground">{timeStats.distinctDays}</strong>
      </span>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Calm 7-day Backup Reminder Banner */}
      {needsBackupBanner && (
        <Card className="border-warning/35 bg-warning/10">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-foreground">
              {t.today.backupReminderBanner}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleQuickExport()}
            >
              <Download className="h-4 w-4" />
              {t.today.exportNow}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Parallel Track Hero Cards: Next AI & Next SWE */}
      <div className="grid gap-5 md:grid-cols-2">
        {renderHeroCard(
          t.today.nextAiTopic,
          nextAi,
          aiTierInfo,
          higherPriorityTrack === 'AI',
        )}
        {renderHeroCard(
          t.today.nextSweTopic,
          nextSwe,
          sweTierInfo,
          higherPriorityTrack === 'SWE',
        )}
      </div>

      {/* Side-by-side Weekly Progress & Job Readiness */}
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-semibold text-foreground tabular-nums">
                  {formatMessage(t.today.weeklyProgress, {
                    done: weeklySummary.completedThisWeek,
                    target: weeklySummary.targetPerWeek,
                  })}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {weeklySummary.completedTotal} / {weeklySummary.totalTopics}
                </span>
              </div>
              <Progress value={weeklyPct} className="h-2" />
            </div>

            <div className="space-y-1 text-sm text-muted-foreground">
              <div>{paceText}</div>
              <div className="text-xs tabular-nums">
                {daysSinceStart < 14
                  ? t.today.estimatedAfterTwoWeeks
                  : weeklySummary.estimatedFinishDate
                    ? `${t.today.estimatedCompletion}: ${formatReadableDate(
                        weeklySummary.estimatedFinishDate,
                        language,
                      )}`
                    : t.today.estimatedNoRateYet}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">
                {t.today.readinessHeading}
              </CardTitle>
              <button
                type="button"
                onClick={() => setRatingsHintOpen((v) => !v)}
                aria-label={t.common.info}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
            {ratingsHintOpen && (
              <p className="text-xs text-muted-foreground">
                {t.today.ratingsGuideHint}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-foreground">
                  {t.today.interviewReadiness}
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {readiness.interviewPct}%
                </span>
              </div>
              <Progress value={readiness.interviewPct} className="h-2" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-foreground">{t.today.jobReadiness}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {readiness.jobPct}%
                </span>
              </div>
              <Progress
                value={readiness.jobPct}
                indicatorColor="#5FD3A1"
                className="h-2"
              />
            </div>

            <button
              type="button"
              onClick={() => setBreakdownOpen((v) => !v)}
              aria-expanded={breakdownOpen}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              {breakdownOpen ? t.today.hideBreakdown : t.today.showBreakdown}
              {breakdownOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </CardContent>
        </Card>
      </div>

      {/* Expandable Per-Level Breakdown (full width when opened) */}
      {breakdownOpen && (
        <Card>
          <CardContent className="grid gap-2 p-5 sm:grid-cols-2">
            {readiness.perLevel.map((lvl) => (
              <div
                key={lvl.level}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background/60 px-3 py-2 text-xs"
              >
                <span className="font-medium text-foreground">
                  {lvl.level} · {lvl.name}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {lvl.done}/{lvl.total} ·{' '}
                  {formatMessage(t.topicDetail.rawRatingsLabel, {
                    I: lvl.I,
                    J: lvl.J,
                  })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Due Reviews Card — hidden if none due today */}
      {dueSummary.dueToday.length > 0 && (
        <Card>
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 text-primary" />
              <span className="font-semibold text-foreground">
                {formatMessage(t.today.dueReviewsCard, {
                  count: dueSummary.dueToday.length,
                })}
              </span>
            </div>
            <Link
              to="/review"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
            >
              {t.today.openReviews}
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Unified Study Time + Stopwatch */}
      <div id="home-stopwatch">
        <StudyTimerCard
          topicId={stopwatchTopicId}
          compact
          headerStats={compactStatsLine}
        />
      </div>

      {/* Calm Footer Line */}
      <div className="flex flex-col gap-2 px-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span className="tabular-nums">
          {backupDaysAgo === null
            ? t.today.backupNever
            : backupDaysAgo === 0
              ? t.today.backupToday
              : formatMessage(t.today.backupLastDays, { n: backupDaysAgo })}
        </span>
        <span>{t.today.prjHint}</span>
      </div>
    </div>
  );
}
