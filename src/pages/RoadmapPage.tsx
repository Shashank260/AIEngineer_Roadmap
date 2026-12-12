import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  Search,
} from 'lucide-react';
import { TierBadge } from '@/components/TierBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { TRANSLATIONS, formatMessage } from '@/i18n/translations';
import { toLocalDateString } from '@/lib/dateUtils';
import {
  getNextTopicForTrack,
  getTierRank,
  getTopicTier,
  isTopicComplete,
} from '@/lib/learningEngine';
import { cn } from '@/lib/utils';
import {
  useAppStore,
  type RoadmapFilter,
  type RoadmapSort,
} from '@/store/useAppStore';
import type { Track } from '@/types/models';

export function RoadmapPage() {
  const navigate = useNavigate();
  const settings = useAppStore((s) => s.settings);
  const topics = useAppStore((s) => s.topics);
  const modules = useAppStore((s) => s.modules);
  const uiState = useAppStore((s) => s.uiState);
  const setRoadmapTrack = useAppStore((s) => s.setRoadmapTrack);
  const setRoadmapFilter = useAppStore((s) => s.setRoadmapFilter);
  const setRoadmapSort = useAppStore((s) => s.setRoadmapSort);
  const setRoadmapSearch = useAppStore((s) => s.setRoadmapSearch);
  const toggleModuleExpanded = useAppStore((s) => s.toggleModuleExpanded);
  const setRoadmapScrollY = useAppStore((s) => s.setRoadmapScrollY);
  const setSelectedTopicId = useAppStore((s) => s.setSelectedTopicId);
  const updateModuleMilestone = useAppStore((s) => s.updateModuleMilestone);

  const language = settings.language;
  const t = TRANSLATIONS[language];
  const todayDate = toLocalDateString();

  const searchRef = useRef<HTMLInputElement>(null);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(
    null,
  );
  const [milestoneDraft, setMilestoneDraft] = useState('');
  const [keyboardHintsOpen, setKeyboardHintsOpen] = useState(false);

  // Restore scroll position
  useEffect(() => {
    if (uiState.roadmapScrollY > 0) {
      window.scrollTo({ top: uiState.roadmapScrollY, behavior: 'auto' });
    }
    const handleScroll = () => {
      setRoadmapScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [setRoadmapScrollY]);

  const activeTrack: Track = uiState.roadmapTrack;
  const nextTopicInTrack = useMemo(
    () => getNextTopicForTrack(topics, activeTrack),
    [topics, activeTrack],
  );

  const filterOptions: { key: RoadmapFilter; label: string }[] = [
    { key: 'all', label: t.roadmap.filters.all },
    { key: 'incomplete', label: t.roadmap.filters.incomplete },
    { key: 'completed', label: t.roadmap.filters.completed },
    { key: 'reviews_due', label: t.roadmap.filters.reviewsDue },
    { key: 'essential', label: t.roadmap.filters.essential },
    { key: 'fresher_core', label: t.roadmap.filters.fresherCore },
  ];

  const searchQuery = uiState.roadmapSearch.trim().toLowerCase();

  const trackModules = useMemo(() => {
    return modules
      .filter((m) => m.track === activeTrack)
      .map((mod) => {
        const allInMod = topics
          .filter((tp) => tp.moduleId === mod.id)
          .sort((a, b) => a.order - b.order);
        const completedInMod = allInMod.filter(isTopicComplete).length;

        const filtered = allInMod.filter((tp) => {
          const done = isTopicComplete(tp);
          const due =
            done &&
            tp.nextReviewDate !== null &&
            tp.nextReviewDate <= todayDate;
          const { tier } = getTopicTier(
            tp,
            settings.levelRatings,
            settings.goalMode,
          );

          if (uiState.roadmapFilter === 'incomplete' && done) return false;
          if (uiState.roadmapFilter === 'completed' && !done) return false;
          if (uiState.roadmapFilter === 'reviews_due' && !due) return false;
          if (uiState.roadmapFilter === 'essential' && tier !== 'essential')
            return false;
          if (
            uiState.roadmapFilter === 'fresher_core' &&
            (tier !== 'essential' || tp.optional)
          ) {
            return false;
          }

          if (searchQuery.length > 0) {
            const matchId = tp.id.toLowerCase().includes(searchQuery);
            const matchTitle = tp.title.toLowerCase().includes(searchQuery);
            if (!matchId && !matchTitle) return false;
          }
          return true;
        });

        const sorted =
          uiState.roadmapSort === 'importance'
            ? [...filtered].sort((a, b) => {
                const ta = getTopicTier(
                  a,
                  settings.levelRatings,
                  settings.goalMode,
                );
                const tb = getTopicTier(
                  b,
                  settings.levelRatings,
                  settings.goalMode,
                );
                const rankDiff = getTierRank(tb.tier) - getTierRank(ta.tier);
                if (rankDiff !== 0) return rankDiff;
                const valDiff = tb.value - ta.value;
                if (valDiff !== 0) return valDiff;
                return a.order - b.order;
              })
            : filtered;

        return {
          mod,
          allInMod,
          visibleTopics: sorted,
          completedInMod,
        };
      });
  }, [
    modules,
    topics,
    activeTrack,
    uiState.roadmapFilter,
    uiState.roadmapSort,
    searchQuery,
    todayDate,
    settings.levelRatings,
    settings.goalMode,
  ]);

  const hasActiveSearchOrFilter =
    searchQuery.length > 0 || uiState.roadmapFilter !== 'all';

  const visibleFlatTopicIds = useMemo(() => {
    const ids: string[] = [];
    for (const group of trackModules) {
      const isExpanded =
        hasActiveSearchOrFilter ||
        uiState.expandedModules.includes(group.mod.id);
      if (!isExpanded) continue;
      for (const tp of group.visibleTopics) {
        ids.push(tp.id);
      }
    }
    return ids;
  }, [trackModules, hasActiveSearchOrFilter, uiState.expandedModules]);

  const highlightedTopicId = uiState.selectedTopicId ?? nextTopicInTrack?.id ?? null;

  // Laptop keyboard navigation: "/", "j", "k", Enter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (visibleFlatTopicIds.length === 0) return;

      if (e.key === 'j' || e.key === 'k') {
        e.preventDefault();
        const curIdx = highlightedTopicId
          ? visibleFlatTopicIds.indexOf(highlightedTopicId)
          : -1;
        const delta = e.key === 'j' ? 1 : -1;
        const nextIdx =
          curIdx === -1
            ? 0
            : Math.max(
                0,
                Math.min(visibleFlatTopicIds.length - 1, curIdx + delta),
              );
        setSelectedTopicId(visibleFlatTopicIds[nextIdx]);
        return;
      }

      if (e.key === 'Enter' && highlightedTopicId) {
        navigate(`/topic/${highlightedTopicId}`);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visibleFlatTopicIds, highlightedTopicId, setSelectedTopicId, navigate]);

  const totalVisible = trackModules.reduce(
    (sum, g) => sum + g.visibleTopics.length,
    0,
  );

  const handleTrackSwitch = (track: Track) => {
    setRoadmapTrack(track);
    const nextForTrack = getNextTopicForTrack(topics, track);
    if (nextForTrack) {
      setSelectedTopicId(nextForTrack.id);
      if (!uiState.expandedModules.includes(nextForTrack.moduleId)) {
        toggleModuleExpanded(nextForTrack.moduleId, true);
      }
    }
  };

  const handleRowClick = (topicId: string) => {
    setSelectedTopicId(topicId);
    navigate(`/topic/${topicId}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-foreground">
          {t.roadmap.title}
        </h1>
        <button
          type="button"
          onClick={() => setKeyboardHintsOpen((v) => !v)}
          aria-label={t.roadmap.keyboardHintsTitle}
          className="hidden md:inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {keyboardHintsOpen && (
        <p className="text-xs text-muted-foreground">
          {t.roadmap.keyboardHintsTitle}: {t.roadmap.keyboardHintsBody}
        </p>
      )}

      {/* Track Tabs: AI / SWE / PRJ */}
      <div
        role="tablist"
        aria-label="Tracks"
        className="grid grid-cols-3 rounded-xl border bg-card p-1"
      >
        {(['AI', 'SWE', 'PRJ'] as Track[]).map((track) => {
          const trackTopics = topics.filter((tp) => tp.track === track);
          const done = trackTopics.filter(isTopicComplete).length;
          const active = activeTrack === track;
          return (
            <button
              key={track}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTrackSwitch(track)}
              className={cn(
                'min-h-[44px] rounded-lg px-3 py-2 text-sm font-medium transition-colors tabular-nums',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {track} ({done}/{trackTopics.length})
            </button>
          );
        })}
      </div>

      {activeTrack === 'PRJ' && (
        <p className="text-sm text-muted-foreground">{t.roadmap.prjNote}</p>
      )}

      {/* Search, Sort & Filter Chips */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              type="search"
              value={uiState.roadmapSearch}
              onChange={(e) => setRoadmapSearch(e.target.value)}
              placeholder={t.roadmap.searchPlaceholder}
              className="pl-10"
              aria-label={t.roadmap.searchPlaceholder}
            />
          </div>

          <select
            aria-label={t.roadmap.sortLabel}
            value={uiState.roadmapSort}
            onChange={(e) => setRoadmapSort(e.target.value as RoadmapSort)}
            className="min-h-[44px] rounded-lg border border-input bg-card px-3 text-sm text-foreground"
          >
            <option value="order">{t.roadmap.sortOrder}</option>
            <option value="importance">{t.roadmap.sortImportance}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filters">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setRoadmapFilter(opt.key)}
              aria-pressed={uiState.roadmapFilter === opt.key}
              className={cn(
                'min-h-[44px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                uiState.roadmapFilter === opt.key
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-accent',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {totalVisible === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t.roadmap.noMatchingTopics}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setRoadmapSearch('');
                setRoadmapFilter('all');
              }}
            >
              {t.roadmap.clearFilters}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Module Accordions & Topic Rows */}
      <div className="space-y-3">
        {trackModules.map(
          ({ mod, allInMod, visibleTopics, completedInMod }) => {
            if (hasActiveSearchOrFilter && visibleTopics.length === 0) {
              return null;
            }

            const isExpanded =
              hasActiveSearchOrFilter ||
              uiState.expandedModules.includes(mod.id);
            const pct =
              allInMod.length > 0
                ? (completedInMod / allInMod.length) * 100
                : 0;

            return (
              <Card
                key={mod.id}
                className="overflow-hidden border-l-4"
                style={{ borderLeftColor: mod.accentColor }}
              >
                <button
                  type="button"
                  onClick={() => toggleModuleExpanded(mod.id)}
                  aria-expanded={isExpanded}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent/40 sm:px-5"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-semibold text-foreground">
                        {language === 'kn' ? mod.nameKn : mod.nameEn}
                      </span>
                      <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                        {formatMessage(t.roadmap.completedCount, {
                          done: completedInMod,
                          total: allInMod.length,
                        })}
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      indicatorColor={mod.accentColor}
                      className="h-1.5"
                    />
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="divide-y border-t">
                    {visibleTopics.map((topic) => {
                      const complete = isTopicComplete(topic);
                      const isNext = nextTopicInTrack?.id === topic.id;
                      const isHighlighted = highlightedTopicId === topic.id;
                      const isReviewDue =
                        complete &&
                        topic.nextReviewDate !== null &&
                        topic.nextReviewDate <= todayDate;
                      const { tier } = getTopicTier(
                        topic,
                        settings.levelRatings,
                        settings.goalMode,
                      );

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => handleRowClick(topic.id)}
                          className={cn(
                            'flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40 sm:px-5',
                            isNext && 'bg-accent/20',
                            isHighlighted && !isNext && 'bg-accent/15',
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span
                              className={cn(
                                'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold tabular-nums',
                                complete
                                  ? 'bg-muted text-muted-foreground'
                                  : isNext
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted/70 text-foreground',
                              )}
                            >
                              {complete ? (
                                <CheckCircle2 className="h-4 w-4 text-success" />
                              ) : (
                                topic.id
                              )}
                            </span>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <TierBadge tier={tier} />
                                {isNext && <Badge>{t.roadmap.nextBadge}</Badge>}
                                {topic.optional && (
                                  <Badge variant="muted">
                                    {t.roadmap.optionalBadge}
                                  </Badge>
                                )}
                                {isReviewDue && (
                                  <Badge variant="secondary">
                                    {t.roadmap.reviewDueBadge}
                                  </Badge>
                                )}
                              </div>

                              <p
                                className={cn(
                                  'line-clamp-2 text-base font-medium leading-snug',
                                  complete
                                    ? 'text-muted-foreground'
                                    : 'text-foreground',
                                )}
                              >
                                {topic.title}
                              </p>

                              {/* 3 checkpoint dots */}
                              <div className="flex items-center gap-1.5 pt-0.5">
                                <span
                                  className={cn(
                                    'h-2 w-2 rounded-full',
                                    topic.learned ? 'bg-primary' : 'bg-border',
                                  )}
                                />
                                <span
                                  className={cn(
                                    'h-2 w-2 rounded-full',
                                    topic.explained &&
                                      topic.explanationNote.trim()
                                      ? 'bg-primary'
                                      : 'bg-border',
                                  )}
                                />
                                <span
                                  className={cn(
                                    'h-2 w-2 rounded-full',
                                    topic.proven && topic.proofLink.trim()
                                      ? 'bg-primary'
                                      : 'bg-border',
                                  )}
                                />
                              </div>
                            </div>
                          </div>

                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                      );
                    })}

                    {/* Editable Module Milestone */}
                    <div className="bg-background/50 px-4 py-3 sm:px-5">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={mod.milestoneDone}
                          onClick={() =>
                            void updateModuleMilestone(mod.id, {
                              milestoneDone: !mod.milestoneDone,
                            })
                          }
                          className="flex min-h-[44px] flex-1 items-start gap-2.5 text-left"
                        >
                          <span
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2',
                              mod.milestoneDone
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-input bg-card',
                            )}
                          >
                            {mod.milestoneDone && (
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            <span className="block font-semibold">
                              {t.roadmap.milestoneHeading}
                            </span>
                            <span
                              className={cn(mod.milestoneDone && 'line-through')}
                            >
                              {mod.milestoneText}
                            </span>
                          </span>
                        </button>

                        {editingMilestoneId !== mod.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingMilestoneId(mod.id);
                              setMilestoneDraft(mod.milestoneText);
                            }}
                          >
                            {t.common.edit}
                          </Button>
                        )}
                      </div>

                      {editingMilestoneId === mod.id && (
                        <div className="mt-2 space-y-2">
                          <Textarea
                            value={milestoneDraft}
                            onChange={(e) => setMilestoneDraft(e.target.value)}
                            placeholder={t.roadmap.milestonePlaceholder}
                            className="min-h-[72px]"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingMilestoneId(null)}
                            >
                              {t.common.cancel}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                const trimmed = milestoneDraft.trim();
                                if (trimmed) {
                                  void updateModuleMilestone(mod.id, {
                                    milestoneText: trimmed,
                                  });
                                }
                                setEditingMilestoneId(null);
                              }}
                            >
                              {t.roadmap.milestoneSave}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          },
        )}
      </div>
    </div>
  );
}
