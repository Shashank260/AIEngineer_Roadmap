import { useState } from 'react';
import { BookOpen, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { TRANSLATIONS } from '@/i18n/translations';
import { toLocalDateString } from '@/lib/dateUtils';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type { Language } from '@/types/models';

export function OnboardingView() {
  const settings = useAppStore((s) => s.settings);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const [language, setLocalLang] = useState<Language>(settings.language);
  const [startDate, setStartDate] = useState<string>(
    settings.startDate || toLocalDateString(),
  );
  const [weeklyTarget, setWeeklyTarget] = useState<number>(
    settings.targetTopicsPerWeek || 5,
  );
  const [submitting, setSubmitting] = useState(false);

  const t = TRANSLATIONS[language];

  const handleLangPick = (nextLang: Language) => {
    setLocalLang(nextLang);
    void setLanguage(nextLang);
  };

  const handleBegin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await completeOnboarding({
        startDate,
        targetTopicsPerWeek: weeklyTarget,
        language,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-lg border-border">
        <CardHeader className="space-y-2 pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <BookOpen className="h-6 w-6" />
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg border bg-background p-1">
              <button
                type="button"
                onClick={() => handleLangPick('kn')}
                className={cn(
                  'min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors',
                  language === 'kn'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => handleLangPick('en')}
                className={cn(
                  'min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors',
                  language === 'en'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                English
              </button>
            </div>
          </div>

          <CardTitle className="text-2xl font-semibold">{t.onboarding.title}</CardTitle>
          <p className="text-base text-muted-foreground leading-relaxed">
            {t.onboarding.subtitle}
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleBegin} className="space-y-5">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Globe className="h-4 w-4 text-primary" />
                {t.onboarding.languageLabel}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleLangPick('kn')}
                  className={cn(
                    'min-h-[44px] rounded-lg border px-4 py-2 text-base font-medium transition-colors',
                    language === 'kn'
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-card text-foreground hover:bg-accent',
                  )}
                >
                  ಕನ್ನಡ (Default)
                </button>
                <button
                  type="button"
                  onClick={() => handleLangPick('en')}
                  className={cn(
                    'min-h-[44px] rounded-lg border px-4 py-2 text-base font-medium transition-colors',
                    language === 'en'
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-card text-foreground hover:bg-accent',
                  )}
                >
                  English
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="onboarding-start-date"
                className="block text-sm font-semibold text-foreground"
              >
                {t.onboarding.startDateLabel}
              </label>
              <Input
                id="onboarding-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="onboarding-weekly-target"
                className="block text-sm font-semibold text-foreground"
              >
                {t.onboarding.weeklyTargetLabel}
              </label>
              <Input
                id="onboarding-weekly-target"
                type="number"
                min={1}
                max={30}
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(Number(e.target.value) || 5)}
                required
              />
              <p className="text-sm text-muted-foreground">
                {t.onboarding.weeklyTargetHelper}
              </p>
            </div>

            <div className="rounded-lg bg-accent/50 px-4 py-3 text-sm text-foreground">
              {t.onboarding.sequentialPromise}
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {t.onboarding.beginButton}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
