import { selectVoice } from '@solo/core';
import type { SpeechConfig } from '@solo/language-sdk';

export function playbackVoice(voices: SpeechSynthesisVoice[], config: SpeechConfig | undefined) {
  const eligible = voices.filter(voice => {
    if (!/^vi(?:[-_]|$)/i.test(voice.lang)) return true;
    const name = voice.name.normalize('NFD').replace(/\p{M}/gu, '');
    return /hoai\s*my/i.test(name);
  });
  return selectVoice(eligible, config);
}
