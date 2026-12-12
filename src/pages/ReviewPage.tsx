import { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { CheckCircle2, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import {
  formatReadableDate,
  getWeekStart,
  toLocalDateString,
} from '@/lib/dateUtils';
import {
  REVIEW_INTERVALS,
  getDueReviews,
  isTopicComplete,
} from '@/lib/learningEngine';
import { useAppStore } from '@/store/useAppStore';
import type { ReviewChoice } from '@/types/models';

export function ReviewPage() {
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const modules = useAppStore((s) => s.modules);
  const dailyWork = useAppStore((s) => s.dailyWork);
  const weeklyReviews = useAppStore((s) => s.weeklyReviews);
  const submitTopicReview = useAppStore((s) => s.submitTopicReview);
  const saveWeeklyReview = useAppStore((s) => s.saveWeeklyReview);

  const language = settings.language;
  const t = TRANSLATIONS[language];
  const todayDate = toLocalDateString();

  const [revealedTopicId, setRevealedTopicId] = useState<string | null>(null);

  const currentWeekStart = useMemo(
    () => getWeekStart(todayDate, settings.weeklyReviewWeekday),
    [todayDate, settings.weeklyReviewWeekday],
  );

  const completedThisWeek = useMemo(() => {
    return topics.filter((tp) => {
      if (!tp.completedAt || !isTopicComplete(tp)) return false;
      const localDoneDate = toLocalDateString(new Date(tp.completedAt));
      return localDoneDate >= currentWeekStart && localDoneDate <= todayDate;
    }).length;
  }, [topics, currentWeekStart, todayDate]);

  const knownIds = useMemo(
    () => new Set(topics.filter((tp) => tp.knownAlready).map((tp) => tp.id)),
    [topics],
  );

  const focusMinutesThisWeek = useMemo(() => {
    const totalSec = dailyWork
      .filter(
        (d) =>
          d.date >= currentWeekStart &&
          d.date <= todayDate &&
          !knownIds.has(d.topicId),
      )
      .reduce((sum, d) => sum + d.totalSeconds, 0);
    return Math.round(totalSec / 60);
  }, [dailyWork, currentWeekStart, todayDate, knownIds]);

  const [learnedThisWeek, setLearnedThisWeek] = useState('');
  const [difficultThisWeek, setDifficultThisWeek] = useState('');
  const [nextWeekGoal, setNextWeekGoal] = useState('');
  const [weeklySavedMsg, setWeeklySavedMsg] = useState(false);

  const dueSummary = useMemo(
    () => getDueReviews(topics, todayDate),
    [topics, todayDate],
  );

  const currentReviewTopic = dueSummary.dueToday[0] ?? null;

  const upcomingReviews = useMemo(() => {
    return topics
      .filter(
        (tp) =>
          isTopicComplete(tp) &&
          tp.nextReviewDate !== null &&
          tp.nextReviewDate > todayDate,
      )
      .sort((a, b) =>
        (a.nextReviewDate ?? '').localeCompare(b.nextReviewDate ?? ''),
      )
      .slice(0, 8);
  }, [topics, todayDate]);

  const handleReviewChoice = async (choice: ReviewChoice) => {
    if (!currentReviewTopic) return;
    setRevealedTopicId(null);
    await submitTopicReview(currentReviewTopic.id, choice);
  };

  const handleSaveWeekly = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveWeeklyReview({
      weekStart: currentWeekStart,
      completedTopics: completedThisWeek,
      focusMinutes: focusMinutesThisWeek,
      learnedThisWeek: learnedThisWeek.trim(),
      difficultThisWeek: difficultThisWeek.trim(),
      nextWeekGoal: nextWeekGoal.trim(),
    });
    setLearnedThisWeek('');
    setDifficultThisWeek('');
    setNextWeekGoal('');
    setWeeklySavedMsg(true);
  };

  const isRevealed =
    currentReviewTopic !== null && revealedTopicId === currentReviewTopic.id;

  const nextEasyDays =
    currentReviewTopic && currentReviewTopic.reviewStage < 4
      ? REVIEW_INTERVALS[currentReviewTopic.reviewStage + 1]
      : null;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground">
          {t.review.title}
        </h1>
        <p className="text-sm text-muted-foreground">{t.review.subtitle}</p>
      </div>

      <Tabs.Root defaultValue="spaced" className="space-y-4">
        <Tabs.List className="grid grid-cols-2 rounded-xl border bg-card p-1">
          <Tabs.Trigger
            value="spaced"
            className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t.review.spacedReviewTab} ({dueSummary.dueToday.length})
          </Tabs.Trigger>
          <Tabs.Trigger
            value="weekly"
            className="min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {t.review.weeklyReviewTab}
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="spaced" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>{t.review.dailyLimitNote}</span>
            <Badge variant="secondary">
              {formatMessage(t.review.remainingToday, {
                count: dueSummary.dueToday.length,
              })}
            </Badge>
          </div>

          {dueSummary.carriedOverCount > 0 && dueSummary.dueToday.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {formatMessage(t.review.carriedOverNote, {
                total: dueSummary.totalDue,
              })}
            </p>
          )}

          {currentReviewTopic ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge>{currentReviewTopic.id}</Badge>
                  <Badge variant="outline">
                    {formatMessage(t.review.stageLabel, {
                      stage: currentReviewTopic.reviewStage,
                    })}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  {(() => {
                    const mod = modules.find(
                      (m) => m.id === currentReviewTopic.moduleId,
                    );
                    return mod
                      ? language === 'kn'
                        ? mod.nameKn
                        : mod.nameEn
                      : '';
                  })()}
                </p>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold leading-snug text-foreground">
                    {currentReviewTopic.title}
                  </h2>
                  <p className="text-base text-muted-foreground">
                    {t.review.promptAloud}
                  </p>
                </div>

                <div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setRevealedTopicId(
                        isRevealed ? null : currentReviewTopic.id,
                      )
                    }
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        {t.review.hideNotes}
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        {t.review.revealNotes}
                      </>
                    )}
                  </Button>
                </div>

                {isRevealed && (
                  <div className="space-y-3 rounded-xl border bg-background/60 p-4 text-sm">
                    <div>
                      <p className="font-semibold text-foreground">
                        {t.review.yourExplanation}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                        {currentReviewTopic.explanationNote ||
                          t.review.noNotesRecorded}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">
                        {t.review.yourCodeRef}
                      </p>
                      <p className="mt-1 break-all text-muted-foreground">
                        {currentReviewTopic.proofLink ||
                          t.review.noNotesRecorded}
                      </p>
                    </div>
                    {currentReviewTopic.notes.trim() && (
                      <div>
                        <p className="font-semibold text-foreground">
                          {t.review.yourNotes}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                          {currentReviewTopic.notes}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => void handleReviewChoice('forgot')}
                    className="flex min-h-[56px] flex-col items-start justify-center rounded-xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary hover:bg-accent"
                  >
                    <span className="font-semibold text-foreground">
                      {t.review.forgot}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t.review.forgotHint}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleReviewChoice('difficult')}
                    className="flex min-h-[56px] flex-col items-start justify-center rounded-xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary hover:bg-accent"
                  >
                    <span className="font-semibold text-foreground">
                      {t.review.difficult}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t.review.difficultHint}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleReviewChoice('easy')}
                    className="flex min-h-[56px] flex-col items-start justify-center rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary/15"
                  >
                    <span className="font-semibold text-primary">
                      {t.review.easy}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {nextEasyDays !== null
                        ? formatMessage(t.review.easyHint, {
                            days: nextEasyDays,
                          })
                        : t.review.easyFinalHint}
                    </span>
                  </button>
                </div>
              </CardContent>
            </Card>
          ) : dueSummary.carriedOverCount > 0 ? (
            <Card>
              <CardContent className="space-y-2 p-6 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-success" />
                <h2 className="text-lg font-semibold text-foreground">
                  {t.review.dailyCapReachedTitle}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {formatMessage(t.review.dailyCapReachedBody, {
                    remaining: dueSummary.carriedOverCount,
                  })}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="space-y-2 p-8 text-center">
                <RotateCcw className="mx-auto h-7 w-7 text-muted-foreground" />
                <h2 className="text-lg font-semibold text-foreground">
                  {t.review.emptyState}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t.review.emptyStateSubtext}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t.review.upcomingTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingReviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t.review.noUpcoming}
                </p>
              ) : (
                <div className="space-y-2">
                  {upcomingReviews.map((tp) => (
                    <div
                      key={tp.id}
                      className="flex items-center justify-between gap-3 rounded-lg border bg-background/60 px-3.5 py-2.5 text-sm"
                    >
                      <span className="line-clamp-1 font-medium text-foreground">
                        {tp.id} · {tp.title}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {formatReadableDate(tp.nextReviewDate!, language)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="weekly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.weeklyReview.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {t.weeklyReview.subtitle}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatMessage(t.weeklyReview.weekOf, {
                  date: formatReadableDate(currentWeekStart, language),
                })}{' '}
                ·{' '}
                {formatMessage(t.weeklyReview.scheduledDayNote, {
                  day: t.more.weekdays[settings.weeklyReviewWeekday],
                })}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border bg-background/60 p-3.5">
                  <div className="text-xs text-muted-foreground">
                    {t.weeklyReview.completedThisWeek}
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
                    {completedThisWeek}
                  </div>
                </div>
                <div className="rounded-lg border bg-background/60 p-3.5">
                  <div className="text-xs text-muted-foreground">
                    {t.weeklyReview.focusMinutesThisWeek}
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-foreground tabular-nums">
                    {focusMinutesThisWeek} {t.common.minutes}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveWeekly} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="weekly-learned"
                    className="block text-sm font-medium text-foreground"
                  >
                    {t.weeklyReview.whatILearned} ({t.common.optional})
                  </label>
                  <Textarea
                    id="weekly-learned"
                    value={learnedThisWeek}
                    onChange={(e) => {
                      setWeeklySavedMsg(false);
                      setLearnedThisWeek(e.target.value);
                    }}
                    placeholder={t.weeklyReview.whatILearnedPlaceholder}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="weekly-difficult"
                    className="block text-sm font-medium text-foreground"
                  >
                    {t.weeklyReview.whatWasDifficult} ({t.common.optional})
                  </label>
                  <Textarea
                    id="weekly-difficult"
                    value={difficultThisWeek}
                    onChange={(e) => {
                      setWeeklySavedMsg(false);
                      setDifficultThisWeek(e.target.value);
                    }}
                    placeholder={t.weeklyReview.whatWasDifficultPlaceholder}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="weekly-goal"
                    className="block text-sm font-medium text-foreground"
                  >
                    {t.weeklyReview.nextWeekGoal} ({t.common.optional})
                  </label>
                  <Textarea
                    id="weekly-goal"
                    value={nextWeekGoal}
                    onChange={(e) => {
                      setWeeklySavedMsg(false);
                      setNextWeekGoal(e.target.value);
                    }}
                    placeholder={t.weeklyReview.nextWeekGoalPlaceholder}
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto">
                  {t.weeklyReview.saveReview}
                </Button>

                {weeklySavedMsg && (
                  <p className="text-sm text-success" role="status">
                    {t.weeklyReview.savedSuccess}
                  </p>
                )}
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t.weeklyReview.pastReviews}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weeklyReviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t.weeklyReview.noPastReviews}
                </p>
              ) : (
                <div className="space-y-3">
                  {weeklyReviews.map((wr) => (
                    <div
                      key={wr.id}
                      className="space-y-1.5 rounded-lg border bg-background/60 p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {formatMessage(t.weeklyReview.weekOf, {
                            date: formatReadableDate(wr.weekStart, language),
                          })}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {wr.completedTopics} {t.common.topic} ·{' '}
                          {wr.focusMinutes} {t.common.minutes}
                        </span>
                      </div>
                      {wr.learnedThisWeek && (
                        <p className="text-muted-foreground">
                          <strong className="text-foreground">
                            {t.weeklyReview.whatILearned}:
                          </strong>{' '}
                          {wr.learnedThisWeek}
                        </p>
                      )}
                      {wr.difficultThisWeek && (
                        <p className="text-muted-foreground">
                          <strong className="text-foreground">
                            {t.weeklyReview.whatWasDifficult}:
                          </strong>{' '}
                          {wr.difficultThisWeek}
                        </p>
                      )}
                      {wr.nextWeekGoal && (
                        <p className="text-muted-foreground">
                          <strong className="text-foreground">
                            {t.weeklyReview.nextWeekGoal}:
                          </strong>{' '}
                          {wr.nextWeekGoal}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
