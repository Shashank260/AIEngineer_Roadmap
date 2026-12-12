import { useMemo, useState } from 'react';
import { Archive, Check, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { TRANSLATIONS } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

interface ArchivePickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetTopicId: string;
  onCopied: () => void;
}

export function ArchivePickerModal({
  open,
  onOpenChange,
  targetTopicId,
  onCopied,
}: ArchivePickerModalProps) {
  const language = useAppStore((s) => s.settings.language);
  const archive = useAppStore((s) => s.archive);
  const copyFromArchivedTopic = useAppStore((s) => s.copyFromArchivedTopic);
  const t = TRANSLATIONS[language];

  const [query, setQuery] = useState('');
  const [onlyWithNotes, setOnlyWithNotes] = useState(true);
  const [selectedId, setSelectedId] = useState<string | number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archive.filter((item) => {
      const hasNotes =
        item.explanationNote.trim().length > 0 ||
        item.codeLink.trim().length > 0 ||
        item.notes.trim().length > 0;
      if (onlyWithNotes && !hasNotes) return false;
      if (!q) return true;
      return (
        String(item.id).toLowerCase() === q ||
        item.title.toLowerCase().includes(q) ||
        item.explanationNote.toLowerCase().includes(q) ||
        item.codeLink.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [archive, query, onlyWithNotes]);

  const selectedItem =
    filtered.find((a) => String(a.id) === String(selectedId)) ??
    archive.find((a) => String(a.id) === String(selectedId)) ??
    null;

  const handleCopy = async () => {
    if (!selectedItem) return;
    const ok = await copyFromArchivedTopic(targetTopicId, selectedItem.id);
    if (ok) {
      onCopied();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t.common.close} className="max-w-2xl">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-primary">
            <Archive className="h-5 w-5" />
            <DialogTitle>{t.archive.pickerTitle}</DialogTitle>
          </div>
          <DialogDescription>{t.archive.pickerSubtitle}</DialogDescription>
        </DialogHeader>

        <div className="mt-3 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.archive.searchPlaceholder}
                className="pl-9"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyWithNotes((v) => !v)}
              aria-pressed={onlyWithNotes}
              className={cn(
                'min-h-[44px] rounded-lg border px-3 text-sm font-medium transition-colors',
                onlyWithNotes
                  ? 'border-primary bg-primary/12 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {t.archive.onlyWithNotes}
            </button>
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-lg border bg-background/60 p-4 text-center text-sm text-muted-foreground">
              {t.archive.empty}
            </p>
          ) : (
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {filtered.map((item) => {
                const isSelected =
                  selectedItem !== null &&
                  String(selectedItem.id) === String(item.id);
                return (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      'flex min-h-[48px] w-full items-start justify-between gap-2 rounded-lg border p-3 text-left transition-colors',
                      isSelected
                        ? 'border-primary bg-primary/10'
                        : 'border-border bg-background/50 hover:bg-accent/50',
                    )}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                          #{item.id}
                        </span>
                        <Badge variant="muted">
                          {item.completedAt
                            ? t.archive.completedLabel
                            : t.archive.inProgressLabel}
                        </Badge>
                      </div>
                      <p className="line-clamp-2 text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {selectedItem && (
            <div className="space-y-2 rounded-lg border bg-background/70 p-3.5 text-sm">
              <div>
                <span className="font-semibold text-foreground">
                  {t.archive.explanationLabel}:{' '}
                </span>
                <span className="text-muted-foreground">
                  {selectedItem.explanationNote.trim() ||
                    t.archive.noExplanation}
                </span>
              </div>
              <div>
                <span className="font-semibold text-foreground">
                  {t.archive.codeLabel}:{' '}
                </span>
                <span className="break-all text-muted-foreground">
                  {selectedItem.codeLink.trim() || t.archive.noCodeLink}
                </span>
              </div>
              <div>
                <span className="font-semibold text-foreground">
                  {t.archive.notesLabel}:{' '}
                </span>
                <span className="text-muted-foreground">
                  {selectedItem.notes.trim() || t.archive.noNotes}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {t.common.cancel}
            </Button>
            <Button
              disabled={!selectedItem}
              onClick={() => void handleCopy()}
            >
              {t.archive.copyIntoTopic}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
