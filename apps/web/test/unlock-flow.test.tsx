import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage, STREAK_KEY } from '@solo/core';
import { answerChoice, answerTyped, click, clickLink, COURSE, LANG, progressKey, renderApp } from './fixtures.tsx';

const today = `/learn/${LANG}/${COURSE}`;
const xpValue = () => document.querySelector('[data-stat="xp"] .stat-number')?.textContent;
const row = (title: string) => screen.getByText(title, { selector: '.task-title' }).closest('li') as HTMLElement;

async function ready(path = today) {
  const view = renderApp(path);
  await screen.findByText('Nhiệm vụ hôm nay');
  return view;
}

/** Plays lesson l1 (choice) or l2 (typed) from the lesson page to the end. */
function playChoiceQuest() {
  click('Bắt đầu luyện');
  answerChoice('b');
  click('Xem kết quả');
}

describe('Today view and unlock flow', () => {
  it('shows the main quests in order, only the first open, and the Daily Test locked', async () => {
    await ready();
    expect(row('Nhiệm vụ một').dataset.status).toBe('available');
    expect(row('Nhiệm vụ hai').dataset.status).toBe('locked');
    expect(row('Nhiệm vụ hai').textContent).toContain('Mở sau: Nhiệm vụ một');
    expect(row('Luyện thêm').dataset.status).toBe('available');
    expect(row('Daily Test').dataset.status).toBe('locked');
    expect(screen.getByText('Bắt đầu với nhiệm vụ đầu tiên.')).toBeTruthy();
  });

  it('names exactly one next task with a reason on the detailed day page', async () => {
    await ready(`${today}/day/d1`);
    const box = screen.getByLabelText('Hệ thống');
    expect(box.textContent).toContain('Nhiệm vụ một');
    expect(box.textContent).toContain('Lý do');
    expect(box.querySelectorAll('a')).toHaveLength(1);
  });

  it('unlocks quest 2 after quest 1, pays XP once, and replay gives no XP', async () => {
    await ready();
    clickLink(/Nhiệm vụ một/u);
    await screen.findByText('Nội dung một');
    playChoiceQuest();
    expect(screen.getByText('Bạn nhận +10 XP.')).toBeTruthy();
    clickLink('Về nhiệm vụ hôm nay');
    await screen.findByText('Nhiệm vụ hôm nay');
    expect(row('Nhiệm vụ một').dataset.status).toBe('done');
    expect(row('Nhiệm vụ hai').dataset.status).toBe('available');
    expect(xpValue()).toBe('10');

    clickLink(/Làm lại: Nhiệm vụ một/u);
    await screen.findByText('Nội dung một');
    playChoiceQuest();
    expect(screen.getByText(/Làm lại không cộng thêm XP/u)).toBeTruthy();
    clickLink('Về nhiệm vụ hôm nay');
    await screen.findByText('Nhiệm vụ hôm nay');
    expect(xpValue()).toBe('10');
  });

  it('lets side quests be done first without unlocking anything else', async () => {
    await ready();
    expect(screen.getByText('Luyện thêm (tùy chọn)').closest('details')!.open).toBe(false); // collapsed by default
    clickLink(/Luyện thêm/u);
    await screen.findByText('Nội dung phụ');
    click('Bắt đầu luyện');
    answerChoice('x');
    click('Xem kết quả');
    clickLink('Về nhiệm vụ hôm nay');
    await screen.findByText('Nhiệm vụ hôm nay');
    expect(row('Luyện thêm').dataset.status).toBe('done');
    expect(row('Nhiệm vụ hai').dataset.status).toBe('locked');
    expect(row('Daily Test').dataset.status).toBe('locked');
  });

  it('guards locked quests and tests reached by URL', async () => {
    renderApp(`${today}/quest/m2`);
    expect(await screen.findByText(/chưa mở/u)).toBeTruthy();
    expect(screen.queryByText('Nội dung hai')).toBeNull();
  });

  it('guards a locked Daily Test reached by URL', async () => {
    renderApp(`${today}/test/t1`);
    expect(await screen.findByText(/Daily Test chưa mở/u)).toBeTruthy();
  });

  it('opens the Daily Test only after all main quests and persists progress and streak', async () => {
    const storage = createMemoryStorage();
    const first = renderApp(`${today}/quest/m1`, { storage });
    await screen.findByText('Nội dung một');
    playChoiceQuest();
    first.unmount();

    window.history.pushState(null, '', `${today}/quest/m2`);
    const second = renderApp(`${today}/quest/m2`, { storage });
    await screen.findByText('Nội dung hai');
    click('Bắt đầu luyện');
    answerTyped('hello');
    click('Xem kết quả');
    second.unmount();

    renderApp(today, { storage });
    await screen.findByText('Nhiệm vụ hôm nay');
    expect(row('Daily Test').dataset.status).toBe('available');
    expect(screen.getByText('Đã xong nhiệm vụ chính')).toBeTruthy();
    expect(xpValue()).toBe('25');
    expect(document.querySelector('[data-stat="streak"] .stat-number')?.textContent).toBe('1');
    expect(JSON.parse(storage.getItem(progressKey({ language: LANG, course: COURSE }))!).data.xp).toBe(25);
    expect(JSON.parse(storage.getItem(STREAK_KEY)!).data.current).toBe(1);
  });

  it('tolerates corrupt stored progress and says so', async () => {
    const storage = createMemoryStorage({ [progressKey({ language: LANG, course: COURSE })]: '{broken' });
    renderApp(today, { storage });
    expect(await screen.findByText(/bị lỗi nên không đọc được/u)).toBeTruthy();
    expect(row('Nhiệm vụ một').dataset.status).toBe('available');
  });

  it('keeps working, with a notice, when storage is unavailable', async () => {
    window.history.pushState(null, '', today);
    const { render } = await import('@testing-library/react');
    const { App } = await import('../src/App.tsx');
    const { createProgressStore } = await import('@solo/core');
    const { makeCatalog } = await import('./fixtures.tsx');
    render(<App load={async () => makeCatalog()} services={{ store: createProgressStore(undefined), now: () => new Date(2026, 0, 5) }} />);
    // Nothing can be stored, so the profile only lives for this session: onboarding runs and says so.
    click('Đồng ý tiếp nhận hệ thống');
    expect(screen.getByText(/không cho lưu tiến độ/u)).toBeTruthy();
    click('Tiếp tục trên thiết bị này');
    act(() => { fireEvent.change(screen.getByLabelText('Tên hiển thị'), { target: { value: 'Minh' } }); });
    click('Xác nhận danh tính');
    await screen.findByRole('button', { name: /Ngôn ngữ thử/u });
    click(/Ngôn ngữ thử/u);
    click('Mở nhiệm vụ ngày 1');
    expect(await screen.findByText(/không cho lưu tiến độ/u)).toBeTruthy();
    await waitFor(() => expect(row('Nhiệm vụ một').dataset.status).toBe('available'));
  });
});
