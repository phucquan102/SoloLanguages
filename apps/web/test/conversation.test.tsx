import { act, fireEvent, renderHook, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

  it('isolates ratings and saved sentences by account on the same device', () => {
    const a = renderHook(() => useConversationProgress({ ...scope, accountId: 'conversation-account-a' }));
    const b = renderHook(() => useConversationProgress({ ...scope, accountId: 'conversation-account-b' }));
    act(() => a.result.current.rate('one', 'known'));
    act(() => a.result.current.toggleSaved('one'));
    expect(a.result.current.ratings.get('one')).toBe('known');
    expect(a.result.current.saved.has('one')).toBe(true);
    expect(b.result.current.ratings.size).toBe(0);
    expect(b.result.current.saved.size).toBe(0);
    localStorage.removeItem(`solo:conversation:v1:${JSON.stringify(['conversation-account-a', LANG, COURSE])}`);
  });
});
