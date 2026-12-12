import { TRANSLATIONS } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Tier } from '@/types/models';

interface TierBadgeProps {
  tier: Tier;
  className?: string;
}

export function TierBadge({ tier, className }: TierBadgeProps) {
  const language = useAppStore((s) => s.settings.language);
  const t = TRANSLATIONS[language];

  const styles: Record<Tier, string> = {
    essential: 'border-primary/35 bg-primary/15 text-primary',
    important: 'border-warning/35 bg-warning/15 text-warning',
    extra: 'border-border bg-muted text-muted-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium leading-normal',
        styles[tier],
        className,
      )}
    >
      {t.tiers[tier]}
    </span>
  );
}
