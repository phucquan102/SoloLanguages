import { playbackVoice } from './playback-voice.ts';
import type { SpeechConfig } from '@solo/language-sdk';
import { audioUrl, preloadAudioIndex } from './audio-library.ts';
import { claimSound } from './sound-bus.ts';

export interface LectureSegment { readonly text: string; readonly lang: string; readonly pauseAfterMs?: number }
export type LectureStatus = 'idle' | 'playing' | 'paused';
export interface LectureState {
  readonly status: LectureStatus;
  readonly index: number;
  /** 0..1 over all segments (fractional inside a segment when the audio duration is known). */
  readonly progress: number;
  readonly rate: number;
  readonly finished: boolean;
  /** Set when a segment could not be played at all (no file and no voice, or playback failed). */
  readonly failedIndex: number | undefined;
}

const benign = (error: unknown): boolean => error === 'interrupted' || error === 'canceled' || error === 'cancelled';

function synth(): SpeechSynthesis | undefined {
  try {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : undefined;
  } catch {
    return undefined;
  }
}

/** True when a segment can be played: a pre-generated file or a browser voice for its language. */
export function canPlaySegment(segment: LectureSegment): boolean {
  if (audioUrl(segment.lang, segment.text)) return true;
  const s = synth();
  return s !== undefined && playbackVoice(s.getVoices(), { tags: [segment.lang] } as SpeechConfig) !== undefined;
}

/**
 * Plays narration segments in order: file -> browser voice -> stop with `failedIndex` (the transcript stays readable).
 * Pause stops the current segment; Play resumes from the start of that segment.
 */
export class LectureEngine {
  private state: LectureState = { status: 'idle', index: 0, progress: 0, rate: 1, finished: false, failedIndex: undefined };
  private listeners = new Set<() => void>();
  private token = 0;
  private audio: HTMLAudioElement | undefined;
  private speaking = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private release: (() => void) | undefined;

  private readonly segments: readonly LectureSegment[];
  constructor(segments: readonly LectureSegment[]) { this.segments = segments; }

  getState = (): LectureState => this.state;
  subscribe = (listener: () => void): (() => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };

  private set(patch: Partial<LectureState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private halt(): void {
    this.token++;
    if (this.timer) { clearTimeout(this.timer); this.timer = undefined; }
    if (this.audio) { this.audio.onended = null; this.audio.onerror = null; this.audio.ontimeupdate = null; this.audio.pause(); this.audio = undefined; }
    if (this.speaking) {
      this.speaking = false;
      synth()?.cancel();
    }
  }

  private stopFromOutside = (): void => {
    this.halt();
    this.release = undefined;
    if (this.state.status === 'playing') this.set({ status: 'paused' });
  };

  play(): void {
    if (this.segments.length === 0) return;
    const start = this.state.finished ? 0 : this.state.index;
    this.halt();
    this.release?.();
    this.release = claimSound(this.stopFromOutside);
    this.set({ status: 'playing', finished: false, failedIndex: undefined });
    this.run(start);
  }

  pause(): void {
    if (this.state.status !== 'playing') return;
    this.halt();
    this.release?.();
    this.release = undefined;
    this.set({ status: 'paused' });
  }

  /** Stops playback and moves to the segment without playing it (when paused/idle) or plays from it (when playing). */
  jump(index: number): void {
    const bounded = Math.max(0, Math.min(this.segments.length - 1, index));
    this.set({ index: bounded, progress: bounded / this.segments.length, finished: false, failedIndex: undefined });
    this.play();
  }

  restart(): void { this.jump(0); }

  setRate(rate: number): void {
    this.set({ rate });
    if (this.audio) this.audio.playbackRate = rate;
  }

  dispose(): void {
    this.halt();
    this.release?.();
    this.release = undefined;
    this.listeners.clear();
  }

  private fail(index: number): void {
    this.halt();
    this.release?.();
    this.release = undefined;
    this.set({ status: 'paused', index, failedIndex: index });
  }

  private run(index: number, indexRequested = false): void {
    const segment = this.segments[index];
    if (!segment) return;
    const token = ++this.token;
    const live = (): boolean => this.token === token;
    this.set({ index, progress: index / this.segments.length, failedIndex: undefined });

    const done = (): void => {
      if (!live()) return;
      this.speaking = false;
      this.audio = undefined;
      const next = index + 1;
      if (next >= this.segments.length) {
        this.release?.();
        this.release = undefined;
        this.set({ status: 'idle', index: 0, progress: 1, finished: true });
        return;
      }
      this.set({ progress: next / this.segments.length });
      const pause = Math.round((segment.pauseAfterMs ?? 0) / this.state.rate);
      if (pause > 0) this.timer = setTimeout(() => { this.timer = undefined; if (live()) this.run(next); }, pause);
      else this.run(next);
    };

    const useVoice = (): boolean => {
      const s = synth();
      const voice = s ? playbackVoice(s.getVoices(), { tags: [segment.lang] } as SpeechConfig) : undefined;
      if (!s || !voice) return false;
      const utterance = new SpeechSynthesisUtterance(segment.text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = this.state.rate;
      utterance.onend = done;
      utterance.onerror = (event?: { error?: string }) => {
        if (!live()) return;
        this.speaking = false;
        if (!benign(event?.error)) this.fail(index);
      };
      this.speaking = true;
      s.speak(utterance);
      return true;
    };

    const url = audioUrl(segment.lang, segment.text);
    if (!url && !indexRequested) {
      const pending = preloadAudioIndex();
      if (pending) {
        void pending.then(() => { if (live()) this.run(index, true); });
        return;
      }
    }
    if (url) {
      const audio = new Audio(url);
      this.audio = audio;
      audio.preservesPitch = true;
      audio.playbackRate = this.state.rate;
      audio.onended = done;
      audio.ontimeupdate = () => {
        if (live() && Number.isFinite(audio.duration) && audio.duration > 0) {
          this.set({ progress: (index + Math.min(1, audio.currentTime / audio.duration)) / this.segments.length });
        }
      };
      const fallback = (): void => {
        if (!live() || this.audio !== audio) return;
        audio.onended = null;
        audio.onerror = null;
        audio.ontimeupdate = null;
        audio.pause();
        this.audio = undefined;
        if (!useVoice()) this.fail(index);
      };
      audio.onerror = fallback;
      try {
        const started = audio.play();
        if (started && typeof started.catch === 'function') started.catch(fallback);
      } catch {
        fallback();
      }
      return;
    }
    if (!useVoice()) this.fail(index);
  }
}
