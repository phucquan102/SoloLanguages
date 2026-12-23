import { act, fireEvent, renderHook, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createMemoryStorage } from '@solo/core';
import type { ConversationBank } from '@solo/course-catalog';
import { COURSE, LANG, makeCatalog, renderApp } from './fixtures.tsx';
import { useConversationProgress } from '../src/pages/conversation-progress.ts';

const bank: ConversationBank = {
  topics: { greeting: 'Chào hỏi', food: 'Ăn uống' },
  sentences: [
    { id: 'one', topic: 'greeting', text: 'Greeting 1', meaning: 'Chào buổi sáng.' },
    { id: 'two', topic: 'food', text: 'Food 2', meaning: 'Cho tôi một bát cơm.' },
    { id: 'three', topic: 'greeting', text: 'Greeting 3', meaning: 'Hẹn gặp lại.' },
  ],
};

const scope = { accountId: null, language: LANG, course: COURSE };
const key = `solo:conversation:v1:${JSON.stringify([null, LANG, COURSE])}`;

describe('Conversation practice', () => {
  it('searches translations, reveals cards and restores saved and remembered sentences', async () => {
    localStorage.removeItem(key);
    const initial = makeCatalog();
    const catalog = { ...initial, entries: initial.entries.map(entry => ({ ...entry, loadConversationBank: async () => bank })) };
    const path = `/learn/${LANG}/${COURSE}/conversation`;
    const storage = createMemoryStorage();
    const view = renderApp(path, { storage, catalog });
    const search = await screen.findByRole('searchbox', { name: 'Tìm câu tiếng Hàn hoặc nghĩa tiếng Việt' });
    fireEvent.change(search, { target: { value: 'bat com' } });
    expect(screen.queryByText('Greeting 1')).toBeNull();
    expect(screen.getByText('Food 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Lưu câu' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ôn 1 câu' }));
    const study = within(screen.getByRole('region', { name: 'Ôn câu giao tiếp' }));
    expect(study.queryByText('Cho tôi một bát cơm.')).toBeNull();
    fireEvent.click(study.getByRole('button', { name: 'Xem nghĩa' }));
    expect(study.getByText('Cho tôi một bát cơm.')).toBeTruthy();
    fireEvent.click(study.getByRole('button', { name: 'Mình đã nhớ' }));
    expect(study.getByText('Đã ôn xong')).toBeTruthy();
    view.unmount();
    renderApp(path, { storage, catalog });
    await screen.findByText('Đã nhớ 1/3 câu');
    const saved = screen.getAllByRole('button', { name: 'Đã lưu' });
    expect(saved).toHaveLength(1);
    expect(saved[0]!.closest('li')?.textContent).toContain('Food 2');
    localStorage.removeItem(key);
  });

  it('resumes the next card after reload with its revealed meaning and keeps the draft when returning to the list', async () => {
    localStorage.removeItem(key);
    const initial = makeCatalog();
    const catalog = { ...initial, entries: initial.entries.map(entry => ({ ...entry, loadConversationBank: async () => bank })) };
    const path = `/learn/${LANG}/${COURSE}/conversation`;
    const options = { storage: createMemoryStorage(), catalog };
    const view = renderApp(path, options);
    fireEvent.click(await screen.findByRole('button', { name: 'Ôn 3 câu' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xem nghĩa' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mình đã nhớ' }));
    fireEvent.click(screen.getByRole('button', { name: 'Xem nghĩa' }));
    view.unmount();
    renderApp(path, options);
    const study = within(await screen.findByRole('region', { name: 'Ôn câu giao tiếp' }));
    expect(study.getByText('Food 2')).toBeTruthy();
    expect(study.getByText('Cho tôi một bát cơm.')).toBeTruthy();
    fireEvent.click(study.getByRole('button', { name: 'Về danh sách câu' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục ôn · Câu 2/3' }));
    expect(within(screen.getByRole('region', { name: 'Ôn câu giao tiếp' })).getByText('Cho tôi một bát cơm.')).toBeTruthy();
    localStorage.removeItem(key);
  });

  it('keeps old ratings when an update removes a sentence from the pending deck', async () => {
    localStorage.setItem(key, JSON.stringify({
      ratings: [['one', 'known']], saved: ['one'],
      draft: { ids: ['one', 'removed', 'three'], index: 1, recalled: 1, revealed: false },
    }));
    const initial = makeCatalog();
    const catalog = { ...initial, entries: initial.entries.map(entry => ({ ...entry, loadConversationBank: async () => bank })) };
    renderApp(`/learn/${LANG}/${COURSE}/conversation`, { catalog });
    await screen.findByText('Đã nhớ 1/3 câu');
    expect(screen.queryByRole('button', { name: /Tiếp tục ôn/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Đã lưu' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ôn 2 câu' })).toBeTruthy();
    localStorage.removeItem(key);
  });

  it('leaves room for new sentences in mixed batches', async () => {
    const sentences = Array.from({ length: 18 }, (_, i) => ({
      id: `phrase-${i}`, topic: 'greeting', text: `Câu ${i}`, meaning: `Nghĩa ${i}`,
    }));
    localStorage.setItem(key, JSON.stringify({ ratings: sentences.slice(0, 10).map(({ id }) => [id, 'again']), saved: [] }));
    const initial = makeCatalog();
    const catalog = { ...initial, entries: initial.entries.map(entry => ({
      ...entry, loadConversationBank: async () => ({ topics: bank.topics, sentences }),
    })) };
    renderApp(`/learn/${LANG}/${COURSE}/conversation`, { catalog });
    fireEvent.click(await screen.findByRole('button', { name: 'Ôn 10 câu' }));
    const draft = JSON.parse(localStorage.getItem(key)!).draft;
    expect(draft.ids).toEqual(['phrase-0', 'phrase-1', 'phrase-2', 'phrase-3', 'phrase-4',
      'phrase-10', 'phrase-11', 'phrase-12', 'phrase-13', 'phrase-14']);
    localStorage.removeItem(key);
  });

  it('keeps the session usable in memory and stores it again when storage recovers', () => {
    localStorage.removeItem(key);
    const hook = renderHook(() => useConversationProgress(scope));
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    try {
      act(() => hook.result.current.start(['one', 'two']));
      act(() => hook.result.current.reveal(hook.result.current.draft!));
      act(() => { hook.result.current.answer(hook.result.current.draft!, 'known'); });
      expect(hook.result.current.saveFailed).toBe(true);
      expect(hook.result.current.draft?.index).toBe(1);
      expect(hook.result.current.ratings.get('one')).toBe('known');
    } finally {
      write.mockRestore();
    }
    act(() => hook.result.current.reveal(hook.result.current.draft!));
    expect(hook.result.current.saveFailed).toBe(false);
    expect(JSON.parse(localStorage.getItem(key)!).draft).toMatchObject({ index: 1, recalled: 1, revealed: true });
    localStorage.removeItem(key);
  });

  it('isolates ratings and saved sentences by account on the same device', () => {
    const a = renderHook(() => useConversationProgress({ ...scope, accountId: 'conversation-account-a' }));
    const b = renderHook(() => useConversationProgress({ ...scope, accountId: 'conversation-account-b' }));
    act(() => a.result.current.start(['one', 'two']));
    act(() => a.result.current.reveal(a.result.current.draft!));
    act(() => { a.result.current.answer(a.result.current.draft!, 'known'); });
    expect(a.result.current.draft?.index).toBe(1);
    expect(b.result.current.draft).toBeUndefined();
    act(() => a.result.current.toggleSaved('one'));
    expect(a.result.current.ratings.get('one')).toBe('known');
    expect(a.result.current.saved.has('one')).toBe(true);
    expect(b.result.current.ratings.size).toBe(0);
    expect(b.result.current.saved.size).toBe(0);
    localStorage.removeItem(`solo:conversation:v1:${JSON.stringify(['conversation-account-a', LANG, COURSE])}`);
  });
});
