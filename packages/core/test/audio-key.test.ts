import { describe, expect, it } from 'vitest';
import { audioKey } from '../src/index.ts';

describe('audioKey', () => {
  it('is 16 lowercase hex digits and stable', () => {
    expect(audioKey('ko-KR', '아')).toMatch(/^[0-9a-f]{16}$/u);
    expect(audioKey('ko-KR', '아')).toBe(audioKey('ko-KR', '아'));
    // Reference values computed independently (Python) for FNV-1a 64 over "a\nb" and over "\n".
    expect(audioKey('a', 'b')).toBe('e5beb1190415e670');
    expect(audioKey('', '')).toBe('af63c74c8601c8dd');
  });
  it('normalizes language tag, whitespace and Unicode form', () => {
    expect(audioKey('ko_KR', ' 아  어 ')).toBe(audioKey('KO-kr', '아 어'));
    expect(audioKey('ko-KR', '사')).toBe(audioKey('ko-KR', '사'));
  });
  it('differs by language and by text', () => {
    expect(audioKey('ko-KR', '아')).not.toBe(audioKey('vi-VN', '아'));
    expect(audioKey('ko-KR', '아')).not.toBe(audioKey('ko-KR', '어'));
  });
});
