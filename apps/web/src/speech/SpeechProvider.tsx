import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { playbackVoice } from './playback-voice.ts';
import type { SpeechConfig } from '@solo/language-sdk';
import { audioIndexLoading, audioUrl, hasAnyAudio, preloadAudioIndex, subscribeAudioIndex } from './audio-library.ts';
import { claimSound, stopCurrentSound } from './sound-bus.ts';

/**
 * Honest speech state. Audio is only reported as playing after the browser fires `start`;
 * with no API or no matching voice the UI must show the text instead.
 */
export type SpeechAvailability = 'loading' | 'ready' | 'no-api' | 'no-voice';

export interface SpeechApi {
  readonly availability: SpeechAvailability;
  readonly tags: readonly string[];
  readonly playing: boolean;
  readonly playingOwner: string | undefined;
  /** Owner (see `SpeakOptions.owner`) of the last utterance that failed to play; cleared when the next one starts. */
  readonly failedOwner: string | undefined;
  /**
   * `lang` overrides the module's speech tags for this call. Items of `text` separated by `|` are spoken one at a
   * time with a short pause, so each syllable is heard on its own. `rate` below 1 is slower.
   */
  speak(text: string, lang?: string, options?: SpeakOptions): void;
  /** True when a voice exists for `lang` (or for the module's tags when omitted). */
  hasVoice(lang?: string): boolean;
  /** True when every item of `text` has a pre-generated file or a voice exists for `lang`. */
  canSpeak(text: string, lang?: string): boolean;
}

export interface SpeakOptions {
  readonly rate?: number;
  /** Identifies the button/item that asked, so a failure is shown only there. */
  readonly owner?: string;
}

/** SpeechSynthesis reports these when speech is replaced or cancelled on purpose; they are not failures. */
export const isBenignSpeechError = (error: unknown): boolean => error === 'interrupted' || error === 'canceled' || error === 'cancelled';

/** Separator of items inside a speech string; each item is one utterance. */
export const SPEECH_DELIMITER = '|';
export const SLOW_RATE = 0.6;
/** Playback rate used for the "slow" button on pre-generated files (speech-synthesis rates sound different). */
export const SLOW_FILE_RATE = 0.75;
const ITEM_PAUSE_MS = 700;

/** Items of a speech string, trimmed and without empty parts. */
export const speechItems = (text: string): string[] =>
  text.split(SPEECH_DELIMITER).map((item) => item.trim()).filter((item) => item.length > 0);

const unavailable: SpeechApi = { availability: 'no-api', tags: [], playing: false, playingOwner: undefined, failedOwner: undefined, speak: () => {}, hasVoice: () => false, canSpeak: () => false };
const SpeechContext = createContext<SpeechApi>(unavailable);

export const useSpeech = (): SpeechApi => useContext(SpeechContext);

const VOICE_WAIT_MS = 1500;

function synthesis(): SpeechSynthesis | undefined {
  try {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : undefined;
  } catch {
    return undefined;
  }
}

export function SpeechProvider({ speech, recordedOnly = false, children }: {
  readonly speech: SpeechConfig | undefined;
  readonly recordedOnly?: boolean;
  readonly children: ReactNode;
}) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | undefined>(undefined);
  const [availability, setAvailability] = useState<SpeechAvailability>(() => (synthesis() ? 'loading' : 'no-api'));
  const [playing, setPlaying] = useState(false);
  const [playingOwner, setPlayingOwner] = useState<string | undefined>(undefined);
  const [failedOwner, setFailedOwner] = useState<string | undefined>(undefined);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;

  useEffect(() => {
    if (recordedOnly) { setAvailability('no-voice'); return undefined; }
    const synth = synthesis();
    if (!synth) { setAvailability('no-api'); return undefined; }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = (final: boolean) => {
      const found = playbackVoice(synth.getVoices(), speech);
      setVoice(found);
      if (found) setAvailability('ready');
      else if (final || synth.getVoices().length > 0) setAvailability('no-voice');
    };
    const onChange = () => refresh(false);
    refresh(false);
    synth.addEventListener?.('voiceschanged', onChange);
    // Some browsers never fire voiceschanged when they have no voices; stop waiting after a short time.
    timer = setTimeout(() => refresh(true), VOICE_WAIT_MS);
    return () => {
      synth.removeEventListener?.('voiceschanged', onChange);
      if (timer) clearTimeout(timer);
    };
  }, [recordedOnly, speech]);

  const pick = useCallback((lang?: string): SpeechSynthesisVoice | undefined => {
    if (recordedOnly) return undefined;
    if (!lang) return voiceRef.current;
    const synth = synthesis();
    return synth ? playbackVoice(synth.getVoices(), { ...speech, tags: [lang] } as SpeechConfig) : undefined;
  }, [recordedOnly, speech]);

  const indexLoading = useSyncExternalStore(subscribeAudioIndex, audioIndexLoading, audioIndexLoading);
  useEffect(() => { if (speech) void preloadAudioIndex(); }, [speech]);
  const effectiveAvailability = hasAnyAudio() ? 'ready' : indexLoading && speech ? 'loading' : availability;
  const hasVoice = useCallback((lang?: string): boolean => hasAnyAudio() || pick(lang) !== undefined, [pick]);
  const primaryTag = speech?.tags[0] ?? '';
  const canSpeak = useCallback((text: string, lang?: string): boolean => {
    const items = speechItems(text);
    if (items.length === 0) return false;
    return items.every((item) => audioUrl(lang ?? primaryTag, item) !== undefined) || pick(lang) !== undefined;
  }, [pick, primaryTag]);

  const run = useRef(0);
  const audioRef = useRef<HTMLAudioElement | undefined>(undefined);
  const speaking = useRef(false);
  const releaseRef = useRef<(() => void) | undefined>(undefined);
  const stopSound = useCallback(() => {
    run.current += 1;
    const audio = audioRef.current;
    if (audio) { audio.onplaying = null; audio.onended = null; audio.onerror = null; audio.pause(); }
    if (speaking.current) {
      speaking.current = false;
      synthesis()?.cancel();
    }
    setPlaying(false);
    setPlayingOwner(undefined);
  }, []);
  useEffect(() => () => { stopSound(); releaseRef.current?.(); }, [stopSound]);
  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) stopCurrentSound(); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);

  const speak = useCallback((text: string, lang?: string, options?: SpeakOptions) => {
    const synth = synthesis();
    const chosen = pick(lang);
    const items = speechItems(text);
    const tag = lang ?? primaryTag;
    if (items.length === 0) return;
    const pendingIndex = audioUrl(tag, items[0]!) ? undefined : preloadAudioIndex();
    if (!pendingIndex && !chosen && !items.some((item) => audioUrl(tag, item))) return;
    releaseRef.current?.();
    releaseRef.current = claimSound(stopSound);
    stopSound();
    const id = ++run.current;
    const current = () => run.current === id;
    setFailedOwner(undefined);
    const fail = (): void => { if (current()) { setPlayingOwner(undefined); setPlaying(false); setFailedOwner(options?.owner ?? ''); } };
    const next = (index: number): void => {
      if (index + 1 < items.length) setTimeout(() => { if (current()) say(index + 1); }, ITEM_PAUSE_MS);
      else { setPlaying(false); setPlayingOwner(undefined); }
    };
    const viaVoice = (index: number): void => {
      if (!synth || !chosen) { fail(); return; }
      const utterance = new SpeechSynthesisUtterance(items[index]!);
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
      if (options?.rate !== undefined) utterance.rate = options.rate;
      utterance.onstart = () => { if (current()) { setPlayingOwner(options?.owner); setPlaying(true); } };
      utterance.onend = () => { if (current()) { speaking.current = false; next(index); } };
      utterance.onerror = (event?: { error?: string }) => {
        if (!current()) return;
        speaking.current = false;
        setPlaying(false);
        setPlayingOwner(undefined);
        if (!isBenignSpeechError(event?.error)) setFailedOwner(options?.owner ?? '');
      };
      speaking.current = true;
      synth.speak(utterance);
    };
    const say = (index: number): void => {
      const url = audioUrl(tag, items[index]!);
      if (!url) { viaVoice(index); return; }
      // Safari grants playback per element. Keep that element through pauses and split syllables.
      const existing = audioRef.current;
      const audio = existing ?? new Audio(url);
      if (existing) audio.src = url;
      audioRef.current = audio;
      audio.preservesPitch = true;
      audio.playbackRate = options?.rate !== undefined && options.rate < 1 ? SLOW_FILE_RATE : 1;
      let waitingForFile = true;
      audio.onplaying = () => { if (current()) { setPlayingOwner(options?.owner); setPlaying(true); } };
      audio.onended = () => { if (current()) { waitingForFile = false; next(index); } };
      const fallback = (): void => {
        if (!current() || !waitingForFile) return;
        waitingForFile = false;
        audio.onplaying = null; audio.onended = null; audio.onerror = null; audio.pause();
        // A recorded Korean exercise should sound the same when the learner retries.
        if (/^ko(?:[-_]|$)/i.test(tag)) fail();
        else viaVoice(index);
      };
      audio.onerror = fallback;
      try {
        const started = audio.play();
        if (started && typeof started.catch === 'function') started.catch(fallback);
      } catch {
        fallback();
      }
    };
    if (pendingIndex) void pendingIndex.then(() => { if (current()) say(0); });
    else say(0);
  }, [pick, primaryTag, stopSound]);

  const api = useMemo<SpeechApi>(
    () => ({ availability: effectiveAvailability, tags: speech?.tags ?? [], playing, playingOwner, failedOwner, speak, hasVoice, canSpeak }),
    [effectiveAvailability, speech, playing, playingOwner, failedOwner, speak, hasVoice, canSpeak],
  );
  return <SpeechContext.Provider value={api}>{children}</SpeechContext.Provider>;
}
