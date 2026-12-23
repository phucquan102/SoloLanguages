import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createProgressStore } from '@solo/core';
import { click, COURSE, LANG, makeCatalog, makePack, renderApp } from './fixtures.tsx';

const typeName = (value: string) => act(() => { fireEvent.change(screen.getByLabelText('Tên hiển thị'), { target: { value } }); });

const course = /Ngôn ngữ thử/u;

describe('course selection', () => {
  it('lets guests start in one tap and explains where progress lives', async () => {
    const storage = createMemoryStorage();
    renderApp('/', { onboarded: false, storage });
    await screen.findByRole('button', { name: course });
    expect(screen.getByText(/chỉ được lưu trên trình duyệt này/u)).toBeTruthy();
    expect(screen.queryByText(/tiếp nhận hệ thống/u)).toBeNull();
    click(course);
    await screen.findByText('Nhiệm vụ hôm nay');
    expect(createProgressStore(storage).loadProfile().value.displayName).toBe('bạn');
    expect(screen.getByRole('link', { name: /Chọn điểm bắt đầu/u })).toBeTruthy();
  });

  it('validates optional nicknames before saving and focuses the field on error', async () => {
    renderApp('/', { onboarded: false });
    await screen.findByRole('button', { name: course });
    typeName('M');
    click(course);
    expect(screen.getByRole('alert').textContent).toContain('ít nhất 2 ký tự');
    expect(document.activeElement).toBe(screen.getByLabelText('Tên hiển thị'));
    typeName('x'.repeat(25));
    click(course);
    expect(screen.getByRole('alert').textContent).toContain('tối đa 24 ký tự');
  });

  it('only offers courses that can be opened', async () => {
    const catalog = makeCatalog(makePack(), ['xx-YY'], [{ language: 'yy', languageName: 'Ngôn ngữ chờ', glyph: 'YY' }]);
    renderApp('/', { onboarded: false, catalog });
    await screen.findByRole('button', { name: course });
    expect(screen.queryByRole('button', { name: /Ngôn ngữ chờ|stub/u })).toBeNull();
  });

  it('stores the normalized profile and skips selection on reload', async () => {
    const storage = createMemoryStorage();
    const first = renderApp('/', { onboarded: false, storage });
    await screen.findByRole('button', { name: course });
    typeName('  Minh  ');
    click(course);
    expect(await screen.findByRole('heading', { level: 1, name: 'Chào Minh, bắt đầu hành trình nhé!' })).toBeTruthy();
    expect(window.location.pathname).toBe(`/learn/${LANG}/${COURSE}`);
    expect(createProgressStore(storage).loadProfile().value).toEqual({ version: 1, displayName: 'Minh', onboarded: true, course: { language: LANG, course: COURSE } });
    first.unmount();

    renderApp(`/learn/${LANG}/${COURSE}`, { storage }); // second visit: no onboarding
    expect(await screen.findByText('Nhiệm vụ hôm nay')).toBeTruthy();
    expect(screen.queryByText('Chọn khóa học')).toBeNull();
  });

  it('allows cancellation for profiles already in the old restart flow', async () => {
    const storage = createMemoryStorage();
    const store = createProgressStore(storage);
    store.saveProfile({ version: 1, displayName: 'Minh', onboarded: false, course: { language: LANG, course: COURSE } });
    renderApp('/learn/' + LANG + '/' + COURSE + '/settings', { storage });
    await screen.findByText('Quay lại và giữ nguyên hồ sơ');
    click('Quay lại và giữ nguyên hồ sơ');
    await screen.findByRole('heading', { name: 'Cài đặt' });
    expect(store.loadProfile().value).toMatchObject({ displayName: 'Minh', onboarded: true });
  });
});
