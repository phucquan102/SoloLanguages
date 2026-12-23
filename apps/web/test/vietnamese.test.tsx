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
  const rates: number[] = [];
  vi.stubGlobal('Audio', class {
    src: string;
    constructor(src: string) { this.src = src; }
    playbackRate = 1;
    play() { rates.push(this.playbackRate); played.push(this.src); return Promise.resolve(); }
    pause() {}
  });
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Học Nhìn vần ăt và âp' }));
  press('âp');
  expect(screen.getByRole('button', { name: 'âp' }).getAttribute('aria-description')).toBe('Đã chọn sai');
  expect(screen.getByRole('button', { name: 'ăt' }).getAttribute('aria-description')).toBe('Đáp án đúng');
  press('Nghe lại vần âp');
  press('Nghe vần ăt');
  expect(screen.queryByRole('button', { name: 'Câu tiếp theo' })).toBeNull();
  press('ăt');
  expect(played).toEqual([wrong, wrong, right, right]);
  expect(rates).toEqual([1, 0.75, 0.75, 1]);
  expect(screen.getByText('Đúng rồi! bắt')).toBeTruthy();
});

it('fills ngh exactly once in the prompt and the listening example', () => {
  const example = lessons.find(unit => unit.title === 'Viết ng hay ngh')!.items[0]!;
  expect(example.prompt.replace('…', example.answer)).toBe('nghe nhạc');
  expect(example.audio).toBe('nghe nhạc');
});

it('distinguishes i and y, keeping the first mistake for review', async () => {
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Học Phân biệt ai và ay' }));
  press('i');
  expect(screen.getByText(/Tay để cầm bút/u)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Nghe i ngắn' })).toBeTruthy();
  press('y');
  expect(screen.getByText('Đúng rồi! bàn tay')).toBeTruthy();
  press('Câu tiếp theo');
  for (const answer of ['i', 'i', 'y', 'y', 'i']) {
    press(answer);
    press(screen.queryByText('Xem kết quả') ? 'Xem kết quả' : 'Câu tiếp theo');
  }
  press('Ôn lại 1 câu vừa nhầm');
  expect(screen.getByRole('heading', { name: 'bàn ta…' })).toBeTruthy();
});

it('matches every blank and its audio to the reviewed spellings, including tone marks', () => {
  const expected = [
    'con sâu', 'xâu hạt', 'ngôi sao', 'xào rau', 'nước sôi', 'đĩa xôi',
    'con trâu', 'hạt ngọc trai', 'chai nước', 'trồng cây', 'chồng sách', 'chú mèo',
    'nghe nhạc', 'ngắm hoa', 'nghỉ hè', 'ngủ trưa', 'củ nghệ', 'ngôi nhà',
    'nghỉ hưu', 'nâng niu', 'áo lông cừu', 'dịu dàng', 'quả lựu', 'chịu khó',
    'cái ghế', 'con gà', 'ghi tên', 'con kiến', 'con cá', 'quả cam',
    'Bé bắt bóng.', 'Em mang cặp đi học.', 'Mẹ gấp áo.', 'Bé ngồi trên ghế.', 'Lá cây màu xanh.', 'Bé vẽ một bức tranh.',
    'viên bi', 'y tá', 'yêu mẹ', 'đi bộ', 'con chim', 'yên xe',
    'bàn tay', 'tai nghe', 'hoa mai', 'may áo', 'ăn chay', 'chai nước',
    'cái bàn', 'cây bàng', 'đèn bàn', 'đại bàng', 'hòn than', 'cầu thang',
    'bãi cát', 'các bạn', 'bát cơm', 'bác sĩ', 'mặt trời', 'mặc áo',
    'cửa sổ', 'cái xô', 'xà phòng', 'sân nhà', 'hộp sữa', 'xe đạp',
    'quả trứng', 'bát cháo', 'rau chân vịt', 'bánh tráng', 'quả chuối', 'cơm trắng',
    'máy bay', 'quả vải', 'đám mây', 'đôi vai', 'con nai', 'sợi dây',
  ];
  const items = lessons.flatMap(unit => unit.items).filter(item => item.prompt.includes('…'));
  expect(items.map(item => item.audio)).toEqual(expected);
  expect(items.map(item => item.prompt.replace('…', item.filled!))).toEqual(expected);
  for (const item of items) {
    const tones: Record<string, string> = { 'ừu': 'ưu', 'ựu': 'ưu', 'ịu': 'iu' };
    expect(item.answer).toBe(tones[item.filled!] ?? item.filled);
  }
});

it('teaches ngh before e after a wrong choice and after reload', async () => {
  renderApp('/learn/vi/primary');
  fireEvent.click(await screen.findByRole('button', { name: 'Học Viết ng hay ngh' }));
  expect(screen.getByRole('heading', { name: '…e nhạc' })).toBeTruthy();
  press('ng');
  expect(screen.getByText('ngh', { selector: 'mark' }).parentElement?.textContent).toBe('nghe nhạc');
  press('ngh');
  cleanup();
  renderApp('/learn/vi/primary');
  expect(await screen.findByText('Đúng rồi! nghe nhạc')).toBeTruthy();
  expect(screen.queryByText(/nghhe/u)).toBeNull();
});

it('opens Vietnamese as the first course, resumes from home and can switch courses', async () => {
  const { createMemoryStorage } = await import('@solo/core');
  const storage = createMemoryStorage();
  const view = renderApp('/app', { onboarded: false, storage });
  fireEvent.click(await screen.findByRole('button', { name: /Tiếng Việt/u }));
  await screen.findByRole('heading', { name: 'Tiếng Việt lớp 1' });
  press('Con vật · Đọc tiếng');
  expect(screen.getByRole('heading', { name: 'mèo' })).toBeTruthy();
  press('Đọc trơn');
  press('Câu tiếp theo');
  view.unmount();
  renderApp('/app', { storage });
  await screen.findByRole('heading', { name: 'chó' });
  fireEvent.click(screen.getByRole('link', { name: /Đổi khóa học/u }));
  await screen.findByRole('heading', { name: 'Ngôn ngữ thử' });
});

it('keeps the same target in each word, two-word phrase and sentence', () => {
  for (const start of [17, 20, 23]) {
    lessons[start]!.items.forEach((word, i) => {
      const phrase = lessons[start + 1]!.items[i]!.prompt;
      const sentence = lessons[start + 2]!.items[i]!.prompt;
      expect(phrase.split(' ')).toHaveLength(2);
      expect(phrase.split(' ')).toContain(word.prompt);
      expect(sentence.toLowerCase()).toContain(phrase);
    });
  }
});
