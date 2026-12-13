import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AccountGate } from '../src/account/AccountGate.tsx';
import { ApiClient } from '../src/api/client.ts';

function loggedOutClient(enabled: boolean) {
  return new ApiClient('/api', async (request) => {
    const path = String(request);
    if (path.endsWith('/v1/auth/providers')) return Response.json({ google: enabled });
    return Response.json({ error: { code: 'unauthenticated' } }, { status: 401 });
  });
}
afterEach(() => {
  window.history.replaceState(null, '', '/');
  window.sessionStorage.clear();
});

describe('Google account entry point', () => {
  it('offers Google only when enabled and preserves an app destination', async () => {
    window.history.replaceState(null, '', '/learn/ko/topik/day/day5');
    render(<AccountGate client={loggedOutClient(true)}>{() => null}</AccountGate>);
    const link = await screen.findByRole('link', { name: 'Đăng nhập với Google' }) as HTMLAnchorElement;
    const url = new URL(link.href);
    expect(url.pathname).toBe('/api/v1/auth/google');
    expect(url.searchParams.get('returnTo')).toBe('/learn/ko/topik/day/day5');
    expect(url.searchParams.get('intent')).toBe('login');
    expect(screen.getByLabelText('Mật khẩu')).toBeTruthy();
  });

  it('shows account-linking instructions without keeping provider status in the address bar', async () => {
    window.history.replaceState(null, '', '/?googleAuth=link_required');
    render(<AccountGate client={loggedOutClient(false)}>{() => null}</AccountGate>);
    expect((await screen.findByRole('alert')).textContent).toContain('đăng nhập bằng mật khẩu');
    expect(screen.queryByRole('link', { name: 'Đăng nhập với Google' })).toBeNull();
    expect(window.location.search).toBe('');
  });
});

describe('Admin sign-in entry point', () => {
  it('opens the admin sign-in and keeps Google on the admin route', async () => {
    render(<AccountGate client={loggedOutClient(true)}>{() => null}</AccountGate>);
    const entry = await screen.findByRole('link', { name: 'Đăng nhập quản trị' });
    expect(entry.getAttribute('href')).toBe('/admin');
    fireEvent.click(entry);
    expect(await screen.findByRole('heading', { name: 'Đăng nhập quản trị' })).toBeTruthy();
    const google = await screen.findByRole('link', { name: 'Đăng nhập với Google' }) as HTMLAnchorElement;
    expect(new URL(google.href).searchParams.get('returnTo')).toBe('/admin');
    expect(screen.queryByRole('button', { name: /Tạo tài khoản/u })).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Về trang đăng nhập học viên' }));
    expect(await screen.findByRole('heading', { name: 'Đăng nhập' })).toBeTruthy();
  });
});


describe('public landing entry', () => {
  it('keeps registration available after reload and gives Google the course destination', async () => {
    sessionStorage.setItem('solo:data-mode', 'local');
    window.history.replaceState(null, '', '/learn/ko/topik?auth=register');
    const client = loggedOutClient(true);
    const first = render(<AccountGate client={client}>{() => <p>Device mode</p>}</AccountGate>);
    expect(await screen.findByRole('heading', { name: 'Tạo tài khoản' })).toBeTruthy();
    expect(screen.queryByText('Device mode')).toBeNull();
    const google = await screen.findByRole('link', { name: 'Đăng nhập với Google' }) as HTMLAnchorElement;
    expect(new URL(google.href).searchParams.get('returnTo')).toBe('/learn/ko/topik');
    expect(window.location.search).toBe('?auth=register');
    first.unmount();
    render(<AccountGate client={client}>{() => null}</AccountGate>);
    expect(await screen.findByRole('heading', { name: 'Tạo tài khoản' })).toBeTruthy();
  });
});
