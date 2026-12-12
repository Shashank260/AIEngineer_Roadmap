import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Info,
} from 'lucide-react';
import { ArchivePickerModal } from '@/components/ArchivePickerModal';
import { CheckpointsPanel } from '@/components/CheckpointsPanel';
import { StudyTimerCard } from '@/components/StudyTimerCard';
import { TierBadge } from '@/components/TierBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { LEVEL_METADATA } from '@/data/curriculum';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import {
  formatHumanDuration,
  formatReadableDate,
  formatTimeFromEpoch,
} from '@/lib/dateUtils';
import {
  getIncompletePrerequisites,
  getTopicTier,
  isTopicComplete,
} from '@/lib/learningEngine';
import { useAppStore } from '@/store/useAppStore';
import type { Topic } from '@/types/models';

const DELIVERABLE_BY_PROOF: Record<Topic['proofType'], string[]> = {
  code: [
    'Own-words explanation note',
    'Working code sample, local file, or Git repository link',
  ],
  design: [
    'Own-words explanation note',
    'Design document or architecture diagram link',
  ],
  deploy: [
    'Own-words explanation note',
    'Live deployed URL or deployment runbook link',
  ],
  writeup: [
    'Own-words explanation note',
    'Written summary or published article link',
  ],
  project: [
    'Own-words explanation note',
    'Project repository URL (and live URL if applicable)',
  ],
};

const OUTCOME_BY_PROOF: Record<Topic['proofType'], string> = {
  code: 'Explain the concepts clearly in your own words and verify understanding with working code.',
  design: 'Explain the trade-offs clearly in your own words and capture them in a structured design doc/diagram.',
  deploy: 'Explain the operational steps clearly in your own words and verify a live deployment or runbook.',
  writeup: 'Explain the core concepts and trade-offs clearly in a concise written summary.',
  project: 'Deliver an end-to-end working project with documented architecture and verifiable proof.',
};

function extractSubtopics(title: string): string[] {
  const colonIdx = title.indexOf(':');
  const body = colonIdx >= 0 ? title.slice(colonIdx + 1) : title;
  const parts = body
    .split(/,|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (colonIdx >= 0) {
    const prefix = title.slice(0, colonIdx).trim();
    return [prefix, ...parts];
  }
  return parts.length > 1 ? parts : [title];
}

export function buildTopicBrief(
  topic: Topic,
  moduleName?: string,
  allTopics: Topic[] = [],
): string {
  const levelName =
    LEVEL_METADATA.find((l) => l.id === topic.level)?.name ?? topic.level;
  const subtopics = extractSubtopics(topic.title);
  const deliverables = DELIVERABLE_BY_PROOF[topic.proofType];
  const outcome = OUTCOME_BY_PROOF[topic.proofType];

  const lines: string[] = [
    `Topic: ${topic.id} — ${topic.title}`,
    `Track / Module: ${topic.track}${moduleName ? ` · ${moduleName}` : ''} (${topic.level}: ${levelName})`,
    '',
    'Topics to cover:',
    ...subtopics.map((item) => `- ${item}`),
    '',
    'Deliverables:',
    ...deliverables.map((d) => `- ${d}`),
    '',
    'Expected outcome:',
    `- ${outcome}`,
  ];

  if (topic.after.length > 0) {
    const byId = new Map(allTopics.map((t) => [t.id, t]));
    const prereqLabels = topic.after.map((id) => {
      const match = byId.get(id);
      return match ? `${id} (${match.title})` : id;
    });
    lines.push('', `Prerequisites: ${prereqLabels.join(', ')}`);
  }

  if (topic.volatile) {
    lines.push(
      '',
      'Docs note: Library/API changes quickly; verify against official docs.',
    );
  }

  return lines.join('\n');
}

interface TopicDetailViewProps {
  topic: Topic;
  onSelectPrereq?: (topicId: string) => void;
}

export function TopicDetailView({
  topic,
  onSelectPrereq,
}: TopicDetailViewProps) {
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const modules = useAppStore((s) => s.modules);
  const studySessions = useAppStore((s) => s.studySessions);
  const dailyWork = useAppStore((s) => s.dailyWork);
  const archive = useAppStore((s) => s.archive);
  const updateTopicText = useAppStore((s) => s.updateTopicText);
  const incrementTopicDaysSpent = useAppStore((s) => s.incrementTopicDaysSpent);

  const language = settings.language;
  const t = TRANSLATIONS[language];

  const [notesOpen, setNotesOpen] = useState(false);
  const [timeSplitOpen, setTimeSplitOpen] = useState(false);
  const [prereqDismissed, setPrereqDismissed] = useState(false);
  const [anotherDayNotice, setAnotherDayNotice] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [archivePickerOpen, setArchivePickerOpen] = useState(false);
  const [archiveCopiedNotice, setArchiveCopiedNotice] = useState(false);

  useEffect(() => {
    setPrereqDismissed(false);
    setAnotherDayNotice(false);
    setPromptCopied(false);
    setArchiveCopiedNotice(false);
  }, [topic.id]);

  const moduleRecord = useMemo(
    () => modules.find((m) => m.id === topic.moduleId),
    [modules, topic.moduleId],
  );

  const incompletePrereqs = useMemo(
    () => getIncompletePrerequisites(topic, topics),
    [topic, topics],
  );

  const { tier, ratings } = useMemo(
    () => getTopicTier(topic, settings.levelRatings, settings.goalMode),
    [topic, settings.levelRatings, settings.goalMode],
  );

  const complete = isTopicComplete(topic);
  const topicSeconds = topic.secondsSpent ?? topic.minutesSpent * 60;

  const topicSessions = studySessions
    .filter((s) => s.topicId === topic.id && s.submitted)
    .sort((a, b) => b.endedAt - a.endedAt);

  const topicDailyWork = dailyWork.filter((d) => d.topicId === topic.id);

  const difficultyLabel =
    topic.difficultyAtCompletion === 1
      ? t.difficultyModal.easy
      : topic.difficultyAtCompletion === 2
        ? t.difficultyModal.moderate
        : topic.difficultyAtCompletion === 3
          ? t.difficultyModal.difficult
          : null;

  const handleCopyPrompt = async () => {
    const brief = buildTopicBrief(topic, moduleRecord?.nameEn, topics);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(brief);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      // Fallback for non-HTTPS or test jsdom contexts
      const textarea = document.createElement('textarea');
      textarea.value = brief;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand?.('copy');
      textarea.remove();
    }
    setPromptCopied(true);
  };

  const handleAnotherDay = async () => {
    await incrementTopicDaysSpent(topic.id);
    setAnotherDayNotice(true);
  };

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <Card
        className="border-l-4"
        style={{ borderLeftColor: moduleRecord?.accentColor ?? '#8EA2FF' }}
      >
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={complete ? 'secondary' : 'default'}>
                {topic.id}
              </Badge>
              <TierBadge tier={tier} />
              <Badge variant="outline">{topic.level}</Badge>
              {topic.optional && (
                <Badge variant="muted">{t.roadmap.optionalBadge}</Badge>
              )}
              {moduleRecord && (
                <span className="text-xs font-medium text-muted-foreground">
                  {language === 'kn'
                    ? moduleRecord.nameKn
                    : moduleRecord.nameEn}
                </span>
              )}
            </div>

            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {formatMessage(t.topicDetail.rawRatingsLabel, {
                I: ratings.I,
                J: ratings.J,
              })}
            </span>
          </div>

          <h1 className="mt-3 text-xl font-semibold leading-snug text-foreground sm:text-2xl">
            {topic.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              <span>{t.topicDetail.accumulatedTime}:</span>
              <strong className="text-foreground tabular-nums">
                {formatHumanDuration(topicSeconds, language)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{t.topicDetail.studyDaysCount}:</span>
              <strong className="text-foreground tabular-nums">
                {topic.daysSpent}
              </strong>
            </span>
            {complete && difficultyLabel && (
              <Badge variant="outline">
                {t.topicDetail.difficultyRecorded}: {difficultyLabel}
              </Badge>
            )}
          </div>

          {complete && (
            <div className="mt-3 text-sm text-muted-foreground">
              {topic.nextReviewDate ? (
                <span>
                  {t.topicDetail.nextReviewLabel}:{' '}
                  <strong className="text-foreground">
                    {formatReadableDate(topic.nextReviewDate, language)}
                  </strong>
                </span>
              ) : (
                <span>{t.topicDetail.graduatedReviewLabel}</span>
              )}
            </div>
          )}

          {/* Copy Tutor Prompt */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void handleCopyPrompt()}>
              {promptCopied ? (
                <>
                  <Check className="h-4 w-4 text-success" />
                  {t.topicDetail.tutorPromptCopied}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  {t.topicDetail.copyTutorPrompt}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Soft Prerequisite Notice (never blocks) */}
      {!prereqDismissed && incompletePrereqs.length > 0 && (
        <Card className="border-warning/40 bg-warning/10">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-warning">
                <Info className="h-4 w-4 shrink-0" />
                <span>{t.topicDetail.prereqHeading}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {incompletePrereqs.map((req) =>
                  onSelectPrereq ? (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => onSelectPrereq(req.id)}
                      className="inline-flex min-h-[36px] items-center rounded-md border border-warning/35 bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent"
                    >
                      {req.id} · {req.title}
                    </button>
                  ) : (
                    <Link
                      key={req.id}
                      to={`/topic/${req.id}`}
                      className="inline-flex min-h-[36px] items-center rounded-md border border-warning/35 bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent"
                    >
                      {req.id} · {req.title}
                    </Link>
                  ),
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPrereqDismissed(true)}
              className="shrink-0"
            >
              {t.topicDetail.prereqContinueAnyway}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Volatile Docs Note */}
      {topic.volatile && (
        <div className="flex items-start gap-2.5 rounded-[14px] border border-warning/35 bg-warning/10 px-4 py-3 text-sm text-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <span>{t.topicDetail.volatileNotice}</span>
        </div>
      )}

      {/* Stopwatch */}
      <StudyTimerCard topicId={topic.id} />

      {/* 3 Required Completion Checkpoints + Already Know */}
      <CheckpointsPanel topic={topic} />

      {/* Actions Row: Another day + Link from old progress */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {!complete && (
              <Button variant="outline" onClick={() => void handleAnotherDay()}>
                {t.topicDetail.continueAnotherDay}
              </Button>
            )}
            {archive.length > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  setArchiveCopiedNotice(false);
                  setArchivePickerOpen(true);
                }}
              >
                <Archive className="h-4 w-4" />
                {t.archive.linkFromOldButton}
              </Button>
            )}
          </div>
          {anotherDayNotice && (
            <p className="text-sm text-muted-foreground" role="status">
              {t.topicDetail.continueAnotherDaySaved}
            </p>
          )}
          {archiveCopiedNotice && (
            <p className="text-sm text-success" role="status">
              {t.archive.copiedNotice}
            </p>
          )}
        </CardContent>
      </Card>

      <ArchivePickerModal
        open={archivePickerOpen}
        onOpenChange={setArchivePickerOpen}
        targetTopicId={topic.id}
        onCopied={() => setArchiveCopiedNotice(true)}
      />

      {/* Collapsed Suggested Time Split */}
      <Card>
        <CardContent className="p-0">
          <button
            type="button"
            onClick={() => setTimeSplitOpen((v) => !v)}
            aria-expanded={timeSplitOpen}
            className="flex min-h-[48px] w-full items-center justify-between rounded-[14px] px-5 py-3.5 text-left transition-colors hover:bg-accent/40"
          >
            <span className="font-semibold text-foreground">
              {t.topicDetail.timeSplitTitle}
            </span>
            {timeSplitOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
          {timeSplitOpen && (
            <ul className="space-y-1.5 border-t px-5 py-4 text-sm text-muted-foreground">
              {t.topicDetail.timeSplitItems.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Collapsible Personal Notes */}
      <Card>
        <CardContent className="p-0">
          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            aria-expanded={notesOpen}
            className="flex min-h-[48px] w-full items-center justify-between rounded-[14px] px-5 py-3.5 text-left transition-colors hover:bg-accent/40"
          >
            <span className="font-semibold text-foreground">
              {t.topicDetail.personalNotes}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              {notesOpen ? t.topicDetail.hideNotes : t.topicDetail.showNotes}
              {notesOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </button>

          {notesOpen && (
            <div className="border-t p-5">
              <Textarea
                aria-label={t.topicDetail.personalNotes}
                value={topic.notes}
                onChange={(e) =>
                  void updateTopicText(topic.id, { notes: e.target.value })
                }
                placeholder={t.topicDetail.notesPlaceholder}
                className="min-h-[140px]"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submitted Study Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.topicDetail.sessionsForTopic}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {topicSessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t.topicDetail.noSessionsForTopic}
            </p>
          ) : (
            <div className="space-y-2.5">
              {topicSessions.map((session) => {
                const daily = topicDailyWork.find(
                  (d) => d.date === session.studyDate,
                );
                return (
                  <div
                    key={session.id}
                    className="flex flex-col gap-1 rounded-lg border bg-background/60 p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {formatReadableDate(session.studyDate, language)}
                      </span>{' '}
                      <span className="text-muted-foreground tabular-nums">
                        ({formatTimeFromEpoch(session.startedAt, language)} –{' '}
                        {formatTimeFromEpoch(session.endedAt, language)})
                      </span>
                      {daily?.workNote && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {daily.workNote}
                        </p>
                      )}
                    </div>
                    <span className="font-mono font-semibold text-foreground tabular-nums">
                      {formatHumanDuration(session.durationSeconds, language)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
