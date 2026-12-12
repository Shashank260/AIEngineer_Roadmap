import { Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import { formatDurationHMS, formatTimeFromEpoch } from '@/lib/dateUtils';
import { computeElapsedMs } from '@/lib/learningEngine';
import { useAppStore } from '@/store/useAppStore';

export function UnfinishedSessionModal() {
  const language = useAppStore((s) => s.settings.language);
  const pendingRecoveryTimer = useAppStore((s) => s.pendingRecoveryTimer);
  const resolvePendingRecovery = useAppStore((s) => s.resolvePendingRecovery);
  const t = TRANSLATIONS[language];

  if (!pendingRecoveryTimer) return null;

  const elapsedAtLastActiveSec = Math.floor(
    computeElapsedMs(pendingRecoveryTimer, pendingRecoveryTimer.lastActiveAt) / 1000,
  );

  return (
    <Dialog open={true} onOpenChange={() => {}}>
      <DialogContent hideClose>
        <DialogHeader>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Clock className="h-5 w-5" />
            <DialogTitle>{t.timer.unfinishedSessionTitle}</DialogTitle>
          </div>
          <DialogDescription>
            {formatMessage(t.timer.unfinishedSessionBody, {
              id: pendingRecoveryTimer.topicId,
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 rounded-lg border bg-background/60 p-3.5 text-sm">
          <div className="flex justify-between gap-2 py-1">
            <span className="text-muted-foreground">{t.timer.lastActiveAtLabel}:</span>
            <span className="font-medium text-foreground">
              {formatTimeFromEpoch(pendingRecoveryTimer.lastActiveAt, language)}
            </span>
          </div>
          <div className="flex justify-between gap-2 py-1">
            <span className="text-muted-foreground">
              {t.timer.elapsedAtLastActiveLabel}:
            </span>
            <span className="font-mono font-medium text-foreground">
              {formatDurationHMS(elapsedAtLastActiveSec)}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <Button
            className="flex-1"
            onClick={() => void resolvePendingRecovery('resume')}
          >
            {t.timer.resumeFromNow}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => void resolvePendingRecovery('end_at_last_active')}
          >
            {t.timer.endAtLastActive}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
