import { describe, expect, it } from 'vitest';
import { questionSchema } from '../src/index.ts';
import { provenance } from './fixtures/pack.ts';

const base = { id: 'input-probe', kind: 'typed', prompt: 'Nhập đáp án.', acceptedAnswers: ['secret'], provenance };

describe('typed answer input presentation', () => {
  it('keeps existing questions valid and preserves localized input instructions', () => {
    expect(questionSchema.safeParse(base).success).toBe(true);
    const answerInput = { lang: 'vi-VN', hint: { vi: 'Giữ dấu nguyên âm.' }, guide: { vi: 'Có thể bỏ khoảng trắng.' } };
    expect(questionSchema.parse({ ...base, answerInput })).toMatchObject({ answerInput });
  });
  it('rejects an invalid input locale and malformed localized help', () => {
    for (const answerInput of [{ lang: 'not a locale' }, { lang: 'vi', hint: {} }, { lang: 'vi', guide: '' }]) {
      expect(questionSchema.safeParse({ ...base, answerInput }).success).toBe(false);
    }
  });
});
