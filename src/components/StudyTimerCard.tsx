import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Pause,
  Play,
  Square,
  Timer,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import { formatDurationHMS, formatHumanDuration } from '@/lib/dateUtils';
import { computeElapsedMs } from '@/lib/learningEngine';
import { useAppStore } from '@/store/useAppStore';

interface StudyTimerCardProps {
  topicId: string;
  compact?: boolean;
  headerStats?: React.ReactNode;
}

export function StudyTimerCard({
  topicId,
  compact = false,
  headerStats,
}: StudyTimerCardProps) {
  const language = useAppStore((s) => s.settings.language);
  const activeTimer = useAppStore((s) => s.activeTimer);
  const startTimer = useAppStore((s) => s.startTimer);
  const pauseTimer = useAppStore((s) => s.pauseTimer);
  const resumeTimer = useAppStore((s) => s.resumeTimer);
  const stopTimer = useAppStore((s) => s.stopTimer);
  const submitTimerSession = useAppStore((s) => s.submitTimerSession);
  const discardTimerSession = useAppStore((s) => s.discardTimerSession);
  const heartbeatTimer = useAppStore((s) => s.heartbeatTimer);

  const t = TRANSLATIONS[language];

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [workNote, setWorkNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isThisTopic = activeTimer?.topicId === topicId;
  const isOtherTopic = Boolean(activeTimer && activeTimer.topicId !== topicId);

  useEffect(() => {
    if (!activeTimer || activeTimer.topicId !== topicId) return;
    if (activeTimer.status !== 'running') {
      setNowMs(Date.now());
      return;
    }

    const tickInterval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 500);

    const heartbeatInterval = window.setInterval(() => {
      void heartbeatTimer();
    }, 5000);

    const handleVisibility = () => {
      setNowMs(Date.now());
      void heartbeatTimer();
    };

    const handlePageHide = () => {
      void heartbeatTimer();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.clearInterval(tickInterval);
      window.clearInterval(heartbeatInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
    };
  }, [activeTimer, topicId, heartbeatTimer]);

  const elapsedSeconds =
    activeTimer && isThisTopic
      ? Math.floor(computeElapsedMs(activeTimer, nowMs) / 1000)
      : 0;

  const handleStart = async () => {
    setFeedback(null);
    setErrorMsg(null);
    await startTimer(topicId);
    setNowMs(Date.now());
  };

  const handleStop = async () => {
    setErrorMsg(null);
    setConfirmDiscard(false);
    await stopTimer();
    setNowMs(Date.now());
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await submitTimerSession(workNote);
      if (!res.ok) {
        if (res.errorKey === 'alreadySubmitted') {
          setErrorMsg(t.timer.alreadySubmitted);
        } else if (res.errorKey === 'sessionTooShort') {
          setErrorMsg(t.timer.sessionTooShort);
        }
      } else {
        setWorkNote('');
        setFeedback(t.timer.submittedSuccess);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDiscard = async () => {
    await discardTimerSession();
    setWorkNote('');
    setConfirmDiscard(false);
    setErrorMsg(null);
  };

  if (isOtherTopic && activeTimer) {
    return (
      <Card className="border-primary/30 bg-accent/40">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <Timer className="h-5 w-5 text-primary" />
                <span>{t.timer.activeElsewhereTitle}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatMessage(t.timer.activeElsewhereBody, {
                  id: activeTimer.topicId,
                })}
              </p>
            </div>
            <Link
              to={`/topic/${activeTimer.topicId}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {formatMessage(t.timer.goToActiveTimerTopic, {
                id: activeTimer.topicId,
              })}
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className={compact ? 'p-4 sm:p-5' : 'p-5'}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">
                {t.timer.heading}
              </span>
              {isThisTopic && activeTimer && (
                <Badge
                  variant={
                    activeTimer.status === 'running'
                      ? 'default'
                      : activeTimer.status === 'paused'
                        ? 'secondary'
                        : 'outline'
                  }
                >
                  {activeTimer.status === 'running'
                    ? t.timer.running
                    : activeTimer.status === 'paused'
                      ? t.timer.paused
                      : t.timer.readyToSubmit}
                </Badge>
              )}
            </div>
            {headerStats}
          </div>

          {(!activeTimer || !isThisTopic) && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">{t.timer.noLimitNote}</p>
              <Button onClick={handleStart} className="w-full sm:w-auto">
                <Play className="h-4 w-4" />
                {t.timer.startStudying}
              </Button>
            </div>
          )}

          {isThisTopic &&
            activeTimer &&
            activeTimer.status !== 'stopped_unsubmitted' && (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div
                    className="font-mono text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl"
                    aria-live="polite"
                    data-testid="timer-display"
                  >
                    {formatDurationHMS(elapsedSeconds)}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t.timer.noLimitNote}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeTimer.status === 'running' ? (
                    <Button
                      variant="outline"
                      onClick={() => void pauseTimer()}
                      className="flex-1 sm:flex-initial"
                    >
                      <Pause className="h-4 w-4" />
                      {t.timer.pause}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => void resumeTimer()}
                      className="flex-1 sm:flex-initial"
                    >
                      <Play className="h-4 w-4" />
                      {t.timer.resume}
                    </Button>
                  )}
                  <Button
                    variant="default"
                    onClick={handleStop}
                    className="flex-1 sm:flex-initial"
                  >
                    <Square className="h-4 w-4" />
                    {t.timer.stop}
                  </Button>
                </div>
              </div>
            )}

          {isThisTopic &&
            activeTimer &&
            activeTimer.status === 'stopped_unsubmitted' && (
              <div className="space-y-4 rounded-xl border bg-background/60 p-4">
                <div>
                  <div
                    className="font-mono text-3xl font-semibold text-foreground tabular-nums"
                    data-testid="timer-stopped-display"
                  >
                    {formatDurationHMS(elapsedSeconds)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatHumanDuration(elapsedSeconds, language)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`work-note-${topicId}`}
                    className="block text-sm font-medium text-foreground"
                  >
                    {t.timer.workNoteLabel}
                  </label>
                  <Textarea
                    id={`work-note-${topicId}`}
                    value={workNote}
                    onChange={(e) => setWorkNote(e.target.value)}
                    placeholder={t.timer.workNotePlaceholder}
                    className="min-h-[84px]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-sm font-medium text-warning" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full sm:w-auto"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t.timer.submitWork}
                  </Button>

                  {!confirmDiscard ? (
                    <Button
                      variant="ghost"
                      onClick={() => setConfirmDiscard(true)}
                      className="w-full text-muted-foreground sm:w-auto"
                    >
                      <Trash2 className="h-4 w-4" />
                      {t.timer.discardSession}
                    </Button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {t.timer.discardConfirm}
                      </span>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDiscard}
                      >
                        {t.common.confirm}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDiscard(false)}
                      >
                        {t.common.cancel}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

          {feedback && (
            <div
              className="flex items-center gap-2 rounded-lg bg-accent/60 px-3.5 py-2.5 text-sm text-foreground"
              role="status"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              <span>{feedback}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
