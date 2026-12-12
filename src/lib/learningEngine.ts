import { LEVEL_METADATA, createDefaultLevelRatings } from '@/data/curriculum';
import {
  addDays,
  daysBetween,
  getWeekStart,
  toLocalDateString,
} from '@/lib/dateUtils';
import type {
  ActiveTimerState,
  DailyWork,
  DifficultyLevel,
  GoalMode,
  LevelId,
  LevelRating,
  ReviewChoice,
  Settings,
  Tier,
  Topic,
  Track,
} from '@/types/models';

export const REVIEW_INTERVALS: readonly [number, number, number, number, number] = [
  1, 3, 7, 21, 45,
];

export const DAILY_REVIEW_LIMIT = 5;

/**
 * A topic is complete iff all three checkpoints are true and required evidence fields are non-empty.
 */
export function isTopicComplete(topic: Topic): boolean {
  return (
    Boolean(topic.learned) &&
    Boolean(topic.explained) &&
    topic.explanationNote.trim().length > 0 &&
    Boolean(topic.proven) &&
    topic.proofLink.trim().length > 0
  );
}

/**
 * Returns incomplete soft prerequisite topics for a given topic.
 */
export function getIncompletePrerequisites(
  topic: Topic,
  allTopics: Topic[],
): Topic[] {
  if (!topic.after || topic.after.length === 0) return [];
  const byId = new Map(allTopics.map((t) => [t.id, t]));
  const missing: Topic[] = [];
  for (const reqId of topic.after) {
    const req = byId.get(reqId);
    if (req && !isTopicComplete(req)) {
      missing.push(req);
    }
  }
  return missing;
}

/**
 * "Next topic" per track = first incomplete topic in recommended order whose prerequisites are complete
 * (fallback: first incomplete topic in recommended order).
 */
export function getNextTopicForTrack(
  topics: Topic[],
  track: Track,
): Topic | null {
  const incomplete = topics
    .filter((t) => t.track === track && !isTopicComplete(t))
    .sort((a, b) => a.order - b.order);

  if (incomplete.length === 0) return null;

  const ready = incomplete.find(
    (t) => getIncompletePrerequisites(t, topics).length === 0,
  );
  return ready ?? incomplete[0];
}

export function validateCheckpointToggle(
  topic: Topic,
  checkpoint: 'learned' | 'explained' | 'proven',
  nextChecked: boolean,
): 'explainedRequiredError' | 'proofRequiredError' | null {
  if (!nextChecked) return null;
  if (checkpoint === 'explained' && topic.explanationNote.trim().length === 0) {
    return 'explainedRequiredError';
  }
  if (checkpoint === 'proven' && topic.proofLink.trim().length === 0) {
    return 'proofRequiredError';
  }
  return null;
}

export function getTopicRatings(
  level: LevelId,
  levelRatings: Record<LevelId, LevelRating> | undefined,
): LevelRating {
  const defaults = createDefaultLevelRatings();
  return levelRatings?.[level] ?? defaults[level];
}

export function getTopicRatingValue(
  level: LevelId,
  levelRatings: Record<LevelId, LevelRating> | undefined,
  goalMode: GoalMode,
): number {
  const { I, J } = getTopicRatings(level, levelRatings);
  if (goalMode === 'interview') return I;
  if (goalMode === 'job') return J;
  return (I + J) / 2;
}

export function getTierFromValue(value: number): Tier {
  if (value >= 8.5) return 'essential';
  if (value >= 7) return 'important';
  return 'extra';
}

export function getTierRank(tier: Tier): number {
  if (tier === 'essential') return 3;
  if (tier === 'important') return 2;
  return 1;
}

export function getTopicTier(
  topic: Pick<Topic, 'level'>,
  levelRatings: Record<LevelId, LevelRating> | undefined,
  goalMode: GoalMode,
): { value: number; tier: Tier; ratings: LevelRating } {
  const ratings = getTopicRatings(topic.level, levelRatings);
  const value = getTopicRatingValue(topic.level, levelRatings, goalMode);
  const tier = getTierFromValue(value);
  return { value, tier, ratings };
}

export interface LevelBreakdownItem {
  level: LevelId;
  name: string;
  done: number;
  total: number;
  I: number;
  J: number;
}

export interface ReadinessResult {
  interviewPct: number;
  jobPct: number;
  interviewNumerator: number;
  interviewDenominator: number;
  jobNumerator: number;
  jobDenominator: number;
  perLevel: LevelBreakdownItem[];
}

/**
 * Interview readiness % = sum(I of completed topics) / sum(I of all non-optional topics).
 * Job readiness % = sum(J of completed topics) / sum(J of all non-optional topics).
 * Optional topics count in numerator if completed, never in denominator.
 */
export function computeReadinessPercentages(
  topics: Topic[],
  levelRatings: Record<LevelId, LevelRating> | undefined,
): ReadinessResult {
  let interviewNumerator = 0;
  let interviewDenominator = 0;
  let jobNumerator = 0;
  let jobDenominator = 0;

  for (const t of topics) {
    const { I, J } = getTopicRatings(t.level, levelRatings);
    if (!t.optional) {
      interviewDenominator += I;
      jobDenominator += J;
    }
    if (isTopicComplete(t)) {
      interviewNumerator += I;
      jobNumerator += J;
    }
  }

  const interviewPct =
    interviewDenominator > 0
      ? Math.min(100, Math.round((interviewNumerator / interviewDenominator) * 100))
      : 0;
  const jobPct =
    jobDenominator > 0
      ? Math.min(100, Math.round((jobNumerator / jobDenominator) * 100))
      : 0;

  const perLevel: LevelBreakdownItem[] = LEVEL_METADATA.map((meta) => {
    const lvlTopics = topics.filter((t) => t.level === meta.id);
    const done = lvlTopics.filter(isTopicComplete).length;
    const { I, J } = getTopicRatings(meta.id, levelRatings);
    return {
      level: meta.id,
      name: meta.name,
      done,
      total: lvlTopics.length,
      I,
      J,
    };
  }).filter((item) => item.total > 0);

  return {
    interviewPct,
    jobPct,
    interviewNumerator,
    interviewDenominator,
    jobNumerator,
    jobDenominator,
    perLevel,
  };
}

/**
 * Normal completion review schedule: starts at stage 0 (+1 day).
 */
export function computeCompletionSchedule(
  _difficulty: DifficultyLevel,
  completedDate: string,
): { reviewStage: 0 | 1; nextReviewDate: string } {
  const reviewStage = 0;
  return {
    reviewStage,
    nextReviewDate: addDays(completedDate, REVIEW_INTERVALS[reviewStage]),
  };
}

/**
 * "Already know" completion starts review schedule at the second stage (stage 1 = +3 days).
 */
export function computeKnownAlreadySchedule(completedDate: string): {
  reviewStage: 1;
  nextReviewDate: string;
} {
  return {
    reviewStage: 1,
    nextReviewDate: addDays(completedDate, REVIEW_INTERVALS[1]),
  };
}

export function applyReviewChoice(
  topic: Topic,
  choice: ReviewChoice,
  todayDate: string,
  nowIso: string = new Date().toISOString(),
): Pick<Topic, 'reviewStage' | 'nextReviewDate' | 'lastReviewedAt'> {
  if (choice === 'forgot') {
    return {
      reviewStage: 0,
      nextReviewDate: addDays(todayDate, REVIEW_INTERVALS[0]),
      lastReviewedAt: nowIso,
    };
  }

  if (choice === 'difficult') {
    return {
      reviewStage: topic.reviewStage,
      nextReviewDate: addDays(todayDate, 3),
      lastReviewedAt: nowIso,
    };
  }

  if (topic.reviewStage >= 4) {
    return {
      reviewStage: 4,
      nextReviewDate: null,
      lastReviewedAt: nowIso,
    };
  }

  const nextStage = (topic.reviewStage + 1) as 0 | 1 | 2 | 3 | 4;
  return {
    reviewStage: nextStage,
    nextReviewDate: addDays(todayDate, REVIEW_INTERVALS[nextStage]),
    lastReviewedAt: nowIso,
  };
}

export interface DueReviewResult {
  dueToday: Topic[];
  totalDue: number;
  doneToday: number;
  remainingQuota: number;
  carriedOverCount: number;
}

export function getDueReviews(
  topics: Topic[],
  todayDate: string,
  dailyLimit: number = DAILY_REVIEW_LIMIT,
): DueReviewResult {
  const doneToday = topics.filter((t) => {
    if (!t.lastReviewedAt) return false;
    return toLocalDateString(new Date(t.lastReviewedAt)) === todayDate;
  }).length;

  const remainingQuota = Math.max(0, dailyLimit - doneToday);

  const allDue = topics
    .filter(
      (t) =>
        isTopicComplete(t) &&
        t.nextReviewDate !== null &&
        t.nextReviewDate <= todayDate,
    )
    .sort((a, b) => {
      const dateCmp = (a.nextReviewDate ?? '').localeCompare(
        b.nextReviewDate ?? '',
      );
      if (dateCmp !== 0) return dateCmp;
      return a.order - b.order;
    });

  const dueToday = allDue.slice(0, remainingQuota);
  const carriedOverCount = Math.max(0, allDue.length - dueToday.length);

  return {
    dueToday,
    totalDue: allDue.length,
    doneToday,
    remainingQuota,
    carriedOverCount,
  };
}

export interface WeeklyAndFinishSummary {
  weekStart: string;
  completedThisWeek: number;
  targetPerWeek: number;
  completedTotal: number;
  totalTopics: number;
  expectedCompleted: number;
  paceDiff: number;
  paceStatus: 'ahead' | 'on_track' | 'behind';
  estimatedFinishDate: string | null;
  avgTopicsPerWeekLast4Weeks: number | null;
}

/**
 * Week starts Monday (weekday 1).
 * Estimated finish date is based on actual average of the last 4 weeks (28 days)
 * and appears only after at least 2 weeks (14 days) of data.
 */
export function computeWeeklyAndFinishSummary(
  topics: Topic[],
  settings: Pick<Settings, 'startDate' | 'targetTopicsPerWeek'>,
  todayDate: string,
): WeeklyAndFinishSummary {
  const weekStart = getWeekStart(todayDate, 1); // Monday
  const completedTopics = topics.filter(isTopicComplete);

  const completedThisWeek = completedTopics.filter((t) => {
    if (!t.completedAt) return false;
    const localDoneDate = toLocalDateString(new Date(t.completedAt));
    return localDoneDate >= weekStart && localDoneDate <= todayDate;
  }).length;

  const daysSinceStart = Math.max(0, daysBetween(settings.startDate, todayDate));
  const expectedCompleted = Math.min(
    topics.length,
    Math.floor((daysSinceStart / 7) * settings.targetTopicsPerWeek),
  );
  const paceDiff = completedTopics.length - expectedCompleted;
  const paceStatus =
    paceDiff > 0 ? 'ahead' : paceDiff === 0 ? 'on_track' : 'behind';

  let estimatedFinishDate: string | null = null;
  let avgTopicsPerWeekLast4Weeks: number | null = null;

  if (daysSinceStart >= 14) {
    const windowDays = Math.min(28, daysSinceStart + 1);
    const windowStart = addDays(todayDate, -(windowDays - 1));
    const completedInWindow = completedTopics.filter((t) => {
      if (!t.completedAt) return false;
      const localDoneDate = toLocalDateString(new Date(t.completedAt));
      return localDoneDate >= windowStart && localDoneDate <= todayDate;
    }).length;

    const weeksInWindow = windowDays / 7;
    avgTopicsPerWeekLast4Weeks =
      weeksInWindow > 0 ? completedInWindow / weeksInWindow : 0;

    const remainingTopics = topics.length - completedTopics.length;
    if (remainingTopics === 0) {
      estimatedFinishDate = todayDate;
    } else if (avgTopicsPerWeekLast4Weeks > 0) {
      const daysNeeded = Math.ceil(
        (remainingTopics / avgTopicsPerWeekLast4Weeks) * 7,
      );
      estimatedFinishDate = addDays(todayDate, daysNeeded);
    }
  }

  return {
    weekStart,
    completedThisWeek,
    targetPerWeek: settings.targetTopicsPerWeek,
    completedTotal: completedTopics.length,
    totalTopics: topics.length,
    expectedCompleted,
    paceDiff,
    paceStatus,
    estimatedFinishDate,
    avgTopicsPerWeekLast4Weeks,
  };
}

/**
 * Computes study time stats excluding knownAlready topics.
 */
export function computeStudyTimeStats(
  topics: Topic[],
  dailyWork: DailyWork[],
  todayDate: string,
): { todaySeconds: number; totalSeconds: number; distinctDays: number } {
  const knownIds = new Set(
    topics.filter((t) => t.knownAlready).map((t) => t.id),
  );

  const todaySeconds = dailyWork
    .filter((d) => d.date === todayDate && !knownIds.has(d.topicId))
    .reduce((sum, d) => sum + d.totalSeconds, 0);

  const totalSeconds = topics
    .filter((t) => !t.knownAlready)
    .reduce((sum, t) => sum + (t.secondsSpent ?? t.minutesSpent * 60), 0);

  const distinctDays = new Set(
    dailyWork.filter((d) => !knownIds.has(d.topicId)).map((d) => d.date),
  ).size;

  return { todaySeconds, totalSeconds, distinctDays };
}

export function computeElapsedMs(
  timer: Pick<
    ActiveTimerState,
    'startedAt' | 'pausedAt' | 'totalPausedMs' | 'endedAt' | 'status'
  >,
  nowMs: number = Date.now(),
): number {
  if (timer.status === 'stopped_unsubmitted') {
    const end = timer.endedAt ?? nowMs;
    return Math.max(0, end - timer.startedAt - timer.totalPausedMs);
  }
  if (timer.status === 'paused') {
    const pausePoint = timer.pausedAt ?? nowMs;
    return Math.max(0, pausePoint - timer.startedAt - timer.totalPausedMs);
  }
  return Math.max(0, nowMs - timer.startedAt - timer.totalPausedMs);
}
