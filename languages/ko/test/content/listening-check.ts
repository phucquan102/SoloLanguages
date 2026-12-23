import { expect } from 'vitest';
import type { Question } from '@solo/content-schema';

/** The original lesson/review quota precedes a single extra item only on days without audio. */
export function coreQuestions(questions: Question[]) {
  const last = questions.at(-1)!;
  if (!last.id.startsWith('ko:assessment:daily-listen-')) {
    expect(questions.some(q => q.stimulus?.kind === 'audio'), last.id).toBe(true);
    return questions;
  }
  const core = questions.slice(0, -1);
  expect(core.some(q => q.stimulus), last.id).toBe(false);
  expect(last.stimulus?.kind).toBe('audio');
  return core;
}
