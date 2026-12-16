import { audioKey } from '@solo/core';

declare const __SOLO_SPEECH_INDEX__: string;
declare const __SOLO_SPEECH_PREFIX__: string;
const indexUrl = typeof __SOLO_SPEECH_INDEX__ === 'string' ? __SOLO_SPEECH_INDEX__ : '';
const prefix = typeof __SOLO_SPEECH_PREFIX__ === 'string' ? __SOLO_SPEECH_PREFIX__ : '';
let index: DataView | undefined;
let loading = Boolean(indexUrl);
let pending: Promise<void> | undefined;
let overrides: Map<string, string> | undefined;
const listeners = new Set<() => void>();

export function subscribeAudioIndex(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function audioIndexLoading(): boolean { return !overrides && loading; }

/** The generated file contains sorted eight-byte keys and no account data. */
export function preloadAudioIndex(): Promise<void> | undefined {
  if (!indexUrl || index || overrides) return undefined;
  if (pending) return pending;
  loading = true;
  pending = fetch(indexUrl, { credentials: 'omit' }).then(async (response) => {
    if (!response.ok) return;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > 0 && bytes.byteLength % 8 === 0) index = new DataView(bytes);
  }).catch(() => { /* Browser speech remains available if the index cannot be fetched. */ }).finally(() => {
    loading = false;
    pending = undefined;
    for (const listener of listeners) listener();
  });
  for (const listener of listeners) listener();
  return pending;
}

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
  if (!index) return undefined;
  const high = Number.parseInt(key.slice(0, 8), 16);
  const low = Number.parseInt(key.slice(8), 16);
  let left = 0, right = index.byteLength / 8;
  while (left < right) {
    const middle = Math.floor((left + right) / 2);
    const order = index.getUint32(middle * 8) - high || index.getUint32(middle * 8 + 4) - low;
    if (order === 0) return `${prefix}${key}.m4a`;
    if (order < 0) left = middle + 1;
    else right = middle;
  }
  return undefined;
}

export const hasAnyAudio = (): boolean => (overrides?.size ?? index?.byteLength ?? 0) > 0;
