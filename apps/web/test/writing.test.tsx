import { act, fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createProgressStore, progressReducer } from '@solo/core';
import { click, COURSE, LANG, makeCatalog, makePack, renderApp } from './fixtures.tsx';
import { writingCells } from '../src/components/WritingPractice.tsx';

const base = `/learn/${LANG}/${COURSE}`;
const scope = { language: LANG, course: COURSE };
function setup(learned = true) {
  const pack = makePack();
  const provenance = pack.stages[0]!.provenance;
  const catalog = makeCatalog({ ...pack, vocab: [{ id: 'word1', headword: '가나', fields: {}, glosses: { vi: 'từ thử' }, examples: [], provenance }] });
  const storage = createMemoryStorage();
  const store = createProgressStore(storage);
  if (learned) store.saveProgress(scope, progressReducer(store.loadProgress(scope).value, { type: 'lesson-completed', lessonId: 'l1', quest: { id: 'm1', xp: 10, lessonIds: ['l1'] }, at: '2026-11-27', vocabIds: ['word1'] }));
  renderApp(`${base}/vocabulary`, { catalog, storage });
  return { store, storage };
}
function draw() {
  const canvas = screen.getByRole('img', { name: /Ô luyện viết/u });
  act(() => {
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 20, clientY: 20, isPrimary: true, button: 0 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 80, clientY: 90 });
    fireEvent.pointerUp(canvas, { pointerId: 1 });
  });
}
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ clearRect() {}, fillRect() {}, setLineDash() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {}, arc() {}, fill() {} } as unknown as CanvasRenderingContext2D);
});

describe('vocabulary handwriting', () => {
  it('keeps composed syllables together, including decomposed input and repeated letters', () => {
    expect(writingCells('가 나!')).toEqual(['가', '나']);
    expect(writingCells('가가')).toEqual(['가', '가']);
  });
  it('requires ink in every cell and supports model/undo/clear without giving XP', async () => {
    const { store } = setup();
    await screen.findByText('가나');
    click('Luyện viết: 가나');
    expect(screen.getByRole('dialog').textContent).toContain('chưa chấm nét hoặc thứ tự nét');
    const record = screen.getByRole('button', { name: 'Mình đã viết thử' }) as HTMLButtonElement;
    expect(record.disabled).toBe(true);
    click('Ẩn mẫu');
    expect(screen.getByRole('button', { name: 'Hiện mẫu' }).getAttribute('aria-pressed')).toBe('false');
    draw();
    expect(screen.getByText(/Đã viết 1\/2 ô/u)).toBeTruthy();
    click('Hoàn tác nét');
    expect(screen.getByText(/Đã viết 0\/2 ô/u)).toBeTruthy();
    draw();
    click('나, 2/2');
    draw();
    click('Xóa nét trong ô');
    expect(record.disabled).toBe(true);
    draw();
    click('Mình đã viết thử');
    expect(store.loadProgress(scope).value.writing?.word1?.attempts).toBe(1);
    expect(store.loadProgress(scope).value.xp).toBe(10);
    expect(store.loadProgress(scope).value.vocab.word1?.box).toBe(1);
    expect(record.disabled).toBe(true);
    click('Đóng luyện viết');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('offers unlearned-word practice without learning the word or recording mastery', async () => {
    const { store } = setup(false);
    await screen.findByText('Bạn chưa học từ nào');
    act(() => fireEvent.click(screen.getByLabelText('Hiện cả từ chưa học')));
    click('Luyện viết: 가나');
    expect(screen.getByText(/lượt viết được lưu sau khi từ đã được học/u)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mình đã viết thử' })).toBeNull();
    draw();
    expect(store.loadProgress(scope).value.vocab).toEqual({});
  });
  it('opens writing from review even when only one word has been learned', async () => {
    setup();
    await screen.findByText('가나');
    act(() => fireEvent.click(screen.getByRole('link', { name: /Ôn tập thông minh/u })));
    await screen.findByRole('group', { name: 'Chế độ ôn' });
    click('Luyện viết');
    const start = screen.getByRole('button', { name: /Ôn .*từ đến hạn|Bắt đầu ôn/u }) as HTMLButtonElement;
    expect(start.disabled).toBe(false);
    act(() => fireEvent.click(start));
    expect(within(screen.getByRole('dialog')).getByText('가나')).toBeTruthy();
  });
});
