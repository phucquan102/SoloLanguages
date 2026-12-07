import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SpeakButton } from '../src/components/SpeakButton.tsx';
import { WordDetail } from '../src/review/ItemView.tsx';
import { SpeechProvider } from '../src/speech/SpeechProvider.tsx';

type Utter = { text: string; onstart?: () => void; onend?: () => void; onerror?: (event?: { error?: string }) => void };
const original = { synth: Object.getOwnPropertyDescriptor(window, 'speechSynthesis'), utter: (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance };
afterEach(() => {
  if (original.synth) Object.defineProperty(window, 'speechSynthesis', original.synth);
  else delete (window as { speechSynthesis?: unknown }).speechSynthesis;
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = original.utter;
});

function install() {
  const spoken: Utter[] = [];
  class FakeUtterance { text: string; voice: unknown; lang = ''; onstart?: () => void; onend?: () => void; onerror?: () => void; constructor(text: string) { this.text = text; } }
  (globalThis as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance = FakeUtterance;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [{ name: 'M', lang: 'xx-YY' }], addEventListener: () => {}, removeEventListener: () => {}, cancel: () => {}, speak: (u: Utter) => { spoken.push(u); } },
  });
  return spoken;
}

const ERROR_TEXT = /Không phát được âm thanh/u;
function setup() {
  const spoken = install();
  render(
    <SpeechProvider speech={{ tags: ['xx-YY'] }}>
      <div data-testid="a"><SpeakButton text="first" /></div>
      <div data-testid="b"><SpeakButton text="second" audioOnly /></div>
    </SpeechProvider>,
  );
  const listen = (id: string) => within(screen.getByTestId(id)).getByRole('button', { name: 'Nghe' });
  return { spoken, listen };
}

describe('speech errors are scoped to the item that failed', () => {
  it('shows the error only next to the failed button and clears it on the next start', () => {
    const { spoken, listen } = setup();
    act(() => { fireEvent.click(listen('a')); });
    act(() => { spoken[0]!.onerror?.({ error: 'synthesis-failed' }); });
    expect(within(screen.getByTestId('a')).getByText(/đọc phần văn bản bên dưới/u)).toBeTruthy();
    expect(within(screen.getByTestId('b')).queryByText(ERROR_TEXT)).toBeNull();
    act(() => { fireEvent.click(listen('b')); });
    expect(screen.queryByText(ERROR_TEXT)).toBeNull(); // cleared when another utterance starts
  });

  it('treats interrupted and canceled as non-errors', () => {
    const { spoken, listen } = setup();
    act(() => { fireEvent.click(listen('a')); });
    act(() => { spoken[0]!.onerror?.({ error: 'interrupted' }); });
    expect(screen.queryByText(ERROR_TEXT)).toBeNull();
    act(() => { fireEvent.click(listen('a')); });
    act(() => { spoken[1]!.onerror?.({ error: 'canceled' }); });
    expect(screen.queryByText(ERROR_TEXT)).toBeNull();
  });

  it('audio-only items do not point to text that is not on the page', () => {
    const { spoken, listen } = setup();
    act(() => { fireEvent.click(listen('b')); });
    act(() => { spoken[0]!.onerror?.({ error: 'audio-busy' }); });
    const alert = within(screen.getByTestId('b')).getByRole('alert');
    expect(alert.textContent).toBe('Không phát được âm thanh. Bấm Nghe để thử lại.');
    expect(screen.queryByText(/văn bản bên dưới/u)).toBeNull();
  });
});

describe('review feedback example block', () => {
  const word = (examples: { text: string; translation: string }[]) => ({ id: 'w', text: '안녕', meaning: 'chào', examples });
  it('is hidden when there is no example or it only repeats the headword', () => {
    const { container, rerender } = render(<WordDetail word={word([])} lang="ko" />);
    expect(container.querySelector('.example')).toBeNull();
    rerender(<WordDetail word={word([{ text: '안녕', translation: 'chào' }])} lang="ko" />);
    expect(container.querySelector('.example')).toBeNull();
    rerender(<WordDetail word={word([{ text: '안녕하세요', translation: 'Xin chào' }])} lang="ko" />);
    expect(container.querySelector('.example')).toBeTruthy();
  });
});
