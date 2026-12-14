import type { Question, Vocab } from '@solo/content-schema';
import { resolveText } from './localized.ts';
import { gradeOutcome } from './grading.ts';
import type { Grader } from './grading.ts';
import type { AnswerFeedback } from '@solo/language-sdk';
import { seededRandom, shuffleOrder } from './shuffle.ts';

/** A learned word as the quiz sees it: plain strings, already resolved for the interface locale. */
export interface QuizWord {
  readonly id: string;
  /** Target-language word. */
  readonly text: string;
  /** Meaning in the learner's language. */
  readonly meaning: string;
  /** Transcription or romanization when the vocab record has one. */
  readonly reading?: string;
  readonly examples: readonly { readonly text: string; readonly translation: string }[];
}

/** Reading aid of a vocab record: the first non-empty field that is not about an example (module-declared ids). */
export function toQuizWord(vocab: Vocab, locale: string): QuizWord {
  const reading = Object.entries(vocab.fields).find(([key, value]) => value !== '' && !key.toLowerCase().startsWith('example'))?.[1];
  return {
    id: vocab.id, text: vocab.headword, meaning: resolveText(vocab.glosses, locale),
    ...(reading === undefined ? {} : { reading }),
    examples: vocab.examples.map((example) => ({ text: example.text, translation: resolveText(example.translations, locale) })),
  };
}

export type QuizMode = 'mixed' | 'meaning' | 'typed' | 'listen' | 'word' | 'cloze' | 'matching' | 'translation';
export type QuizType = 'meaning' | 'word' | 'typed' | 'cloze' | 'truefalse' | 'matching' | 'listen' | 'dictation';

/**
 * One question. Options are word ids (shown as the word or as its meaning, depending on `type`).
 * - meaning: show the word, choose its meaning. word: show the meaning, choose the word.
 * - typed: show the meaning, type the word. cloze: sentence with a gap, choose the word.
 * - truefalse: does `shownId`'s meaning belong to `wordId`? (answer 0 = đúng, 1 = sai)
 * - matching: match the words of `pairs` with their meanings. listen: hear the word, choose it. dictation: hear it, type it.
 */
export interface QuizItem {
  readonly id: string;
  readonly type: QuizType;
  readonly wordId: string;
  readonly options?: readonly string[];
  /** Index into `options`. */
  readonly answer?: number;
  /** truefalse: the word whose meaning is shown next to `wordId`. */
  readonly shownId?: string;
  readonly truth?: boolean;
  /** matching: involved words (the target first). */
  readonly pairs?: readonly string[];
  /** matching: the same ids in the order the meanings are listed. */
  readonly right?: readonly string[];
  /** cloze: the example sentence with `CLOZE_GAP` in place of the word. */
  readonly sentence?: string;
  readonly sentenceMeaning?: string;
}

export const CLOZE_GAP = '____';
export const AUDIO_TYPES: readonly QuizType[] = ['listen', 'dictation'];
export const isAudioType = (type: QuizType): boolean => AUDIO_TYPES.includes(type);

const TYPES_BY_MODE: Readonly<Record<QuizMode, readonly QuizType[]>> = {
  mixed: ['meaning', 'word', 'typed', 'cloze', 'truefalse', 'matching', 'listen', 'dictation'],
  meaning: ['meaning', 'word', 'truefalse', 'matching', 'cloze'],
  typed: ['typed'],
  listen: ['listen', 'dictation'],
  word: ['word'],
  cloze: ['cloze'],
  matching: ['matching'],
  translation: ['meaning'],
};

export type QuizBuild =
  | { readonly status: 'ok'; readonly items: readonly QuizItem[] }
  /** Fewer than two learned words: distractors and pairs cannot be built honestly. */
  | { readonly status: 'too-small'; readonly have: number; readonly need: number }
  /** Listening mode without a matching voice: nothing audible can be shown. */
  | { readonly status: 'no-voice' };

export const MIN_POOL = 2;
export const DEFAULT_SIZE = 10;
const MAX_OPTIONS = 4;

export interface BuildQuizOptions {
  /** Words quizzes may use for content and distractors: learned, "Đang ôn", of this course. */
  readonly pool: readonly QuizWord[];
  /** Words to ask about, in priority order (due first). Ids outside the pool are ignored. */
  readonly targetIds: readonly string[];
  readonly mode: QuizMode;
  readonly seed: string;
  /** True when a matching voice can play. Without it audio types are replaced by written ones. */
  readonly canSpeak: boolean;
  readonly size?: number;
  /** Daily review tests each due word once. Each supported item has a single server-gradable answer. */
  readonly daily?: boolean;
}

const norm = (text: string): string => text.trim().toLowerCase();

/** Deterministic: the same pool, targets, mode and seed always give the same session. */
export function buildQuiz({ pool, targetIds, mode, seed, canSpeak, size = DEFAULT_SIZE, daily = false }: BuildQuizOptions): QuizBuild {
  const byId = new Map(pool.map((word) => [word.id, word]));
  if (byId.size < MIN_POOL && !(daily && byId.size > 0)) return { status: 'too-small', have: byId.size, need: MIN_POOL };
  if (mode === 'listen' && !canSpeak) return { status: 'no-voice' };

  const random = seededRandom(`${seed}:build`);
  const pickShuffled = <T,>(items: readonly T[], salt: string): T[] => shuffleOrder(items.length, `${seed}:${salt}`).map((i) => items[i]!);
  const targets = [...new Set(targetIds)].filter((id) => byId.has(id));
  const limit = Math.max(1, Math.floor(size));
  if (targets.length === 0) return { status: 'ok', items: [] };
  // Few words: ask about each more than once (with a different type), up to twice.
  const count = Math.min(limit, targets.length * (daily ? 1 : 2));

  let types: readonly QuizType[] = daily && mode === 'mixed' ? ['meaning', 'word', 'typed', 'cloze', 'listen', 'dictation']
    : daily && mode === 'meaning' ? ['meaning'] : TYPES_BY_MODE[mode];
  if (!canSpeak) {
    types = [...new Set(types.map((type): QuizType => (type === 'listen' ? 'word' : type === 'dictation' ? 'typed' : type)))];
  }
  const rotation = pickShuffled(types, 'types');

  const distractorsFor = (word: QuizWord, by: 'text' | 'meaning', salt: string): QuizWord[] => {
    const seen = new Set([norm(word[by])]);
    const out: QuizWord[] = [];
    for (const other of pickShuffled(pool, salt)) {
      const key = norm(other[by]);
      if (other.id === word.id || seen.has(key) || key === '') continue;
      seen.add(key);
      out.push(other);
    }
    return out;
  };

  const choiceItem = (id: string, type: QuizType, word: QuizWord, by: 'text' | 'meaning', extra: Partial<QuizItem> = {}): QuizItem | undefined => {
    const distractors = distractorsFor(word, by, `${id}:opts`).slice(0, MAX_OPTIONS - 1);
    if (distractors.length === 0) return undefined;
    const ids = pickShuffled([word, ...distractors], `${id}:order`).map((w) => w.id);
    return { id, type, wordId: word.id, options: ids, answer: ids.indexOf(word.id), ...extra };
  };

  const build = (type: QuizType, id: string, word: QuizWord, round: number): QuizItem | undefined => {
    switch (type) {
      case 'meaning': return choiceItem(id, type, word, 'meaning');
      case 'word': return choiceItem(id, type, word, 'text');
      case 'listen': return choiceItem(id, type, word, 'text');
      case 'typed': return { id, type, wordId: word.id };
      case 'dictation': return { id, type, wordId: word.id };
      case 'cloze': {
        const usable = word.examples.filter((example) => word.text !== '' && example.text.includes(word.text));
        if (usable.length === 0) return undefined;
        const example = usable[(round + Math.floor(random() * usable.length)) % usable.length]!;
        return choiceItem(id, type, word, 'text', {
          sentence: example.text.replace(word.text, CLOZE_GAP), ...(example.translation === '' ? {} : { sentenceMeaning: example.translation }),
        });
      }
      case 'truefalse': {
        const other = distractorsFor(word, 'meaning', `${id}:tf`)[0];
        if (!other) return undefined;
        const truth = random() < 0.5;
        return { id, type, wordId: word.id, shownId: truth ? word.id : other.id, truth };
      }
      case 'matching': {
        const mates: QuizWord[] = [];
        const meanings = new Set([norm(word.meaning)]);
        const texts = new Set([norm(word.text)]);
        const candidates = [...targets.filter((t) => t !== word.id).map((t) => byId.get(t)!), ...pickShuffled(pool, `${id}:mates`)];
        for (const other of candidates) {
          if (mates.length >= 3) break;
          if (other.id === word.id || mates.some((m) => m.id === other.id)) continue;
          if (meanings.has(norm(other.meaning)) || texts.has(norm(other.text))) continue;
          meanings.add(norm(other.meaning));
          texts.add(norm(other.text));
          mates.push(other);
        }
        if (mates.length === 0) return undefined;
        const pairs = [word.id, ...mates.map((m) => m.id)];
        return { id, type, wordId: word.id, pairs, right: pickShuffled(pairs, `${id}:right`) };
      }
    }
  };

  const items: QuizItem[] = [];
  for (let i = 0; i < count; i += 1) {
    const word = byId.get(targets[i % targets.length]!)!;
    const round = Math.floor(i / targets.length);
    const id = `${seed}:${i}`;
    // Try the rotation from this slot on; typed needs nothing, so it is the last resort for written modes.
    const shift = (i + round) % rotation.length; // a repeat of the same word gets a different type
    const order = [...rotation.slice(shift), ...rotation.slice(0, shift)];
    const fallback: QuizType[] = mode === 'mixed' || mode === 'meaning' || mode === 'typed' ? ['typed'] : [];
    let item: QuizItem | undefined;
    for (const type of [...order, ...fallback]) {
      item = build(type, id, word, round);
      if (item) break;
    }
    if (item) items.push(item);
  }
  return { status: 'ok', items };
}

// --- answering ---------------------------------------------------------------------------------------------------

/** A choice or true/false answer is an option index, a typed answer is text. */
export type QuizAnswer = number | string;

export interface QuizGrade {
  readonly correct: boolean;
  /** Words to count as wrong in the SRS (the asked word, or the mismatched words of a matching item). */
  readonly wrongWordIds: readonly string[];
  /** Near-miss feedback of the module's grader for a typed answer, when it gave one. */
  readonly feedback?: AnswerFeedback | undefined;
}

/** A generated typed question for the module's own grader (`createGrader`), so spacing/romanization rules apply. */
export function typedQuestionFor(text: string, id = 'quiz:typed'): Question {
  return {
    id, kind: 'typed', prompt: '', acceptedAnswers: [text],
    provenance: {
      source: { file: 'quiz', declaration: 'generated' }, license: 'n/a', attribution: 'generated at runtime', version: '0', retrievedAt: '1970-01-01T00:00:00.000Z',
    },
  };
}

/** Grades one item. `grader` is the course grader (module `gradeAnswer` or `compareAnswer`); typed answers go through it. */
export function gradeQuizItem(item: QuizItem, answer: QuizAnswer, words: ReadonlyMap<string, QuizWord>, grader: Grader): QuizGrade {
  let correct = false;
  let feedback: AnswerFeedback | undefined;
  if (item.type === 'typed' || item.type === 'dictation') {
    const word = words.get(item.wordId);
    if (word !== undefined && typeof answer === 'string') {
      const outcome = gradeOutcome(grader, typedQuestionFor(word.text, item.id), answer);
      correct = outcome.correct;
      feedback = outcome.feedback;
    }
  } else if (item.type === 'truefalse') {
    correct = typeof answer === 'number' && (answer === 0) === item.truth;
  } else if (item.type !== 'matching') {
    correct = typeof answer === 'number' && answer === item.answer;
  }
  return { correct, wrongWordIds: correct ? [] : [item.wordId], ...(feedback === undefined ? {} : { feedback }) };
}

/** Matching is played pair by pair; `mistakes` are the word ids the learner paired wrongly at least once. */
export function matchingResult(item: QuizItem, mistakes: readonly string[]): QuizGrade {
  const wrong = [...new Set(mistakes)].filter((id) => item.pairs?.includes(id));
  return { correct: wrong.length === 0, wrongWordIds: wrong };
}

/** One pair of a matching item is right when the meaning belongs to the word. */
export const isMatch = (wordId: string, meaningOfId: string): boolean => wordId === meaningOfId;

// --- session -----------------------------------------------------------------------------------------------------

export interface QuizAnswerRecord {
  readonly itemId: string;
  readonly wordId: string;
  readonly type: QuizType;
  readonly correct: boolean;
  readonly wrongWordIds: readonly string[];
  readonly feedback?: AnswerFeedback | undefined;
}

export interface QuizSession {
  readonly items: readonly QuizItem[];
  readonly index: number;
  readonly status: 'answering' | 'feedback';
  readonly answers: readonly QuizAnswerRecord[];
  /** Game points: separate from XP and never mastery. */
  readonly score: number;
  /** Correct answers in a row. */
  readonly streak: number;
  readonly bestStreak: number;
  readonly finished: boolean;
  /** "Luyện lại câu sai": the SRS is not updated again for a repeat. */
  readonly practice: boolean;
}

export type QuizAction =
  | { readonly type: 'answer'; readonly grade: QuizGrade }
  | { readonly type: 'next' };

export const POINTS_PER_CORRECT = 10;
export const STREAK_BONUS = 2;
export const STREAK_BONUS_CAP = 5;

export function startQuiz(items: readonly QuizItem[], practice = false): QuizSession {
  return { items, index: 0, status: 'answering', answers: [], score: 0, streak: 0, bestStreak: 0, finished: items.length === 0, practice };
}

export function quizReducer(state: QuizSession, action: QuizAction): QuizSession {
  if (state.finished) return state;
  const item = state.items[state.index];
  if (!item) return state;
  if (action.type === 'answer') {
    if (state.status !== 'answering') return state;
    const { correct, wrongWordIds, feedback } = action.grade;
    const streak = correct ? state.streak + 1 : 0;
    const gained = correct ? POINTS_PER_CORRECT + STREAK_BONUS * Math.min(state.streak, STREAK_BONUS_CAP) : 0;
    return {
      ...state, status: 'feedback', streak, bestStreak: Math.max(state.bestStreak, streak), score: state.score + gained,
      answers: [...state.answers, { itemId: item.id, wordId: item.wordId, type: item.type, correct, wrongWordIds, ...(feedback === undefined ? {} : { feedback }) }],
    };
  }
  if (state.status !== 'feedback') return state;
  const last = state.index + 1 >= state.items.length;
  return { ...state, status: 'answering', index: last ? state.index : state.index + 1, finished: last };
}

export interface QuizSummary {
  readonly total: number;
  readonly correct: number;
  readonly percent: number;
  readonly wrongItems: readonly QuizItem[];
}

export function quizSummary(state: QuizSession): QuizSummary {
  const correct = state.answers.filter((answer) => answer.correct).length;
  const wrongIds = new Set(state.answers.filter((answer) => !answer.correct).map((answer) => answer.itemId));
  return {
    total: state.answers.length, correct,
    percent: state.answers.length === 0 ? 0 : Math.round((correct / state.answers.length) * 100),
    wrongItems: state.items.filter((item) => wrongIds.has(item.id)),
  };
}
