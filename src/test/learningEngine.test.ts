import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_CURRICULUM,
  computeCurriculumDiff,
  createDefaultLevelRatings,
  createInitialTopics,
  validateCurriculumFile,
} from '@/data/curriculum';
import {
  LearningJourneyDB,
  applyCurriculumImport,
  ensureDatabaseInitialized,
  exportDatabasePayload,
  importDatabasePayload,
  validateExportPayload,
} from '@/db/database';
import {
  applyReviewChoice,
  computeElapsedMs,
  computeKnownAlreadySchedule,
  computeReadinessPercentages,
  computeStudyTimeStats,
  computeWeeklyAndFinishSummary,
  getDueReviews,
  getIncompletePrerequisites,
  getNextTopicForTrack,
  getTierFromValue,
  getTopicRatingValue,
  isTopicComplete,
} from '@/lib/learningEngine';
import { useAppStore } from '@/store/useAppStore';

function createTestDB() {
  return new LearningJourneyDB(`test-db-${Math.random().toString(36).slice(2)}`);
}

describe('Phase 1 — Curriculum, tracks, soft prerequisites & already-know', () => {
  it('loads 18 modules and 115 topics across AI, SWE, and PRJ tracks', () => {
    expect(DEFAULT_CURRICULUM.modules).toHaveLength(18);
    expect(DEFAULT_CURRICULUM.topics).toHaveLength(115);
    expect(
      DEFAULT_CURRICULUM.topics.filter((t) => t.track === 'AI'),
    ).toHaveLength(66);
    expect(
      DEFAULT_CURRICULUM.topics.filter((t) => t.track === 'SWE'),
    ).toHaveLength(40);
    expect(
      DEFAULT_CURRICULUM.topics.filter((t) => t.track === 'PRJ'),
    ).toHaveLength(9);
  });

  it('defaults to Kannada, dark theme, both goal mode, 5 topics/week, Monday week start', async () => {
    const testDb = createTestDB();
    await ensureDatabaseInitialized(testDb);
    const settings = await testDb.settings.get('default');
    expect(settings?.language).toBe('kn');
    expect(settings?.theme).toBe('dark');
    expect(settings?.goalMode).toBe('both');
    expect(settings?.targetTopicsPerWeek).toBe(5);
    expect(settings?.weeklyReviewWeekday).toBe(1);
    await testDb.delete();
  });

  it('checks soft prerequisites and computes next topic per track without locking', () => {
    const topics = createInitialTopics();
    const s09 = topics.find((t) => t.id === 'S09')!;
    const p01 = topics.find((t) => t.id === 'P01')!;

    expect(getIncompletePrerequisites(s09, topics).map((t) => t.id)).toEqual([
      'S08',
    ]);
    expect(getIncompletePrerequisites(p01, topics).map((t) => t.id)).toEqual([
      'A25',
      'S31',
    ]);

    // Next topic starts at A01 / S01 / P03 (Wait: P01 has after A25,S31 and P02 has after A50, so P03 has no prereqs!)
    expect(getNextTopicForTrack(topics, 'AI')?.id).toBe('A01');
    expect(getNextTopicForTrack(topics, 'SWE')?.id).toBe('S01');
    expect(getNextTopicForTrack(topics, 'PRJ')?.id).toBe('P03');

    // If A01..A65 are complete except A25 (blocked by A19/A23/A24), fallback picks first incomplete
    for (const t of topics.filter((x) => x.track === 'AI')) {
      if (t.id !== 'A25') {
        t.learned = true;
        t.explained = true;
        t.explanationNote = 'ok';
        t.proven = true;
        t.proofLink = 'ok.py';
      }
    }
    expect(getNextTopicForTrack(topics, 'AI')?.id).toBe('A25');
  });

  it('enforces explanation & proof for "already know", excludes from time stats, and starts review at stage 1 (+3d)', async () => {
    const testDb = createTestDB();
    await useAppStore.getState().initialize(testDb);

    // Fails when explanationNote or proofLink missing
    const missingNote = await useAppStore
      .getState()
      .markKnownAlready('A01', testDb);
    expect(missingNote.ok).toBe(false);
    expect(missingNote.errorKey).toBe('explainedRequiredError');

    await useAppStore
      .getState()
      .updateTopicText('A01', { explanationNote: 'Transformer basics' }, testDb);
    const missingProof = await useAppStore
      .getState()
      .markKnownAlready('A01', testDb);
    expect(missingProof.ok).toBe(false);
    expect(missingProof.errorKey).toBe('proofRequiredError');

    // Add proof and record some prior time on A01 and A02
    await useAppStore
      .getState()
      .updateTopicText('A01', { proofLink: './transformer.py' }, testDb);

    const topics = useAppStore.getState().topics;
    const a01 = topics.find((t) => t.id === 'A01')!;
    const a02 = topics.find((t) => t.id === 'A02')!;
    await testDb.topics.put({ ...a01, secondsSpent: 1800, minutesSpent: 30 });
    await testDb.topics.put({ ...a02, secondsSpent: 900, minutesSpent: 15 });
    await useAppStore.getState().refreshAll(testDb);

    const okRes = await useAppStore.getState().markKnownAlready('A01', testDb);
    expect(okRes.ok).toBe(true);

    const updatedA01 = useAppStore
      .getState()
      .topics.find((t) => t.id === 'A01')!;
    expect(updatedA01.learned).toBe(true);
    expect(updatedA01.explained).toBe(true);
    expect(updatedA01.proven).toBe(true);
    expect(updatedA01.knownAlready).toBe(true);
    expect(updatedA01.reviewStage).toBe(1);

    const sched = computeKnownAlreadySchedule('2026-12-10');
    expect(sched).toEqual({ reviewStage: 1, nextReviewDate: '2026-12-13' });

    // A01 is excluded from time statistics, so only A02's 900s counts
    const stats = computeStudyTimeStats(
      useAppStore.getState().topics,
      useAppStore.getState().dailyWork,
      '2026-12-10',
    );
    expect(stats.totalSeconds).toBe(900);

    await testDb.delete();
  });

  it('validates curriculum import, computes diff, preserves progress, and archives removed topics with progress', async () => {
    expect(() => validateCurriculumFile({ bad: true })).toThrow();

    const testDb = createTestDB();
    await useAppStore.getState().initialize(testDb);
    await useAppStore.getState().updateTopicText(
      'A01',
      { explanationNote: 'Keep this explanation', proofLink: 'a01.md' },
      testDb,
    );
    await useAppStore
      .getState()
      .toggleCheckpoint('A01', 'learned', true, undefined, testDb);
    await useAppStore
      .getState()
      .updateTopicText(
        'A02',
        { explanationNote: 'Removed topic progress', proofLink: 'a02.py' },
        testDb,
      );

    // Custom curriculum: rename A01, remove A02, add A99
    const custom = {
      modules: DEFAULT_CURRICULUM.modules,
      topics: [
        ...DEFAULT_CURRICULUM.topics
          .filter((t) => t.id !== 'A02')
          .map((t) =>
            t.id === 'A01' ? { ...t, title: 'Renamed A01 title' } : t,
          ),
        {
          id: 'A99',
          track: 'AI' as const,
          moduleId: 'AI-1',
          level: 'L1' as const,
          order: 99,
          title: 'Brand new added topic',
          proofType: 'code' as const,
          after: [],
          optional: false,
          volatile: false,
          suggestKnown: false,
        },
      ],
    };

    const diff = computeCurriculumDiff(useAppStore.getState().topics, custom);
    expect(diff.added.map((t) => t.id)).toEqual(['A99']);
    expect(diff.removed.map((t) => t.id)).toEqual(['A02']);
    expect(diff.renamed).toEqual([
      {
        id: 'A01',
        oldTitle:
          'How LLMs work: tokens, embeddings, next-token prediction and architecture',
        newTitle: 'Renamed A01 title',
      },
    ]);

    await applyCurriculumImport(custom, testDb);
    const afterTopics = await testDb.topics.toArray();
    const a01After = afterTopics.find((t) => t.id === 'A01')!;
    expect(a01After.title).toBe('Renamed A01 title');
    expect(a01After.explanationNote).toBe('Keep this explanation');
    expect(a01After.learned).toBe(true);

    // Removed A02 with progress was archived rather than silently deleted
    const archived = await testDb.archive.toArray();
    expect(
      archived.some((a) => a.explanationNote === 'Removed topic progress'),
    ).toBe(true);

    await testDb.delete();
  });
});

describe('Phase 2 & 3 — Ratings, tiers, readiness, pace & finish estimate', () => {
  it('computes rating values and tiers across goal modes', () => {
    const ratings = createDefaultLevelRatings();
    // L4: I=10, J=9 -> 9.5 (both), 10 (interview), 9 (job) -> essential in all
    expect(getTopicRatingValue('L4', ratings, 'both')).toBe(9.5);
    expect(getTierFromValue(getTopicRatingValue('L4', ratings, 'both'))).toBe(
      'essential',
    );

    // L13: I=7, J=3 -> 5 (both -> extra), 7 (interview -> important), 3 (job -> extra)
    expect(getTopicRatingValue('L13', ratings, 'both')).toBe(5);
    expect(getTierFromValue(5)).toBe('extra');
    expect(getTopicRatingValue('L13', ratings, 'interview')).toBe(7);
    expect(getTierFromValue(7)).toBe('important');
    expect(getTopicRatingValue('L13', ratings, 'job')).toBe(3);
    expect(getTierFromValue(3)).toBe('extra');
  });

  it('computes readiness percentages excluding optional from denominator while counting in numerator', () => {
    const ratings = createDefaultLevelRatings();
    const topics = createInitialTopics();

    const base = computeReadinessPercentages(topics, ratings);
    expect(base.interviewPct).toBe(0);
    expect(base.jobPct).toBe(0);

    // Complete one non-optional L4 topic (A19: I=10, J=9)
    const a19 = topics.find((t) => t.id === 'A19')!;
    a19.learned = true;
    a19.explained = true;
    a19.explanationNote = 'RAG';
    a19.proven = true;
    a19.proofLink = 'rag.md';

    const withA19 = computeReadinessPercentages(topics, ratings);
    expect(withA19.interviewNumerator).toBe(10);
    expect(withA19.jobNumerator).toBe(9);
    expect(withA19.interviewDenominator).toBe(base.interviewDenominator);

    // Complete optional A18 (L3: I=5, J=8): denominator stays identical, numerator rises!
    const a18 = topics.find((t) => t.id === 'A18')!;
    expect(a18.optional).toBe(true);
    a18.learned = true;
    a18.explained = true;
    a18.explanationNote = 'DSPy';
    a18.proven = true;
    a18.proofLink = 'dspy.py';

    const withA18 = computeReadinessPercentages(topics, ratings);
    expect(withA18.interviewNumerator).toBe(15);
    expect(withA18.jobNumerator).toBe(17);
    expect(withA18.interviewDenominator).toBe(base.interviewDenominator);
    expect(withA18.jobDenominator).toBe(base.jobDenominator);
  });

  it('calculates Monday-start weekly count and hides finish estimate until 2 weeks of data', () => {
    const topics = createInitialTopics();
    // 2026-12-10 is Thursday -> Monday of that week is 2026-12-07
    topics[0].learned = true;
    topics[0].explained = true;
    topics[0].explanationNote = 'note';
    topics[0].proven = true;
    topics[0].proofLink = 'a.py';
    topics[0].completedAt = '2026-12-08T12:00:00.000Z';

    // Only 10 days since start (< 14 days) -> estimatedFinishDate must be null
    const early = computeWeeklyAndFinishSummary(
      topics,
      { startDate: '2026-11-30', targetTopicsPerWeek: 5 },
      '2026-12-10',
    );
    expect(early.weekStart).toBe('2026-12-07');
    expect(early.completedThisWeek).toBe(1);
    expect(early.estimatedFinishDate).toBeNull();

    // 28 days since start (>= 14 days) with 4 topics completed in last 4 weeks -> 1 topic/week
    for (let i = 1; i <= 3; i++) {
      topics[i].learned = true;
      topics[i].explained = true;
      topics[i].explanationNote = 'note';
      topics[i].proven = true;
      topics[i].proofLink = 'b.py';
      topics[i].completedAt = '2026-12-05T12:00:00.000Z';
    }
    const afterFourWeeks = computeWeeklyAndFinishSummary(
      topics,
      { startDate: '2026-11-13', targetTopicsPerWeek: 5 },
      '2026-12-10',
    );
    expect(afterFourWeeks.avgTopicsPerWeekLast4Weeks).toBeCloseTo(1, 2);
    expect(afterFourWeeks.estimatedFinishDate).not.toBeNull();
  });
});

describe('Manual stopwatch & spaced repetition', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('accumulates stopwatch sessions accurately across pause, refresh, and days without double counting', async () => {
    const testDb = createTestDB();
    await useAppStore.getState().initialize(testDb);

    let fakeNow = 1_700_000_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => fakeNow);

    await useAppStore.getState().startTimer('A01', testDb);
    fakeNow += 45 * 60 * 1000;
    await useAppStore.getState().pauseTimer(testDb);
    fakeNow += 10 * 60 * 1000; // Paused time excluded
    await useAppStore.getState().resumeTimer(testDb);
    fakeNow += 15 * 60 * 1000; // 60 min total

    sessionStorage.setItem('ai-kalika-tab-alive', '1');
    await useAppStore.getState().initialize(testDb);
    expect(
      Math.floor(computeElapsedMs(useAppStore.getState().activeTimer!, fakeNow) / 1000),
    ).toBe(3600);

    await useAppStore.getState().stopTimer(fakeNow, testDb);
    expect(
      useAppStore.getState().topics.find((t) => t.id === 'A01')?.secondsSpent,
    ).toBe(0);

    await useAppStore.getState().submitTimerSession('Studied A01', testDb);
    const dup = await useAppStore
      .getState()
      .submitTimerSession('Duplicate', testDb);
    expect(dup.ok).toBe(false);

    const a01 = useAppStore.getState().topics.find((t) => t.id === 'A01')!;
    expect(a01.secondsSpent).toBe(3600);
    expect(a01.daysSpent).toBe(1);

    await testDb.delete();
  });

  it('caps daily reviews at 5 oldest-first and advances/resets stages properly', () => {
    const topics = createInitialTopics();
    for (let i = 0; i < 7; i++) {
      topics[i].learned = true;
      topics[i].explained = true;
      topics[i].explanationNote = `Note ${i}`;
      topics[i].proven = true;
      topics[i].proofLink = `f${i}.py`;
      topics[i].completedAt = '2026-12-01T10:00:00.000Z';
      topics[i].reviewStage = 0;
      topics[i].nextReviewDate = `2026-12-0${i + 2}`;
      expect(isTopicComplete(topics[i])).toBe(true);
    }

    const due = getDueReviews(topics, '2026-12-10', 5);
    expect(due.dueToday).toHaveLength(5);
    expect(due.carriedOverCount).toBe(2);

    const forgot = applyReviewChoice(topics[0], 'forgot', '2026-12-10');
    expect(forgot.reviewStage).toBe(0);
    expect(forgot.nextReviewDate).toBe('2026-12-11');

    topics[1].reviewStage = 4;
    const grad = applyReviewChoice(topics[1], 'easy', '2026-12-10');
    expect(grad.nextReviewDate).toBeNull();
  });

  it('validates and preserves data on JSON export/import', async () => {
    const db1 = createTestDB();
    await useAppStore.getState().initialize(db1);
    await useAppStore
      .getState()
      .updateTopicText('S01', { explanationNote: 'Git branching', proofLink: 'pr.md' }, db1);

    const payload = await exportDatabasePayload(db1);
    expect(() => validateExportPayload({ invalid: true })).toThrow();

    const db2 = createTestDB();
    await ensureDatabaseInitialized(db2);
    await importDatabasePayload(payload, 'overwrite', db2);
    const s01 = await db2.topics.get('S01');
    expect(s01?.explanationNote).toBe('Git branching');

    await db1.delete();
    await db2.delete();
  });
});
