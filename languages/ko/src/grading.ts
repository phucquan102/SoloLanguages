import type { AnswerFeedback, AnswerResult } from '@solo/language-sdk';
import type { Question } from '@solo/content-schema';
import { compareAnswer, hangulKey, normalize } from './text-tools.ts';

/** The answer modes of a typed question, stored in `extensions['ko:answer-mode']`. */
export const ANSWER_MODES = ['hangul', 'hangul-strict-spacing', 'romanization', 'vi-reading', 'jamo'] as const;

/**
 * Per-question answer modes.
 *
 * - `hangul` (the default, also used when a question has no mode): Hangul text; spacing between words (띄어쓰기)
 *   is NOT significant, final punctuation and commas are optional, jamo sequences equal their composed syllables.
 * - `hangul-strict-spacing`: as `hangul`, but the single spaces between words must match. For lessons whose
 *   objective is word spacing.
 * - `romanization`: Revised Romanization typed in Latin letters; case, spaces, hyphens and apostrophes are
 *   ignored. Only RR is accepted; McCune-Reischauer or Yale spellings are different answers.
 * - `vi-reading`: Vietnamese approximate reading; vowel diacritics and tense/aspirated consonants matter,
 *   spaces, hyphens and parentheses around aspiration markers are optional.
 * - `jamo`: one letter. The conjoining, compatibility and halfwidth forms of a letter are the same answer;
 *   a syllable block or a longer text is never a jamo answer.
 */
export type AnswerMode = (typeof ANSWER_MODES)[number];

const result = (correct: boolean): AnswerResult => ({ correct, score: correct ? 1 : 0 });

/** One `ko:near-miss` pattern: answers that are not in `acceptedAnswers` but deserve a message (and maybe acceptance). */
export interface NearMiss {
  readonly answers: readonly string[];
  readonly accepted: boolean;
  readonly message: { readonly vi: string };
}

const isNearMissList = (value: unknown): value is readonly NearMiss[] => Array.isArray(value);

/** The near miss an answer matches, comparing keys under the question's mode; undefined when none. */
export function matchNearMiss(mode: AnswerMode, value: string, question: Question): NearMiss | undefined {
  const list: unknown = question.extensions?.['ko:near-miss'];
  if (!isNearMissList(list)) return undefined;
  return list.find((miss) => miss.answers.some((answer) => answerKeyFor(mode, answer) === value));
}

const withNearMiss = (miss: NearMiss): AnswerResult => {
  const feedback: AnswerFeedback = { kind: miss.accepted ? 'nudge' : 'note', message: { vi: miss.message.vi } };
  return { correct: miss.accepted, score: miss.accepted ? 1 : 0, feedback };
};

export const isAnswerMode = (value: unknown): value is AnswerMode =>
  typeof value === 'string' && (ANSWER_MODES as readonly string[]).includes(value);

/** Hyphens and dashes, apostrophe-like marks and spaces carry no meaning in a Revised Romanization answer. */
const RR_IGNORED = /[\s\p{Pd}'`´ʼ.,!?~]+/gu;

/** Latin letters of an RR answer: lowercase, without spaces, hyphens or apostrophes; undefined when nothing is left. */
export function romanizationKey(text: unknown): string | undefined {
  const key = normalize(text).replace(RR_IGNORED, '');
  return key.length > 0 ? key : undefined;
}

/** Vietnamese aid spelling: keep vowel diacritics, doubled consonants and aspiration h. */
export function vietnameseReadingKey(text: unknown): string | undefined {
  const key = normalize(text).normalize('NFC').replace(/[\s\p{Pd}().!?]+/gu, '');
  return key.length > 0 && /^\p{Script=Latin}+$/u.test(key) ? key : undefined;
}

/** The one jamo of an answer, in compatibility form; undefined for anything that is not exactly one letter. */
export function jamoKey(text: unknown): string | undefined {
  const letter = normalize(text).replace(/[.!?~]+$/u, '');
  const cp = letter.codePointAt(0);
  // normalize already folds modern conjoining jamo to the compatibility range.
  return cp !== undefined && cp >= 0x3131 && cp <= 0x3163 && letter.length === 1 ? letter : undefined;
}

/** Canonical key of one answer string under a mode; undefined when the text is not valid for the mode. */
export function answerKeyFor(mode: AnswerMode, text: unknown): string | undefined {
  if (mode === 'hangul') return hangulKey(text, 'ignore');
  if (mode === 'hangul-strict-spacing') return hangulKey(text, 'keep');
  if (mode === 'romanization') return romanizationKey(text);
  if (mode === 'vi-reading') return vietnameseReadingKey(text);
  return jamoKey(text);
}

/**
 * Typed input is text; for choice questions the input is the numeric option index. Unknown modes and non-text
 * typed input fail closed. A typed question without a mode uses the default `hangul` comparison.
 */
export function gradeAnswer(input: unknown, question: Question): AnswerResult {
  if (question.kind === 'choice') return result(typeof input === 'number' && input === question.correctIndex);
  const mode = question.extensions?.['ko:answer-mode'] ?? 'hangul';
  if (!isAnswerMode(mode) || typeof input !== 'string') return result(false);
  const value = answerKeyFor(mode, input);
  if (value === undefined) return result(false);
  if (question.acceptedAnswers.some((answer) => answerKeyFor(mode, answer) === value)) return result(true);
  const miss = matchNearMiss(mode, value, question);
  return miss === undefined ? result(false) : withNearMiss(miss);
}
