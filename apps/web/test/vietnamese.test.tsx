import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { lessons } from '../../../languages/vi/src/reading.ts';
import { renderApp } from './fixtures.tsx';

afterEach(() => {
  cleanup();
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
      else expect(item.options).toContain(item.answer);
    }
  }
});
