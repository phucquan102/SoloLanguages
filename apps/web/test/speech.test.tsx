import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrader } from '@solo/core';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import { SpeechProvider } from '../src/speech/SpeechProvider.tsx';
import { choice, click, lesson } from './fixtures.tsx';

const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) } });
const listening = lesson('ls', [{ kind: 'example', text: 'target words', translations: { vi: 'Dịch' } }],
  [choice('lq', ['a', 'b'], 0, { passage: 'spoken passage' })], 'listening');

function play(speech: { tags: string[] } | undefined, recordedOnly = false) {
  return render(
    <SpeechProvider speech={speech} recordedOnly={recordedOnly}>
      <LessonPlayer lesson={listening} lang="xx" grader={grader} title="Nghe" onComplete={() => {}} done={null} />
    </SpeechProvider>,
  );
}

const original = { synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'), utter: (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance };

afterEach(() => {
  vi.useRealTimers();
  if (original.synth) Object.defineProperty(window, 'speechSynthesis', original.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = original.utter;
});

function installSynth(voices: { name: string; lang: string }[]) {
  const spoken: { text: string; voice: unknown; onstart?: () => void; onend?: () => void }[] = [];
  class FakeUtterance { text: string; voice: unknown; lang = ''; onstart?: () => void; onend?: () => void; onerror?: () => void; constructor(text: string) { this.text = text; } }
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = FakeUtterance;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, addEventListener: () => {}, removeEventListener: () => {}, cancel: () => {}, speak: (u: (typeof spoken)[number]) => { spoken.push(u); } },
  });
  return spoken;
}

describe('speech fallback', () => {
  it('without the Web Speech API: shows a clear notice, text fallback, and a disabled listen button', () => {
    play({ tags: ['xx-YY'] });
    expect(screen.getAllByText(/không hỗ trợ giọng đọc/u).length).toBeGreaterThan(0);
    expect((screen.getByRole('button', { name: 'Nghe' }) as HTMLButtonElement).disabled).toBe(true);
    click('Bắt đầu luyện');
    expect(screen.getByText('spoken passage')).toBeTruthy(); // text fallback, not hidden
    expect(screen.queryByText('Đang phát…')).toBeNull();
  });

  it('with voices but none matching the module tags: notice names the tags and nothing plays', () => {
    const spoken = installSynth([{ name: 'Other', lang: 'zz-ZZ' }]);
    play({ tags: ['xx-YY'] });
    expect(screen.getAllByText(/chưa có giọng đọc cho ngôn ngữ này \(xx-YY\)/u).length).toBeGreaterThan(0);
    expect((screen.getByRole('button', { name: 'Nghe' }) as HTMLButtonElement).disabled).toBe(true);
    expect(spoken).toHaveLength(0);
  });

  it('does not substitute device speech on a recorded-only page', () => {
    const spoken = installSynth([{ name: 'Device Korean', lang: 'ko-KR' }]);
    play({ tags: ['ko-KR'] }, true);
    const button = screen.getByRole('button', { name: 'Nghe' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(spoken).toHaveLength(0);
  });

  it('with a matching voice: plays on click and only says "playing" after the start event', () => {
    const spoken = installSynth([{ name: 'Match', lang: 'xx-YY' }]);
    play({ tags: ['xx-YY'] });
    expect(screen.queryByText(/không hỗ trợ giọng đọc/u)).toBeNull();
    const button = screen.getByRole('button', { name: 'Nghe' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    act(() => { fireEvent.click(button); });
    expect(spoken).toHaveLength(1);
    expect(spoken[0]!.text).toBe('target words');
    expect(spoken[0]!.voice).toMatchObject({ name: 'Match' });
    expect(screen.queryByText('Đang phát…')).toBeNull(); // not started yet
    act(() => { spoken[0]!.onstart?.(); });
    expect(screen.getByText('Đang phát…')).toBeTruthy();
    act(() => { spoken[0]!.onend?.(); });
    expect(screen.queryByText('Đang phát…')).toBeNull();
  });

  it('listening question hides the passage when audio works, and the learner can reveal it', () => {
    installSynth([{ name: 'Match', lang: 'xx-YY' }]);
    play({ tags: ['xx-YY'] });
    click('Bắt đầu luyện');
    expect(screen.queryByText('spoken passage')).toBeNull();
    click('Hiện văn bản');
    expect(screen.getByText('spoken passage')).toBeTruthy();
  });

  it('a module without speech config never claims audio', () => {
    play(undefined);
    expect((screen.getByRole('button', { name: 'Nghe' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
