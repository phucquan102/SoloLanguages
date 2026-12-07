import { describe, expect, it } from 'vitest';
import { questionSchema } from '../src/index.ts';
import { question } from './fixtures/pack.ts';

const stimulus = { kind: 'audio', text: 'sample', fallback: { prompt: { vi: 'Fallback prompt' } } };

describe('question stimulus', () => {
  it('accepts a stimulus with and without lang', () => {
    expect(questionSchema.safeParse({ ...question(), stimulus }).success).toBe(true);
    expect(questionSchema.safeParse({ ...question(), stimulus: { ...stimulus, lang: 'qaa-XX' } }).success).toBe(true);
  });
  it('stays optional', () => {
    expect(questionSchema.safeParse(question()).success).toBe(true);
  });
  it('accepts a stimulus on typed questions', () => {
    const { options: _o, correctIndex: _c, ...rest } = question();
    expect(questionSchema.safeParse({ ...rest, kind: 'typed', acceptedAnswers: ['a'], stimulus }).success).toBe(true);
  });
  it.each([
    ['missing fallback', { kind: 'audio', text: 'sample' }],
    ['empty fallback', { ...stimulus, fallback: {} }],
    ['fallback without prompt', { ...stimulus, fallback: { text: 'x' } }],
    ['string fallback prompt', { ...stimulus, fallback: { prompt: 'x' } }],
    ['wrong kind', { ...stimulus, kind: 'video' }],
    ['empty text', { ...stimulus, text: '' }],
    ['empty lang', { ...stimulus, lang: '' }],
    ['extra key', { ...stimulus, extra: 1 }],
  ])('rejects %s', (_name, value) => {
    expect(questionSchema.safeParse({ ...question(), stimulus: value }).success).toBe(false);
  });
});
