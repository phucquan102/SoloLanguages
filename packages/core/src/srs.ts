/**
 * SRS-lite: Leitner boxes 1-5. A correct answer moves a word up one box, a wrong answer sends it back to box 1.
 * The next review is `at` plus the interval of the box the word lands in. Pure functions over date keys (YYYY-MM-DD).
 */
export const BOX_COUNT = 5;
/** Days until the next review, by box (index 0 = box 1). Box 1 is due again the same day. */
export const BOX_INTERVAL_DAYS: readonly number[] = [0, 1, 3, 7, 14];

export interface SrsState {
  readonly box: number;
  /** Date key of the next review; the word is due when this is today or earlier. */
  readonly due: string;
}

export type RecallRating = 'again' | 'hard' | 'good' | 'easy';

const KEY = /^(\d{4})-(\d{2})-(\d{2})$/u;

/** `key` plus `days` calendar days (negative allowed); returns `key` unchanged when it is malformed. */
export function addDays(key: string, days: number): string {
  const match = KEY.exec(key);
  if (!match) return key;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + Math.trunc(days)));
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export const clampBox = (box: number): number => (Number.isFinite(box) ? Math.min(BOX_COUNT, Math.max(1, Math.trunc(box))) : 1);

export const intervalDays = (box: number): number => BOX_INTERVAL_DAYS[clampBox(box) - 1]!;

/** New word: box 1, due the day it was learned. */
export const initialSrs = (at: string): SrsState => ({ box: 1, due: at });

/** correct -> box + 1 (max 5), wrong -> box 1; next review = `at` + interval of the new box. */
export function reviewedSrs(state: SrsState, correct: boolean, at: string): SrsState {
  const box = correct ? clampBox(state.box + 1) : 1;
  return { box, due: addDays(at, intervalDays(box)) };
}

/** Self-assessment uses the same Leitner boxes as scored exercises. */
export function ratedSrs(state: SrsState, rating: RecallRating, at: string): SrsState {
  if (rating === 'again' || rating === 'good') return reviewedSrs(state, rating === 'good', at);
  if (rating === 'hard') return { box: state.box, due: addDays(at, 1) };
  const box = clampBox(state.box + 2);
  return { box, due: addDays(at, intervalDays(box)) };
}

export const isDue = (state: SrsState, today: string): boolean => state.due <= today;
