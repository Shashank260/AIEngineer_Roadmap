import { create } from 'zustand';
import { createDefaultLevelRatings } from '@/data/curriculum';
import {
  applyCurriculumImport,
  createDefaultSettings,
  db,
  ensureDatabaseInitialized,
  exportDatabasePayload,
  importDatabasePayload,
  resetDatabase,
  type LearningJourneyDB,
} from '@/db/database';
import { toLocalDateString } from '@/lib/dateUtils';
import {
  applyReviewChoice,
  computeCompletionSchedule,
  computeElapsedMs,
  computeKnownAlreadySchedule,
  getNextTopicForTrack,
  isTopicComplete,
  validateCheckpointToggle,
} from '@/lib/learningEngine';
import type {
  ActiveTimerState,
  ArchivedTopic,
  DailyWork,
  DifficultyLevel,
  ExportPayload,
  GoalMode,
  Language,
  LevelId,
  LevelRating,
  Module,
  ReviewChoice,
  Settings,
  StudySession,
  ThemeMode,
  Topic,
  Track,
  WeeklyReview,
} from '@/types/models';

export type RoadmapFilter =
  | 'all'
  | 'incomplete'
  | 'completed'
  | 'reviews_due'
  | 'essential'
  | 'fresher_core';

export type RoadmapSort = 'order' | 'importance';

interface PersistedUIState {
  roadmapTrack: Track;
  roadmapFilter: RoadmapFilter;
  roadmapSort: RoadmapSort;
  roadmapSearch: string;
  expandedModules: string[];
  roadmapScrollY: number;
  selectedTopicId: string | null;
  sidebarOpen: boolean;
}

const UI_STATE_KEY = 'ai-kalika-ui-state-v2';
const TAB_ALIVE_KEY = 'ai-kalika-tab-alive';
const THEME_CACHE_KEY = 'ai-kalika-theme';
const LANG_CACHE_KEY = 'ai-kalika-lang';

function loadUIState(): PersistedUIState {
  try {
    const raw = localStorage.getItem(UI_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedUIState>;
      return {
        roadmapTrack:
          parsed.roadmapTrack === 'AI' ||
          parsed.roadmapTrack === 'SWE' ||
          parsed.roadmapTrack === 'PRJ'
            ? parsed.roadmapTrack
            : 'AI',
        roadmapFilter: parsed.roadmapFilter ?? 'all',
        roadmapSort: parsed.roadmapSort === 'importance' ? 'importance' : 'order',
        roadmapSearch: parsed.roadmapSearch ?? '',
        expandedModules: Array.isArray(parsed.expandedModules)
          ? parsed.expandedModules.map(String)
          : [],
        roadmapScrollY:
          typeof parsed.roadmapScrollY === 'number' ? parsed.roadmapScrollY : 0,
        selectedTopicId:
          typeof parsed.selectedTopicId === 'string'
            ? parsed.selectedTopicId
            : null,
        sidebarOpen:
          typeof parsed.sidebarOpen === 'boolean' ? parsed.sidebarOpen : true,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    roadmapTrack: 'AI',
    roadmapFilter: 'all',
    roadmapSort: 'order',
    roadmapSearch: '',
    expandedModules: [],
    roadmapScrollY: 0,
    selectedTopicId: null,
    sidebarOpen: true,
  };
}

function saveUIState(state: PersistedUIState): void {
  try {
    localStorage.setItem(UI_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function resolveIsDark(theme: ThemeMode): boolean {
  if (theme === 'light') return false;
  if (theme === 'dark') return true;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return true;
}

export function applyDocumentPreferences(
  language: Language,
  theme: ThemeMode,
): void {
  const isDark = resolveIsDark(theme);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0E1116' : '#F5F6FA');
    }
  }
  try {
    localStorage.setItem(THEME_CACHE_KEY, theme);
    localStorage.setItem(LANG_CACHE_KEY, language);
  } catch {
    // ignore
  }
}

interface AppStoreState {
  initialized: boolean;
  loading: boolean;
  topics: Topic[];
  modules: Module[];
  settings: Settings;
  studySessions: StudySession[];
  dailyWork: DailyWork[];
  weeklyReviews: WeeklyReview[];
  archive: ArchivedTopic[];
  activeTimer: ActiveTimerState | null;
  pendingRecoveryTimer: ActiveTimerState | null;
  uiState: PersistedUIState;

  initialize: (database?: LearningJourneyDB) => Promise<void>;
  refreshAll: (database?: LearningJourneyDB) => Promise<void>;

  completeOnboarding: (
    params: {
      startDate: string;
      targetTopicsPerWeek: number;
      language: Language;
    },
    database?: LearningJourneyDB,
  ) => Promise<void>;

  updateSettings: (
    patch: Partial<Omit<Settings, 'id'>>,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  setLanguage: (language: Language, database?: LearningJourneyDB) => Promise<void>;
  setTheme: (theme: ThemeMode, database?: LearningJourneyDB) => Promise<void>;
  setGoalMode: (goalMode: GoalMode, database?: LearningJourneyDB) => Promise<void>;
  updateLevelRating: (
    level: LevelId,
    rating: LevelRating,
    database?: LearningJourneyDB,
  ) => Promise<void>;
  resetLevelRatings: (database?: LearningJourneyDB) => Promise<void>;

  updateTopicText: (
    topicId: string,
    patch: Partial<Pick<Topic, 'explanationNote' | 'proofLink' | 'notes'>>,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  toggleCheckpoint: (
    topicId: string,
    checkpoint: 'learned' | 'explained' | 'proven',
    nextChecked: boolean,
    difficulty?: DifficultyLevel,
    database?: LearningJourneyDB,
  ) => Promise<{
    ok: boolean;
    errorKey?: 'explainedRequiredError' | 'proofRequiredError';
    needsDifficulty?: boolean;
    completedNow?: boolean;
  }>;

  markKnownAlready: (
    topicId: string,
    database?: LearningJourneyDB,
  ) => Promise<{
    ok: boolean;
    errorKey?: 'explainedRequiredError' | 'proofRequiredError';
  }>;

  incrementTopicDaysSpent: (
    topicId: string,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  updateModuleMilestone: (
    moduleId: string,
    patch: Partial<Pick<Module, 'milestoneText' | 'milestoneDone'>>,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  // Timer actions
  startTimer: (
    topicId: string,
    database?: LearningJourneyDB,
  ) => Promise<{ ok: boolean; existingTopicId?: string }>;
  pauseTimer: (database?: LearningJourneyDB) => Promise<void>;
  resumeTimer: (database?: LearningJourneyDB) => Promise<void>;
  heartbeatTimer: (database?: LearningJourneyDB) => Promise<void>;
  stopTimer: (atEpochMs?: number, database?: LearningJourneyDB) => Promise<void>;
  submitTimerSession: (
    workNote: string,
    database?: LearningJourneyDB,
  ) => Promise<{ ok: boolean; errorKey?: 'alreadySubmitted' | 'sessionTooShort' }>;
  discardTimerSession: (database?: LearningJourneyDB) => Promise<void>;
  resolvePendingRecovery: (
    action: 'resume' | 'end_at_last_active',
    database?: LearningJourneyDB,
  ) => Promise<void>;
  updateDailyWorkNote: (
    dailyWorkId: string,
    workNote: string,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  // Reviews
  submitTopicReview: (
    topicId: string,
    choice: ReviewChoice,
    database?: LearningJourneyDB,
  ) => Promise<void>;
  saveWeeklyReview: (
    review: Omit<WeeklyReview, 'id' | 'savedAt'>,
    database?: LearningJourneyDB,
  ) => Promise<void>;

  // Backup, Curriculum Import, Archive & Reset
  exportBackup: (database?: LearningJourneyDB) => Promise<ExportPayload>;
  importBackup: (
    payload: ExportPayload,
    mode: 'overwrite' | 'merge',
    database?: LearningJourneyDB,
  ) => Promise<void>;
  importCurriculum: (
    incomingRaw: unknown,
    database?: LearningJourneyDB,
  ) => Promise<void>;
  deleteAllData: (database?: LearningJourneyDB) => Promise<void>;
  dismissLegacyMigrationBanner: (database?: LearningJourneyDB) => Promise<void>;
  copyFromArchivedTopic: (
    targetTopicId: string,
    archivedTopicId: string | number,
    database?: LearningJourneyDB,
  ) => Promise<boolean>;

  // UI persistence
  setRoadmapTrack: (track: Track) => void;
  setRoadmapFilter: (filter: RoadmapFilter) => void;
  setRoadmapSort: (sort: RoadmapSort) => void;
  setRoadmapSearch: (search: string) => void;
  toggleModuleExpanded: (moduleId: string, expanded?: boolean) => void;
  setRoadmapScrollY: (scrollY: number) => void;
  setSelectedTopicId: (topicId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
}

async function readSnapshot(database: LearningJourneyDB) {
  const [
    topics,
    modules,
    settings,
    studySessions,
    dailyWork,
    weeklyReviews,
    archive,
    activeTimer,
  ] = await Promise.all([
    database.topics.toArray(),
    database.modules.toArray(),
    database.settings.get('default'),
    database.studySessions.toArray(),
    database.dailyWork.toArray(),
    database.weeklyReviews.orderBy('savedAt').reverse().toArray(),
    database.archive.toArray(),
    database.timerState.get('active'),
  ]);

  const sortedTopics = [...topics].sort((a, b) => a.order - b.order);

  return {
    topics: sortedTopics,
    modules,
    settings: {
      ...createDefaultSettings(),
      ...(settings ?? {}),
      levelRatings: settings?.levelRatings ?? createDefaultLevelRatings(),
    },
    studySessions,
    dailyWork,
    weeklyReviews,
    archive,
    activeTimer: activeTimer ?? null,
  };
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  initialized: false,
  loading: true,
  topics: [],
  modules: [],
  settings: createDefaultSettings(),
  studySessions: [],
  dailyWork: [],
  weeklyReviews: [],
  archive: [],
  activeTimer: null,
  pendingRecoveryTimer: null,
  uiState: loadUIState(),

  initialize: async (database = db) => {
    set({ loading: true });
    await ensureDatabaseInitialized(database);
    const snap = await readSnapshot(database);

    // Request persistent storage on first launch / initialization
    if (
      typeof navigator !== 'undefined' &&
      navigator.storage &&
      typeof navigator.storage.persist === 'function'
    ) {
      void navigator.storage.persist().catch(() => {});
    }

    let isSameTabRefresh = false;
    try {
      isSameTabRefresh = sessionStorage.getItem(TAB_ALIVE_KEY) === '1';
      sessionStorage.setItem(TAB_ALIVE_KEY, '1');
    } catch {
      isSameTabRefresh = false;
    }

    let pendingRecoveryTimer: ActiveTimerState | null = null;
    if (
      snap.activeTimer &&
      !isSameTabRefresh &&
      (snap.activeTimer.status === 'running' ||
        snap.activeTimer.status === 'paused')
    ) {
      pendingRecoveryTimer = snap.activeTimer;
    }

    const currentUI = { ...get().uiState };
    if (currentUI.expandedModules.length === 0) {
      const nextModules: string[] = [];
      for (const tr of ['AI', 'SWE', 'PRJ'] as Track[]) {
        const nextTopic = getNextTopicForTrack(snap.topics, tr);
        if (nextTopic && !nextModules.includes(nextTopic.moduleId)) {
          nextModules.push(nextTopic.moduleId);
        }
      }
      if (nextModules.length > 0) {
        currentUI.expandedModules = nextModules;
      }
    }
    if (!currentUI.selectedTopicId) {
      const nextTopic = getNextTopicForTrack(snap.topics, currentUI.roadmapTrack);
      if (nextTopic) {
        currentUI.selectedTopicId = nextTopic.id;
      }
    }
    saveUIState(currentUI);

    applyDocumentPreferences(snap.settings.language, snap.settings.theme);

    set({
      initialized: true,
      loading: false,
      topics: snap.topics,
      modules: snap.modules,
      settings: snap.settings,
      studySessions: snap.studySessions,
      dailyWork: snap.dailyWork,
      weeklyReviews: snap.weeklyReviews,
      archive: snap.archive,
      activeTimer: snap.activeTimer,
      pendingRecoveryTimer,
      uiState: currentUI,
    });
  },

  refreshAll: async (database = db) => {
    const snap = await readSnapshot(database);
    applyDocumentPreferences(snap.settings.language, snap.settings.theme);
    set({
      topics: snap.topics,
      modules: snap.modules,
      settings: snap.settings,
      studySessions: snap.studySessions,
      dailyWork: snap.dailyWork,
      weeklyReviews: snap.weeklyReviews,
      archive: snap.archive,
      activeTimer: snap.activeTimer,
    });
  },

  completeOnboarding: async (params, database = db) => {
    const current = get().settings;
    const nextSettings: Settings = {
      ...current,
      startDate: params.startDate,
      targetTopicsPerWeek: Math.max(
        1,
        Math.min(30, Math.round(params.targetTopicsPerWeek)),
      ),
      language: params.language,
      onboardingCompleted: true,
    };
    await database.settings.put(nextSettings);
    applyDocumentPreferences(nextSettings.language, nextSettings.theme);
    set({ settings: nextSettings });
  },

  updateSettings: async (patch, database = db) => {
    const current = get().settings;
    const nextSettings: Settings = {
      ...current,
      ...patch,
      id: 'default',
    };
    await database.settings.put(nextSettings);
    applyDocumentPreferences(nextSettings.language, nextSettings.theme);
    set({ settings: nextSettings });
  },

  setLanguage: async (language, database = db) => {
    await get().updateSettings({ language }, database);
  },

  setTheme: async (theme, database = db) => {
    await get().updateSettings({ theme }, database);
  },

  setGoalMode: async (goalMode, database = db) => {
    await get().updateSettings({ goalMode }, database);
  },

  updateLevelRating: async (level, rating, database = db) => {
    const cur = get().settings.levelRatings;
    const clamp = (n: number) => Math.max(0, Math.min(10, Math.round(n)));
    await get().updateSettings(
      {
        levelRatings: {
          ...cur,
          [level]: { I: clamp(rating.I), J: clamp(rating.J) },
        },
      },
      database,
    );
  },

  resetLevelRatings: async (database = db) => {
    await get().updateSettings(
      { levelRatings: createDefaultLevelRatings() },
      database,
    );
  },

  updateTopicText: async (topicId, patch, database = db) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return;

    const updated: Topic = {
      ...topic,
      ...patch,
    };

    if (updated.explained && updated.explanationNote.trim().length === 0) {
      updated.explained = false;
    }
    if (updated.proven && updated.proofLink.trim().length === 0) {
      updated.proven = false;
    }
    if (!isTopicComplete(updated)) {
      updated.completedAt = null;
      updated.nextReviewDate = null;
      updated.difficultyAtCompletion = null;
      updated.knownAlready = false;
    }

    set({
      topics: get().topics.map((t) => (t.id === topicId ? updated : t)),
    });
    await database.topics.put(updated);
  },

  toggleCheckpoint: async (
    topicId,
    checkpoint,
    nextChecked,
    difficulty,
    database = db,
  ) => {
    const topics = get().topics;
    const topic = topics.find((t) => t.id === topicId);
    if (!topic) return { ok: false };

    const errorKey = validateCheckpointToggle(topic, checkpoint, nextChecked);
    if (errorKey) {
      return { ok: false, errorKey };
    }

    const candidate: Topic = {
      ...topic,
      [checkpoint]: nextChecked,
    };

    const wouldBeComplete = isTopicComplete(candidate);

    if (wouldBeComplete && !isTopicComplete(topic)) {
      if (!difficulty) {
        return { ok: false, needsDifficulty: true };
      }

      const todayStr = toLocalDateString();
      const { reviewStage, nextReviewDate } = computeCompletionSchedule(
        difficulty,
        todayStr,
      );

      candidate.completedAt = new Date().toISOString();
      candidate.difficultyAtCompletion = difficulty;
      candidate.reviewStage = reviewStage;
      candidate.nextReviewDate = nextReviewDate;
      candidate.knownAlready = false;

      set({
        topics: get().topics.map((t) => (t.id === topicId ? candidate : t)),
      });
      await database.topics.put(candidate);
      return { ok: true, completedNow: true };
    }

    if (!wouldBeComplete) {
      candidate.completedAt = null;
      candidate.difficultyAtCompletion = null;
      candidate.nextReviewDate = null;
      candidate.reviewStage = 0;
      candidate.knownAlready = false;
    }

    set({
      topics: get().topics.map((t) => (t.id === topicId ? candidate : t)),
    });
    await database.topics.put(candidate);
    return { ok: true, completedNow: false };
  },

  markKnownAlready: async (topicId, database = db) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return { ok: false };

    if (topic.explanationNote.trim().length === 0) {
      return { ok: false, errorKey: 'explainedRequiredError' as const };
    }
    if (topic.proofLink.trim().length === 0) {
      return { ok: false, errorKey: 'proofRequiredError' as const };
    }

    const todayStr = toLocalDateString();
    const { reviewStage, nextReviewDate } = computeKnownAlreadySchedule(todayStr);

    const updated: Topic = {
      ...topic,
      learned: true,
      explained: true,
      proven: true,
      knownAlready: true,
      completedAt: new Date().toISOString(),
      difficultyAtCompletion: 1,
      reviewStage,
      nextReviewDate,
    };

    set({
      topics: get().topics.map((t) => (t.id === topicId ? updated : t)),
    });
    await database.topics.put(updated);
    return { ok: true };
  },

  incrementTopicDaysSpent: async (topicId, database = db) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return;
    const updated: Topic = {
      ...topic,
      daysSpent: topic.daysSpent + 1,
    };
    set({
      topics: get().topics.map((t) => (t.id === topicId ? updated : t)),
    });
    await database.topics.put(updated);
  },

  updateModuleMilestone: async (moduleId, patch, database = db) => {
    const mod = get().modules.find((m) => m.id === moduleId);
    if (!mod) return;
    const updated: Module = { ...mod, ...patch };
    await database.modules.put(updated);
    set({
      modules: get().modules.map((m) => (m.id === moduleId ? updated : m)),
    });
  },

  startTimer: async (topicId, database = db) => {
    const existing = await database.timerState.get('active');
    if (existing) {
      set({ activeTimer: existing });
      return { ok: false, existingTopicId: existing.topicId };
    }

    const now = Date.now();
    const timer: ActiveTimerState = {
      id: 'active',
      sessionId: generateId(),
      topicId,
      startedAt: now,
      pausedAt: null,
      totalPausedMs: 0,
      lastActiveAt: now,
      endedAt: null,
      studyDate: toLocalDateString(new Date(now)),
      status: 'running',
      submitted: false,
    };

    await database.timerState.put(timer);
    set({ activeTimer: timer, pendingRecoveryTimer: null });
    return { ok: true };
  },

  pauseTimer: async (database = db) => {
    const timer = get().activeTimer;
    if (!timer || timer.status !== 'running') return;
    const now = Date.now();
    const updated: ActiveTimerState = {
      ...timer,
      status: 'paused',
      pausedAt: now,
      lastActiveAt: now,
    };
    await database.timerState.put(updated);
    set({ activeTimer: updated });
  },

  resumeTimer: async (database = db) => {
    const timer = get().activeTimer;
    if (!timer || timer.status !== 'paused') return;
    const now = Date.now();
    const pauseDelta = Math.max(0, now - (timer.pausedAt ?? now));
    const updated: ActiveTimerState = {
      ...timer,
      status: 'running',
      pausedAt: null,
      totalPausedMs: timer.totalPausedMs + pauseDelta,
      lastActiveAt: now,
    };
    await database.timerState.put(updated);
    set({ activeTimer: updated, pendingRecoveryTimer: null });
  },

  heartbeatTimer: async (database = db) => {
    const timer = get().activeTimer;
    if (!timer || timer.status !== 'running') return;
    const now = Date.now();
    const updated: ActiveTimerState = {
      ...timer,
      lastActiveAt: now,
    };
    await database.timerState.put(updated);
    set({ activeTimer: updated });
  },

  stopTimer: async (atEpochMs, database = db) => {
    const timer = get().activeTimer;
    if (!timer || timer.status === 'stopped_unsubmitted') return;
    const now = atEpochMs ?? Date.now();
    const endPoint = timer.status === 'paused' ? (timer.pausedAt ?? now) : now;
    const updated: ActiveTimerState = {
      ...timer,
      status: 'stopped_unsubmitted',
      endedAt: Math.max(timer.startedAt, endPoint),
      lastActiveAt: Math.max(timer.startedAt, endPoint),
    };
    await database.timerState.put(updated);
    set({ activeTimer: updated, pendingRecoveryTimer: null });
  },

  submitTimerSession: async (workNote, database = db) => {
    const result = await database.transaction(
      'rw',
      [
        database.timerState,
        database.studySessions,
        database.dailyWork,
        database.topics,
      ],
      async () => {
        const timer = await database.timerState.get('active');
        if (!timer || timer.status !== 'stopped_unsubmitted' || timer.submitted) {
          return { ok: false as const, errorKey: 'alreadySubmitted' as const };
        }

        const existingSession = await database.studySessions.get(timer.sessionId);
        if (existingSession) {
          await database.timerState.delete('active');
          return { ok: false as const, errorKey: 'alreadySubmitted' as const };
        }

        const endMs = timer.endedAt ?? Date.now();
        const elapsedMs = computeElapsedMs(timer, endMs);
        const durationSeconds = Math.round(elapsedMs / 1000);
        if (durationSeconds < 1) {
          return { ok: false as const, errorKey: 'sessionTooShort' as const };
        }

        const studyDate = toLocalDateString(new Date(endMs));
        const session: StudySession = {
          id: timer.sessionId,
          topicId: timer.topicId,
          startedAt: timer.startedAt,
          endedAt: endMs,
          durationSeconds,
          studyDate,
          submitted: true,
        };
        await database.studySessions.put(session);

        const dailyId = `${studyDate}_${timer.topicId}`;
        const existingDaily = await database.dailyWork.get(dailyId);
        const trimmedNote = workNote.trim();

        if (existingDaily) {
          const sessionIds = existingDaily.sessionIds.includes(session.id)
            ? existingDaily.sessionIds
            : [...existingDaily.sessionIds, session.id];
          const combinedNote = trimmedNote
            ? existingDaily.workNote
              ? `${existingDaily.workNote}\n${trimmedNote}`
              : trimmedNote
            : existingDaily.workNote;
          await database.dailyWork.put({
            ...existingDaily,
            sessionIds,
            totalSeconds: existingDaily.totalSeconds + durationSeconds,
            workNote: combinedNote,
            submittedAt: new Date().toISOString(),
          });
        } else {
          await database.dailyWork.put({
            id: dailyId,
            date: studyDate,
            topicId: timer.topicId,
            sessionIds: [session.id],
            totalSeconds: durationSeconds,
            workNote: trimmedNote,
            submittedAt: new Date().toISOString(),
          });
        }

        const topicSessions = await database.studySessions
          .where('topicId')
          .equals(timer.topicId)
          .filter((s) => s.submitted)
          .toArray();
        const totalSeconds = topicSessions.reduce(
          (acc, s) => acc + s.durationSeconds,
          0,
        );
        const distinctDays = new Set(topicSessions.map((s) => s.studyDate)).size;

        const topic = await database.topics.get(timer.topicId);
        if (topic) {
          await database.topics.put({
            ...topic,
            secondsSpent: totalSeconds,
            minutesSpent: Math.round(totalSeconds / 60),
            daysSpent: Math.max(topic.daysSpent, distinctDays),
          });
        }

        await database.timerState.delete('active');
        return { ok: true as const };
      },
    );

    if (result.ok) {
      await get().refreshAll(database);
    }
    return result;
  },

  discardTimerSession: async (database = db) => {
    await database.timerState.delete('active');
    set({ activeTimer: null, pendingRecoveryTimer: null });
  },

  resolvePendingRecovery: async (action, database = db) => {
    const pending = get().pendingRecoveryTimer;
    if (!pending) return;

    if (action === 'resume') {
      if (pending.status === 'paused') {
        await get().resumeTimer(database);
      } else {
        set({ pendingRecoveryTimer: null });
      }
      return;
    }

    await get().stopTimer(pending.lastActiveAt, database);
  },

  updateDailyWorkNote: async (dailyWorkId, workNote, database = db) => {
    const existing = await database.dailyWork.get(dailyWorkId);
    if (!existing) return;
    const updated: DailyWork = { ...existing, workNote };
    await database.dailyWork.put(updated);
    set({
      dailyWork: get().dailyWork.map((d) =>
        d.id === dailyWorkId ? updated : d,
      ),
    });
  },

  submitTopicReview: async (topicId, choice, database = db) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return;
    const todayDate = toLocalDateString();
    const patch = applyReviewChoice(topic, choice, todayDate);
    const updated: Topic = { ...topic, ...patch };
    await database.topics.put(updated);
    set({
      topics: get().topics.map((t) => (t.id === topicId ? updated : t)),
    });
  },

  saveWeeklyReview: async (review, database = db) => {
    const entry: WeeklyReview = {
      ...review,
      id: generateId(),
      savedAt: new Date().toISOString(),
    };
    await database.weeklyReviews.put(entry);
    set({
      weeklyReviews: [entry, ...get().weeklyReviews],
    });
  },

  exportBackup: async (database = db) => {
    const payload = await exportDatabasePayload(database);
    await get().updateSettings(
      { lastBackupAt: payload.exportedAt },
      database,
    );
    return payload;
  },

  importBackup: async (payload, mode, database = db) => {
    await importDatabasePayload(payload, mode, database);
    await get().refreshAll(database);
  },

  importCurriculum: async (incomingRaw, database = db) => {
    await applyCurriculumImport(incomingRaw, database);
    await get().refreshAll(database);
  },

  deleteAllData: async (database = db) => {
    await resetDatabase(database);
    const defaultUi: PersistedUIState = {
      roadmapTrack: 'AI',
      roadmapFilter: 'all',
      roadmapSort: 'order',
      roadmapSearch: '',
      expandedModules: ['AI-1', 'SWE-1', 'PRJ-1'],
      roadmapScrollY: 0,
      selectedTopicId: 'A01',
      sidebarOpen: true,
    };
    saveUIState(defaultUi);
    set({ uiState: defaultUi, pendingRecoveryTimer: null });
    await get().refreshAll(database);
  },

  dismissLegacyMigrationBanner: async (database = db) => {
    await get().updateSettings(
      { legacyMigrationBannerPending: false },
      database,
    );
  },

  copyFromArchivedTopic: async (targetTopicId, archivedTopicId, database = db) => {
    const archived = get().archive.find(
      (a) => String(a.id) === String(archivedTopicId),
    );
    const target = get().topics.find((t) => t.id === targetTopicId);
    if (!archived || !target) return false;

    const mergeText = (existing: string, incoming: string, sep = '\n\n') => {
      const inc = incoming.trim();
      if (!inc) return existing;
      const cur = existing.trim();
      if (!cur) return inc;
      if (cur.includes(inc)) return existing;
      return `${cur}${sep}${inc}`;
    };

    await get().updateTopicText(
      targetTopicId,
      {
        explanationNote: mergeText(
          target.explanationNote,
          archived.explanationNote,
        ),
        proofLink: mergeText(target.proofLink, archived.codeLink, ', '),
        notes: mergeText(target.notes, archived.notes),
      },
      database,
    );
    return true;
  },

  setRoadmapTrack: (roadmapTrack) => {
    const next = { ...get().uiState, roadmapTrack };
    saveUIState(next);
    set({ uiState: next });
  },

  setRoadmapFilter: (roadmapFilter) => {
    const next = { ...get().uiState, roadmapFilter };
    saveUIState(next);
    set({ uiState: next });
  },

  setRoadmapSort: (roadmapSort) => {
    const next = { ...get().uiState, roadmapSort };
    saveUIState(next);
    set({ uiState: next });
  },

  setRoadmapSearch: (roadmapSearch) => {
    const next = { ...get().uiState, roadmapSearch };
    saveUIState(next);
    set({ uiState: next });
  },

  toggleModuleExpanded: (moduleId, expanded) => {
    const cur = get().uiState.expandedModules;
    const exists = cur.includes(moduleId);
    const shouldExpand = expanded !== undefined ? expanded : !exists;
    const expandedModules = shouldExpand
      ? exists
        ? cur
        : [...cur, moduleId]
      : cur.filter((id) => id !== moduleId);
    const next = { ...get().uiState, expandedModules };
    saveUIState(next);
    set({ uiState: next });
  },

  setRoadmapScrollY: (roadmapScrollY) => {
    const next = { ...get().uiState, roadmapScrollY };
    saveUIState(next);
    set({ uiState: next });
  },

  setSelectedTopicId: (selectedTopicId) => {
    const next = { ...get().uiState, selectedTopicId };
    saveUIState(next);
    set({ uiState: next });
  },

  setSidebarOpen: (sidebarOpen) => {
    const next = { ...get().uiState, sidebarOpen };
    saveUIState(next);
    set({ uiState: next });
  },
}));
