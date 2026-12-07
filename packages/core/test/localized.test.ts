import { describe, expect, it } from 'vitest';
import { extractText, resolveText } from '../src/index.ts';

describe('resolveText', () => {
  it('returns strings as is', () => expect(resolveText('plain', 'xx')).toBe('plain'));
  it('prefers the exact locale, then primary subtag, then fallbacks, then any entry', () => {
    expect(resolveText({ 'xx-YY': 'exact', xx: 'primary', zz: 'other' }, 'xx-YY')).toBe('exact');
    expect(resolveText({ xx: 'primary', zz: 'other' }, 'xx-YY')).toBe('primary');
    expect(resolveText({ zz: 'other', qq: 'fb' }, 'xx', ['qq'])).toBe('fb');
    expect(resolveText({ zz: 'other' }, 'xx')).toBe('other');
  });
  it('is safe for missing or malformed input', () => {
    expect(resolveText(undefined, 'xx')).toBe('');
    expect(resolveText(null, 'xx')).toBe('');
    expect(resolveText({}, 'xx')).toBe('');
    expect(resolveText({ xx: 5 } as never, 'xx')).toBe('');
  });
  it('ignores inherited keys', () => {
    expect(resolveText(Object.create({ xx: 'inherited' }), 'xx')).toBe('');
  });
});

describe('extractText', () => {
  it('finds text of unknown blocks', () => {
    expect(extractText({ kind: 'novel', text: 'hi' }, 'xx')).toBe('hi');
    expect(extractText({ kind: 'novel', text: { xx: 'loc' } }, 'xx')).toBe('loc');
    expect(extractText({ kind: 'novel' }, 'xx')).toBeUndefined();
    expect(extractText(null, 'xx')).toBeUndefined();
    expect(extractText({ text: 3 }, 'xx')).toBeUndefined();
  });
});
