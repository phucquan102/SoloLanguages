import { describe, expect, it } from 'vitest';
import { composeSyllable, decomposeSyllable } from '../src/hangul.ts';
import { romanizeSyllable, romanizeSyllables } from '../src/romanization.ts';

describe('Revised Romanization of isolated syllables', () => {
  it.each([
    ['가', 'ga'], ['나', 'na'], ['다', 'da'], ['라', 'ra'], ['마', 'ma'], ['바', 'ba'], ['사', 'sa'], ['아', 'a'],
    ['자', 'ja'], ['차', 'cha'], ['카', 'ka'], ['타', 'ta'], ['파', 'pa'], ['하', 'ha'],
    ['까', 'kka'], ['따', 'tta'], ['빠', 'ppa'], ['싸', 'ssa'], ['짜', 'jja'],
  ])('reads the lead consonant of %s as %s', (syllable, expected) => {
    expect(romanizeSyllable(syllable)).toBe(expected);
  });

  it.each([
    ['아', 'a'], ['애', 'ae'], ['야', 'ya'], ['얘', 'yae'], ['어', 'eo'], ['에', 'e'], ['여', 'yeo'], ['예', 'ye'],
    ['오', 'o'], ['와', 'wa'], ['왜', 'wae'], ['외', 'oe'], ['요', 'yo'], ['우', 'u'], ['워', 'wo'], ['웨', 'we'],
    ['위', 'wi'], ['유', 'yu'], ['으', 'eu'], ['의', 'ui'], ['이', 'i'],
  ])('reads the vowel of %s as %s', (syllable, expected) => {
    expect(romanizeSyllable(syllable)).toBe(expected);
  });

  it.each([
    ['각', 'gak'], ['갂', 'gak'], ['갃', 'gak'], ['간', 'gan'], ['갅', 'gan'], ['갆', 'gan'], ['갇', 'gat'],
    ['갈', 'gal'], ['갉', 'gak'], ['갊', 'gam'], ['갋', 'gal'], ['갌', 'gal'], ['갍', 'gal'], ['갎', 'gap'],
    ['갏', 'gal'], ['감', 'gam'], ['갑', 'gap'], ['값', 'gap'], ['갓', 'gat'], ['갔', 'gat'], ['강', 'gang'],
    ['갖', 'gat'], ['갗', 'gat'], ['갘', 'gak'], ['같', 'gat'], ['갚', 'gap'], ['갛', 'gat'],
  ])('reads the final consonant of %s as it sounds at the end of a syllable: %s', (syllable, expected) => {
    expect(romanizeSyllable(syllable)).toBe(expected);
  });

  it.each([
    ['한', 'han'], ['글', 'geul'], ['국', 'guk'], ['어', 'eo'], ['닭', 'dak'], ['밥', 'bap'], ['물', 'mul'],
    ['꽃', 'kkot'], ['없', 'eop'], ['읽', 'ik'], ['뷁', 'bwek'], ['힣', 'hit'], ['똥', 'ttong'], ['릴', 'ril'],
  ])('romanises the word-like syllable %s as %s', (syllable, expected) => {
    expect(romanizeSyllable(syllable)).toBe(expected);
  });

  it('reads all 11,172 syllables to lowercase ASCII from the three tables', () => {
    const lead = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
    for (let index = 0; index < 11172; index += 1) {
      const syllable = String.fromCodePoint(0xac00 + index);
      const parts = decomposeSyllable(syllable)!;
      const text = romanizeSyllable(syllable)!;
      expect(text, syllable).toMatch(/^[a-z]+$/u);
      expect(text.startsWith(lead[parts.lead]!), syllable).toBe(true);
      expect(romanizeSyllable(composeSyllable(parts.lead, parts.vowel, parts.tail)!)).toBe(text);
    }
  });

  it('returns undefined unless the text is exactly one syllable block', () => {
    for (const text of ['', 'a', 'ㄱ', '한국', '한', ' 한']) expect(romanizeSyllable(text), JSON.stringify(text)).toBeUndefined();
  });
});

describe('romanizeSyllables (no sound change)', () => {
  it('joins the isolated readings and keeps every other character', () => {
    expect(romanizeSyllables('한글')).toBe('hangeul');
    expect(romanizeSyllables('가, 나!')).toBe('ga, na!');
    expect(romanizeSyllables('abc 한')).toBe('abc han');
    expect(romanizeSyllables('')).toBe('');
    expect(romanizeSyllables(undefined as never)).toBe('');
  });

  it('does not apply the sound changes of Revised Romanization between syllables [known limitation]', () => {
    // Revised Romanization of these words: Silla, gungmul, hangugeo. The helper only reads blocks one by one.
    expect(romanizeSyllables('신라')).toBe('sinra');
    expect(romanizeSyllables('국물')).toBe('gukmul');
    expect(romanizeSyllables('한국어')).toBe('hangukeo');
    expect(romanizeSyllables('같이')).toBe('gati'); // RR: gachi
  });
});
