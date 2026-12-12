import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TRANSLATIONS } from '@/i18n/translations';
import { useAppStore } from '@/store/useAppStore';
import type { DifficultyLevel } from '@/types/models';

interface DifficultyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (difficulty: DifficultyLevel) => void;
}

export function DifficultyModal({
  open,
  onOpenChange,
  onSelect,
}: DifficultyModalProps) {
  const language = useAppStore((s) => s.settings.language);
  const t = TRANSLATIONS[language];

  const options: { level: DifficultyLevel; label: string; hint: string }[] = [
    { level: 1, label: t.difficultyModal.easy, hint: t.difficultyModal.easyHint },
    {
      level: 2,
      label: t.difficultyModal.moderate,
      hint: t.difficultyModal.moderateHint,
    },
    {
      level: 3,
      label: t.difficultyModal.difficult,
      hint: t.difficultyModal.difficultHint,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.common.close}>
        <DialogHeader>
          <DialogTitle>{t.difficultyModal.title}</DialogTitle>
          <DialogDescription>{t.difficultyModal.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-3">
          {options.map((opt) => (
            <button
              key={opt.level}
              type="button"
              onClick={() => onSelect(opt.level)}
              className="flex min-h-[56px] w-full flex-col items-start rounded-xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-semibold text-foreground">{opt.label}</span>
              <span className="text-sm text-muted-foreground">{opt.hint}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t.common.cancel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
