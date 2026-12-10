import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createProgressStore } from '@solo/core';
import { click, COURSE, LANG, makeCatalog, makePack, renderApp } from './fixtures.tsx';

const typeName = (value: string) => act(() => { fireEvent.change(screen.getByLabelText('Tên hiển thị'), { target: { value } }); });

async function toLanguageStep(catalog = makeCatalog()) {
  const view = renderApp('/', { onboarded: false, catalog });
  await screen.findByRole('heading', { level: 1, name: /Bạn đã được/u });
  click('Đồng ý tiếp nhận hệ thống');
  click('Tiếp tục trên thiết bị này');
  typeName('Minh');
  click('Xác nhận danh tính');
  return view;
}

describe('onboarding portal', () => {
  it('opens on first visit with the system message and consent, without the app shell', async () => {
    renderApp(`/learn/${LANG}/${COURSE}`, { onboarded: false });
    expect(await screen.findByRole('heading', { level: 1, name: /Bạn đã được\s*hệ thống lựa chọn\./u })).toBeTruthy();
    expect(screen.getByText('SYSTEM ONLINE · v1.0')).toBeTruthy();
    expect(screen.getByLabelText('Thông báo từ hệ thống').textContent).toContain('Có thể bạn từng bắt đầu');
    expect(screen.getByRole('button', { name: /Đồng ý tiếp nhận hệ thống/u })).toBeTruthy();
    expect(screen.queryByRole('navigation', { name: 'Điều hướng chính' })).toBeNull();
  });

  it('has no real sign-in: no password field, and says the profile is local', async () => {
    renderApp('/', { onboarded: false });
    await screen.findByText(/hệ thống lựa chọn/u);
    click('Đồng ý tiếp nhận hệ thống');
    expect(screen.getByRole('button', { name: /Tiếp tục trên thiết bị này/u })).toBeTruthy();
    expect(document.querySelector('input[type="password"]')).toBeNull();
    expect(document.querySelector('input[type="email"]')).toBeNull();
    expect(screen.getByText(/đang chọn học trên thiết bị này/u)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Đăng nhập Google/u }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByRole('list', { name: 'Các bước làm quen' }).textContent).toContain('02 · Tài khoản');
  });

  it('validates the display name (2-24 characters) before moving on', async () => {
    renderApp('/', { onboarded: false });
    await screen.findByText(/hệ thống lựa chọn/u);
    click('Đồng ý tiếp nhận hệ thống');
    click('Tiếp tục trên thiết bị này');
    typeName('M');
    click('Xác nhận danh tính');
    expect(screen.getByRole('alert').textContent).toContain('ít nhất 2 ký tự');
    typeName('x'.repeat(25));
    click('Xác nhận danh tính');
    expect(screen.getByRole('alert').textContent).toContain('tối đa 24 ký tự');
    typeName('  Minh  ');
    click('Xác nhận danh tính');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Minh,');
  });

  it('lists courses with lessons as selectable and languages without lessons as "Sắp có"', async () => {
    await toLanguageStep(makeCatalog(makePack(), ['xx-YY'], [{ language: 'yy', languageName: 'Ngôn ngữ chờ', glyph: 'YY' }]));
    const course = screen.getByRole('button', { name: /Ngôn ngữ thử · Khóa thử/u }) as HTMLButtonElement;
    expect(course.disabled).toBe(false);
    expect(course.textContent).toContain('1 ngày học');
    const soon = screen.getByRole('button', { name: /Ngôn ngữ chờ/u }) as HTMLButtonElement;
    expect(soon.disabled).toBe(true);
    expect(within(soon).getByText('SẮP CÓ')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /stub/u })).toBeNull(); // the stub course has no lessons
  });

  it('runs the whole flow, stores the local profile once and opens the dashboard', async () => {
    const storage = createMemoryStorage();
    const first = renderApp('/', { onboarded: false, storage });
    await screen.findByText(/hệ thống lựa chọn/u);
    click('Đồng ý tiếp nhận hệ thống');
    click('Tiếp tục trên thiết bị này');
    typeName('Minh');
    click('Xác nhận danh tính');
    click(/Ngôn ngữ thử · Khóa thử/u);
    // Honest about the starting point: no placement survey yet.
    expect(screen.getByText(/xếp lớp nhanh hoặc tự chọn điểm xuất phát/u)).toBeTruthy();
    expect(screen.getByText('Giai đoạn')).toBeTruthy(); // first stage label of the course
    click('Mở nhiệm vụ ngày 1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Chào Minh, bắt đầu hành trình nhé!' })).toBeTruthy();
    expect(window.location.pathname).toBe(`/learn/${LANG}/${COURSE}`);
    expect(createProgressStore(storage).loadProfile().value).toEqual({ version: 1, displayName: 'Minh', onboarded: true, course: { language: LANG, course: COURSE } });
    first.unmount();

    renderApp(`/learn/${LANG}/${COURSE}`, { storage }); // second visit: no onboarding
    expect(await screen.findByText('Nhiệm vụ hôm nay')).toBeTruthy();
    expect(screen.queryByText(/hệ thống lựa chọn/u)).toBeNull();
  });

  it('can be restarted from Cài đặt, keeps progress, and can be cancelled', async () => {
    const storage = createMemoryStorage();
    renderApp(`/learn/${LANG}/${COURSE}/settings`, { storage });
    await screen.findByRole('heading', { level: 1, name: 'Cài đặt' });
    click(/Làm quen lại/u);
    expect(await screen.findByRole('heading', { level: 1, name: /Bạn đã được/u })).toBeTruthy();
    expect(createProgressStore(storage).loadProfile().value.onboarded).toBe(false);
    click('Quay lại ứng dụng, giữ nguyên hồ sơ');
    expect(await screen.findByRole('heading', { level: 1, name: 'Cài đặt' })).toBeTruthy();
    expect(createProgressStore(storage).loadProfile().value).toMatchObject({ displayName: 'Minh', onboarded: true });
  });
});
