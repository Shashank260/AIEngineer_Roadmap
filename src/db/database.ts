import Dexie, { type Table } from 'dexie';
import {
  DEFAULT_CURRICULUM,
  createDefaultLevelRatings,
  createInitialModules,
  createInitialTopics,
  createTopicFromSeed,
  validateCurriculumFile,
} from '@/data/curriculum';
import { toLocalDateString } from '@/lib/dateUtils';
import { isTopicComplete } from '@/lib/learningEngine';
import type {
  ActiveTimerState,
  ArchivedTopic,
  CurriculumFile,
  DailyWork,
  ExportPayload,
  Module,
  Settings,
  StudySession,
  Topic,
  WeeklyReview,
} from '@/types/models';

export class LearningJourneyDB extends Dexie {
  topics!: Table<Topic, string>;
  modules!: Table<Module, string>;
  studySessions!: Table<StudySession, string>;
  dailyWork!: Table<DailyWork, string>;
  settings!: Table<Settings, 'default'>;
  weeklyReviews!: Table<WeeklyReview, string>;
  timerState!: Table<ActiveTimerState, 'active'>;
  archive!: Table<ArchivedTopic, string | number>;

  constructor(name = 'ai-kalika-payana-db') {
    super(name);
    this.version(1).stores({
      topics: 'id, moduleId, nextReviewDate, completedAt',
      modules: 'id',
      studySessions: 'id, topicId, studyDate, submitted',
      dailyWork: 'id, date, topicId',
      settings: 'id',
      weeklyReviews: 'id, weekStart, savedAt',
      timerState: 'id, topicId, status',
    });

    this.version(2)
      .stores({
        topics: 'id, moduleId, nextReviewDate, completedAt',
        modules: 'id',
        studySessions: 'id, topicId, studyDate, submitted',
        dailyWork: 'id, date, topicId',
        settings: 'id',
        weeklyReviews: 'id, weekStart, savedAt',
        timerState: 'id, topicId, status',
        archive: 'id, moduleId, title, completedAt, archivedAt',
      })
      .upgrade(async (tx) => {
        const oldTopics = (await tx.table('topics').toArray()) as Array<
          Record<string, unknown>
        >;
        const oldModules = (await tx.table('modules').toArray()) as Array<
          Record<string, unknown>
        >;
        const moduleNameById = new Map<string | number, string>(
          oldModules.map((m) => [
            m.id as string | number,
            String(m.name ?? m.nameEn ?? `Module ${m.id}`),
          ]),
        );

        if (oldTopics.length > 0) {
          const existingArchiveCount = await tx.table('archive').count();
          if (existingArchiveCount === 0) {
            const nowIso = new Date().toISOString();
            const archivedRecords: ArchivedTopic[] = oldTopics.map((t) => ({
              id: t.id as string | number,
              moduleId: t.moduleId as string | number,
              moduleName:
                moduleNameById.get(t.moduleId as string | number) ??
                `Module ${String(t.moduleId)}`,
              title: String(t.title ?? ''),
              learned: Boolean(t.learned),
              explained: Boolean(t.explained),
              demonstrated: Boolean(t.demonstrated ?? t.proven),
              explanationNote: String(t.explanationNote ?? ''),
              codeLink: String(t.codeLink ?? t.proofLink ?? ''),
              notes: String(t.notes ?? ''),
              minutesSpent: Number(t.minutesSpent ?? 0),
              secondsSpent: Number(
                t.secondsSpent ?? Number(t.minutesSpent ?? 0) * 60,
              ),
              daysSpent: Number(t.daysSpent ?? 0),
              completedAt: (t.completedAt as string | null) ?? null,
              difficultyAtCompletion:
                (t.difficultyAtCompletion as 1 | 2 | 3 | null) ?? null,
              reviewStage: (Number(t.reviewStage ?? 0) as 0 | 1 | 2 | 3 | 4),
              nextReviewDate: (t.nextReviewDate as string | null) ?? null,
              lastReviewedAt: (t.lastReviewedAt as string | null) ?? null,
              archivedAt: nowIso,
            }));
            await tx.table('archive').bulkPut(archivedRecords);
          }
        }

        const existingSettings = (await tx
          .table('settings')
          .get('default')) as Settings | undefined;

        const hasExistingData =
          Boolean(existingSettings?.onboardingCompleted) ||
          oldTopics.some(
            (t) =>
              Boolean(t.learned) ||
              Boolean(t.explained) ||
              Boolean(t.demonstrated) ||
              String(t.explanationNote ?? '').trim().length > 0 ||
              String(t.codeLink ?? '').trim().length > 0 ||
              String(t.notes ?? '').trim().length > 0 ||
              Number(t.secondsSpent ?? 0) > 0,
          );

        if (existingSettings && hasExistingData) {
          await tx.table('settings').put({
            ...existingSettings,
            legacyMigrationBannerPending: true,
          });
        }
      });

    this.version(3)
      .stores({
        topics: 'id, track, moduleId, level, order, nextReviewDate, completedAt',
        modules: 'id, track',
        studySessions: 'id, topicId, studyDate, submitted',
        dailyWork: 'id, date, topicId',
        settings: 'id',
        weeklyReviews: 'id, weekStart, savedAt',
        timerState: 'id, topicId, status',
        archive: 'id, moduleId, title, completedAt, archivedAt',
      })
      .upgrade(async (tx) => {
        const existingTopics = (await tx.table('topics').toArray()) as Array<
          Record<string, unknown>
        >;
        const hasLegacyNumericTopics = existingTopics.some(
          (t) => typeof t.id === 'number',
        );

        if (hasLegacyNumericTopics) {
          const existingModules = (await tx
            .table('modules')
            .toArray()) as Array<Record<string, unknown>>;
          const modMap = new Map<string | number, string>(
            existingModules.map((m) => [
              m.id as string | number,
              String(m.name ?? m.nameEn ?? `Module ${m.id}`),
            ]),
          );
          const existingArchiveCount = await tx.table('archive').count();
          if (existingArchiveCount === 0) {
            const nowIso = new Date().toISOString();
            const archivedRecords: ArchivedTopic[] = existingTopics.map((t) => ({
              id: t.id as string | number,
              moduleId: t.moduleId as string | number,
              moduleName:
                modMap.get(t.moduleId as string | number) ??
                `Module ${String(t.moduleId)}`,
              title: String(t.title ?? ''),
              learned: Boolean(t.learned),
              explained: Boolean(t.explained),
              demonstrated: Boolean(t.demonstrated ?? t.proven),
              explanationNote: String(t.explanationNote ?? ''),
              codeLink: String(t.codeLink ?? t.proofLink ?? ''),
              notes: String(t.notes ?? ''),
              minutesSpent: Number(t.minutesSpent ?? 0),
              secondsSpent: Number(
                t.secondsSpent ?? Number(t.minutesSpent ?? 0) * 60,
              ),
              daysSpent: Number(t.daysSpent ?? 0),
              completedAt: (t.completedAt as string | null) ?? null,
              difficultyAtCompletion:
                (t.difficultyAtCompletion as 1 | 2 | 3 | null) ?? null,
              reviewStage: (Number(t.reviewStage ?? 0) as 0 | 1 | 2 | 3 | 4),
              nextReviewDate: (t.nextReviewDate as string | null) ?? null,
              lastReviewedAt: (t.lastReviewedAt as string | null) ?? null,
              archivedAt: nowIso,
            }));
            await tx.table('archive').bulkPut(archivedRecords);
          }

          await tx.table('topics').clear();
          await tx.table('modules').clear();
          await tx.table('topics').bulkPut(createInitialTopics());
          await tx.table('modules').bulkPut(createInitialModules());

          // Clear any active numeric timer cleanly while preserving submitted history
          await tx.table('timerState').clear();
        }

        const existingSettings = (await tx
          .table('settings')
          .get('default')) as Partial<Settings> | undefined;
        if (existingSettings) {
          await tx.table('settings').put({
            ...createDefaultSettings(),
            ...existingSettings,
            id: 'default',
            goalMode: existingSettings.goalMode ?? 'both',
            levelRatings:
              existingSettings.levelRatings ?? createDefaultLevelRatings(),
            targetTopicsPerWeek: existingSettings.targetTopicsPerWeek ?? 5,
            weeklyReviewWeekday: existingSettings.weeklyReviewWeekday ?? 1,
          });
        }
      });
  }
}

export const db = new LearningJourneyDB();

export function createDefaultSettings(): Settings {
  return {
    id: 'default',
    startDate: toLocalDateString(),
    targetTopicsPerWeek: 5,
    language: 'kn',
    theme: 'dark',
    goalMode: 'both',
    levelRatings: createDefaultLevelRatings(),
    remindersEnabled: false,
    reminderTime: '20:00',
    weeklyReviewWeekday: 1, // Monday
    onboardingCompleted: false,
    lastReminderDate: null,
    lastBackupAt: null,
    legacyMigrationBannerPending: false,
  };
}

let initPromise: Promise<void> | null = null;

export async function ensureDatabaseInitialized(
  database: LearningJourneyDB = db,
): Promise<void> {
  if (database === db && initPromise) {
    await initPromise;
    const count = await database.topics.count();
    if (count > 0) return;
    initPromise = null;
  }

  const run = async () => {
    await database.transaction(
      'rw',
      [database.topics, database.modules, database.settings],
      async () => {
        const topicCount = await database.topics.count();
        if (topicCount === 0) {
          await database.topics.bulkPut(createInitialTopics());
        }

        const moduleCount = await database.modules.count();
        if (moduleCount === 0) {
          await database.modules.bulkPut(createInitialModules());
        }

        const existingSettings = await database.settings.get('default');
        if (!existingSettings) {
          await database.settings.put(createDefaultSettings());
        }
      },
    );
  };

  if (database === db) {
    initPromise = run().catch((err) => {
      initPromise = null;
      throw err;
    });
    return initPromise;
  }

  return run();
}

export async function resetDatabase(
  database: LearningJourneyDB = db,
): Promise<void> {
  await database.transaction(
    'rw',
    [
      database.topics,
      database.modules,
      database.studySessions,
      database.dailyWork,
      database.settings,
      database.weeklyReviews,
      database.timerState,
      database.archive,
    ],
    async () => {
      await database.topics.clear();
      await database.modules.clear();
      await database.studySessions.clear();
      await database.dailyWork.clear();
      await database.weeklyReviews.clear();
      await database.timerState.clear();
      await database.archive.clear();
      await database.settings.clear();

      await database.topics.bulkPut(createInitialTopics());
      await database.modules.bulkPut(createInitialModules());
      await database.settings.put({
        ...createDefaultSettings(),
        onboardingCompleted: true,
      });
    },
  );
}

export async function applyCurriculumImport(
  incomingRaw: unknown,
  database: LearningJourneyDB = db,
): Promise<void> {
  const curriculum: CurriculumFile = validateCurriculumFile(incomingRaw);

  await database.transaction(
    'rw',
    [database.topics, database.modules, database.archive],
    async () => {
      const currentTopics = await database.topics.toArray();
      const currentById = new Map(currentTopics.map((t) => [t.id, t]));
      const incomingIds = new Set(curriculum.topics.map((t) => t.id));

      // Never silently delete progress on removed topics — archive them!
      const removedWithProgress = currentTopics.filter(
        (t) =>
          !incomingIds.has(t.id) &&
          (t.learned ||
            t.explained ||
            t.proven ||
            t.explanationNote.trim().length > 0 ||
            t.proofLink.trim().length > 0 ||
            t.notes.trim().length > 0 ||
            t.secondsSpent > 0 ||
            t.completedAt !== null),
      );

      if (removedWithProgress.length > 0) {
        const nowIso = new Date().toISOString();
        const archived: ArchivedTopic[] = removedWithProgress.map((t) => ({
          id: `removed-${t.id}-${Date.now()}`,
          moduleId: t.moduleId,
          moduleName: t.moduleId,
          title: t.title,
          learned: t.learned,
          explained: t.explained,
          demonstrated: t.proven,
          explanationNote: t.explanationNote,
          codeLink: t.proofLink,
          notes: t.notes,
          minutesSpent: t.minutesSpent,
          secondsSpent: t.secondsSpent,
          daysSpent: t.daysSpent,
          completedAt: t.completedAt,
          difficultyAtCompletion: t.difficultyAtCompletion,
          reviewStage: t.reviewStage,
          nextReviewDate: t.nextReviewDate,
          lastReviewedAt: t.lastReviewedAt,
          archivedAt: nowIso,
        }));
        await database.archive.bulkPut(archived);
      }

      const existingModules = await database.modules.toArray();
      const existingModById = new Map(existingModules.map((m) => [m.id, m]));
      const nextModules: Module[] = curriculum.modules.map((m) => {
        const prev = existingModById.get(m.id);
        return {
          ...m,
          milestoneText: prev?.milestoneText ?? `${m.nameEn} milestone`,
          milestoneDone: prev?.milestoneDone ?? false,
        };
      });

      const nextTopics: Topic[] = curriculum.topics.map((seed) => {
        const prev = currentById.get(seed.id);
        const fresh = createTopicFromSeed(seed);
        if (!prev) return fresh;
        return {
          ...fresh,
          learned: prev.learned,
          explained: prev.explained,
          proven: prev.proven,
          explanationNote: prev.explanationNote,
          proofLink: prev.proofLink,
          notes: prev.notes,
          minutesSpent: prev.minutesSpent,
          secondsSpent: prev.secondsSpent,
          daysSpent: prev.daysSpent,
          knownAlready: prev.knownAlready,
          completedAt: prev.completedAt,
          difficultyAtCompletion: prev.difficultyAtCompletion,
          reviewStage: prev.reviewStage,
          nextReviewDate: prev.nextReviewDate,
          lastReviewedAt: prev.lastReviewedAt,
        };
      });

      await database.modules.clear();
      await database.modules.bulkPut(nextModules);
      await database.topics.clear();
      await database.topics.bulkPut(nextTopics);
    },
  );
}

export async function exportDatabasePayload(
  database: LearningJourneyDB = db,
): Promise<ExportPayload> {
  const [
    topics,
    modules,
    studySessions,
    dailyWork,
    settings,
    weeklyReviews,
    archive,
  ] = await Promise.all([
    database.topics.toArray(),
    database.modules.toArray(),
    database.studySessions.toArray(),
    database.dailyWork.toArray(),
    database.settings.get('default'),
    database.weeklyReviews.toArray(),
    database.archive.toArray(),
  ]);

  return {
    schemaVersion: 2,
    app: 'ai-kalika-payana',
    exportedAt: new Date().toISOString(),
    data: {
      topics,
      modules,
      studySessions,
      dailyWork,
      settings: settings ?? createDefaultSettings(),
      weeklyReviews,
      ...(archive.length > 0 ? { archive } : {}),
    },
  };
}

export function validateExportPayload(raw: unknown): ExportPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid JSON structure');
  }
  const obj = raw as Record<string, unknown>;
  if (
    obj.app !== 'ai-kalika-payana' ||
    (obj.schemaVersion !== 1 && obj.schemaVersion !== 2)
  ) {
    throw new Error('Unsupported backup format');
  }
  if (!obj.data || typeof obj.data !== 'object') {
    throw new Error('Missing data object');
  }
  const data = obj.data as Record<string, unknown>;
  if (
    !Array.isArray(data.topics) ||
    !Array.isArray(data.modules) ||
    !Array.isArray(data.studySessions) ||
    !Array.isArray(data.dailyWork) ||
    !Array.isArray(data.weeklyReviews) ||
    !data.settings ||
    typeof data.settings !== 'object'
  ) {
    throw new Error('Missing required backup collections');
  }

  if (data.topics.length === 0) {
    throw new Error('Backup topics cannot be empty');
  }

  for (const t of data.topics) {
    if (
      !t ||
      typeof t !== 'object' ||
      (typeof (t as Topic).id !== 'string' && typeof (t as Topic).id !== 'number') ||
      typeof (t as Topic).title !== 'string'
    ) {
      throw new Error('Invalid topic entry in backup');
    }
  }

  for (const s of data.studySessions) {
    if (
      !s ||
      typeof s !== 'object' ||
      typeof (s as StudySession).id !== 'string' ||
      typeof (s as StudySession).durationSeconds !== 'number'
    ) {
      throw new Error('Invalid studySession entry in backup');
    }
  }

  return raw as ExportPayload;
}

export async function importDatabasePayload(
  payload: ExportPayload,
  mode: 'overwrite' | 'merge',
  database: LearningJourneyDB = db,
): Promise<void> {
  const valid = validateExportPayload(payload);
  const canonicalTopics = createInitialTopics(DEFAULT_CURRICULUM);
  const canonicalById = new Map(canonicalTopics.map((t) => [t.id, t]));

  const sanitizedIncomingTopics: Topic[] = valid.data.topics.map((rawTopic) => {
    const t = rawTopic as unknown as Record<string, unknown>;
    const idStr = String(t.id);
    const base = canonicalById.get(idStr);

    const explanationNote = String(t.explanationNote ?? '');
    const proofLink = String(t.proofLink ?? t.codeLink ?? '');
    const candidate: Topic = base
      ? {
          ...base,
          learned: Boolean(t.learned),
          explained: Boolean(t.explained) && explanationNote.trim().length > 0,
          proven:
            Boolean(t.proven ?? t.demonstrated) && proofLink.trim().length > 0,
          explanationNote,
          proofLink,
          notes: String(t.notes ?? ''),
          secondsSpent: Number.isFinite(Number(t.secondsSpent))
            ? Math.max(0, Number(t.secondsSpent))
            : Math.max(0, Math.round(Number(t.minutesSpent ?? 0) * 60)),
          minutesSpent: Number.isFinite(Number(t.minutesSpent))
            ? Math.max(0, Number(t.minutesSpent))
            : 0,
          daysSpent: Number.isFinite(Number(t.daysSpent))
            ? Math.max(0, Number(t.daysSpent))
            : 0,
          knownAlready: Boolean(t.knownAlready),
          completedAt: (t.completedAt as string | null) ?? null,
          difficultyAtCompletion:
            t.difficultyAtCompletion === 1 ||
            t.difficultyAtCompletion === 2 ||
            t.difficultyAtCompletion === 3
              ? t.difficultyAtCompletion
              : null,
          reviewStage:
            t.reviewStage === 0 ||
            t.reviewStage === 1 ||
            t.reviewStage === 2 ||
            t.reviewStage === 3 ||
            t.reviewStage === 4
              ? t.reviewStage
              : 0,
          nextReviewDate: (t.nextReviewDate as string | null) ?? null,
          lastReviewedAt: (t.lastReviewedAt as string | null) ?? null,
        }
      : {
          id: idStr,
          track: (t.track as Topic['track']) ?? 'AI',
          moduleId: String(t.moduleId ?? 'AI-1'),
          level: (t.level as Topic['level']) ?? 'L1',
          order: Number(t.order ?? 1),
          title: String(t.title),
          proofType: (t.proofType as Topic['proofType']) ?? 'code',
          after: Array.isArray(t.after) ? (t.after as string[]) : [],
          optional: Boolean(t.optional),
          volatile: Boolean(t.volatile),
          suggestKnown: Boolean(t.suggestKnown),
          learned: Boolean(t.learned),
          explained: Boolean(t.explained) && explanationNote.trim().length > 0,
          proven:
            Boolean(t.proven ?? t.demonstrated) && proofLink.trim().length > 0,
          explanationNote,
          proofLink,
          notes: String(t.notes ?? ''),
          secondsSpent: Math.max(0, Number(t.secondsSpent ?? 0)),
          minutesSpent: Math.max(0, Number(t.minutesSpent ?? 0)),
          daysSpent: Math.max(0, Number(t.daysSpent ?? 0)),
          knownAlready: Boolean(t.knownAlready),
          completedAt: (t.completedAt as string | null) ?? null,
          difficultyAtCompletion:
            t.difficultyAtCompletion === 1 ||
            t.difficultyAtCompletion === 2 ||
            t.difficultyAtCompletion === 3
              ? t.difficultyAtCompletion
              : null,
          reviewStage:
            t.reviewStage === 0 ||
            t.reviewStage === 1 ||
            t.reviewStage === 2 ||
            t.reviewStage === 3 ||
            t.reviewStage === 4
              ? t.reviewStage
              : 0,
          nextReviewDate: (t.nextReviewDate as string | null) ?? null,
          lastReviewedAt: (t.lastReviewedAt as string | null) ?? null,
        };

    if (!isTopicComplete(candidate)) {
      candidate.completedAt = null;
    }
    return candidate;
  });

  await database.transaction(
    'rw',
    [
      database.topics,
      database.modules,
      database.studySessions,
      database.dailyWork,
      database.settings,
      database.weeklyReviews,
      database.timerState,
      database.archive,
    ],
    async () => {
      if (mode === 'overwrite') {
        await database.topics.clear();
        await database.modules.clear();
        await database.studySessions.clear();
        await database.dailyWork.clear();
        await database.weeklyReviews.clear();
        await database.timerState.clear();
        await database.archive.clear();

        await database.topics.bulkPut(sanitizedIncomingTopics);
        await database.modules.bulkPut(
          valid.data.modules.map((m) => ({
            ...m,
            id: String(m.id),
          })),
        );
        await database.studySessions.bulkPut(
          valid.data.studySessions.map((s) => ({
            ...s,
            topicId: String(s.topicId),
          })),
        );
        await database.dailyWork.bulkPut(
          valid.data.dailyWork.map((d) => ({
            ...d,
            topicId: String(d.topicId),
          })),
        );
        await database.weeklyReviews.bulkPut(valid.data.weeklyReviews);
        if (Array.isArray(valid.data.archive) && valid.data.archive.length > 0) {
          await database.archive.bulkPut(valid.data.archive);
        }
        await database.settings.put({
          ...createDefaultSettings(),
          ...valid.data.settings,
          id: 'default',
          onboardingCompleted: true,
        });
        return;
      }

      // Merge mode
      const existingTopics = await database.topics.toArray();
      const existingById = new Map(existingTopics.map((t) => [t.id, t]));
      const existingSessions = await database.studySessions.toArray();
      const existingSessionIds = new Set(existingSessions.map((s) => s.id));

      const normalizedIncomingSessions: StudySession[] =
        valid.data.studySessions.map((s) => ({
          ...s,
          topicId: String(s.topicId),
        }));

      const newSessions = normalizedIncomingSessions.filter(
        (s) => !existingSessionIds.has(s.id),
      );
      if (newSessions.length > 0) {
        await database.studySessions.bulkPut(newSessions);
      }

      const allSessions = [...existingSessions, ...newSessions].filter(
        (s) => s.submitted,
      );

      const secondsByTopic = new Map<string, number>();
      const datesByTopic = new Map<string, Set<string>>();
      for (const s of allSessions) {
        secondsByTopic.set(
          s.topicId,
          (secondsByTopic.get(s.topicId) ?? 0) + Math.max(0, s.durationSeconds),
        );
        if (!datesByTopic.has(s.topicId)) {
          datesByTopic.set(s.topicId, new Set());
        }
        datesByTopic.get(s.topicId)!.add(s.studyDate);
      }

      const mergedTopics: Topic[] = sanitizedIncomingTopics.map((inc) => {
        const cur = existingById.get(inc.id);
        if (!cur) return inc;
        const explanationNote =
          cur.explanationNote.trim().length >= inc.explanationNote.trim().length
            ? cur.explanationNote
            : inc.explanationNote;
        const proofLink =
          cur.proofLink.trim().length >= inc.proofLink.trim().length
            ? cur.proofLink
            : inc.proofLink;
        const notes =
          cur.notes.trim().length >= inc.notes.trim().length
            ? cur.notes
            : inc.notes;
        const learned = cur.learned || inc.learned;
        const explained =
          (cur.explained || inc.explained) && explanationNote.trim().length > 0;
        const proven =
          (cur.proven || inc.proven) && proofLink.trim().length > 0;
        const mergedSeconds = Math.max(
          cur.secondsSpent ?? 0,
          inc.secondsSpent ?? 0,
          secondsByTopic.get(inc.id) ?? 0,
        );
        const mergedDays = Math.max(
          cur.daysSpent,
          inc.daysSpent,
          datesByTopic.get(inc.id)?.size ?? 0,
        );
        const merged: Topic = {
          ...cur,
          learned,
          explained,
          proven,
          explanationNote,
          proofLink,
          notes,
          knownAlready: cur.knownAlready || inc.knownAlready,
          secondsSpent: mergedSeconds,
          minutesSpent: Math.round(mergedSeconds / 60),
          daysSpent: mergedDays,
          completedAt: cur.completedAt ?? inc.completedAt,
          difficultyAtCompletion:
            cur.difficultyAtCompletion ?? inc.difficultyAtCompletion,
          reviewStage: Math.max(cur.reviewStage, inc.reviewStage) as
            | 0
            | 1
            | 2
            | 3
            | 4,
          nextReviewDate: cur.nextReviewDate ?? inc.nextReviewDate,
          lastReviewedAt: cur.lastReviewedAt ?? inc.lastReviewedAt,
        };
        if (!isTopicComplete(merged)) {
          merged.completedAt = null;
        }
        return merged;
      });
      await database.topics.bulkPut(mergedTopics);

      const existingDaily = await database.dailyWork.toArray();
      const dailyMap = new Map(existingDaily.map((d) => [d.id, d]));
      for (const rawD of valid.data.dailyWork) {
        const d: DailyWork = { ...rawD, topicId: String(rawD.topicId) };
        const cur = dailyMap.get(d.id);
        if (!cur) {
          dailyMap.set(d.id, d);
        } else {
          const combinedSessionIds = Array.from(
            new Set([...cur.sessionIds, ...d.sessionIds]),
          );
          const totalSeconds = allSessions
            .filter((s) => combinedSessionIds.includes(s.id))
            .reduce((sum, s) => sum + s.durationSeconds, 0);
          dailyMap.set(d.id, {
            ...cur,
            sessionIds: combinedSessionIds,
            totalSeconds: Math.max(cur.totalSeconds, d.totalSeconds, totalSeconds),
            workNote: cur.workNote || d.workNote,
          });
        }
      }
      await database.dailyWork.bulkPut(Array.from(dailyMap.values()));

      const existingReviews = await database.weeklyReviews.toArray();
      const existingReviewIds = new Set(existingReviews.map((r) => r.id));
      const newReviews = valid.data.weeklyReviews.filter(
        (r) => !existingReviewIds.has(r.id),
      );
      if (newReviews.length > 0) {
        await database.weeklyReviews.bulkPut(newReviews);
      }

      const existingModules = await database.modules.toArray();
      const modById = new Map(existingModules.map((m) => [m.id, m]));
      const mergedModules = valid.data.modules.map((incMod) => {
        const curMod = modById.get(String(incMod.id));
        if (!curMod) return { ...incMod, id: String(incMod.id) };
        return {
          ...curMod,
          milestoneDone: curMod.milestoneDone || incMod.milestoneDone,
          milestoneText: curMod.milestoneText || incMod.milestoneText,
        };
      });
      await database.modules.bulkPut(mergedModules);

      if (Array.isArray(valid.data.archive) && valid.data.archive.length > 0) {
        const existingArchive = await database.archive.toArray();
        const existingArchiveIds = new Set(existingArchive.map((a) => a.id));
        const newArchive = valid.data.archive.filter(
          (a) => !existingArchiveIds.has(a.id),
        );
        if (newArchive.length > 0) {
          await database.archive.bulkPut(newArchive);
        }
      }
    },
  );
}
