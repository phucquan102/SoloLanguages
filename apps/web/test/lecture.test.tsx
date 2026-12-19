import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { audioKey, createGrader } from '@solo/core';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import { QuestionView } from '../src/components/QuestionView.tsx';
import { LecturePlayer } from '../src/components/LecturePlayer.tsx';
import { SpeechProvider } from '../src/speech/SpeechProvider.tsx';
import { setAudioLibrary } from '../src/speech/audio-library.ts';
import { choice, lesson } from './fixtures.tsx';

const segments = [
  { text: 'Chào bạn', lang: 'vi-VN', pauseAfterMs: 500 },
  { text: '아', lang: 'ko-KR' },
  { text: 'Xong rồi', lang: 'vi-VN' },
] as const;
const files = Object.fromEntries(segments.map((s) => [`/a/${audioKey(s.lang, s.text)}.m4a`, `/u/${audioKey(s.lang, s.text)}.m4a`]));

class FakeAudio {
  static all: FakeAudio[] = [];
  playbackRate = 1; paused = true; duration = NaN; currentTime = 0;
  onended: (() => void) | null = null; onerror: (() => void) | null = null; ontimeupdate: (() => void) | null = null; onplaying: (() => void) | null = null;
  src: string;
  constructor(src: string) { this.src = src; FakeAudio.all.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  end() { this.onended?.(); }
}
const last = () => FakeAudio.all[FakeAudio.all.length - 1]!;
const orig = { audio: (globalThis as { Audio?: unknown }).Audio, synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis') };

beforeEach(() => {
  FakeAudio.all = [];
  (globalThis as { Audio?: unknown }).Audio = FakeAudio;
  vi.useFakeTimers();
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  vi.useRealTimers();
  setAudioLibrary(undefined);
  (globalThis as { Audio?: unknown }).Audio = orig.audio;
  if (orig.synth) Object.defineProperty(window, 'speechSynthesis', orig.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
});

describe('LecturePlayer', () => {
  it('plays segment files in order, honours pauseAfterMs, highlights the current segment and finishes', () => {
    setAudioLibrary(files);
    render(<LecturePlayer title="Giảng bài" segments={segments} />);
    expect(screen.getByRole('heading', { name: 'Giảng bài' })).toBeTruthy();
    expect(document.querySelector('li[lang="ko-KR"]')?.className).toContain('lecture-ko');
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    expect(FakeAudio.all).toHaveLength(1);
    expect(last().src).toBe(files[`/a/${audioKey('vi-VN', 'Chào bạn')}.m4a`]);
    expect(screen.getByRole('button', { name: '⏸ Tạm dừng' })).toBeTruthy();
    act(() => { last().end(); });
    expect(FakeAudio.all).toHaveLength(1); // still in the 500 ms pause
    act(() => { vi.advanceTimersByTime(499); });
    expect(FakeAudio.all).toHaveLength(1);
    act(() => { vi.advanceTimersByTime(2); });
    expect(FakeAudio.all).toHaveLength(2);
    expect(document.querySelector('li.current')?.getAttribute('lang')).toBe('ko-KR');
    act(() => { last().end(); });
    act(() => { last().end(); });
    expect(screen.getByText('Đã nghe hết bài giảng.')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100');
  });

  it('pauses, applies speed to the playing audio, jumps on click and restarts', () => {
    setAudioLibrary(files);
    render(<LecturePlayer title="G" segments={segments} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    act(() => { fireEvent.click(screen.getByRole('button', { name: '0.75×' })); });
    expect(last().playbackRate).toBe(0.75);
    const first = last();
    act(() => { fireEvent.click(screen.getByRole('button', { name: '⏸ Tạm dừng' })); });
    expect(first.paused).toBe(true);
    expect(screen.getByRole('button', { name: '▶ Phát' })).toBeTruthy();
    act(() => { fireEvent.click(screen.getByRole('button', { name: '아' })); });
    expect(last().src).toContain(audioKey('ko-KR', '아'));
    expect(last().playbackRate).toBe(0.75);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '⟲ Nghe lại từ đầu' })); });
    expect(last().src).toContain(audioKey('vi-VN', 'Chào bạn'));
  });

  it('stops when unmounted and when another sound starts', () => {
    setAudioLibrary(files);
    const view = render(<LecturePlayer title="G" segments={segments} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    const playing = last();
    view.unmount();
    expect(playing.paused).toBe(true);

    const les = lesson('lec', [{ kind: 'narration', segments: [...segments] }, { kind: 'example', text: '아', speak: '아' }], [choice('q', ['a', 'b'], 0)]);
    const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) } });
    render(
      <SpeechProvider speech={{ tags: ['ko-KR'] }}>
        <LessonPlayer lesson={les} lang="ko" grader={grader} title="T" onComplete={() => {}} done={null} />
      </SpeechProvider>,
    );
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    const lecture = last();
    act(() => { fireEvent.click(screen.getAllByRole('button', { name: 'Nghe' })[0]!); });
    expect(lecture.paused).toBe(true);
    expect(last().src).toContain(audioKey('ko-KR', '아'));
    expect(screen.getByRole('button', { name: '▶ Phát' })).toBeTruthy();
  });

  it('shows a one-line notice and keeps the transcript when a segment has no file and no voice', () => {
    setAudioLibrary({});
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;
    render(<LecturePlayer title="G" segments={segments} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    expect(screen.getByRole('alert').textContent).toContain('chưa phát được');
    expect(screen.getByText('Chào bạn')).toBeTruthy();
    expect(screen.getByText('아')).toBeTruthy();
  });

  it('stops a failed media file and keeps the transcript available without a fallback voice', () => {
    setAudioLibrary(files);
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;
    render(<LecturePlayer title="G" segments={segments} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    const failed = last();
    act(() => failed.onerror?.());
    expect(failed.paused).toBe(true);
    expect(failed.onended).toBeNull();
    expect(screen.getByRole('alert').textContent).toContain('chưa phát được');
    expect(screen.getByText('Chào bạn')).toBeTruthy();
  });

  it('falls back to a browser voice for a segment without a file, at the chosen speed', () => {
    setAudioLibrary({});
    const spoken: { text: string; rate: number; onend?: () => void }[] = [];
    class U { text: string; rate = 1; lang = ''; voice: unknown; onend?: () => void; constructor(t: string) { this.text = t; } }
    (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = U;
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [{ name: 'Linh', lang: 'vi-VN', default: true }, { name: 'Microsoft HoaiMy Online (Natural)', lang: 'vi-VN' }, { name: 'K', lang: 'ko-KR' }], cancel: () => {}, speak: (u: never) => { spoken.push(u); }, addEventListener: () => {}, removeEventListener: () => {} },
    });
    render(<LecturePlayer title="G" segments={segments} />);
    act(() => { fireEvent.click(screen.getByRole('button', { name: '1.25×' })); });
    act(() => { fireEvent.click(screen.getByRole('button', { name: '▶ Phát' })); });
    expect(spoken.map((s) => s.text)).toEqual(['Chào bạn']);
    expect(spoken[0]).toMatchObject({voice: {name: 'Microsoft HoaiMy Online (Natural)'}});
    expect(spoken[0]!.rate).toBe(1.25);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('example buttons with pre-generated files', () => {
  it('plays the Korean practice passage at both speeds and lets the learner retry a file error', () => {
    const passage = '안녕하세요. 저는 마이예요. 여자예요. 외국 사람이에요. 베트남 사람이에요. 학생이에요.';
    const url = '/audio/mai.m4a';
    setAudioLibrary({ [audioKey('ko-KR', passage) + '.m4a']: url });
    render(<SpeechProvider speech={{ tags: ['ko-KR'] }}>
      <QuestionView question={{ ...choice('mai', ['A', 'B'], 0), passage }} lang="ko" locked={false}
        listening={false} submitLabel="Kiểm tra" seed="mai" onSubmit={() => {}} />
    </SpeechProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Nghe' }));
    expect(last().src).toBe(url);
    act(() => last().onerror?.());
    expect(screen.getByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Nghe chậm' }));
    expect(last().src).toBe(url);
    expect(last().playbackRate).toBe(0.75);
  });
  it('plays the file for an example and slows it to 0.75 on Nghe chậm', () => {
    setAudioLibrary({ [`${audioKey('ko-KR', '아')}.m4a`]: '/u/a.m4a' });
    delete (window as { speechSynthesis?: unknown }).speechSynthesis;
    const les = lesson('ex', [{ kind: 'example', text: '아', speak: '아' }], [choice('q', ['a', 'b'], 0)]);
    const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) } });
    render(
      <SpeechProvider speech={{ tags: ['ko-KR'] }}>
        <LessonPlayer lesson={les} lang="ko" grader={grader} title="T" onComplete={() => {}} done={null} />
      </SpeechProvider>,
    );
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Nghe chậm' })); });
    expect(last().src).toBe('/u/a.m4a');
    expect(last().playbackRate).toBe(0.75);
  });
});
