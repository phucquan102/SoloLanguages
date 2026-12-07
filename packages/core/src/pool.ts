import type { Progress, VocabEntry } from './progress.ts';
import { isDue } from './srs.ts';
import { shuffleOrder } from './shuffle.ts';

export interface PoolEntry extends VocabEntry {
  readonly id: string;
}

const entries = (progress: Progress): PoolEntry[] => Object.entries(progress.vocab).map(([id, entry]) => ({ id, ...entry }));
const newestFirst = (a: PoolEntry, b: PoolEntry): number => b.order - a.order || a.id.localeCompare(b.id);

/** Every learned word, newest first. `known` drops ids that no longer exist in the content pack. */
export function learnedWords(progress: Progress, known?: (id: string) => boolean): PoolEntry[] {
  return entries(progress).filter((entry) => known?.(entry.id) ?? true).sort(newestFirst);
}

/** "Đang ôn": the words quizzes may use. */
export const reviewingWords = (progress: Progress, known?: (id: string) => boolean): PoolEntry[] =>
  learnedWords(progress, known).filter((entry) => entry.state === 'reviewing');

/** "Tạm bỏ ôn". */
export const pausedWords = (progress: Progress, known?: (id: string) => boolean): PoolEntry[] =>
  learnedWords(progress, known).filter((entry) => entry.state === 'paused');

/** Reviewing words whose next review is today or earlier: most overdue first, then lowest box, then newest. */
export function dueWords(progress: Progress, today: string, known?: (id: string) => boolean): PoolEntry[] {
  return reviewingWords(progress, known)
    .filter((entry) => isDue(entry, today))
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || newestFirst(a, b));
}

export const dueCount = (progress: Progress, today: string, known?: (id: string) => boolean): number => dueWords(progress, today, known).length;

/**
 * Words for one review session: due words first, then the newest learned words that are not due yet.
 * Paused words never appear. With `seed`, words inside each group keep priority order but ties of equal due date
 * and box are not reshuffled (selection stays explainable); the seed only picks among the "newest" fillers when
 * `shuffleFill` is set.
 */
export function selectReviewIds(
  progress: Progress, today: string, size: number, known?: (id: string) => boolean, options: { readonly seed?: string; readonly shuffleFill?: boolean } = {},
): string[] {
  const limit = Math.max(0, Math.floor(size));
  const due = dueWords(progress, today, known);
  const picked = due.slice(0, limit).map((entry) => entry.id);
  if (picked.length >= limit) return picked;
  const taken = new Set(picked);
  let fill = reviewingWords(progress, known).filter((entry) => !taken.has(entry.id));
  if (options.shuffleFill && options.seed !== undefined) {
    const window = fill.slice(0, limit * 2);
    const order = shuffleOrder(window.length, options.seed);
    fill = [...order.map((i) => window[i]!), ...fill.slice(limit * 2)];
  }
  return [...picked, ...fill.slice(0, limit - picked.length).map((entry) => entry.id)];
}
