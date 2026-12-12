import { audioKey } from '@solo/core';

declare const __SOLO_SPEECH_KEYS__: string;
declare const __SOLO_SPEECH_PREFIX__: string;
const encoded = typeof __SOLO_SPEECH_KEYS__ === 'string' ? __SOLO_SPEECH_KEYS__ : '';
const prefix = typeof __SOLO_SPEECH_PREFIX__ === 'string' ? __SOLO_SPEECH_PREFIX__ : '';
const bundled = new Set(encoded.match(/[0-9a-f]{16}/gu));
let overrides: Map<string, string> | undefined;

/** Replaces the library for isolated tests. Keys are file paths or bare `<audioKey>.m4a` names. */
export function setAudioLibrary(files: Readonly<Record<string, string>> | undefined): void {
  overrides = files === undefined ? undefined : new Map();
  if (!files || !overrides) return;
  for (const [path, url] of Object.entries(files)) {
    const key = /([0-9a-f]{16})\.m4a$/u.exec(path)?.[1];
    if (key) overrides.set(key, url);
  }
}

export function audioUrl(lang: string, text: string): string | undefined {
  const key = audioKey(lang, text);
  if (overrides) return overrides.get(key);
  return bundled.has(key) ? `${prefix}${key}.m4a` : undefined;
}

export const hasAnyAudio = (): boolean => (overrides?.size ?? bundled.size) > 0;
