import { afterEach, describe, expect, it, vi } from 'vitest';
import { audioKey } from '@solo/core';

afterEach(() => vi.unstubAllGlobals());

describe('versioned speech index', () => {
  it('loads exact sorted keys only on demand, shares the request and retries a failed load', async () => {
    vi.resetModules();
    vi.stubGlobal('__SOLO_SPEECH_INDEX__', '/assets/speech-index-12345678.bin');
    vi.stubGlobal('__SOLO_SPEECH_PREFIX__', '/audio/12345678abcdef00/');
    const keys = ['아', '이', '안녕하세요?'].map(text => audioKey('ko-KR', text)).sort();
    const body = Uint8Array.from(keys.join('').match(/../gu)!, pair => Number.parseInt(pair, 16));
    const fetchIndex = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(body));
    vi.stubGlobal('fetch', fetchIndex);

    const library = await import('../src/speech/audio-library.ts');
    expect(fetchIndex).not.toHaveBeenCalled();
    expect(library.audioUrl('ko-KR', '아')).toBeUndefined();
    await library.preloadAudioIndex();
    expect(library.audioIndexLoading()).toBe(false);
    const retry = library.preloadAudioIndex();
    expect(library.preloadAudioIndex()).toBe(retry);
    await retry;

    expect(fetchIndex).toHaveBeenCalledTimes(2);
    expect(fetchIndex).toHaveBeenLastCalledWith('/assets/speech-index-12345678.bin', { credentials: 'omit' });
    expect(library.hasAnyAudio()).toBe(true);
    for (const text of ['아', '이', '안녕하세요?']) {
      expect(library.audioUrl('ko-KR', text)).toBe(`/audio/12345678abcdef00/${audioKey('ko-KR', text)}.m4a`);
    }
    expect(library.audioUrl('ko-KR', 'missing')).toBeUndefined();
  });
});
