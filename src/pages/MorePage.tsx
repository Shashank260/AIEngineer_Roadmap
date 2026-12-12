import { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Bell,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  LEVEL_METADATA,
  computeCurriculumDiff,
  validateCurriculumFile,
} from '@/data/curriculum';
import { validateExportPayload } from '@/db/database';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import {
  formatHumanDuration,
  formatReadableDate,
  toLocalDateString,
} from '@/lib/dateUtils';
import { getDueReviews, getNextTopicForTrack } from '@/lib/learningEngine';
import {
  isNotificationSupported,
  requestNotificationPermission,
  showLocalStudyReminder,
} from '@/lib/notifications';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import type {
  CurriculumDiff,
  CurriculumFile,
  ExportPayload,
  GoalMode,
  ThemeMode,
} from '@/types/models';

export function MorePage() {
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const dailyWork = useAppStore((s) => s.dailyWork);
  const weeklyReviews = useAppStore((s) => s.weeklyReviews);
  const archive = useAppStore((s) => s.archive);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const setTheme = useAppStore((s) => s.setTheme);
  const setGoalMode = useAppStore((s) => s.setGoalMode);
  const updateLevelRating = useAppStore((s) => s.updateLevelRating);
  const resetLevelRatings = useAppStore((s) => s.resetLevelRatings);
  const exportBackup = useAppStore((s) => s.exportBackup);
  const importBackup = useAppStore((s) => s.importBackup);
  const importCurriculum = useAppStore((s) => s.importCurriculum);
  const deleteAllData = useAppStore((s) => s.deleteAllData);

  const language = settings.language;
  const t = TRANSLATIONS[language];

  const fileInputRef = useRef<HTMLInputElement>(null);
  const curriculumInputRef = useRef<HTMLInputElement>(null);

  const [reminderStatusMsg, setReminderStatusMsg] = useState<string | null>(
    null,
  );
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<ExportPayload | null>(
    null,
  );

  // Curriculum import state
  const [pendingCurriculum, setPendingCurriculum] = useState<{
    file: CurriculumFile;
    diff: CurriculumDiff;
  } | null>(null);
  const [curriculumMsg, setCurriculumMsg] = useState<string | null>(null);
  const [curriculumErr, setCurriculumErr] = useState<string | null>(null);

  // Two-step delete confirmation
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Read-only Old Journey archive search
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveOnlyNotes, setArchiveOnlyNotes] = useState(false);

  const filteredArchive = useMemo(() => {
    const q = archiveSearch.trim().toLowerCase();
    return archive.filter((item) => {
      if (
        archiveOnlyNotes &&
        !item.explanationNote.trim() &&
        !item.codeLink.trim() &&
        !item.notes.trim() &&
        !item.completedAt
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.id).toLowerCase() === q ||
        item.title.toLowerCase().includes(q) ||
        item.explanationNote.toLowerCase().includes(q) ||
        item.codeLink.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [archive, archiveSearch, archiveOnlyNotes]);

  const handleToggleReminders = async (enabled: boolean) => {
    setReminderStatusMsg(null);
    if (!enabled) {
      await updateSettings({ remindersEnabled: false });
      return;
    }

    if (!isNotificationSupported()) {
      setReminderStatusMsg(t.more.notificationUnsupported);
      await updateSettings({ remindersEnabled: false });
      return;
    }

    const permission = await requestNotificationPermission();
    if (permission === 'granted') {
      await updateSettings({ remindersEnabled: true });
    } else {
      setReminderStatusMsg(t.more.notificationPermissionDenied);
      await updateSettings({ remindersEnabled: false });
    }
  };

  const handleTestReminder = () => {
    const today = toLocalDateString();
    const activeTopic =
      getNextTopicForTrack(topics, 'AI') ?? getNextTopicForTrack(topics, 'SWE');
    const due = getDueReviews(topics, today);
    const ok = showLocalStudyReminder({
      language,
      activeTopic,
      dueReviewsCount: due.dueToday.length,
    });
    if (!ok) {
      setReminderStatusMsg(t.more.notificationPermissionDenied);
    }
  };

  const handleExport = async () => {
    setBackupError(null);
    setBackupMessage(null);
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
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupError(null);
    setBackupMessage(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateExportPayload(parsed);
      setPendingImport(valid);
    } catch {
      setBackupError(t.more.importErrorInvalid);
    }
  };

  const handleConfirmImport = async (mode: 'merge' | 'overwrite') => {
    if (!pendingImport) return;
    const payload = pendingImport;
    setPendingImport(null);
    try {
      await importBackup(payload, mode);
      setBackupMessage(t.more.importSuccess);
    } catch {
      setBackupError(t.more.importErrorInvalid);
    }
  };

  const handleCurriculumFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setCurriculumErr(null);
    setCurriculumMsg(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateCurriculumFile(parsed);
      const diff = computeCurriculumDiff(topics, valid);
      setPendingCurriculum({ file: valid, diff });
    } catch {
      setCurriculumErr(t.more.curriculumImportError);
    }
  };

  const handleApplyCurriculum = async () => {
    if (!pendingCurriculum) return;
    const file = pendingCurriculum.file;
    setPendingCurriculum(null);
    await importCurriculum(file);
    setCurriculumMsg(t.more.curriculumImportSuccess);
  };

  const handleFinalDelete = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    await deleteAllData();
    setDeleteStep(0);
    setDeleteConfirmText('');
    setBackupMessage(t.more.deleteSuccess);
  };

  const sortedDailyHistory = [...dailyWork]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-foreground">{t.more.title}</h1>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>{t.more.preferencesSection}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Language */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-foreground">
              {t.more.language}
            </span>
            <div className="inline-flex rounded-lg border bg-background p-1">
              <button
                type="button"
                onClick={() => void setLanguage('kn')}
                className={cn(
                  'min-h-[44px] rounded-md px-4 text-sm font-medium transition-colors',
                  language === 'kn'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => void setLanguage('en')}
                className={cn(
                  'min-h-[44px] rounded-md px-4 text-sm font-medium transition-colors',
                  language === 'en'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                English
              </button>
            </div>
          </div>

          {/* Theme: Dark (default) | Light | System */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-foreground">{t.more.theme}</span>
            <div className="inline-flex rounded-lg border bg-background p-1">
              {(
                [
                  { key: 'dark' as ThemeMode, label: t.more.darkTheme, icon: Moon },
                  { key: 'light' as ThemeMode, label: t.more.lightTheme, icon: Sun },
                  { key: 'system' as ThemeMode, label: t.more.systemTheme, icon: Monitor },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => void setTheme(opt.key)}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors',
                      settings.theme === opt.key
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Goal Mode: Both | Interview | Job */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-foreground">
              {t.more.goalModeLabel}
            </span>
            <div className="inline-flex rounded-lg border bg-background p-1">
              {(
                [
                  { key: 'both' as GoalMode, label: t.more.goalBoth },
                  { key: 'interview' as GoalMode, label: t.more.goalInterview },
                  { key: 'job' as GoalMode, label: t.more.goalJob },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => void setGoalMode(opt.key)}
                  className={cn(
                    'min-h-[44px] rounded-md px-3 text-sm font-medium transition-colors',
                    settings.goalMode === opt.key
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Start date */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="settings-start-date"
              className="font-medium text-foreground"
            >
              {t.more.startDate}
            </label>
            <Input
              id="settings-start-date"
              type="date"
              value={settings.startDate}
              onChange={(e) =>
                void updateSettings({ startDate: e.target.value })
              }
              className="sm:w-52"
            />
          </div>

          {/* Weekly target */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="settings-weekly-target"
              className="font-medium text-foreground"
            >
              {t.more.weeklyTarget}
            </label>
            <Input
              id="settings-weekly-target"
              type="number"
              min={1}
              max={30}
              value={settings.targetTopicsPerWeek}
              onChange={(e) =>
                void updateSettings({
                  targetTopicsPerWeek: Math.max(
                    1,
                    Math.min(30, Number(e.target.value) || 5),
                  ),
                })
              }
              className="sm:w-32"
            />
          </div>

          {/* Weekly review weekday */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label
              htmlFor="settings-weekly-day"
              className="font-medium text-foreground"
            >
              {t.more.weeklyReviewDay}
            </label>
            <select
              id="settings-weekly-day"
              value={settings.weeklyReviewWeekday}
              onChange={(e) =>
                void updateSettings({
                  weeklyReviewWeekday: Number(e.target.value),
                })
              }
              className="min-h-[44px] rounded-lg border border-input bg-card px-3.5 py-2 text-base text-foreground sm:w-52"
            >
              {t.more.weekdays.map((dayName, idx) => (
                <option key={idx} value={idx}>
                  {dayName}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Editable Level Ratings */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{t.more.ratingsSection}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.more.ratingsSubtitle}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void resetLevelRatings()}
            >
              <RotateCcw className="h-4 w-4" />
              {t.more.resetRatings}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {LEVEL_METADATA.map((meta) => {
            const cur = settings.levelRatings[meta.id] ?? {
              I: meta.defaultI,
              J: meta.defaultJ,
            };
            return (
              <div
                key={meta.id}
                className="flex flex-col gap-2 rounded-lg border bg-background/50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm font-medium text-foreground">
                  {meta.id} · {meta.name}
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span>{t.more.interviewShort}</span>
                    <Input
                      type="number"
                      min={0}
                      max={10}
                      value={cur.I}
                      onChange={(e) =>
                        void updateLevelRating(meta.id, {
                          I: Number(e.target.value),
                          J: cur.J,
                        })
                      }
                      aria-label={`${meta.id} Interview weight`}
                      className="w-16 min-h-[44px] px-2 text-center tabular-nums"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span>{t.more.jobShort}</span>
                    <Input
                      type="number"
                      min={0}
                      max={10}
                      value={cur.J}
                      onChange={(e) =>
                        void updateLevelRating(meta.id, {
                          I: cur.I,
                          J: Number(e.target.value),
                        })
                      }
                      aria-label={`${meta.id} Job weight`}
                      className="w-16 min-h-[44px] px-2 text-center tabular-nums"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Curriculum Import */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.more.curriculumImportSection}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            variant="outline"
            onClick={() => curriculumInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            {t.more.curriculumImportBtn}
          </Button>
          <input
            ref={curriculumInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleCurriculumFileSelect(e)}
            className="sr-only"
            aria-label={t.more.curriculumImportBtn}
          />
          {curriculumMsg && (
            <p className="text-sm text-success" role="status">
              {curriculumMsg}
            </p>
          )}
          {curriculumErr && (
            <p className="text-sm text-warning" role="alert">
              {curriculumErr}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Reminders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-primary" />
            {t.more.remindersSection}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="reminders-switch"
              className="font-medium text-foreground"
            >
              {t.more.remindersToggle}
            </label>
            <Switch
              id="reminders-switch"
              checked={settings.remindersEnabled}
              onCheckedChange={(checked) => void handleToggleReminders(checked)}
            />
          </div>

          {settings.remindersEnabled && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="reminder-time"
                className="text-sm font-medium text-foreground"
              >
                {t.more.reminderTime}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  id="reminder-time"
                  type="time"
                  value={settings.reminderTime}
                  onChange={(e) =>
                    void updateSettings({ reminderTime: e.target.value })
                  }
                  className="w-36"
                />
                <Button variant="outline" size="sm" onClick={handleTestReminder}>
                  {t.more.testReminderButton}
                </Button>
              </div>
            </div>
          )}

          {reminderStatusMsg && (
            <p className="text-sm text-warning" role="alert">
              {reminderStatusMsg}
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            {t.more.reminderLimitation}
          </p>
        </CardContent>
      </Card>

      {/* Backup & Restore */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.more.backupSection}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button variant="outline" onClick={() => void handleExport()}>
              <Download className="h-4 w-4" />
              {t.more.exportJson}
            </Button>

            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              {t.more.importJson}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleFileSelect(e)}
              className="sr-only"
              aria-label={t.more.importJson}
            />
          </div>

          {backupMessage && (
            <p className="text-sm font-medium text-success" role="status">
              {backupMessage}
            </p>
          )}
          {backupError && (
            <p className="text-sm font-medium text-warning" role="alert">
              {backupError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Daily Study History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.more.studyLogSection}</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedDailyHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.common.noData}</p>
          ) : (
            <div className="space-y-2">
              {sortedDailyHistory.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background/60 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-medium text-foreground">
                      {formatReadableDate(d.date, language)}
                    </span>{' '}
                    <span className="text-muted-foreground">· {d.topicId}</span>
                    {d.workNote && (
                      <p className="text-xs text-muted-foreground">
                        {d.workNote}
                      </p>
                    )}
                  </div>
                  <span className="font-mono font-semibold text-foreground tabular-nums">
                    {formatHumanDuration(d.totalSeconds, language)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Saved Weekly Reviews summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.more.weeklyReviewsSection}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyReviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t.weeklyReview.noPastReviews}
            </p>
          ) : (
            <div className="space-y-2.5">
              {weeklyReviews.map((wr) => (
                <div
                  key={wr.id}
                  className="rounded-lg border bg-background/60 p-3.5 text-sm"
                >
                  <div className="flex justify-between gap-2 font-medium text-foreground">
                    <span>
                      {formatMessage(t.weeklyReview.weekOf, {
                        date: formatReadableDate(wr.weekStart, language),
                      })}
                    </span>
                    <span className="tabular-nums">
                      {wr.completedTopics} · {wr.focusMinutes}{' '}
                      {t.common.minutes}
                    </span>
                  </div>
                  {wr.nextWeekGoal && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {wr.nextWeekGoal}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Old Journey (Read-Only Archive) */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Archive className="h-4 w-4 text-primary" />
              {t.archive.sectionTitle}
            </CardTitle>
            <Badge variant="muted">{t.archive.readOnlyBadge}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {t.archive.sectionSubtitle}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {archive.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.archive.empty}</p>
          ) : (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={archiveSearch}
                    onChange={(e) => setArchiveSearch(e.target.value)}
                    placeholder={t.archive.searchPlaceholder}
                    className="pl-9"
                    aria-label={t.archive.searchPlaceholder}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setArchiveOnlyNotes((v) => !v)}
                  aria-pressed={archiveOnlyNotes}
                  className={cn(
                    'min-h-[44px] rounded-lg border px-3 text-sm font-medium transition-colors',
                    archiveOnlyNotes
                      ? 'border-primary bg-primary/12 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t.archive.onlyWithNotes}
                </button>
              </div>

              {filteredArchive.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t.archive.empty}
                </p>
              ) : (
                <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                  {filteredArchive.map((item) => (
                    <div
                      key={String(item.id)}
                      className="space-y-1.5 rounded-lg border bg-background/60 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          #{item.id} · {item.title}
                        </span>
                        <Badge
                          variant={item.completedAt ? 'secondary' : 'muted'}
                        >
                          {item.completedAt
                            ? t.archive.completedLabel
                            : t.archive.inProgressLabel}
                        </Badge>
                      </div>
                      {item.explanationNote.trim() && (
                        <p className="text-xs text-muted-foreground">
                          <strong className="text-foreground">
                            {t.archive.explanationLabel}:
                          </strong>{' '}
                          {item.explanationNote}
                        </p>
                      )}
                      {item.codeLink.trim() && (
                        <p className="break-all text-xs text-muted-foreground">
                          <strong className="text-foreground">
                            {t.archive.codeLabel}:
                          </strong>{' '}
                          {item.codeLink}
                        </p>
                      )}
                      {item.notes.trim() && (
                        <p className="text-xs text-muted-foreground">
                          <strong className="text-foreground">
                            {t.archive.notesLabel}:
                          </strong>{' '}
                          {item.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete All Data */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.more.dangerSection}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setDeleteStep(1)}>
            <Trash2 className="h-4 w-4" />
            {t.more.deleteAllData}
          </Button>
        </CardContent>
      </Card>

      {/* Curriculum Diff Confirmation Dialog */}
      <Dialog
        open={pendingCurriculum !== null}
        onOpenChange={(open) => {
          if (!open) setPendingCurriculum(null);
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.more.curriculumDiffTitle}</DialogTitle>
            <DialogDescription>
              {pendingCurriculum
                ? formatMessage(t.more.curriculumDiffSummary, {
                    added: pendingCurriculum.diff.added.length,
                    renamed: pendingCurriculum.diff.renamed.length,
                    removed: pendingCurriculum.diff.removed.length,
                    unchanged: pendingCurriculum.diff.unchangedCount,
                  })
                : ''}
            </DialogDescription>
          </DialogHeader>
          {pendingCurriculum && (
            <div className="mt-3 max-h-60 space-y-2 overflow-y-auto text-xs">
              {pendingCurriculum.diff.added.map((a) => (
                <div key={a.id} className="rounded bg-success/10 px-2.5 py-1.5">
                  + {a.id}: {a.title}
                </div>
              ))}
              {pendingCurriculum.diff.renamed.map((r) => (
                <div key={r.id} className="rounded bg-primary/10 px-2.5 py-1.5">
                  ~ {r.id}: {r.oldTitle} → {r.newTitle}
                </div>
              ))}
              {pendingCurriculum.diff.removed.map((rem) => (
                <div key={rem.id} className="rounded bg-warning/10 px-2.5 py-1.5">
                  - {rem.id}: {rem.title}
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingCurriculum(null)}>
              {t.common.cancel}
            </Button>
            <Button onClick={() => void handleApplyCurriculum()}>
              {t.more.curriculumApplyBtn}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Import Merge vs Overwrite Dialog */}
      <Dialog
        open={pendingImport !== null}
        onOpenChange={(open) => {
          if (!open) setPendingImport(null);
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          <DialogHeader>
            <DialogTitle>{t.more.importDialogTitle}</DialogTitle>
            <DialogDescription>
              {pendingImport
                ? formatMessage(t.more.importDialogBody, {
                    topics: pendingImport.data.topics.length,
                    sessions: pendingImport.data.studySessions.length,
                  })
                : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-2.5">
            <Button onClick={() => void handleConfirmImport('merge')}>
              {t.more.importMerge}
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleConfirmImport('overwrite')}
            >
              {t.more.importOverwrite}
            </Button>
            <Button variant="ghost" onClick={() => setPendingImport(null)}>
              {t.common.cancel}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Two-step Delete Confirmation Dialog */}
      <Dialog
        open={deleteStep !== 0}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteStep(0);
            setDeleteConfirmText('');
          }
        }}
      >
        <DialogContent closeLabel={t.common.close}>
          {deleteStep === 1 ? (
            <>
              <DialogHeader>
                <DialogTitle>{t.more.deleteStep1Title}</DialogTitle>
                <DialogDescription>{t.more.deleteStep1Body}</DialogDescription>
              </DialogHeader>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDeleteStep(0)}>
                  {t.common.cancel}
                </Button>
                <Button variant="destructive" onClick={() => setDeleteStep(2)}>
                  {t.more.deleteStep1Confirm}
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>{t.more.deleteStep2Title}</DialogTitle>
                <DialogDescription>{t.more.deleteStep2Body}</DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-3">
                <Input
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder={t.more.deleteStep2Placeholder}
                  aria-label={t.more.deleteStep2Body}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDeleteStep(0);
                      setDeleteConfirmText('');
                    }}
                  >
                    {t.common.cancel}
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                    onClick={() => void handleFinalDelete()}
                  >
                    {t.more.deleteStep2Confirm}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
