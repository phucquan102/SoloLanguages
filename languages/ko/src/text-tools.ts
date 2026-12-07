import type { AnswerResult, TextTools } from '@solo/language-sdk';
import { vietnameseReading, readingForRomanization, VIETNAMESE_READING_GUIDE } from './vietnamese-reading.ts';
import { HANGUL_RUN, composeJamo } from './hangul.ts';

// Soft hyphen, zero-width space/non-joiner/joiner, word joiner, byte-order mark, and the invisible Hangul fillers
// (choseong, jungseong, compatibility and halfwidth): none of them is visible text in an answer.
const INVISIBLE = /[­​-‍⁠﻿ᅟᅠㅤﾠ]/gu;
// U+2019, U+2018, U+02BC, U+2032 and the grave accent all stand for an apostrophe.
const APOSTROPHES = /[’‘ʼ′`]/gu;
const DOUBLE_QUOTES = /[“”]/gu;
const WHITESPACE = /\s+/gu;
const MAX_ROUNDS = 8;

/**
 * NFKC for everything except Hangul. Hangul runs (syllables, conjoining and compatibility jamo) are never
 * NFKC-decomposed: NFKC would turn compatibility jamo into conjoining jamo and lose the letter a learner typed.
 * Halfwidth Hangul is outside those runs, so it still folds to the compatibility jamo.
 */
const foldNonHangul = (text: string): string =>
  text.split(HANGUL_RUN).map((part, index) => (index % 2 === 1 ? part : part.normalize('NFKC'))).join('');

function pass(text: string): string {
  const visible = text.replace(INVISIBLE, '');
  const folded = foldNonHangul(visible).toLowerCase().replace(APOSTROPHES, "'").replace(DOUBLE_QUOTES, '"');
  return composeJamo(folded).replace(WHITESPACE, ' ').trim();
}

/**
 * Canonical form of a Korean answer: invisible characters removed, NFKC outside Hangul, lowercase, curly to
 * ASCII quotes, jamo sequences composed into syllable blocks (ㅎㅏㄴ and the conjoining form are 한),
 * whitespace collapsed and trimmed. Each step can expose work for another, so it repeats until nothing
 * changes, which makes the result a fixed point (idempotent). Spacing and punctuation stay visible here;
 * `compareAnswer` decides what is optional. Non-string input yields ''. Never throws.
 */
export const normalize = (text: unknown): string => {
  if (typeof text !== 'string') return '';
  let current = text;
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const next = pass(current);
    if (next === current) return next;
    current = next;
  }
  return current;
};

export type Spacing = 'ignore' | 'keep';

/**
 * Comparison key of an answer: normalised, . ! ? ~ and 。 (final or between sentences) and commas treated as optional separators, and the spaces between
 * words (띄어쓰기) either removed (`ignore`) or kept as single spaces (`keep`). A text that is only punctuation
 * keeps its punctuation, so it never becomes an empty key. Undefined when the text is empty after normalisation.
 */
export function hangulKey(text: unknown, spacing: Spacing): string | undefined {
  const value = normalize(text);
  if (value.length === 0) return undefined;
  const folded = value.replace(/[。｡]/gu, '.').replace(/[、､]/gu, ',');
  // Sentence punctuation is an optional separator everywhere (not only at the end); a dot between digits (3.5) is data.
  const core = folded.replace(/[\s.!?~]+$/u, '').replace(/(?<!\d)[.!?~]+|[.!?~]+(?!\d)/gu, ' ').replace(/,/gu, ' ').replace(WHITESPACE, ' ').trim();
  const base = core.length > 0 ? core : folded;
  return spacing === 'ignore' ? base.replace(/ /gu, '') : base;
}

const INCORRECT: AnswerResult = { correct: false, score: 0 };

/**
 * Default match (the `hangul` answer mode): SPACING IS IGNORED. 띄어쓰기 rules are intricate and native writers
 * disagree on many compounds, so a learner is not marked wrong for where a space goes; use the
 * `hangul-strict-spacing` mode when spacing is the objective. Final . ! ? ~ and commas are optional, jamo
 * spelling is canonicalised by `normalize`. Empty input never matches, and
 * non-string input, a non-array accepted list and non-string alternatives are incorrect. Never throws.
 */
export const compareAnswer = (input: unknown, accepted: unknown): AnswerResult => {
  try {
    if (typeof input !== 'string' || !Array.isArray(accepted)) return INCORRECT;
    const value = hangulKey(input, 'ignore');
    if (value === undefined) return INCORRECT;
    const correct = accepted.some((answer: unknown) => typeof answer === 'string' && hangulKey(answer, 'ignore') === value);
    return correct ? { correct: true, score: 1 } : INCORRECT;
  } catch {
    return INCORRECT;
  }
};

/**
 * Eojeol (space-separated word units), with punctuation removed and no empty tokens. This is not morphological
 * analysis: particles and endings stay attached to their stem (한국어를 is one token).
 */
export const tokenize = (text: unknown): string[] =>
  normalize(text).split(/[\s\p{P}\p{S}]+/u).filter((token) => token.length > 0);

export const textTools = { normalize, compareAnswer, tokenize,
  readingAid: (text: string, locale: string) => {
    if (locale.split('-')[0] !== 'vi') return undefined;
    const reading = vietnameseReading(text) ?? readingForRomanization(text);
    return reading ? { text: reading, note: VIETNAMESE_READING_GUIDE } : undefined;
  },
} satisfies TextTools;
