import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SpeechProvider } from '../src/speech/SpeechProvider.tsx';
import FocusWords from '../src/components/FocusWords.tsx';

const dispatch = vi.fn();
vi.mock('../src/state.tsx', () => ({
  useCourse: () => ({ dispatch, progress: { vocab: {} }, today: '2026-12-23' }),
}));
afterEach(() => { cleanup(); dispatch.mockClear(); });
function open() {
  render(<SpeechProvider speech={{ tags: ['ko-KR'] }}><FocusWords unitId="ko:unit:topik2-1" day={1} /></SpeechProvider>);
  fireEvent.click(screen.getByText(/Từ trọng tâm/u));
}
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('teaches the current word, explains the chosen distractor and adds just the target for review', () => {
  open();
  expect(screen.getByText('빗자루로 방을 쓸어요.')).toBeTruthy();
  press('Điền từ');
  expect(screen.queryByText('빗자루로 방을 쓸어요.')).toBeNull();
  press('먼지');
  expect(screen.getByRole('status').textContent).toContain('bụi');
  expect(dispatch).toHaveBeenCalledExactlyOnceWith({ type: 'vocab-added', vocabId: 'ko:vocab:krdict-60220', at: '2026-12-23' });
  press('Làm lại');
  press('빗자루');
  expect(screen.getByRole('status').textContent).toContain('Đúng rồi!');
  expect(dispatch).toHaveBeenCalledTimes(1);
});

it('hides the word in dictation, accepts decomposed Hangul and clears answers on word change', () => {
  open();
  press('Nghe chép');
  expect(screen.queryByText(/빗자루/u)).toBeNull();
  fireEvent.change(screen.getByRole('textbox'), { target: { value: ' 빗자루 '.normalize('NFD') } });
  press('Kiểm tra');
  expect(screen.getByRole('status').textContent).toContain('Đúng rồi!');
  press('Từ 2');
  expect(screen.getByText('책상 위에 먼지가 많아요.')).toBeTruthy();
  expect(screen.queryByText(/Đúng rồi/u)).toBeNull();
  expect(dispatch).not.toHaveBeenCalled();
});
