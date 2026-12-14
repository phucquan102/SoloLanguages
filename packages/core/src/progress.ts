import { DAILY_TEST_XP } from './rules.ts';
import type {PlacementResult} from './placement.ts';
import type { ExamSectionScore } from './scoring.ts';
import { clampBox, initialSrs, ratedSrs, reviewedSrs } from './srs.ts';
import type { RecallRating } from './srs.ts';

export const PROGRESS_VERSION = 1;

export interface QuestCompletion {
  /** Local date key (YYYY-MM-DD) of completion. */
  readonly at: string;
  /** XP awarded for this quest, awarded once. */
  readonly xp: number;
}

export interface ExamScoreRecord {
  readonly points: number;
  readonly maxPoints: number;
  readonly requiredPoints: number;
  readonly sectionScores?: readonly ExamSectionScore[];
}

export interface TestRecord {
  readonly lastExamScore?: ExamScoreRecord;
  readonly bestExamScore?: ExamScoreRecord;
  readonly attempts: number;
  /** Sticky: once passed, a later failed retake does not undo it. */
  readonly passed: boolean;
  readonly bestCorrect: number;
  readonly bestTotal: number;
  readonly lastCorrect: number;
  readonly lastTotal: number;
  readonly xpAwarded: number;
  /** Questions missed in the latest attempt ("needs review"). */
  readonly wrongQuestionIds: readonly string[];
  readonly lastAt: string;
}

/** Review state of a learned word: "Đang ôn" (default once learned) or "Tạm bỏ ôn". Pausing is not mastery. */
export type VocabState = 'reviewing' | 'paused';

export interface VocabEntry {
  /** Date key of the completed lesson that introduced the word. */
  readonly learnedAt: string;
  /** Learn order (1, 2, 3, ...); the highest is the newest word. */
  readonly order: number;
  readonly state: VocabState;
  /** Leitner box 1-5. */
  readonly box: number;
  /** Date key of the next review; due when this is today or earlier. */
  readonly due: string;
  readonly right: number;
  readonly wrong: number;
  readonly lastAt?: string;
}

export type ErrorSource = 'lesson' | 'test' | 'review';

/** A wrong answer, grouped by lesson/test question (`q:<id>`) or by reviewed word (`w:<id>`). */
export interface ErrorEntry {
  readonly kind: 'question' | 'word';
  /** Question id or vocab id. */
  readonly ref: string;
  readonly count: number;
  readonly lastAt: string;
  readonly sources: readonly ErrorSource[];
}

export const questionErrorKey = (id: string): string => `q:${id}`;
export const wordErrorKey = (id: string): string => `w:${id}`;
const MAX_ERRORS = 500;

/** Progress of one learner in one language + course. Plain JSON. */
export interface Progress {
  /** A route preference, never a record of completed learning or earned XP. */
  readonly startingPoint?: {readonly dayId:string;readonly source:'manual'|'assessment';readonly at:string};
  readonly placement?: PlacementResult & {readonly at:string};
  readonly version: typeof PROGRESS_VERSION;
  readonly xp: number;
  /** lessonId -> date key. A lesson completed once stays done even when replayed. */
  readonly lessonsDone: Readonly<Record<string, string>>;
  readonly quests: Readonly<Record<string, QuestCompletion>>;
  readonly tests: Readonly<Record<string, TestRecord>>;
  /**
   * Learned words by vocab id (a word is learned when a completed lesson lists it in `vocabIds`) with review state and
   * SRS box. Added after the first release: data saved without it loads with an empty pool.
   */
  readonly vocab: Readonly<Record<string, VocabEntry>>;
  /** Wrong answers from lessons, Daily Tests and review quizzes. Same compatibility note as `vocab`. */
  readonly errors: Readonly<Record<string, ErrorEntry>>;
  /** Self-reported handwriting practice. Counts activity, never mastery or correctness. */
  readonly writing?: Readonly<Record<string, { readonly attempts: number; readonly lastAt: string }>>;
}

export function emptyProgress(): Progress {
  return { version: PROGRESS_VERSION, xp: 0, lessonsDone: {}, quests: {}, tests: {}, vocab: {}, errors: {} };
}

export type ProgressAction =
  | {readonly type:'starting-point-set';readonly dayId:string;readonly source:'manual'|'assessment';readonly at:string}
  | {readonly type:'placement-evaluated';readonly result:PlacementResult;readonly at:string}
  | { readonly type: 'writing-practised'; readonly vocabId: string; readonly at: string }
  | {
    readonly type: 'lesson-completed';
    readonly lessonId: string;
    readonly quest: { readonly id: string; readonly xp: number; readonly lessonIds: readonly string[] };
    readonly at: string;
    /** Words this lesson introduces; each becomes "learned" (Đang ôn, box 1, due today). No XP. */
    readonly vocabIds?: readonly string[];
    /** Questions answered wrong at least once in this run, for the error notebook. */
    readonly wrongQuestionIds?: readonly string[];
  }
  | {
    readonly type: 'test-submitted';
    readonly examScore?: ExamScoreRecord;
    readonly testId: string;
    readonly correct: number;
    readonly total: number;
    readonly passed: boolean;
    readonly wrongQuestionIds: readonly string[];
    readonly at: string;
    /** XP granted on the first pass only. Defaults to the product rule. */
    readonly firstPassXp?: number;
  }
  /** Tạm bỏ ôn / Thêm lại. A word that is not learned, or already in that state, changes nothing. Never pays XP. */
  | { readonly type: 'vocab-state'; readonly vocabId: string; readonly state: VocabState }
  | { readonly type: 'vocab-added'; readonly vocabId: string; readonly at: string }
  /** One scored answer of a review quiz for one word: moves the SRS box and keeps/clears the word's error. Never pays XP. */
  | { readonly type: 'review-answered'; readonly vocabId: string; readonly correct: boolean; readonly at: string }
  | { readonly type: 'recall-rated'; readonly vocabId: string; readonly rating: RecallRating; readonly at: string }
  | { readonly type: 'error-dismiss'; readonly key: string }
  | { readonly type: 'reset' };

export const own = <T>(record: Readonly<Record<string, T>>, key: string): T | undefined =>
  Object.hasOwn(record, key) ? record[key] : undefined;

export function isReviewPending(entry: VocabEntry | undefined, today: string): boolean {
  return Boolean(entry && entry.state === 'reviewing' && entry.due <= today && entry.lastAt !== today);
}

const safeXp = (value: number): number => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

function recordErrors(
  errors: Readonly<Record<string, ErrorEntry>>, keys: readonly { readonly kind: ErrorEntry['kind']; readonly ref: string }[], source: ErrorSource, at: string,
): Readonly<Record<string, ErrorEntry>> {
  if (keys.length === 0) return errors;
  const next: Record<string, ErrorEntry> = { ...errors };
  for (const { kind, ref } of keys) {
    const key = kind === 'question' ? questionErrorKey(ref) : wordErrorKey(ref);
    const previous = own(next, key);
    next[key] = {
      kind, ref, count: (previous?.count ?? 0) + 1, lastAt: at,
      sources: previous?.sources.includes(source) ? previous.sources : [...(previous?.sources ?? []), source],
    };
  }
  const entries = Object.entries(next);
  if (entries.length <= MAX_ERRORS) return next;
  return Object.fromEntries(entries.sort((a, b) => b[1].lastAt.localeCompare(a[1].lastAt)).slice(0, MAX_ERRORS));
}

const questionRefs = (ids: readonly string[]) => [...new Set(ids)].map((ref) => ({ kind: 'question' as const, ref }));

function addVocabulary(vocab: Progress['vocab'], ids: readonly string[], at: string): Progress['vocab'] {
  const fresh = [...new Set(ids)].filter((id) => own(vocab, id) === undefined);
  if (fresh.length === 0) return vocab;
  let order = Object.values(vocab).reduce((max, entry) => Math.max(max, entry.order), 0);
  const added: Record<string, VocabEntry> = Object.create(null);
  for (const id of fresh) {
    added[id] = { learnedAt: at, order: ++order, state: 'reviewing', ...initialSrs(at), right: 0, wrong: 0 };
  }
  return { ...vocab, ...added };
}

/**
 * Pure reducer. XP rules: a quest pays once, when its last lesson is completed; replaying earns nothing.
 * A Daily Test pays once, on the first passing attempt; failed attempts and retakes earn nothing.
 * Returns the same object when an action changes nothing.
 */
export function progressReducer(state: Progress, action: ProgressAction): Progress {
  switch (action.type) {
    case 'starting-point-set':return {...state,startingPoint:{dayId:action.dayId,source:action.source,at:action.at}};
    case 'placement-evaluated':return {...state,placement:{...action.result,at:action.at}};
    case 'writing-practised': {
      if (!own(state.vocab, action.vocabId)) return state;
      const previous = state.writing && own(state.writing, action.vocabId);
      return { ...state, writing: { ...state.writing, [action.vocabId]: { attempts: (previous?.attempts ?? 0) + 1, lastAt: action.at } } };
    }
    case 'reset':
      return emptyProgress();
    case 'lesson-completed': {
      const alreadyDone = own(state.lessonsDone, action.lessonId) !== undefined;
      const lessonsDone = alreadyDone ? state.lessonsDone : { ...state.lessonsDone, [action.lessonId]: action.at };
      // Learned words: only new ids are added, so a replay never resets a box or state.
      const vocab = addVocabulary(state.vocab, action.vocabIds ?? [], action.at);
      const errors = recordErrors(state.errors, questionRefs(action.wrongQuestionIds ?? []), 'lesson', action.at);
      const { quest } = action;
      const questDone = own(state.quests, quest.id) !== undefined;
      const allDone = quest.lessonIds.length > 0 && quest.lessonIds.every((id) => own(lessonsDone, id) !== undefined);
      const shared = { lessonsDone, vocab, errors };
      const unchanged = lessonsDone === state.lessonsDone && vocab === state.vocab && errors === state.errors;
      if (questDone || !allDone) return unchanged ? state : { ...state, ...shared };
      const xp = safeXp(quest.xp);
      return { ...state, ...shared, xp: state.xp + xp, quests: { ...state.quests, [quest.id]: { at: action.at, xp } } };
    }
    case 'test-submitted': {
      const previous = own(state.tests, action.testId);
      const firstPass = action.passed && !(previous?.passed ?? false);
      const xp = firstPass && (previous?.xpAwarded ?? 0) === 0 ? safeXp(action.firstPassXp ?? DAILY_TEST_XP) : 0;
      const examScore = sanitizeExamScore(action.examScore);
      const previousExam = previous?.bestExamScore;
      const better = previous === undefined || (examScore ? !previousExam || examScore.points / examScore.maxPoints > previousExam.points / previousExam.maxPoints : action.correct / Math.max(action.total, 1) > previous.bestCorrect / Math.max(previous.bestTotal, 1));
      const bestExamScore = examScore ? (better ? examScore : previousExam!) : undefined;
      const record: TestRecord = {
        ...(examScore ? {lastExamScore:examScore,bestExamScore:bestExamScore!} : {}),
        attempts: (previous?.attempts ?? 0) + 1,
        passed: (previous?.passed ?? false) || action.passed,
        bestCorrect: better ? action.correct : previous!.bestCorrect,
        bestTotal: better ? action.total : previous!.bestTotal,
        lastCorrect: action.correct,
        lastTotal: action.total,
        xpAwarded: (previous?.xpAwarded ?? 0) + xp,
        wrongQuestionIds: [...action.wrongQuestionIds],
        lastAt: action.at,
      };
      const errors = recordErrors(state.errors, questionRefs(action.wrongQuestionIds), 'test', action.at);
      return { ...state, xp: state.xp + xp, tests: { ...state.tests, [action.testId]: record }, errors };
    }
    case 'vocab-added': {
      const vocab = addVocabulary(state.vocab, [action.vocabId], action.at);
      return vocab === state.vocab ? state : { ...state, vocab };
    }
    case 'vocab-state': {
      const entry = own(state.vocab, action.vocabId);
      if (!entry || entry.state === action.state) return state;
      return { ...state, vocab: { ...state.vocab, [action.vocabId]: { ...entry, state: action.state } } };
    }
    case 'review-answered':
    case 'recall-rated': {
      const entry = own(state.vocab, action.vocabId);
      // Paused words are never quizzed; an answer for one (or an unknown word) is ignored.
      if (!entry || entry.state === 'paused') return state;
      if (action.type === 'recall-rated' && !isReviewPending(entry, action.at)) return state;
      const correct = action.type === 'review-answered' ? action.correct
        : action.rating === 'hard' ? undefined : action.rating !== 'again';
      const srs = action.type === 'review-answered' ? reviewedSrs(entry, action.correct, action.at)
        : ratedSrs(entry, action.rating, action.at);
      const vocab = {
        ...state.vocab,
        [action.vocabId]: {
          ...entry, ...srs, right: entry.right + Number(correct === true), wrong: entry.wrong + Number(correct === false), lastAt: action.at,
        },
      };
      if (correct === undefined) return { ...state, vocab };
      if (correct) {
        const key = wordErrorKey(action.vocabId);
        if (own(state.errors, key) === undefined) return { ...state, vocab };
        const { [key]: _cleared, ...rest } = state.errors;
        return { ...state, vocab, errors: rest };
      }
      return { ...state, vocab, errors: recordErrors(state.errors, [{ kind: 'word', ref: action.vocabId }], 'review', action.at) };
    }
    case 'error-dismiss': {
      if (own(state.errors, action.key) === undefined) return state;
      const { [action.key]: _dismissed, ...rest } = state.errors;
      return { ...state, errors: rest };
    }
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const count = (value: unknown): number | undefined => (typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : undefined);

function sanitizeExamScore(value: unknown): ExamScoreRecord | undefined {
  if(!isRecord(value))return undefined;
  const points=count(value.points),maxPoints=count(value.maxPoints),requiredPoints=count(value.requiredPoints);
  if (points === undefined || maxPoints === undefined || requiredPoints === undefined
    || maxPoints === 0 || requiredPoints === 0 || points > maxPoints || requiredPoints > maxPoints) return undefined;
  const sectionScores: ExamSectionScore[] = [];
  if (Array.isArray(value.sectionScores) && value.sectionScores.length <= 20) for (const item of value.sectionScores) {
    if (!isRecord(item)) break;
    const correct = count(item.correct), total = count(item.total), earned = count(item.points), max = count(item.maxPoints);
    if (correct === undefined || total === undefined || total === 0 || correct > total
      || earned === undefined || max === undefined || max === 0 || earned > max) break;
    sectionScores.push({ correct, total, points: earned, maxPoints: max });
  }
  const validSections = Array.isArray(value.sectionScores) && sectionScores.length === value.sectionScores.length
    && sectionScores.reduce((sum, item) => sum + item.points, 0) === points
    && sectionScores.reduce((sum, item) => sum + item.maxPoints, 0) === maxPoints;
  return { points, maxPoints, requiredPoints, ...(validSections ? { sectionScores } : {}) };
}

function sanitizeTest(value: unknown): TestRecord | undefined {
  if (!isRecord(value)) return undefined;
  const { attempts, bestCorrect, bestTotal, lastCorrect, lastTotal, xpAwarded } = Object.fromEntries(
    ['attempts', 'bestCorrect', 'bestTotal', 'lastCorrect', 'lastTotal', 'xpAwarded'].map((key) => [key, count(value[key])]),
  ) as Record<string, number | undefined>;
  if ([attempts, bestCorrect, bestTotal, lastCorrect, lastTotal, xpAwarded].some((n) => n === undefined)) return undefined;
  if (typeof value.passed !== 'boolean' || typeof value.lastAt !== 'string') return undefined;
  const lastExamScore=sanitizeExamScore(value.lastExamScore),bestExamScore=sanitizeExamScore(value.bestExamScore);
  const wrong = Array.isArray(value.wrongQuestionIds) ? value.wrongQuestionIds.filter((id): id is string => typeof id === 'string') : [];
  return {
    ...(lastExamScore&&bestExamScore?{lastExamScore,bestExamScore}:{}),
    attempts: attempts!, passed: value.passed, bestCorrect: bestCorrect!, bestTotal: bestTotal!,
    lastCorrect: lastCorrect!, lastTotal: lastTotal!, xpAwarded: xpAwarded!, wrongQuestionIds: wrong, lastAt: value.lastAt,
  };
}

function sanitizeVocab(value: unknown): VocabEntry | undefined {
  if (!isRecord(value) || typeof value.learnedAt !== 'string' || typeof value.due !== 'string') return undefined;
  const order = count(value.order);
  if (order === undefined) return undefined;
  return {
    learnedAt: value.learnedAt, order, state: value.state === 'paused' ? 'paused' : 'reviewing',
    box: clampBox(typeof value.box === 'number' ? value.box : 1), due: value.due,
    right: count(value.right) ?? 0, wrong: count(value.wrong) ?? 0,
    ...(typeof value.lastAt === 'string' ? { lastAt: value.lastAt } : {}),
  };
}

function sanitizeError(value: unknown): ErrorEntry | undefined {
  if (!isRecord(value) || (value.kind !== 'question' && value.kind !== 'word') || typeof value.ref !== 'string' || typeof value.lastAt !== 'string') return undefined;
  const sources = Array.isArray(value.sources)
    ? value.sources.filter((item): item is ErrorSource => item === 'lesson' || item === 'test' || item === 'review') : [];
  return { kind: value.kind, ref: value.ref, count: Math.max(1, count(value.count) ?? 1), lastAt: value.lastAt, sources };
}

/**
 * Rebuilds a Progress from untrusted JSON. Invalid entries are dropped, never thrown on.
 * Returns undefined when the value is not a progress object of the current version.
 */
export function sanitizeProgress(value: unknown): Progress | undefined {
  if (!isRecord(value) || value.version !== PROGRESS_VERSION) return undefined;
  const lessonsDone: Record<string, string> = {};
  if (isRecord(value.lessonsDone)) for (const [id, at] of Object.entries(value.lessonsDone)) if (typeof at === 'string') lessonsDone[id] = at;
  const quests: Record<string, QuestCompletion> = {};
  if (isRecord(value.quests)) {
    for (const [id, entry] of Object.entries(value.quests)) {
      if (isRecord(entry) && typeof entry.at === 'string' && count(entry.xp) !== undefined) quests[id] = { at: entry.at, xp: entry.xp as number };
    }
  }
  const tests: Record<string, TestRecord> = {};
  if (isRecord(value.tests)) for (const [id, entry] of Object.entries(value.tests)) { const record = sanitizeTest(entry); if (record) tests[id] = record; }
  const vocab: Record<string, VocabEntry> = {};
  if (isRecord(value.vocab)) for (const [id, entry] of Object.entries(value.vocab)) { const word = sanitizeVocab(entry); if (word) vocab[id] = word; }
  const errors: Record<string, ErrorEntry> = {};
  if (isRecord(value.errors)) for (const [key, entry] of Object.entries(value.errors)) { const item = sanitizeError(entry); if (item) errors[key] = item; }
  // XP is derived from what the records say, so a hand-edited total cannot drift from the history.
  const xp = Object.values(quests).reduce((sum, q) => sum + q.xp, 0) + Object.values(tests).reduce((sum, t) => sum + t.xpAwarded, 0);
  const writing: Record<string, { attempts: number; lastAt: string }> = {};
  if (isRecord(value.writing)) for (const [id, entry] of Object.entries(value.writing)) {
    if (own(vocab, id) && isRecord(entry) && count(entry.attempts) !== undefined && typeof entry.lastAt === 'string') {
      writing[id] = { attempts: entry.attempts as number, lastAt: entry.lastAt };
    }
  }
  const validId=(v:unknown):v is string=>typeof v==='string'&&v.length<=128&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]*$/u.test(v);
  const starting=value.startingPoint;
  const startingPoint=isRecord(starting)&&validId(starting.dayId)&&(starting.source==='manual'||starting.source==='assessment')&&typeof starting.at==='string'
    ?{dayId:starting.dayId,source:starting.source as 'manual'|'assessment',at:starting.at}:undefined;
  const result=value.placement;
  const placement=isRecord(result)&&validId(result.testId)&&validId(result.recommendedDayId)&&typeof result.at==='string'&&Array.isArray(result.bands)&&result.bands.length>0&&result.bands.length<=16&&result.bands.every(b=>isRecord(b)&&validId(b.id)&&Number.isInteger(b.correct)&&Number.isInteger(b.total)&&(b.correct as number)>=0&&(b.total as number)>0&&(b.total as number)<=16&&(b.correct as number)<=(b.total as number))
    ?{testId:result.testId as string,recommendedDayId:result.recommendedDayId as string,at:result.at as string,bands:(result.bands as {id:string;correct:number;total:number}[]).map(b=>({id:b.id,correct:b.correct,total:b.total})),...(typeof result.usedTranscript==='boolean'?{usedTranscript:result.usedTranscript}:{})}:undefined;
  return { version: PROGRESS_VERSION, xp, lessonsDone, quests, tests, vocab, errors, ...(isRecord(value.writing) ? { writing } : {}),...(startingPoint?{startingPoint}:{}),...(placement?{placement}:{}) };
}
