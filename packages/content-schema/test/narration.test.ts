import { describe, expect, it } from 'vitest';
import { lessonBlockSchema } from '../src/index.ts';

const seg = (extra: object = {}) => ({ text: 'Xin chào', lang: 'vi-VN', ...extra });

describe('narration block', () => {
  it.each([
    { kind: 'narration', segments: [seg()] },
    { kind: 'narration', title: { vi: 'Giảng bài' }, segments: [seg({ pauseAfterMs: 500 }), { text: '아', lang: 'ko-KR', pauseAfterMs: 0 }] },
    { kind: 'narration', segments: Array.from({ length: 40 }, () => seg()) },
  ])('accepts %#', (block) => {
    expect(lessonBlockSchema.safeParse(block).success).toBe(true);
  });

  it.each([
    { kind: 'narration', segments: [] },
    { kind: 'narration' },
    { kind: 'narration', segments: Array.from({ length: 41 }, () => seg()) },
    { kind: 'narration', segments: [seg({ text: '' })] },
    { kind: 'narration', segments: [seg({ text: '   ' })] },
    { kind: 'narration', segments: [seg({ text: 'x'.repeat(601) })] },
    { kind: 'narration', segments: [seg({ lang: '' })] },
    { kind: 'narration', segments: [seg({ lang: 'not a tag' })] },
    { kind: 'narration', segments: [seg({ pauseAfterMs: -1 })] },
    { kind: 'narration', segments: [seg({ pauseAfterMs: 1.5 })] },
    { kind: 'narration', segments: [seg({ pauseAfterMs: 60000 })] },
    { kind: 'narration', segments: [seg({ extra: 1 })] },
    { kind: 'narration', title: 'plain', segments: [seg()] },
  ])('rejects %#', (block) => {
    expect(lessonBlockSchema.safeParse(block).success).toBe(false);
  });

  it('keeps existing block kinds valid', () => {
    expect(lessonBlockSchema.safeParse({ kind: 'text', text: 'x' }).success).toBe(true);
  });
});
