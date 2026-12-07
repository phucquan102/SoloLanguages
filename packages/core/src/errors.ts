import { own, questionErrorKey } from './progress.ts';
import type { ErrorEntry, Progress } from './progress.ts';

/**
 * The error notebook: recorded errors plus the misses stored in Daily Test records by earlier versions (before the
 * notebook existed), newest first. Each question or word appears once.
 */
export function collectErrors(progress: Progress, exists?: (entry: ErrorEntry) => boolean): ErrorEntry[] {
  const list: ErrorEntry[] = Object.values(progress.errors);
  for (const record of Object.values(progress.tests)) {
    for (const id of record.wrongQuestionIds) {
      if (own(progress.errors, questionErrorKey(id)) !== undefined || list.some((e) => e.kind === 'question' && e.ref === id)) continue;
      list.push({ kind: 'question', ref: id, count: 1, lastAt: record.lastAt, sources: ['test'] });
    }
  }
  return list.filter((entry) => exists?.(entry) ?? true).sort((a, b) => b.lastAt.localeCompare(a.lastAt) || a.ref.localeCompare(b.ref));
}
