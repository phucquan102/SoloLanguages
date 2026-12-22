import { gradeOneDecks, primaryGrades } from '@solo/lang-en/grade-one';
import { audioKey, createMemoryStorage } from '@solo/core';
import { act, cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setAudioLibrary } from '../src/speech/audio-library.ts';
import { makeCatalog, renderApp } from './fixtures.tsx';

afterEach(() => {
  cleanup();
  setAudioLibrary(undefined);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.removeItem('solo:flashcards:v1:[null,"en","general","grade-one"]');
});

function openEnglish() {
  const fixture = makeCatalog();
  const catalog = { ...fixture, entries: fixture.entries.map(entry => ({
    ...entry, language: 'en', course: 'general', languageName: 'Tiếng Anh', bcp47: 'en-GB', speech: { tags: ['en-GB'] },
  })) };
  return renderApp('/learn/en/general/vocabulary', { catalog, storage: createMemoryStorage() });
}

describe('grade-one classroom flashcards', () => {
  it('has six unique pictured words and a bilingual example per theme', () => {
    expect(gradeOneDecks).toHaveLength(16);
    const cards = gradeOneDecks.flatMap(({ cards }) => { expect(cards).toHaveLength(6); return cards; });
    expect(new Set(cards.map(({ vocab }) => vocab.id)).size).toBe(96);
    for (const { vocab, picture } of cards) {
      expect(picture).toBeTruthy();
      expect(vocab.examples[0]?.translations.vi).toBeTruthy();
    }
  });

  it('keeps each grade distinct with six complete prompts per topic', () => {
    expect(primaryGrades.map(units => units.length)).toEqual([16, 4, 4, 4, 4]);
    const words = primaryGrades.flat().flatMap(deck => {
      expect(deck.cards).toHaveLength(6);
      expect(new Set(deck.cards.map(c => c.vocab.examples[0]?.translations.vi)).size).toBe(6);
      return deck.cards.map(c => c.vocab.headword);
    });
    expect(new Set(words).size).toBe(192);
  });

  it('links both small groups to the full six-question game', async () => {
    openEnglish();
    const lesson = (await screen.findByText('4. Sân chơi và đồ chơi')).closest('li')!;
    fireEvent.click(within(lesson).getByRole('button', { name: /Học nhóm 1/ }));
    for (const [index, card] of gradeOneDecks[3]!.cards.entries()) {
      const panel = within(screen.getByRole('dialog'));
      fireEvent.click(panel.getByRole('button', { name: 'Hình ' + card.vocab.glosses.vi + '. Bấm để xem từ tiếng Anh.' }));
      fireEvent.click(panel.getByRole('button', { name: 'Con nhớ rồi' }));
      if (index === 2) fireEvent.click(panel.getByRole('button', { name: 'Học tiếp nhóm 2' }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'Nghe rồi chọn hình' }));
    expect(screen.getByText('Câu 1/6')).toBeTruthy();
  });

  it('reveals the word only after turning a picture, advances and resumes the same deck', async () => {
    openEnglish();
    fireEvent.click(await screen.findByRole('button', { name: 'Học bộ Đồ dùng lớp học' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.queryByText('book', { exact: true })).toBeNull();
    fireEvent.click(dialog.getByRole('button', { name: /Hình quyển sách/u }));
    expect(dialog.getByText('book', { exact: true })).toBeTruthy();
    expect(dialog.getByText('This is my book.')).toBeTruthy();
    fireEvent.click(dialog.getByRole('button', { name: 'Con nhớ rồi' }));
    expect(dialog.getByRole('button', { name: /Hình bút chì/u })).toBeTruthy();
    fireEvent.click(dialog.getByRole('button', { name: 'Thoát flashcard' }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục.*flashcard/u }));
    expect(within(screen.getByRole('dialog')).getByRole('button', { name: /Hình bút chì/u })).toBeTruthy();
  });

  it('starts listening after the deck, lets a missed word replay, and reviews only that flashcard', async () => {
    const deck = gradeOneDecks.find(item => item.id === 'classroom')!;
    const sources = new Map(deck.cards.map(({ vocab }) => [`/word/${audioKey('en-GB', vocab.headword)}.m4a`, vocab]));
    setAudioLibrary(Object.fromEntries([...sources.keys()].map(url => [url, url])));
    let currentAudio: { src: string; onplaying?: () => void } | undefined;
    class FakeAudio {
      src: string;
      onplaying?: () => void;
      constructor(src: string) { this.src = src; currentAudio = this; }
      play() { return Promise.resolve(); }
      pause() {}
    }
    vi.stubGlobal('Audio', FakeAudio);
    openEnglish();
    fireEvent.click(await screen.findByRole('button', { name: 'Học bộ Đồ dùng lớp học' }));
    for (const { vocab } of deck.cards) {
      const panel = within(screen.getByRole('dialog'));
      fireEvent.click(panel.getByRole('button', { name: `Hình ${vocab.glosses.vi}. Bấm để xem từ tiếng Anh.` }));
      fireEvent.click(panel.getByRole('button', { name: 'Con nhớ rồi' }));
    }
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Nghe rồi chọn hình' }));
    const quiz = within(screen.getByRole('dialog'));
    expect(quiz.getByRole('heading', { name: 'Câu 1/6' })).toBeTruthy();
    const choices = () => within(quiz.getByRole('group', { name: 'Chọn đáp án' }));
    expect(choices().getAllByRole('button').every(button => (button as HTMLButtonElement).disabled)).toBe(true);
    function play(label: string) {
      fireEvent.click(quiz.getByRole('button', { name: label }));
      const word = sources.get(currentAudio!.src)!;
      act(() => currentAudio?.onplaying?.());
      return word;
    }
    const first = play('Nghe từ');
    fireEvent.click(choices().getAllByRole('button').find(btn => btn.getAttribute('aria-label') !== first.glosses.vi)!);
    expect(quiz.getByText(/nghe lại rồi thử hình khác/u)).toBeTruthy();
    // A recording can also be restarted using the same button while it plays.
    expect(play('Đang phát…').id).toBe(first.id);
    fireEvent.click(choices().getByRole('button', { name: first.glosses.vi! }));
    fireEvent.click(quiz.getByRole('button', { name: 'Tiếp theo' }));
    for (let i = 2; i <= 6; i++) {
      expect(quiz.getByRole('heading', { name: `Câu ${i}/6` })).toBeTruthy();
      const next = play('Nghe từ');
      fireEvent.click(choices().getByRole('button', { name: next.glosses.vi! }));
      fireEvent.click(quiz.getByRole('button', { name: 'Tiếp theo' }));
    }
    expect(quiz.getByText('Đúng ngay lần đầu 5/6 câu.')).toBeTruthy();
    fireEvent.click(quiz.getByRole('button', { name: 'Ôn lại 1 thẻ cần nhớ' }));
    const review = within(screen.getByRole('dialog'));
    expect(review.getByRole('button', { name: `Hình ${first.glosses.vi}. Bấm để xem từ tiếng Anh.` })).toBeTruthy();
    expect(review.getByRole('progressbar').getAttribute('max')).toBe('1');
  });

  it('offers both picture and word games when audio is unavailable', async () => {
    setAudioLibrary({});
    openEnglish();
    fireEvent.click(await screen.findByRole('button', { name: 'Chơi ôn bộ Con vật quen thuộc' }));
    const quiz = within(screen.getByRole('dialog'));
    expect(quiz.getByText(/Chưa tải được audio/u)).toBeTruthy();
    const modes = within(quiz.getByRole('group', { name: 'Cách chơi' }));
    fireEvent.click(modes.getByRole('button', { name: 'Nhìn hình rồi chọn từ' }));
    const deck = gradeOneDecks.find(item => item.id === 'animals')!;
    const image = quiz.getByRole('img');
    const card = deck.cards.find(item => item.vocab.glosses.vi === image.getAttribute('aria-label'))!;
    const group = within(quiz.getByRole('group', { name: 'Chọn đáp án' }));
    expect(group.getAllByRole('button')).toHaveLength(3);
    fireEvent.click(group.getByRole('button', { name: card.vocab.headword }));
    expect(quiz.getByText(/Đúng rồi/u)).toBeTruthy();
    fireEvent.click(modes.getByRole('button', { name: 'Đọc từ rồi chọn hình' }));
    expect(quiz.queryAllByRole('img')).toHaveLength(0);
    expect(within(quiz.getByRole('group', { name: 'Chọn đáp án' })).getAllByRole('button')).toHaveLength(3);
    const prompt = document.querySelector('.grade-one-game-word')?.textContent;
    expect(deck.cards.some(item => item.vocab.headword === prompt)).toBe(true);
  });

  it('prints only the selected classroom cards', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    openEnglish();
    fireEvent.click(await screen.findByRole('button', { name: 'In bộ Con vật quen thuộc' }));
    expect(print).toHaveBeenCalledOnce();
    const sheet = within(document.querySelector<HTMLElement>('.grade-one-print')!);
    expect(sheet.getAllByRole('listitem')).toHaveLength(6);
    expect(sheet.getByText('cat', { exact: true })).toBeTruthy();
    expect(sheet.queryByText('pen', { exact: true })).toBeNull();
    fireEvent(window, new Event('afterprint'));
    expect(document.querySelector('.grade-one-print')).toBeNull();
  });
});

it('moves from reading to building sentences in the same topic after six correct answers', async () => {
  openEnglish();
  fireEvent.click(await screen.findByRole('button', { name: 'Lớp 3' }));
  fireEvent.click(screen.getByRole('button', { name: 'Ôn 8 bộ nền tảng' }));
  fireEvent.click(screen.getByRole('button', { name: 'Luyện lớp 3 · Đồ dùng lớp học' }));
  const quiz = within(screen.getByRole('dialog'));
  const deck = gradeOneDecks.find(item => item.id === 'classroom')!;
  const sentences = deck.cards.map(({ vocab }) => vocab.examples[0]!);
  for (let i = 0; i < sentences.length; i++) {
    const example = sentences.find(item => quiz.queryByText(item.text))!;
    fireEvent.click(quiz.getByRole('button', { name: example.translations.vi! }));
    fireEvent.click(quiz.getByRole('button', { name: 'Tiếp theo' }));
  }
  fireEvent.click(quiz.getByRole('button', { name: 'Thử lớp 4 · Ghép câu' }));
  const next = within(screen.getByRole('dialog'));
  const prompt = sentences.find(item => next.queryByText(item.translations.vi!))!;
  for (const token of prompt.text.replace(/[.,!?]/gu, '').split(' ')) {
    fireEvent.click(next.getByRole('button', { name: token }));
  }
  fireEvent.click(next.getByRole('button', { name: 'Kiểm tra' }));
  expect(next.getByText('Đúng rồi!')).toBeTruthy();
});
