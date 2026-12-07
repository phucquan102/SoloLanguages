import { describe, expect, it } from 'vitest';
import { selectVoice } from '../src/index.ts';

const voice = (lang: string, extra: object = {}) => ({ name: `v-${lang}`, lang, ...extra });

describe('selectVoice', () => {
  it('returns undefined without a speech config or voices', () => {
    expect(selectVoice([voice('aa-BB')], undefined)).toBeUndefined();
    expect(selectVoice([], { tags: ['aa-BB'] })).toBeUndefined();
  });
  it('matches exact tags case-insensitively and with underscores', () => {
    expect(selectVoice([voice('aa_bb')], { tags: ['aa-BB'] })?.name).toBe('v-aa_bb');
  });
  it('does not accept another variety of the same language', () => {
    expect(selectVoice([voice('aa-CC')], { tags: ['aa-BB'] })).toBeUndefined();
  });
  it('prefers tag order, then default, then local voices', () => {
    const voices = [voice('aa-CC'), voice('aa-BB', { name: 'remote' }), voice('aa-BB', { name: 'local', localService: true })];
    expect(selectVoice(voices, { tags: ['aa-BB', 'aa-CC'] })?.name).toBe('local');
    expect(selectVoice(voices, { tags: ['aa-CC', 'aa-BB'] })?.name).toBe('v-aa-CC');
    expect(selectVoice([...voices, voice('aa-BB', { name: 'dflt', default: true })], { tags: ['aa-BB'] })?.name).toBe('dflt');
  });
  it('applies the module voice filter and survives a throwing filter', () => {
    const voices = [voice('aa-BB', { name: 'bad' }), voice('aa-BB', { name: 'good' })];
    expect(selectVoice(voices, { tags: ['aa-BB'], voiceFilter: (v) => v.name === 'good' })?.name).toBe('good');
    expect(selectVoice(voices, { tags: ['aa-BB'], voiceFilter: () => { throw new Error('x'); } })).toBeUndefined();
  });
});
