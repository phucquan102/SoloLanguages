import { describe, expect, it } from 'vitest';
import { compareAnswer, hangulKey, normalize, textTools, tokenize } from '../src/text-tools.ts';
import { equivalent, nonEquivalent } from './fixtures/samples.ts';

/** Deterministic PRNG (mulberry32) so a failure is reproducible. */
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

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Code point pools: Hangul in all forms, whitespace and invisible characters, quotes, Latin, marks, compatibility forms, surrogates. */
const POOLS: readonly (readonly number[])[] = [
  range(0xac00, 0xac20), range(0xd780, 0xd7a3), // syllables
  range(0x1100, 0x1112), range(0x1161, 0x1175), range(0x11a8, 0x11c2), // modern conjoining jamo
  range(0x1100, 0x11ff), range(0xa960, 0xa97c), range(0xd7b0, 0xd7fb), // all conjoining and archaic jamo
  range(0x3131, 0x3163), range(0x3130, 0x318f), // compatibility jamo
  range(0xffa0, 0xffdc), range(0x3260, 0x327e), range(0x3200, 0x321e), // halfwidth and circled Hangul
  [0x115f, 0x1160, 0x3164, 0xffa0, 0x302e, 0x302f],
  range(0x61, 0x7a), range(0x41, 0x5a), range(0x30, 0x39),
  [0x20, 0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0xa0, 0x1680, ...range(0x2000, 0x200a), 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff],
  [0x200b, 0x200c, 0x200d, 0x2060, 0xfeff, 0xad],
  [0x2018, 0x2019, 0x201c, 0x201d, 0x2bc, 0x2032, 0x60, 0x27, 0x22, 0x2e, 0x2c, 0x21, 0x3f, 0x7e, 0x3002, 0x3001],
  range(0x300, 0x36f),
  range(0xff01, 0xff5e), [0xfb01, 0xfb02, 0x2160, 0x212a, 0x2126, 0x1e9e, 0x3a3, 0x130, 0x131, 0x1c5, 0x17f, 0x2026],
  range(0xc0, 0xff), range(0x1ea0, 0x1ef9), range(0x4e00, 0x4e20), range(0x1f600, 0x1f610),
  range(0xd800, 0xdfff),
];

function fuzzStrings(count: number, seed: number): string[] {
  const random = prng(seed);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
  return Array.from({ length: count }, () => {
    const length = Math.floor(random() * 25);
    let value = '';
    for (let i = 0; i < length; i++) {
      const codePoint = pick(pick(POOLS));
      // Lone surrogates must stay lone code units, so build them with fromCharCode.
      value += codePoint >= 0xd800 && codePoint <= 0xdfff ? String.fromCharCode(codePoint) : String.fromCodePoint(codePoint);
    }
    return value;
  });
}

describe('Korean normalize', () => {
  it.each(equivalent)('treats %j and %j as the same answer in both directions', (a, b) => {
    expect(compareAnswer(a, [b])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer(b, [a])).toEqual({ correct: true, score: 1 });
  });

  it.each(nonEquivalent)('rejects %j against %j in both directions', (a, b) => {
    expect(compareAnswer(a, [b])).toEqual({ correct: false, score: 0 });
    expect(compareAnswer(b, [a])).toEqual({ correct: false, score: 0 });
  });

  it.each(['', ' \t\r\n 　﻿', ...equivalent.flat(), ...nonEquivalent.flat(), '‘한’ “국어”\r\n 어', 'İ', '​', 'ㅎ​ㅏ‍ㄴ', 'ᄀ​ᅡ', '한​ᆨ'])(
    'is idempotent for %j', (input) => {
      expect(normalize(normalize(input))).toBe(normalize(input));
    },
  );

  it('is idempotent for 6,000 deterministic pseudo-random strings of mixed code points', () => {
    const inputs = [...fuzzStrings(3000, 20261106), ...fuzzStrings(3000, 11)];
    expect(new Set(inputs).size).toBeGreaterThan(5000);
    expect(inputs.some((input) => /[가-힣]/u.test(input))).toBe(true);
    expect(inputs.some((input) => /[ㄱ-ㅣ]/u.test(input))).toBe(true);
    expect(inputs.some((input) => /[ᄀ-ᇿ]/u.test(input))).toBe(true);
    expect(inputs.some((input) => input.includes('​'))).toBe(true);
    // With the u flag this class only matches a lone surrogate, never one half of a valid pair.
    expect(inputs.some((input) => /[\ud800-\udfff]/u.test(input))).toBe(true);
    const failures = inputs.filter((input) => normalize(normalize(input)) !== normalize(input));
    expect(failures).toEqual([]);
    // Normalizing must not throw or return anything but a string.
    for (const input of inputs) expect(typeof normalize(input)).toBe('string');
  });

  it('composes conjoining and compatibility jamo into syllables and keeps NFC text', () => {
    expect(normalize('한국어')).toBe('한국어');
    expect(normalize('ㅎㅏㄴㄱㅜㄱㅇㅓ')).toBe('한국어');
    expect(normalize('한국어')).toBe('한국어');
    expect(normalize('한국어'.normalize('NFD'))).toBe('한국어');
    expect(normalize('ㅎㅏㄴㅏ')).toBe('하나');
    expect(normalize('ㄷㅏㄹㄱ')).toBe('닭');
  });

  it('does not decompose Hangul or turn compatibility jamo into conjoining jamo (no NFKC on Hangul)', () => {
    expect(normalize('한')).toHaveLength(1);
    expect(normalize('ㄱ')).toBe('ㄱ');
    expect(normalize('ㅏ')).toBe('ㅏ');
    expect(normalize('ㄱ')).not.toBe('ᄀ');
    expect(normalize('ㄱ'.normalize('NFKC'))).toBe('ㄱ');
    expect('ㄱ'.normalize('NFKC')).toBe('ᄀ'); // what NFKC would have done to a learner's letter
  });

  it('writes a lone conjoining jamo and a halfwidth jamo as the compatibility letter', () => {
    expect(normalize('ᄀ')).toBe('ㄱ');
    expect(normalize('ᆨ')).toBe('ㄱ');
    expect(normalize('ᅡ')).toBe('ㅏ');
    expect(normalize('ﾡ')).toBe('ㄱ');
    expect(normalize('ￂ')).toBe('ㅏ');
  });

  it('folds full-width Latin, digits and punctuation, and lowercases Latin', () => {
    expect(normalize('ＨＥＬＬＯ １２３！')).toBe('hello 123!');
    expect(normalize('한국어？')).toBe('한국어?');
  });

  it('collapses every kind of whitespace to one space and trims, spacing between words is kept', () => {
    expect(normalize('  한국어 \t\n 　어  ')).toBe('한국어 어');
    expect(normalize('한국어어')).not.toBe(normalize('한국어 어'));
  });

  it('removes zero-width characters, the soft hyphen and invisible Hangul fillers', () => {
    expect(normalize('한​국‌어‍﻿­⁠')).toBe('한국어');
    expect(normalize('ㅤᅟᅠﾠ')).toBe('');
    expect(normalize('ㅎㅤㅏ')).toBe('하');
  });

  it('composes marks that stripping an invisible character brings together', () => {
    expect(normalize('e​́')).toBe('é');
    expect(normalize('ㅎ​ㅏ​ㄴ')).toBe('한');
  });

  it('maps curly quotes and apostrophe variants to ASCII', () => {
    expect(normalize('it’s it‘s itʼs it′s it`s')).toBe("it's it's it's it's it's");
    expect(normalize('“한국어”')).toBe('"한국어"');
  });

  it('keeps Hangul tone marks and other combining marks after a syllable', () => {
    expect(normalize('가〮')).toBe('가〮');
  });

  it('returns an empty string for non-string input', () => {
    for (const value of [undefined, null, 0, 42, true, {}, [], ['한'], Symbol('x'), () => '한', 10n, { toString: () => '한' }]) {
      expect(normalize(value)).toBe('');
    }
  });
});

describe('Korean compareAnswer: spacing (띄어쓰기) policy', () => {
  it('ignores spacing by default, for short and long answers alike', () => {
    expect(compareAnswer('감사 합니다', ['감사합니다'])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer('감사합니다', ['감사 합니다'])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer('저는 학생 입니다', ['저는 학생입니다'])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer('저는학생입니다', ['저는 학생입니다'])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer('  저는   한국 사람이에요 ', ['저는 한국사람이에요'])).toEqual({ correct: true, score: 1 });
  });

  it('still tells different words apart when only the spacing is ignored', () => {
    expect(compareAnswer('저는 학생입니다', ['저는 선생님입니다']).correct).toBe(false);
    expect(compareAnswer('안녕', ['안녕하세요']).correct).toBe(false);
  });

  it('builds the comparison key with the spaces removed or kept as single spaces', () => {
    expect(hangulKey('저는   학생 입니다 ', 'ignore')).toBe('저는학생입니다');
    expect(hangulKey('저는   학생 입니다 ', 'keep')).toBe('저는 학생 입니다');
    expect(hangulKey('저는학생입니다', 'keep')).toBe('저는학생입니다');
  });
});

describe('Korean compareAnswer: punctuation and alternatives', () => {
  it('treats sentence-final . ! ? ~ and 。 as optional and commas as optional anywhere', () => {
    for (const input of ['감사합니다', '감사합니다.', '감사합니다!', '감사합니다?', '감사합니다~', '감사합니다。', '감사합니다!!', '감사합니다 .', '감사합니다...']) {
      expect(compareAnswer(input, ['감사합니다']).correct, input).toBe(true);
    }
    expect(compareAnswer('네, 감사합니다', ['네 감사합니다']).correct).toBe(true);
    expect(compareAnswer('네、감사합니다', ['네 감사합니다']).correct).toBe(true);
    expect(compareAnswer('네，감사합니다.', ['네, 감사합니다']).correct).toBe(true);
  });

  it('treats sentence punctuation between sentences as an optional separator, but other symbols stay significant', () => {
    const accepted = ['저는 태국 사람이에요 은행원이에요'];
    for (const input of ['저는 태국 사람이에요. 은행원이에요.', '저는 태국 사람이에요? 은행원이에요!', '저는 태국 사람이에요~ 은행원이에요', '저는 태국 사람이에요。은행원이에요。', '저는 태국 사람이에요... 은행원이에요', '저는 태국 사람이에요, 은행원이에요', '감사.합니다']) {
      expect(compareAnswer(input, input === '감사.합니다' ? ['감사합니다'] : accepted).correct, input).toBe(true);
    }
    expect(compareAnswer('네. 은행원이에요.', ['네 은행원이에요']).correct).toBe(true);
    // No false accepts: wrong content, other symbols and a different number are still wrong.
    expect(compareAnswer('저는 태국 사람이에요. 군인이에요.', accepted).correct).toBe(false);
    expect(compareAnswer('아니요. 은행원이에요.', ['네 은행원이에요']).correct).toBe(false);
    expect(compareAnswer('감사:합니다', ['감사합니다']).correct).toBe(false);
    expect(compareAnswer('3.5', ['35']).correct).toBe(false);
    expect(compareAnswer('. . .', ['감사합니다']).correct).toBe(false);
  });

  it('never lets a text with only punctuation match anything but itself, and never an empty answer', () => {
    expect(compareAnswer('?', ['감사합니다'])).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('감사합니다', ['?']).correct).toBe(false);
    expect(compareAnswer('?', ['?']).correct).toBe(true);
    expect(hangulKey('...', 'ignore')).toBe('...');
  });

  it.each(['', ' ', '\t\r\n', '　﻿', '​­', 'ㅤ'])('rejects normalized-empty input %j', (input) => {
    expect(normalize(input)).toBe('');
    expect(hangulKey(input, 'ignore')).toBeUndefined();
    expect(compareAnswer(input, [input, '', '한'])).toEqual({ correct: false, score: 0 });
  });

  it('rejects empty accepted lists and searches every alternative without relying on this', () => {
    expect(compareAnswer('한', [])).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('', [])).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('고마워요', ['', '감사합니다', '고마워요.'])).toEqual({ correct: true, score: 1 });
    const { normalize: detachedNormalize, compareAnswer: detachedCompare, tokenize: detachedTokenize } = textTools;
    expect(detachedNormalize(' ＡＢ ')).toBe('ab');
    expect(detachedCompare('감사 합니다', ['감사합니다'])).toEqual({ correct: true, score: 1 });
    expect(detachedTokenize('가 나')).toEqual(['가', '나']);
  });

  it.each([
    ['undefined', undefined], ['null', null], ['zero', 0], ['number', 42], ['boolean', true], ['object', {}],
    ['array of text', ['한']], ['symbol', Symbol('x')], ['function', () => '한'], ['bigint', 10n],
    ['object with toString', { toString: () => '한' }],
  ] as const)('rejects %s input without throwing', (_label, value) => {
    expect(compareAnswer(value, ['한', ''])).toEqual({ correct: false, score: 0 });
  });

  it('rejects malformed accepted lists and ignores non-string alternatives', () => {
    expect(compareAnswer('한', undefined)).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('한', '한')).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('한', { length: 1, 0: '한' })).toEqual({ correct: false, score: 0 });
    expect(compareAnswer('한', [null, 42, {}, '한'])).toEqual({ correct: true, score: 1 });
    expect(compareAnswer('한', [null, 42, {}])).toEqual({ correct: false, score: 0 });
  });

  it('never throws for a hostile accepted list', () => {
    const revoked = Proxy.revocable([], {});
    revoked.revoke();
    expect(compareAnswer('한', revoked.proxy)).toEqual({ correct: false, score: 0 });
    const throwing = new Proxy(['한'], { get() { throw new Error('boom'); } });
    expect(compareAnswer('한', throwing)).toEqual({ correct: false, score: 0 });
  });

  it('keeps Latin case insensitive and script distinctions visible', () => {
    expect(compareAnswer('Hello', ['hello']).correct).toBe(true);
    expect(compareAnswer('ㅎㅏㄴ', ['han']).correct).toBe(false);
    expect(compareAnswer('한', ['韓']).correct).toBe(false);
  });
});

describe('Korean tokenize', () => {
  it('splits into space-separated word units (eojeol) without punctuation or empty tokens', () => {
    expect(tokenize('저는 학생입니다.')).toEqual(['저는', '학생입니다']);
    expect(tokenize('  한국어,  좋아요!  ')).toEqual(['한국어', '좋아요']);
    expect(tokenize('ㅎㅏㄴ ㄱㅜㄱ')).toEqual(['한', '국']);
    expect(tokenize('')).toEqual([]);
    expect(tokenize('?!')).toEqual([]);
    expect(tokenize(undefined)).toEqual([]);
  });

  it('keeps particles attached (no morphological analysis) and is deterministic', () => {
    expect(tokenize('한국어를 공부해요')).toEqual(['한국어를', '공부해요']);
    expect(tokenize('한국어를 공부해요')).toEqual(tokenize('한국어를 공부해요'));
  });
});
