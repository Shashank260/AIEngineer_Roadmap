import { useRef, useState } from 'react';
import { Check, CheckCircle2, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { DifficultyModal } from '@/components/DifficultyModal';
import { TRANSLATIONS } from '@/i18n/translations';
import { isTopicComplete } from '@/lib/learningEngine';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { DifficultyLevel, Topic } from '@/types/models';

interface CheckpointsPanelProps {
  topic: Topic;
}

export function CheckpointsPanel({ topic }: CheckpointsPanelProps) {
  const language = useAppStore((s) => s.settings.language);
  const updateTopicText = useAppStore((s) => s.updateTopicText);
  const toggleCheckpoint = useAppStore((s) => s.toggleCheckpoint);
  const markKnownAlready = useAppStore((s) => s.markKnownAlready);
  const t = TRANSLATIONS[language];

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingCheckpoint, setPendingCheckpoint] = useState<
    'learned' | 'explained' | 'proven' | null
  >(null);
  const [justCompleted, setJustCompleted] = useState(false);
  const [knownApplied, setKnownApplied] = useState(false);

  const explanationRef = useRef<HTMLTextAreaElement>(null);
  const proofRef = useRef<HTMLInputElement>(null);
  const writeupRef = useRef<HTMLTextAreaElement>(null);

  const complete = isTopicComplete(topic);
  const proofLabel = t.checkpoints.proofLabels[topic.proofType];
  const proofPlaceholder = t.checkpoints.proofPlaceholders[topic.proofType];

  const focusProof = () => {
    if (topic.proofType === 'writeup') {
      writeupRef.current?.focus();
    } else {
      proofRef.current?.focus();
    }
  };

  const handleToggle = async (
    checkpoint: 'learned' | 'explained' | 'proven',
    nextChecked: boolean,
  ) => {
    setErrorMsg(null);
    setJustCompleted(false);
    setKnownApplied(false);

    const res = await toggleCheckpoint(topic.id, checkpoint, nextChecked);
    if (!res.ok) {
      if (res.errorKey === 'explainedRequiredError') {
        setErrorMsg(t.checkpoints.explainedRequiredError);
        explanationRef.current?.focus();
        return;
      }
      if (res.errorKey === 'proofRequiredError') {
        setErrorMsg(t.checkpoints.proofRequiredError);
        focusProof();
        return;
      }
      if (res.needsDifficulty) {
        setPendingCheckpoint(checkpoint);
      }
      return;
    }

    if (res.completedNow) {
      setJustCompleted(true);
    }
  };

  const handleDifficultySelect = async (difficulty: DifficultyLevel) => {
    if (!pendingCheckpoint) return;
    const checkpoint = pendingCheckpoint;
    setPendingCheckpoint(null);
    const res = await toggleCheckpoint(topic.id, checkpoint, true, difficulty);
    if (res.ok && res.completedNow) {
      setJustCompleted(true);
    }
  };

  const handleKnownAlready = async () => {
    setErrorMsg(null);
    setJustCompleted(false);
    const res = await markKnownAlready(topic.id);
    if (!res.ok) {
      if (res.errorKey === 'explainedRequiredError') {
        setErrorMsg(t.checkpoints.explainedRequiredError);
        explanationRef.current?.focus();
      } else if (res.errorKey === 'proofRequiredError') {
        setErrorMsg(t.checkpoints.proofRequiredError);
        focusProof();
      }
      return;
    }
    setKnownApplied(true);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{t.checkpoints.heading}</CardTitle>
          <div className="flex items-center gap-2">
            {topic.knownAlready && (
              <Badge variant="secondary">{t.topicDetail.alreadyKnowBadge}</Badge>
            )}
            <Badge variant={complete ? 'default' : 'muted'}>
              {complete
                ? t.checkpoints.completeBadge
                : t.checkpoints.incompleteBadge}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {topic.suggestKnown && !complete && (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-accent/40 px-4 py-3 text-sm text-foreground">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{t.topicDetail.alreadyKnowHint}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-warning/45 bg-warning/10 px-4 py-3 text-sm font-medium text-warning"
          >
            {errorMsg}
          </div>
        )}

        {/* Checkpoint 1: Learned */}
        <div className="rounded-xl border bg-background/50 p-4">
          <button
            type="button"
            role="checkbox"
            aria-checked={topic.learned}
            onClick={() => void handleToggle('learned', !topic.learned)}
            className="flex min-h-[44px] w-full items-start gap-3.5 rounded-lg text-left"
          >
            <span
              className={cn(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                topic.learned
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card',
              )}
            >
              {topic.learned && <Check className="h-4 w-4 stroke-[3]" />}
            </span>
            <span className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                1. {t.checkpoints.learned}
              </span>
              <span className="block text-sm text-muted-foreground">
                {t.checkpoints.learnedHint}
              </span>
            </span>
          </button>
        </div>

        {/* Checkpoint 2: Explained */}
        <div className="space-y-3 rounded-xl border bg-background/50 p-4">
          <button
            type="button"
            role="checkbox"
            aria-checked={topic.explained}
            onClick={() => void handleToggle('explained', !topic.explained)}
            className="flex min-h-[44px] w-full items-start gap-3.5 rounded-lg text-left"
          >
            <span
              className={cn(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                topic.explained
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card',
              )}
            >
              {topic.explained && <Check className="h-4 w-4 stroke-[3]" />}
            </span>
            <span className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                2. {t.checkpoints.explained}
              </span>
              <span className="block text-sm text-muted-foreground">
                {t.checkpoints.explainedHint}
              </span>
            </span>
          </button>

          <Textarea
            ref={explanationRef}
            aria-label={t.checkpoints.explained}
            value={topic.explanationNote}
            onChange={(e) => {
              setErrorMsg(null);
              void updateTopicText(topic.id, { explanationNote: e.target.value });
            }}
            placeholder={t.checkpoints.explainedPlaceholder}
          />
        </div>

        {/* Checkpoint 3: Dynamic proofType */}
        <div className="space-y-3 rounded-xl border bg-background/50 p-4">
          <button
            type="button"
            role="checkbox"
            aria-checked={topic.proven}
            onClick={() => void handleToggle('proven', !topic.proven)}
            className="flex min-h-[44px] w-full items-start gap-3.5 rounded-lg text-left"
          >
            <span
              className={cn(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                topic.proven
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input bg-card',
              )}
            >
              {topic.proven && <Check className="h-4 w-4 stroke-[3]" />}
            </span>
            <span className="space-y-0.5">
              <span className="block font-semibold text-foreground">
                3. {proofLabel}
              </span>
            </span>
          </button>

          {topic.proofType === 'writeup' ? (
            <Textarea
              ref={writeupRef}
              aria-label={proofLabel}
              value={topic.proofLink}
              onChange={(e) => {
                setErrorMsg(null);
                void updateTopicText(topic.id, { proofLink: e.target.value });
              }}
              placeholder={proofPlaceholder}
            />
          ) : (
            <Input
              ref={proofRef}
              aria-label={proofLabel}
              value={topic.proofLink}
              onChange={(e) => {
                setErrorMsg(null);
                void updateTopicText(topic.id, { proofLink: e.target.value });
              }}
              placeholder={proofPlaceholder}
            />
          )}
        </div>

        {/* Already Know button on every topic */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            variant="outline"
            onClick={() => void handleKnownAlready()}
            className="w-full sm:w-auto"
          >
            {t.topicDetail.alreadyKnowButton}
          </Button>
          {knownApplied && (
            <span className="text-sm text-success" role="status">
              {t.topicDetail.alreadyKnowApplied}
            </span>
          )}
        </div>

        {justCompleted && complete && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-success/40 bg-success/10 p-4"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <div>
              <p className="font-semibold text-foreground">
                {t.checkpoints.completionSuccessTitle}
              </p>
              <p className="text-sm text-muted-foreground">
                {t.checkpoints.completionSuccessBody}
              </p>
            </div>
          </div>
        )}
      </CardContent>

      <DifficultyModal
        open={pendingCheckpoint !== null}
        onOpenChange={(open) => {
          if (!open) setPendingCheckpoint(null);
        }}
        onSelect={(level) => void handleDifficultySelect(level)}
      />
    </Card>
  );
}
