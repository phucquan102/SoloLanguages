import { accountContextChanged, accountContextHeader } from '@solo/api-contract/account-context';
import type { AuthResponse } from '@solo/api-contract';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AccountGate, accountChangeKey } from '../src/account/AccountGate.tsx';
import { ApiClient } from '../src/api/client.ts';

const session = (id: string, displayName: string): AuthResponse => ({
  user: { id, email: `${id}@example.test` },
  profile: { data: { version: 1, onboarded: false, displayName }, revision: 1 },
});
const first = session('learner-a', 'First learner');
const second = session('learner-b', 'Second learner');
const changedTitle = 'Phiên đăng nhập đã thay đổi';
const checkCurrent = 'Kiểm tra tài khoản hiện tại';

function fixture() {
  let current = first;
  let release: (() => void) | undefined;
  const headers = vi.fn<(path: string, expected: string | null) => void>();
  const client = new ApiClient('/api', async (request, init) => {
    const path = String(request);
    const expected = new Headers(init?.headers).get(accountContextHeader);
    headers(path, expected);
    if (path.endsWith('/auth/providers')) return Response.json({ google: false });
    if (expected && expected !== current.user.id) return Response.json({ error: { code: accountContextChanged } }, { status: 409 });
    if (path.endsWith('/feedback/messages')) {
      const answer = { name: current.profile.data.displayName };
      await new Promise<void>((resolve) => { release = resolve; });
      return Response.json(answer);
    }
    return Response.json(current);
  });
  return { client, headers, switchUser: () => { current = second; }, release: () => release?.() };
}

afterEach(() => {
  sessionStorage.clear();
  localStorage.removeItem(accountChangeKey);
  window.history.replaceState(null, '', '/');
});

it('closes the old screen on a storage event, discards a late response and only opens the new screen after confirmation', async () => {
  const { client, headers, switchUser, release } = fixture();
  const onResponse = vi.fn();
  const onFailure = vi.fn();
  render(<AccountGate client={client}>{({ remote }) => remote ? <>
    <h1>{remote.initial.profile.data.displayName}</h1>
    <button type="button" onClick={() => {
      void remote.client.request('/v1/feedback/messages').then(onResponse, onFailure);
    }}>Open history</button>
  </> : null}</AccountGate>);
  await screen.findByRole('heading', { name: first.profile.data.displayName });
  fireEvent.click(screen.getByRole('button', { name: 'Open history' }));
  expect(headers).toHaveBeenCalledWith('/api/v1/feedback/messages', first.user.id);
  switchUser();
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: accountChangeKey, newValue: 'different' })); });
  await screen.findByRole('heading', { name: changedTitle });
  expect(screen.queryByText(first.profile.data.displayName)).toBeNull();
  expect(screen.queryByText(second.profile.data.displayName)).toBeNull();
  await act(async () => { release(); });
  expect(onResponse).not.toHaveBeenCalled();
  expect(onFailure).toHaveBeenCalledWith(expect.objectContaining({ name: 'AbortError' }));
  fireEvent.click(screen.getByRole('button', { name: checkCurrent }));
  await screen.findByRole('heading', { name: second.profile.data.displayName });
  expect(headers).toHaveBeenLastCalledWith('/api/v1/me', null);
});

it('detects the new cookie on focus when no storage event arrives', async () => {
  const { client, headers, switchUser } = fixture();
  render(<AccountGate client={client}>{({ remote }) => <h1>{remote?.initial.profile.data.displayName}</h1>}</AccountGate>);
  await screen.findByRole('heading', { name: first.profile.data.displayName });
  switchUser();
  act(() => { window.dispatchEvent(new Event('focus')); });
  await screen.findByRole('heading', { name: changedTitle });
  expect(headers).toHaveBeenLastCalledWith('/api/v1/me', first.user.id);
  expect(screen.queryByText(second.profile.data.displayName)).toBeNull();
});

it('announces a completed Google login to the other tabs and removes the marker from the URL', async () => {
  const { client } = fixture();
  window.history.replaceState(null, '', '/?googleAuth=signed_in');
  render(<AccountGate client={client}>{({ remote }) => <h1>{remote?.initial.profile.data.displayName}</h1>}</AccountGate>);
  await screen.findByRole('heading', { name: first.profile.data.displayName });
  expect(localStorage.getItem(accountChangeKey)).toBeTruthy();
  expect(window.location.search).toBe('');
});

it('restarts bootstrap when the other tab changes accounts during the initial profile request', async () => {
  let release: (() => void) | undefined;
  let calls = 0;
  const client = new ApiClient('/api', async (request) => {
    if (String(request).endsWith('/auth/providers')) return Response.json({ google: false });
    calls += 1;
    if (calls > 1) return Response.json(second);
    await new Promise<void>((resolve) => { release = resolve; });
    return Response.json(first);
  });
  render(<AccountGate client={client}>{({ remote }) => <h1>{remote?.initial.profile.data.displayName}</h1>}</AccountGate>);
  expect(release).toBeTypeOf('function');
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: accountChangeKey, newValue: 'changed' })); });
  await screen.findByRole('heading', { name: second.profile.data.displayName });
  await act(async () => { release?.(); });
  expect(screen.queryByText(first.profile.data.displayName)).toBeNull();
});
