export type Language = 'kn' | 'en';
export type ThemeMode = 'dark' | 'light' | 'system';
export type GoalMode = 'both' | 'interview' | 'job';
export type DifficultyLevel = 1 | 2 | 3; // 1 = Easy, 2 = Moderate, 3 = Difficult
export type ReviewChoice = 'forgot' | 'difficult' | 'easy';
export type Track = 'AI' | 'SWE' | 'PRJ';
export type ProofType = 'code' | 'design' | 'deploy' | 'writeup' | 'project';
export type Tier = 'essential' | 'important' | 'extra';
export type LevelId =
  | 'L0'
  | 'L1'
  | 'L2'
  | 'L3'
  | 'L4'
  | 'L5'
  | 'L6'
  | 'L7'
  | 'L8'
  | 'L9'
  | 'L10'
  | 'L11'
  | 'L12'
  | 'L13'
  | 'L14'
  | 'L15';

export interface LevelRating {
  I: number; // interviewWeight 0..10
  J: number; // jobWeight 0..10
}

export interface Topic {
  id: string; // e.g. "A01", "S01", "P01"
  track: Track;
  moduleId: string; // e.g. "AI-1", "SWE-1", "PRJ-1"
  level: LevelId;
  order: number; // recommended order within track
  title: string; // Exact English title, never translated or altered
  proofType: ProofType;
  after: string[]; // soft prerequisite topic IDs
  optional: boolean;
  volatile: boolean;
  suggestKnown: boolean;

  // User state
  learned: boolean;
  explained: boolean;
  proven: boolean;
  explanationNote: string;
  proofLink: string;
  notes: string;
  minutesSpent: number;
  secondsSpent: number;
  daysSpent: number;
  knownAlready: boolean;
  completedAt: string | null;
  difficultyAtCompletion: DifficultyLevel | null;
  reviewStage: 0 | 1 | 2 | 3 | 4;
  nextReviewDate: string | null; // YYYY-MM-DD local date
  lastReviewedAt: string | null; // ISO timestamp
}

export interface Module {
  id: string; // e.g. "SWE-1", "AI-1", "PRJ-1"
  track: Track;
  nameEn: string;
  nameKn: string;
  defaultLevel: LevelId;
  defaultProofType: ProofType;
  accentColor: string;
  milestoneText: string;
  milestoneDone: boolean;
}

export interface CurriculumModuleSeed {
  id: string;
  track: Track;
  nameEn: string;
  nameKn: string;
  defaultLevel: LevelId;
  defaultProofType: ProofType;
  accentColor: string;
}

export interface CurriculumTopicSeed {
  id: string;
  track: Track;
  moduleId: string;
  level: LevelId;
  order: number;
  title: string;
  proofType: ProofType;
  after: string[];
  optional: boolean;
  volatile: boolean;
  suggestKnown: boolean;
}

export interface CurriculumFile {
  modules: CurriculumModuleSeed[];
  topics: CurriculumTopicSeed[];
}

export interface CurriculumDiff {
  added: CurriculumTopicSeed[];
  removed: Topic[];
  renamed: { id: string; oldTitle: string; newTitle: string }[];
  unchangedCount: number;
}

export interface StudySession {
  id: string;
  topicId: string;
  startedAt: number; // epoch ms
  endedAt: number; // epoch ms
  durationSeconds: number;
  studyDate: string; // YYYY-MM-DD local date
  submitted: boolean;
}

export type TimerStatus = 'running' | 'paused' | 'stopped_unsubmitted';

export interface ActiveTimerState {
  id: 'active';
  sessionId: string;
  topicId: string;
  startedAt: number; // epoch ms
  pausedAt: number | null; // epoch ms when paused
  totalPausedMs: number;
  lastActiveAt: number; // epoch ms heartbeat for crash/close recovery
  endedAt: number | null; // epoch ms when stopped
  studyDate: string; // YYYY-MM-DD local date
  status: TimerStatus;
  submitted: boolean;
}

export interface DailyWork {
  id: string; // `${date}_${topicId}`
  date: string; // YYYY-MM-DD local date
  topicId: string;
  sessionIds: string[];
  totalSeconds: number;
  workNote: string;
  submittedAt: string; // ISO timestamp
}

export interface ArchivedTopic {
  id: string | number;
  moduleId: string | number;
  moduleName: string;
  title: string;
  learned: boolean;
  explained: boolean;
  demonstrated: boolean;
  explanationNote: string;
  codeLink: string;
  notes: string;
  minutesSpent: number;
  secondsSpent: number;
  daysSpent: number;
  completedAt: string | null;
  difficultyAtCompletion: DifficultyLevel | null;
  reviewStage: 0 | 1 | 2 | 3 | 4;
  nextReviewDate: string | null;
  lastReviewedAt: string | null;
  archivedAt: string; // ISO timestamp
}

export interface Settings {
  id: 'default';
  startDate: string; // YYYY-MM-DD local date
  targetTopicsPerWeek: number; // default 5
  language: Language; // default 'kn'
  theme: ThemeMode; // default 'dark'
  goalMode: GoalMode; // default 'both'
  levelRatings: Record<LevelId, LevelRating>;
  remindersEnabled: boolean; // default false
  reminderTime: string; // default '20:00'
  weeklyReviewWeekday: number; // 1 = Monday (default) .. 0 = Sunday
  onboardingCompleted: boolean;
  lastReminderDate?: string | null;
  lastBackupAt?: string | null;
  legacyMigrationBannerPending?: boolean;
}

export interface WeeklyReview {
  id: string;
  weekStart: string; // YYYY-MM-DD local date
  completedTopics: number;
  focusMinutes: number;
  learnedThisWeek: string;
  difficultThisWeek: string;
  nextWeekGoal: string;
  savedAt: string; // ISO timestamp
}

export interface ExportPayload {
  schemaVersion: 1 | 2;
  app: 'ai-kalika-payana';
  exportedAt: string;
  data: {
    topics: Topic[];
    modules: Module[];
    studySessions: StudySession[];
    dailyWork: DailyWork[];
    settings: Settings;
    weeklyReviews: WeeklyReview[];
    archive?: ArchivedTopic[];
  };
}
