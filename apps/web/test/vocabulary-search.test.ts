import { describe, expect, it } from 'vitest';
import { matchesVocabulary } from '../src/review/vocabulary-search.ts';

const word = { headword: '어머니', fields: { romanization: 'eomeoni' } };

describe('vocabulary lookup with Vietnamese reading', () => {
  it('finds a reading with spaces, hyphens, case or decomposed vowel marks', () => {
    for (const query of ['ơ mơ ni', 'Ơ-MƠ-NI', 'ơmơni', 'ơ mơ ni'.normalize('NFD')]) {
      expect(matchesVocabulary(word, 'mẹ', query, 'ơ-mơ-ni'), query).toBe(true);
    }
    expect(matchesVocabulary(word, 'mẹ', 'khơ phi', 'k(h)ơ-p(h)i')).toBe(true);
  });
  it('finds multiword headwords without requiring the same spaces', () => {
    const phrase = { headword: '수업 시간', fields: {} };
    expect(matchesVocabulary(phrase, 'giờ học', '수업시간')).toBe(true);
    expect(matchesVocabulary(phrase, 'giờ học', '수업  시간'.normalize('NFD'))).toBe(true);
    expect(matchesVocabulary(phrase, 'giờ học', '휴식시간')).toBe(false);
  });
  it('preserves word, meaning and RR search and keeps distinct vowels distinct', () => {
    for (const query of ['어머니', 'mẹ', 'eomeoni']) expect(matchesVocabulary(word, 'mẹ', query, 'ơ-mơ-ni')).toBe(true);
    for (const query of ['ô mô ni', 'o mo ni', 'unknown']) expect(matchesVocabulary(word, 'mẹ', query, 'ơ-mơ-ni')).toBe(false);
    expect(matchesVocabulary(word, 'mẹ', '')).toBe(true);
    expect(matchesVocabulary(word, 'mẹ', 'khơ phi')).toBe(false);
  });
});
