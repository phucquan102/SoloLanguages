import { describe, expect, it } from 'vitest';
import {
  composeJamo, composeSyllable, decomposeSyllable, decomposeText, isCompatibilityJamo, isConjoiningJamo,
  isHangulSyllable, syllableToJamo, toCompatibilityJamo, toConjoiningJamo,
} from '../src/hangul.ts';

const ALL_SYLLABLES = Array.from({ length: 11172 }, (_, index) => String.fromCodePoint(0xac00 + index));

/** Independent of the module tables: every compound vowel and tail cluster written as separate letters. */
const SPLIT: Readonly<Record<string, string>> = {
  'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ',
  'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ',
  'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ',
};
const fullySplit = (text: string): string =>
  Array.from(decomposeText(text, 'compatibility'), (letter) => SPLIT[letter] ?? letter).join('');

function prng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('syllable algorithm', () => {
  it('splits and builds known syllables by the Unicode formula', () => {
    expect(decomposeSyllable('가')).toEqual({ lead: 0, vowel: 0, tail: 0 });
    expect(decomposeSyllable('한')).toEqual({ lead: 18, vowel: 0, tail: 4 });
    expect(decomposeSyllable('힣')).toEqual({ lead: 18, vowel: 20, tail: 27 });
    expect(decomposeSyllable('닭')).toEqual({ lead: 3, vowel: 0, tail: 9 });
    expect(composeSyllable(18, 0, 4)).toBe('한');
    expect(composeSyllable(0, 0)).toBe('가');
    expect(composeSyllable(18, 20, 27)).toBe('힣');
    expect(composeSyllable(18, 0, 4)!.codePointAt(0)).toBe(0xd55c);
  });

  it('agrees with NFD for every one of the 11,172 syllables, in both directions', () => {
    for (const syllable of ALL_SYLLABLES) {
      expect(syllableToJamo(syllable, 'conjoining'), syllable).toBe(syllable.normalize('NFD'));
      const parts = decomposeSyllable(syllable)!;
      expect(composeSyllable(parts.lead, parts.vowel, parts.tail), syllable).toBe(syllable);
    }
  });

  it('rejects out-of-range indices and anything that is not exactly one syllable', () => {
    expect(composeSyllable(19, 0)).toBeUndefined();
    expect(composeSyllable(0, 21)).toBeUndefined();
    expect(composeSyllable(0, 0, 28)).toBeUndefined();
    expect(composeSyllable(-1, 0)).toBeUndefined();
    expect(composeSyllable(0.5, 0)).toBeUndefined();
    expect(composeSyllable(Number.NaN, 0)).toBeUndefined();
    for (const text of ['', 'a', 'ㄱ', '한국', 'ᄒ', '힤', '꯿', '한́'.slice(1)]) {
      expect(decomposeSyllable(text), JSON.stringify(text)).toBeUndefined();
      expect(isHangulSyllable(text), JSON.stringify(text)).toBe(false);
    }
    expect(decomposeSyllable(42 as never)).toBeUndefined();
    expect(isHangulSyllable(undefined as never)).toBe(false);
  });
});

describe('character predicates', () => {
  it('classify syllables, conjoining jamo and compatibility jamo by block', () => {
    expect(isHangulSyllable('가')).toBe(true);
    expect(isHangulSyllable('힣')).toBe(true);
    expect(isHangulSyllable('힤')).toBe(false);
    expect(isHangulSyllable('꯿')).toBe(false);
    expect(isConjoiningJamo('ᄀ')).toBe(true);
    expect(isConjoiningJamo('ᇿ')).toBe(true);
    expect(isConjoiningJamo('ㄱ')).toBe(false);
    expect(isCompatibilityJamo('ㄱ')).toBe(true);
    expect(isCompatibilityJamo('㆏')).toBe(true);
    expect(isCompatibilityJamo('ᄀ')).toBe(false);
    expect(isCompatibilityJamo('ㄱㄴ')).toBe(false);
  });
});

describe('jamo forms', () => {
  it('shows the letters of a syllable in compatibility and conjoining form', () => {
    expect(syllableToJamo('한')).toBe('ㅎㅏㄴ');
    expect(syllableToJamo('한', 'compatibility')).toBe('ㅎㅏㄴ');
    expect(syllableToJamo('한', 'conjoining')).toBe('한');
    expect(syllableToJamo('닭')).toBe('ㄷㅏㄺ');
    expect(syllableToJamo('와')).toBe('ㅇㅘ');
    expect(syllableToJamo('가')).toBe('ㄱㅏ');
    expect(syllableToJamo('a')).toBeUndefined();
    expect(decomposeText('한a국')).toBe('ㅎㅏㄴaㄱㅜㄱ');
  });

  it('maps conjoining letters to compatibility letters and leaves everything else alone', () => {
    expect(toCompatibilityJamo('한')).toBe('ㅎㅏㄴ');
    expect(toCompatibilityJamo('한 ㄱ a')).toBe('한 ㄱ a');
    expect(toCompatibilityJamo('ᄀᆨ')).toBe('ㄱㄱ');
  });

  it('maps a compatibility letter back to its lead or tail form', () => {
    expect(toConjoiningJamo('ㄱ', 'lead')).toBe('ᄀ');
    expect(toConjoiningJamo('ㄱ', 'tail')).toBe('ᆨ');
    expect(toConjoiningJamo('ㅏ')).toBe('ᅡ');
    expect(toConjoiningJamo('ㅏ', 'tail')).toBe('ᅡ');
    expect(toConjoiningJamo('ㄸ', 'tail')).toBeUndefined();
    expect(toConjoiningJamo('ㄳ', 'lead')).toBeUndefined();
    expect(toConjoiningJamo('ㄳ', 'tail')).toBe('ᆪ');
    expect(toConjoiningJamo('한')).toBeUndefined();
    expect(toConjoiningJamo('')).toBeUndefined();
  });

  it('matches the Unicode compatibility decomposition of every modern compatibility letter', () => {
    const archaicLeadClusters = new Set([0x3140, 0x3144]); // Unicode decomposes ㅀ and ㅄ to archaic lead jamo
    for (let cp = 0x3131; cp <= 0x3163; cp += 1) {
      const letter = String.fromCodePoint(cp);
      const lead = toConjoiningJamo(letter, 'lead');
      const tail = toConjoiningJamo(letter, 'tail');
      expect(lead ?? tail, `U+${cp.toString(16)} has a conjoining form`).toBeDefined();
      if (archaicLeadClusters.has(cp)) { expect(lead).toBeUndefined(); continue; }
      // NFKD picks the lead form where there is one, the tail form for clusters, the vowel otherwise.
      const decomposed = letter.normalize('NFKD');
      expect(decomposed, `U+${cp.toString(16)}`).toBe(lead ?? tail);
      expect(toCompatibilityJamo(decomposed), `U+${cp.toString(16)}`).toBe(letter);
    }
    expect(toConjoiningJamo('ㅀ', 'tail')).toBe('\u11b6');
    expect(toConjoiningJamo('ㅄ', 'tail')).toBe('\u11b9');
  });

  it('round-trips each of the 11,172 syllables through both jamo forms', () => {
    for (const syllable of ALL_SYLLABLES) {
      expect(composeJamo(syllableToJamo(syllable, 'conjoining')!), syllable).toBe(syllable);
      expect(composeJamo(syllableToJamo(syllable, 'compatibility')!), syllable).toBe(syllable);
      expect(composeJamo(fullySplit(syllable)), syllable).toBe(syllable);
    }
  });
});

describe('composeJamo', () => {
  it('composes conjoining, compatibility and mixed sequences', () => {
    expect(composeJamo('한')).toBe('한');
    expect(composeJamo('ㅎㅏㄴ')).toBe('한');
    expect(composeJamo('ᄒㅏㄴ')).toBe('한');
    expect(composeJamo('ㅎᅡᆫ')).toBe('한');
    expect(composeJamo('ㅎㅏ')).toBe('하');
    expect(composeJamo('ㄱㅏ')).toBe('가');
  });

  it('builds compound vowels and tail clusters from separate letters', () => {
    expect(composeJamo('ㅎㅗㅏ')).toBe('화');
    expect(composeJamo('ㅇㅡㅣ')).toBe('의');
    expect(composeJamo('ㅇㅜㅓㄴ')).toBe('원');
    expect(composeJamo('ㄷㅏㄹㄱ')).toBe('닭');
    expect(composeJamo('ㄱㅏㅂㅅ')).toBe('값');
    expect(composeJamo('ㅇㅏㄴㅎ')).toBe('않');
    expect(composeJamo('ㄱㅏㄹㅂ')).toBe('갋');
  });

  it('gives a consonant before a vowel to the next syllable', () => {
    expect(composeJamo('ㅎㅏㄴㅏ')).toBe('하나');
    expect(composeJamo('ㄷㅏㄹㄱㅏ')).toBe('달가');
    expect(composeJamo('ㄷㅏㄹㄱㅏㄴ')).toBe('달간');
    expect(composeJamo('ㅎㅏㄴㅎㅏㄴ')).toBe('한한');
    expect(composeJamo('ㄱㅏㅂㅅㅇㅓ')).toBe('값어');
  });

  it('takes a final consonant for a syllable that has none, but never for one that has', () => {
    expect(composeJamo('하ㄴ')).toBe('한');
    expect(composeJamo('하ㄴ하')).toBe('한하');
    expect(composeJamo('한ㅅ')).toBe('한ㅅ');
    expect(composeJamo('각ㅅ')).toBe('각ㅅ');
    expect(composeJamo('하ㄹㄱ')).toBe('핡');
  });

  it('keeps text that is already syllables, other scripts and jamo that cannot compose', () => {
    for (const text of ['', '한국어', 'hello 123', '你好', 'ㄱㄴ', 'ㅏㅓ', 'ㄲ', '가ㅏ', 'ㄳ']) {
      expect(composeJamo(text), text).toBe(text);
    }
    expect(composeJamo('한 ㅎㅏㄴ')).toBe('한 한');
  });

  it('writes a stand-alone conjoining jamo as its compatibility letter', () => {
    expect(composeJamo('ᄀ')).toBe('ㄱ');
    expect(composeJamo('ᆨ')).toBe('ㄱ');
    expect(composeJamo('ᅡ')).toBe('ㅏ');
    expect(composeJamo('ᄀᄀ')).toBe('ㄱㄱ');
  });

  it('leaves archaic jamo and Hangul filler letters alone', () => {
    expect(composeJamo('ᄓᅡ')).toBe('ᄓᅡ');
    expect(composeJamo('ꥠힰ')).toBe('ꥠힰ');
    expect(composeJamo('ᅟ')).toBe('ᅟ');
  });

  it('is idempotent and never changes text that is only syllables, for 3,000 deterministic random strings', () => {
    const next = prng(20261106);
    const letters = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ'];
    const extra = ['ᄀ', 'ᄒ', 'ᅡ', 'ᅵ', 'ᆨ', 'ᇂ', '한', '가', '각', '와', ' ', 'a', 'ᄓ'];
    const pool = [...letters, ...extra];
    for (let n = 0; n < 3000; n += 1) {
      const text = Array.from({ length: Math.floor(next() * 14) }, () => pool[Math.floor(next() * pool.length)]).join('');
      const once = composeJamo(text);
      expect(composeJamo(once), JSON.stringify(text)).toBe(once);
    }
    for (let n = 0; n < 1000; n += 1) {
      const text = Array.from({ length: 1 + Math.floor(next() * 8) }, () => ALL_SYLLABLES[Math.floor(next() * ALL_SYLLABLES.length)]).join('');
      expect(composeJamo(text)).toBe(text);
    }
  });

  it('rebuilds random syllable strings from their fully split letters', () => {
    const next = prng(7);
    for (let n = 0; n < 3000; n += 1) {
      const word = Array.from({ length: 1 + Math.floor(next() * 6) }, () => ALL_SYLLABLES[Math.floor(next() * ALL_SYLLABLES.length)]).join('');
      expect(composeJamo(fullySplit(word)), word).toBe(word);
    }
  });

  it('returns an empty string for non-string input', () => {
    expect(composeJamo(undefined as never)).toBe('');
    expect(composeJamo(5 as never)).toBe('');
    expect(decomposeText(null as never)).toBe('');
    expect(toCompatibilityJamo({} as never)).toBe('');
  });
});
