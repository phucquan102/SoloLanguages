import { gradeOneDecks } from '@solo/lang-en/grade-one';
import { createMemoryStorage } from '@solo/core';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeCatalog, renderApp } from './fixtures.tsx';

afterEach(() => {
  cleanup();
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
    expect(gradeOneDecks).toHaveLength(8);
    const cards = gradeOneDecks.flatMap(({ cards }) => { expect(cards).toHaveLength(6); return cards; });
    expect(new Set(cards.map(({ vocab }) => vocab.id)).size).toBe(48);
    for (const { vocab, picture } of cards) {
      expect(picture).toBeTruthy();
      expect(vocab.examples[0]?.translations.vi).toBeTruthy();
    }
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
