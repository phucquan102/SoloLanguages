import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createGrader } from '@solo/core';
import { LessonPlayer } from '../src/components/LessonPlayer.tsx';
import { QuestionView } from '../src/components/QuestionView.tsx';
import { Inline, parseInline } from '../src/components/Inline.tsx';
import { SpeechProvider } from '../src/speech/SpeechProvider.tsx';
import { answerChoice, choice, click, lesson } from './fixtures.tsx';

const grader = createGrader({ textTools: { compareAnswer: () => ({ correct: false }) } });
const stimulus = { kind: 'audio', text: 'SPOKEN-TEXT', fallback: { prompt: { vi: 'Câu thay thế' } } } as const;
const lessonWith = lesson('st', [{ kind: 'text', text: { vi: 'Nội dung' } }],
  [choice('sq', ['a', 'b', 'c'], 1, { prompt: { vi: 'Bấm nghe rồi chọn' }, stimulus })], 'vocabulary');

function play(speech: { tags: string[] } | undefined, target = lessonWith) {
  return render(
    <SpeechProvider speech={speech}>
      <LessonPlayer lesson={target} lang="xx" grader={grader} title="T" onComplete={() => {}} done={null} />
    </SpeechProvider>,
  );
}

const original = { synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'), utter: (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance };
afterEach(() => {
  if (original.synth) Object.defineProperty(window, 'speechSynthesis', original.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = original.utter;
});

function installSynth(voices: { name: string; lang: string }[]) {
  const spoken: { text: string; lang: string; onerror?: (event: { error: string }) => void }[] = [];
  class FakeUtterance { text: string; lang = ''; voice: unknown; constructor(text: string) { this.text = text; } }
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = FakeUtterance;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, addEventListener: () => {}, removeEventListener: () => {}, cancel: () => {}, speak: (u: (typeof spoken)[number]) => { spoken.push(u); } },
  });
  return spoken;
}

describe('question stimulus', () => {
  it('without speech API: shows the fallback prompt and no listen button; never the audio text', () => {
    play({ tags: ['xx-YY'] });
    click('Bắt đầu luyện');
    expect(screen.getByText('Câu thay thế')).toBeTruthy();
    expect(screen.queryByText('Bấm nghe rồi chọn')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Nghe/u })).toBeNull();
    expect(screen.queryByText('SPOKEN-TEXT')).toBeNull();
    expect(screen.getAllByText(/không hỗ trợ giọng đọc/u).length).toBeGreaterThan(0);
  });

  it('with a matching voice: shows the audio prompt, plays the stimulus text, allows replay, no auto-play', () => {
    const spoken = installSynth([{ name: 'M', lang: 'xx-YY' }]);
    play({ tags: ['xx-YY'] });
    click('Bắt đầu luyện');
    expect(spoken).toHaveLength(0);
    expect(screen.getByText('Bấm nghe rồi chọn')).toBeTruthy();
    expect(screen.queryByText('Câu thay thế')).toBeNull();
    click('Nghe');
    expect(spoken.map((u) => u.text)).toEqual(['SPOKEN-TEXT']);
    click('Nghe lại');
    expect(spoken).toHaveLength(2);
    expect(screen.queryByText('SPOKEN-TEXT')).toBeNull();
  });

  it('grades by the authored index even though options are shuffled', () => {
    installSynth([{ name: 'M', lang: 'xx-YY' }]);
    play({ tags: ['xx-YY'] });
    click('Bắt đầu luyện');
    answerChoice('b');
    expect(document.querySelector('.feedback-correct')).not.toBeNull();
  });

  it('offers an authored reading alternative only after playback fails in a lesson', () => {
    const spoken = installSynth([{ name: 'M', lang: 'xx-YY' }]);
    play({ tags: ['xx-YY'] });
    click('Bắt đầu luyện');
    expect(screen.queryByText('Câu thay thế')).toBeNull();
    click('Nghe');
    act(() => spoken[0]?.onerror?.({ error: 'network' }));
    click('Dùng câu đọc thay cho âm thanh');
    expect(screen.getByText('Câu thay thế')).toBeTruthy();
    expect(screen.queryByText('SPOKEN-TEXT')).toBeNull();
  });

  it('never offers the reading alternative in a timed question after a playback error', () => {
    const spoken = installSynth([{ name: 'M', lang: 'xx-YY' }]);
    render(<SpeechProvider speech={{ tags: ['xx-YY'] }}>
      <QuestionView question={lessonWith.questions[0]!} lang="xx" locked={false} submitLabel="Nộp"
        listening requireAudio seed="exam" onSubmit={() => {}} />
    </SpeechProvider>);
    click('Nghe');
    act(() => spoken[0]?.onerror?.({ error: 'network' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Câu thay thế')).toBeNull();
    expect(screen.queryByText('Dùng câu đọc thay cho âm thanh')).toBeNull();
  });

  it('a lang override without a matching voice falls back', () => {
    installSynth([{ name: 'M', lang: 'xx-YY' }]);
    const other = lesson('st2', [], [choice('sq2', ['a', 'b'], 0, { stimulus: { ...stimulus, lang: 'zz-ZZ' } })]);
    play({ tags: ['xx-YY'] }, other);
    click('Bắt đầu luyện');
    expect(screen.getByText('Câu thay thế')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Nghe/u })).toBeNull();
  });
});

describe('inline code', () => {
  it('parses backtick spans and leaves unmatched ticks literal', () => {
    expect(parseInline('Khối `eo` đọc')).toEqual([{ code: false, value: 'Khối ' }, { code: true, value: 'eo' }, { code: false, value: ' đọc' }]);
    expect(parseInline('a ` b')).toEqual([{ code: false, value: 'a ` b' }]);
  });
  it('renders <code> and escapes markup', () => {
    const { container } = render(<p><Inline text={'x `<b>y</b>` z'} /></p>);
    expect(container.querySelector('code')?.textContent).toBe('<b>y</b>');
    expect(container.querySelector('b')).toBeNull();
  });
});
