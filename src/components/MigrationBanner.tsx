import { useState } from 'react';
import { Archive, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TRANSLATIONS } from '@/i18n/translations';
import { toLocalDateString } from '@/lib/dateUtils';
import { useAppStore } from '@/store/useAppStore';

export function MigrationBanner() {
  const settings = useAppStore((s) => s.settings);
  const exportBackup = useAppStore((s) => s.exportBackup);
  const dismissLegacyMigrationBanner = useAppStore(
    (s) => s.dismissLegacyMigrationBanner,
  );
  const t = TRANSLATIONS[settings.language];
  const [exported, setExported] = useState(false);

  if (!settings.legacyMigrationBannerPending) return null;

  const handleExport = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-kalika-payana-backup-${toLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExported(true);
  };

  return (
    <Card
      role="region"
      aria-label={t.migration.bannerTitle}
      className="mb-5 border-primary/40 bg-accent/50"
    >
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Archive className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="space-y-1">
            <h2 className="font-semibold text-foreground">
              {t.migration.bannerTitle}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t.migration.bannerBody}
            </p>
            {exported && (
              <p className="text-xs font-medium text-primary" role="status">
                {t.migration.exportedNotice}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="default" size="sm" onClick={() => void handleExport()}>
            <Download className="h-4 w-4" />
            {t.migration.exportJson}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void dismissLegacyMigrationBanner()}
          >
            {t.migration.completeMigration}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
