import curriculumRaw from '@/data/curriculum.json';
import type {
  CurriculumDiff,
  CurriculumFile,
  CurriculumModuleSeed,
  CurriculumTopicSeed,
  LevelId,
  LevelRating,
  Module,
  ProofType,
  Topic,
  Track,
} from '@/types/models';

export interface LevelMeta {
  id: LevelId;
  name: string;
  defaultI: number;
  defaultJ: number;
}

export const LEVEL_METADATA: LevelMeta[] = [
  { id: 'L0', name: 'Software Engineering Fundamentals', defaultI: 9, defaultJ: 10 },
  { id: 'L1', name: 'LLM 101', defaultI: 8, defaultJ: 7 },
  { id: 'L2', name: 'Working with LLM APIs (Orchestration)', defaultI: 8, defaultJ: 10 },
  { id: 'L3', name: 'Prompt Engineering', defaultI: 5, defaultJ: 8 },
  { id: 'L4', name: 'RAG', defaultI: 10, defaultJ: 9 },
  { id: 'L5', name: 'AI Agents', defaultI: 9, defaultJ: 7 },
  { id: 'L6', name: 'Context Engineering', defaultI: 6, defaultJ: 8 },
  { id: 'L7', name: 'LLM Evaluations', defaultI: 8, defaultJ: 10 },
  { id: 'L8', name: 'AI Security', defaultI: 5, defaultJ: 7 },
  { id: 'L9', name: 'AI System Design', defaultI: 9, defaultJ: 8 },
  { id: 'L10', name: 'LLMOps: From Development to Production', defaultI: 7, defaultJ: 9 },
  { id: 'L11', name: 'Managed AI Platforms', defaultI: 6, defaultJ: 7 },
  { id: 'L12', name: 'Multimodal 101: Beyond Text', defaultI: 4, defaultJ: 5 },
  { id: 'L13', name: 'Fine-Tuning', defaultI: 7, defaultJ: 3 },
  { id: 'L14', name: 'Projects', defaultI: 10, defaultJ: 6 },
  { id: 'L15', name: 'GenAI / AI Engineer Interview Prep', defaultI: 9, defaultJ: 1 },
];

export function createDefaultLevelRatings(): Record<LevelId, LevelRating> {
  const result = {} as Record<LevelId, LevelRating>;
  for (const meta of LEVEL_METADATA) {
    result[meta.id] = { I: meta.defaultI, J: meta.defaultJ };
  }
  return result;
}

const VALID_TRACKS = new Set<Track>(['AI', 'SWE', 'PRJ']);
const VALID_PROOFS = new Set<ProofType>([
  'code',
  'design',
  'deploy',
  'writeup',
  'project',
]);
const VALID_LEVELS = new Set<LevelId>(LEVEL_METADATA.map((m) => m.id));

export const DEFAULT_CURRICULUM: CurriculumFile = curriculumRaw as CurriculumFile;

export function validateCurriculumFile(raw: unknown): CurriculumFile {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Curriculum must be a JSON object');
  }
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.modules) || !Array.isArray(obj.topics)) {
    throw new Error('Curriculum must contain "modules" and "topics" arrays');
  }
  if (obj.modules.length === 0 || obj.topics.length === 0) {
    throw new Error('Curriculum modules and topics cannot be empty');
  }

  const moduleIds = new Set<string>();
  const modules: CurriculumModuleSeed[] = obj.modules.map((m, idx) => {
    if (!m || typeof m !== 'object') {
      throw new Error(`Invalid module at index ${idx}`);
    }
    const mod = m as Record<string, unknown>;
    if (typeof mod.id !== 'string' || !mod.id.trim()) {
      throw new Error(`Invalid module id at index ${idx}`);
    }
    if (moduleIds.has(mod.id)) {
      throw new Error(`Duplicate module id: ${mod.id}`);
    }
    moduleIds.add(mod.id);

    if (!VALID_TRACKS.has(mod.track as Track)) {
      throw new Error(`Invalid track on module ${mod.id}`);
    }
    if (typeof mod.nameEn !== 'string' || !mod.nameEn.trim()) {
      throw new Error(`Missing nameEn on module ${mod.id}`);
    }
    if (typeof mod.nameKn !== 'string' || !mod.nameKn.trim()) {
      throw new Error(`Missing nameKn on module ${mod.id}`);
    }
    const defaultLevel = (mod.defaultLevel as LevelId) ?? 'L0';
    if (!VALID_LEVELS.has(defaultLevel)) {
      throw new Error(`Invalid defaultLevel on module ${mod.id}`);
    }
    const defaultProofType = (mod.defaultProofType as ProofType) ?? 'code';
    if (!VALID_PROOFS.has(defaultProofType)) {
      throw new Error(`Invalid defaultProofType on module ${mod.id}`);
    }

    return {
      id: mod.id.trim(),
      track: mod.track as Track,
      nameEn: mod.nameEn.trim(),
      nameKn: mod.nameKn.trim(),
      defaultLevel,
      defaultProofType,
      accentColor:
        typeof mod.accentColor === 'string' && mod.accentColor.trim()
          ? mod.accentColor.trim()
          : '#6E84E8',
    };
  });

  const topicIds = new Set<string>();
  const topics: CurriculumTopicSeed[] = obj.topics.map((t, idx) => {
    if (!t || typeof t !== 'object') {
      throw new Error(`Invalid topic at index ${idx}`);
    }
    const tp = t as Record<string, unknown>;
    if (typeof tp.id !== 'string' || !tp.id.trim()) {
      throw new Error(`Invalid topic id at index ${idx}`);
    }
    if (topicIds.has(tp.id)) {
      throw new Error(`Duplicate topic id: ${tp.id}`);
    }
    topicIds.add(tp.id);

    if (!VALID_TRACKS.has(tp.track as Track)) {
      throw new Error(`Invalid track on topic ${tp.id}`);
    }
    if (typeof tp.moduleId !== 'string' || !moduleIds.has(tp.moduleId)) {
      throw new Error(`Unknown moduleId on topic ${tp.id}`);
    }
    if (!VALID_LEVELS.has(tp.level as LevelId)) {
      throw new Error(`Invalid level on topic ${tp.id}`);
    }
    if (typeof tp.title !== 'string' || !tp.title.trim()) {
      throw new Error(`Missing title on topic ${tp.id}`);
    }
    if (!VALID_PROOFS.has(tp.proofType as ProofType)) {
      throw new Error(`Invalid proofType on topic ${tp.id}`);
    }

    return {
      id: tp.id.trim(),
      track: tp.track as Track,
      moduleId: tp.moduleId.trim(),
      level: tp.level as LevelId,
      order: typeof tp.order === 'number' && Number.isFinite(tp.order) ? tp.order : idx + 1,
      title: tp.title.trim(),
      proofType: tp.proofType as ProofType,
      after: Array.isArray(tp.after)
        ? tp.after.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        : [],
      optional: Boolean(tp.optional),
      volatile: Boolean(tp.volatile),
      suggestKnown: Boolean(tp.suggestKnown),
    };
  });

  return { modules, topics };
}

export function computeCurriculumDiff(
  currentTopics: Topic[],
  incoming: CurriculumFile,
): CurriculumDiff {
  const currentById = new Map(currentTopics.map((t) => [t.id, t]));
  const incomingById = new Map(incoming.topics.map((t) => [t.id, t]));

  const added: CurriculumTopicSeed[] = [];
  const renamed: { id: string; oldTitle: string; newTitle: string }[] = [];
  let unchangedCount = 0;

  for (const inc of incoming.topics) {
    const cur = currentById.get(inc.id);
    if (!cur) {
      added.push(inc);
    } else if (cur.title !== inc.title) {
      renamed.push({ id: inc.id, oldTitle: cur.title, newTitle: inc.title });
    } else {
      unchangedCount += 1;
    }
  }

  const removed = currentTopics.filter((t) => !incomingById.has(t.id));

  return { added, removed, renamed, unchangedCount };
}

export function createInitialModules(
  curriculum: CurriculumFile = DEFAULT_CURRICULUM,
): Module[] {
  return curriculum.modules.map((m) => ({
    id: m.id,
    track: m.track,
    nameEn: m.nameEn,
    nameKn: m.nameKn,
    defaultLevel: m.defaultLevel,
    defaultProofType: m.defaultProofType,
    accentColor: m.accentColor,
    milestoneText: `${m.nameEn} milestone`,
    milestoneDone: false,
  }));
}

export function createTopicFromSeed(seed: CurriculumTopicSeed): Topic {
  return {
    id: seed.id,
    track: seed.track,
    moduleId: seed.moduleId,
    level: seed.level,
    order: seed.order,
    title: seed.title,
    proofType: seed.proofType,
    after: seed.after,
    optional: seed.optional,
    volatile: seed.volatile,
    suggestKnown: seed.suggestKnown,
    learned: false,
    explained: false,
    proven: false,
    explanationNote: '',
    proofLink: '',
    notes: '',
    minutesSpent: 0,
    secondsSpent: 0,
    daysSpent: 0,
    knownAlready: false,
    completedAt: null,
    difficultyAtCompletion: null,
    reviewStage: 0,
    nextReviewDate: null,
    lastReviewedAt: null,
  };
}

export function createInitialTopics(
  curriculum: CurriculumFile = DEFAULT_CURRICULUM,
): Topic[] {
  return curriculum.topics.map(createTopicFromSeed);
}
