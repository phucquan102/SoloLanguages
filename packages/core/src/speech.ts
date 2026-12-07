import type { SpeechConfig, SpeechVoice } from '@solo/language-sdk';

const canonical = (tag: string): string => tag.replaceAll('_', '-').toLowerCase();

/**
 * Picks a voice whose language equals one of the module's `speech.tags` (case-insensitive, `_` = `-`).
 * Tag order wins; then the default voice, then a local one. Exact tags only: a regional voice for another
 * variety (for example a different Chinese variety) is not "matching". Returns undefined when none matches.
 */
export function selectVoice<V extends SpeechVoice>(voices: readonly V[], speech: SpeechConfig | undefined): V | undefined {
  if (!speech) return undefined;
  const usable = speech.voiceFilter ? voices.filter((voice) => safe(speech.voiceFilter!, voice)) : voices;
  for (const tag of speech.tags) {
    const matches = usable.filter((voice) => canonical(voice.lang) === canonical(tag));
    if (matches.length > 0) return matches.find((v) => v.default === true) ?? matches.find((v) => v.localService === true) ?? matches[0];
  }
  return undefined;
}

function safe(filter: (voice: SpeechVoice) => boolean, voice: SpeechVoice): boolean {
  try {
    return filter(voice);
  } catch {
    return false;
  }
}
