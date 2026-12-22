import { audioKey } from '@solo/core';
import { setAudioLibrary } from '../src/speech/audio-library.ts';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { lessons } from '../../../languages/vi/src/reading.ts';
import { renderApp } from './fixtures.tsx';

afterEach(() => {
  cleanup();
  setAudioLibrary(undefined);
  vi.unstubAllGlobals();
  localStorage.removeItem('solo:vi-reading:v1:local');
});

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('keeps a mistaken rhyme on screen, resumes and reviews only that mistake', async () => {
  renderApp('/courses');
  fireEvent.click(await screen.findByRole('link', { name: 'Luyện tiếng Việt' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Học Nhìn vần ăt và âp' }));
  press('âp');
  expect(screen.getByText(/Chữ cuối là “t”/u)).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'bắt' })).toBeTruthy();
  press('ăt');
  press('Câu tiếp theo');
  cleanup();
  renderApp('/learn/vi/primary');
  await screen.findByRole('heading', { name: 'tập' });
  for (const [i, item] of lessons[0]!.items.slice(1).entries()) {
    press(item.answer);
    press(i === 4 ? 'Xem kết quả' : 'Câu tiếp theo');
  }
  expect(screen.getByText('Đúng ngay lần đầu 5/6')).toBeTruthy();
  press('Ôn lại 1 câu vừa nhầm');
  press('ăt');
  press('Xem kết quả');
  press('Chọn bài khác');
  expect(screen.queryByText(/Những câu cần ôn/)).toBeNull();
});

it('provides unambiguous choices, complete sentences and playable text', () => {
  for (const lesson of lessons) {
    expect(lesson.items).toHaveLength(6);
    for (const item of lesson.items) {
      expect(item.audio).not.toContain('…');
      expect(new Set(item.options).size).toBe(item.options.length);
      if (item.chunks) expect(item.chunks.join(' ')).toBe(item.answer);
      else if (item.dictation || item.oral) expect(item.audio).toContain(item.answer);
      else expect(item.options).toContain(item.answer);
    }
  }
});

it('keeps a listening answer across reloads and compares Vietnamese diacritics', async () => {
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Học Nghe câu, viết một tiếng' }));
  fireEvent.change(screen.getByLabelText('Tiếng còn thiếu'), { target: { value: 'bắp' } });
  press('Kiểm tra');
  expect(screen.getByText(/âm cuối t và dấu sắc/u)).toBeTruthy();
  cleanup();
  renderApp('/learn/vi/primary');
  const restored = await screen.findByRole('textbox', { name: 'Tiếng còn thiếu' }) as HTMLInputElement;
  expect(restored.value).toBe('bắp');
  fireEvent.change(restored, { target: { value: ' BẮT '.normalize('NFD') } });
  press('Kiểm tra');
  expect(screen.getByText('Đúng rồi! Bé bắt bóng.')).toBeTruthy();
});

it('records oral fluency separately from choosing a written answer and reviews only flagged items', async () => {
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Từ đánh vần đến đọc trơn một tiếng' }));
  expect(screen.queryByText('b + ắt → bắt')).toBeNull();
  press('Mở gợi ý ghép và đọc');
  expect(screen.getByText('b + ắt → bắt')).toBeTruthy();
  press('Ẩn gợi ý để đọc lại');
  expect(screen.queryByText('b + ắt → bắt')).toBeNull();
  press('Còn cần ghép');
  press('Câu tiếp theo');
  for (let i = 1; i < 6; i++) {
    press('Đọc trơn');
    press(i === 5 ? 'Xem kết quả' : 'Câu tiếp theo');
  }
  expect(screen.getByText('Đọc trơn ngay lần đầu 5/6')).toBeTruthy();
  press('Ôn lại 1 câu vừa nhầm');
  expect(screen.getByRole('heading', { name: 'bắt' })).toBeTruthy();
  press('Đọc trơn');
  press('Xem kết quả');
  expect(screen.getByText('Đọc trơn ngay lần đầu 1/1')).toBeTruthy();
});

it('plays the chosen rhyme even when incorrect and lets the learner hear it again', async () => {
  const wrong = '/audio/' + audioKey('vi-VN', 'âp') + '.m4a';
  const right = '/audio/' + audioKey('vi-VN', 'ăt') + '.m4a';
  setAudioLibrary({ [wrong]: wrong, [right]: right });
  const played: string[] = [];
  vi.stubGlobal('Audio', class {
    src: string;
    constructor(src: string) { this.src = src; }
    play() { played.push(this.src); return Promise.resolve(); }
    pause() {}
  });
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Học Nhìn vần ăt và âp' }));
  press('âp');
  press('Nghe lại vần âp');
  press('ăt');
  expect(played).toEqual([wrong, wrong, right]);
  expect(screen.getByText('Đúng rồi! bắt')).toBeTruthy();
});
