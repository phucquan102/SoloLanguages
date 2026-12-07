import { audioKey } from '@solo/core';

/**
 * Pre-generated speech files (`languages/<code>/audio/<audioKey>.m4a`, made by the language's `audio` script).
 * An empty or missing folder gives an empty map and the app falls back to browser speech. Tests start empty so a
 * locally generated folder never changes them; they install their own map with `setAudioLibrary`.
 */
const bundled: Readonly<Record<string, string>> = import.meta.env.MODE === 'test'
  ? {}
  : import.meta.glob<string>('../../../../languages/*/audio/*.m4a', { query: '?url', import: 'default', eager: true });

const byKey = (files: Readonly<Record<string, string>>): Map<string, string> => {
  const map = new Map<string, string>();
  for (const [path, url] of Object.entries(files)) {
    const key = /([0-9a-f]{16})\.m4a$/u.exec(path)?.[1];
    if (key) map.set(key, url);
  }
  return map;
};

let library = byKey(bundled);

/** Replaces the library (tests). Keys are file paths or bare keys ending in `<audioKey>.m4a`. */
export function setAudioLibrary(files: Readonly<Record<string, string>> | undefined): void {
  library = files === undefined ? byKey(bundled) : byKey(files);
}

export const audioUrl = (lang: string, text: string): string | undefined => library.get(audioKey(lang, text));
export const hasAnyAudio = (): boolean => library.size > 0;
