import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrader } from '@solo/core';
import { BlockView } from '../src/components/BlockView.tsx';
import { exampleAudioItems } from '../src/components/ExampleSounds.tsx';
import { lessons as hangulLessons } from '../../../languages/ko/src/content/hangul/h1.ts';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import { SpeechProvider, speechItems } from '../src/speech/SpeechProvider.tsx';
import { choice, lesson } from './fixtures.tsx';

const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) } });
const withSpeak = lesson('ex', [
  { kind: 'example', text: 'a / b = c', speak: 'a | b', translations: { vi: 'Dịch' } },
  { kind: 'example', text: 'plain text', translations: { vi: 'Dịch' } },
], [choice('q', ['a', 'b'], 0)], 'vocabulary');

const original = { synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'), utter: (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance };
afterEach(() => {
  vi.useRealTimers();
  if (original.synth) Object.defineProperty(window, 'speechSynthesis', original.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = original.utter;
});

type Spoken = { text: string; rate?: number; onstart?: () => void; onend?: () => void; onerror?: (event?: { error?: string }) => void };
function installSynth(lang = 'xx-YY'): Spoken[] {
  const spoken: Spoken[] = [];
  class FakeUtterance { text: string; lang = ''; voice: unknown; rate?: number; onend?: () => void; constructor(text: string) { this.text = text; } }
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = FakeUtterance;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [{ name: 'M', lang }], addEventListener: () => {}, removeEventListener: () => {}, cancel: () => {}, speak: (u: Spoken) => { spoken.push(u); } },
  });
  return spoken;
}
const render1 = () => render(
  <SpeechProvider speech={{ tags: ['xx-YY'] }}>
    <LessonPlayer lesson={withSpeak} lang="xx" grader={grader} title="T" onComplete={() => {}} done={null} />
  </SpeechProvider>,
);

describe('example speech', () => {
  it('splits a speech string on | into trimmed items', () => {
    expect(speechItems('a | b |  | c')).toEqual(['a', 'b', 'c']);
    expect(speechItems('plain')).toEqual(['plain']);
  });

  it('speaks `speak` instead of the display text, one item at a time with a pause', () => {
    vi.useFakeTimers();
    const spoken = installSynth();
    render1();
    act(() => { fireEvent.click(screen.getAllByRole('button', { name: 'Nghe' })[0]!); });
    expect(spoken.map(({ text }) => text)).toEqual(['a']);
    act(() => { spoken[0]!.onend?.(); });
    expect(spoken).toHaveLength(1); // pause before the next item
    act(() => { vi.advanceTimersByTime(1000); });
    expect(spoken.map(({ text }) => text)).toEqual(['a', 'b']);
  });

  it('falls back to the display text when no speak is given, and the slow button uses a lower rate', () => {
    const spoken = installSynth();
    render1();
    act(() => { fireEvent.click(screen.getAllByRole('button', { name: 'Nghe chậm' })[1]!); });
    expect(spoken[0]!.text).toBe('plain text');
    expect(spoken[0]!.rate).toBeLessThan(1);
  });

  it('keeps listen buttons disabled without a voice (no false claim of audio)', () => {
    render(
      <SpeechProvider speech={{ tags: ['xx-YY'] }}>
        <LessonPlayer lesson={withSpeak} lang="xx" grader={grader} title="T" onComplete={() => {}} done={null} />
      </SpeechProvider>,
    );
    for (const button of screen.getAllByRole('button', { name: /^Nghe/u })) expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('Day 1 individual sound controls', () => {
  const day1Examples = hangulLessons.slice(0, 2).flatMap((lesson) => lesson.blocks).filter((block) => block.kind === 'example');
  const pair = day1Examples.find((block) => block.kind === 'example' && block.text === '아 / 이')!;
  const row = day1Examples.find((block) => block.kind === 'example' && block.text === '아 어 오 우 으 이')!;

  it('changes the visual mouth cue and plays only the newly selected syllable', () => {
    const spoken = installSynth('ko-KR');
    const block = hangulLessons[0]!.blocks.find((item) => item.kind === 'visual')!;
    const { container } = render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><BlockView block={block} lang="ko" /></SpeechProvider>);
    expect(container.querySelector('[data-shape="wide-open"]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'ㅜ' }));
    expect(container.querySelector('[data-shape="pursed"]')).toBeTruthy();
    expect(screen.getByText('Gần “u”')).toBeTruthy();
    expect(spoken).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Nghe chậm 우' }));
    expect(spoken.map((item) => item.text)).toEqual(['우']);
    expect(spoken[0]!.rate).toBeLessThan(1);
  });

  it('plays only the chosen sound, with no automatic continuation, and keeps the other sound available', () => {
    vi.useFakeTimers();
    const spoken = installSynth('ko-KR');
    render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><BlockView block={pair} lang="ko" /></SpeechProvider>);
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Nghe 이' })));
    expect(spoken.map((item) => item.text)).toEqual(['이']);
    act(() => spoken[0]!.onstart?.());
    expect(screen.getByRole('button', { name: 'Đang phát 이…' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nghe 아' })).toBeTruthy();
    expect(screen.getByText('아')).toBeTruthy();
    expect(screen.getByText('이')).toBeTruthy();
    act(() => { spoken[0]!.onend?.(); vi.advanceTimersByTime(3000); });
    expect(spoken.map((item) => item.text)).toEqual(['이']);
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Nghe chậm 아' })));
    expect(spoken[1]!.text).toBe('아');
    expect(spoken[1]!.rate).toBeLessThan(1);
  });

  it('separates the six-sound row and aligns each Vietnamese cue to its own sound', () => {
    const spoken = installSynth('ko-KR');
    const { container } = render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><BlockView block={row} lang="ko" readingAid={() => ({ text: 'a ơ ô u ư i', note: 'quy ước đọc' })} /></SpeechProvider>);
    expect(container.querySelectorAll('.example-sound')).toHaveLength(6);
    for (const item of ['아', '어', '오', '우', '으', '이']) {
      expect(screen.getByRole('button', { name: `Nghe ${item}` })).toBeTruthy();
      expect(screen.getByRole('button', { name: `Nghe chậm ${item}` })).toBeTruthy();
    }
    expect(container.querySelectorAll('.example-sound-reading')[1]!.textContent).toBe('gần âm: ơ');
    expect(screen.getByText('quy ước đọc').closest('details')).toBeTruthy();
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Nghe 으' })));
    expect(spoken.map((item) => item.text)).toEqual(['으']);
  });

  it('switches directly between sounds and ignores callbacks from the replaced sound', () => {
    const spoken = installSynth('ko-KR');
    render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><BlockView block={pair} lang="ko" /></SpeechProvider>);
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Nghe 아' })); spoken[0]!.onstart?.(); });
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Nghe 이' })); spoken[1]!.onstart?.(); });
    act(() => { spoken[0]!.onend?.(); spoken[0]!.onerror?.({ error: 'interrupted' }); });
    expect(screen.getByRole('button', { name: 'Đang phát 이…' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nghe 아' })).toBeTruthy();
    expect(spoken.map((item) => item.text)).toEqual(['아', '이']);
  });

  it('keeps each sound visible and disabled when no audio source is available', () => {
    render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><BlockView block={pair} lang="ko" /></SpeechProvider>);
    for (const name of ['Nghe 아', 'Nghe 이', 'Nghe chậm 아', 'Nghe chậm 이']) {
      expect((screen.getByRole('button', { name }) as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it('does not infer aligned controls for dialogue, equations or pronunciation overrides', () => {
    expect(exampleAudioItems('A: hello / B: goodbye', 'hello | goodbye')).toBeUndefined();
    expect(exampleAudioItems('a / b = c', 'a | b')).toBeUndefined();
    expect(exampleAudioItems('ㅇ + ㅏ = 아', '아')).toBeUndefined();
    expect(exampleAudioItems('word / other', 'pronounced | differently')).toBeUndefined();
  });
});
