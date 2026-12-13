import type { AdminOverview } from '@solo/api-contract/admin';
import { createMemoryStorage, createProgressStore } from '@solo/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiClient } from '../src/api/client.ts';
import { App } from '../src/App.tsx';
import { makeCatalog } from './fixtures.tsx';

const overview: AdminOverview = {
  accounts: 21, matchingAccounts: 21, activeLearners: 7, learnersWithProgress: 12, page: 1, pageSize: 20,
  users: [{
    id: 'leader', displayName: 'Nguyễn An', email: 'an@example.com',
    createdAt: '2026-11-09T00:00:00Z', lastStudyOn: '2026-12-12', coursesWithProgress: 1, protected: false, suspendedAt: null,
  }],
};

function showAdmin(fetcher?: typeof fetch, isAdmin = true) {
  window.history.pushState(null, '', '/admin');
  const load = vi.fn(async () => makeCatalog());
  render(<App load={load} services={{
    store: createProgressStore(createMemoryStorage()), now: () => new Date('2026-12-12T00:00:00Z'),
    ...(fetcher ? {
      remote: {
        client: new ApiClient('/api', fetcher), expired: vi.fn(),
        initial: { user: { id: 'owner', email: 'owner@example.com', ...(isAdmin ? { isAdmin: true } : {}) }, profile: { data: { version: 1, displayName: 'Owner', onboarded: false }, revision: 1 } },
      },
    } : {}),
  }} />);
  return load;
}

describe('administration route', () => {
  it('loads independently from course onboarding and requires an online session', async () => {
    const load = showAdmin();
    expect(await screen.findByRole('heading', { name: 'Quản trị' })).toBeTruthy();
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByText('Đăng nhập trực tuyến để vào trang quản trị.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('renders real overview and requests the next page with credentials', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockImplementationOnce(async () => Response.json(overview))
      .mockImplementationOnce(async () => Response.json({ ...overview, page: 2, users: [] }));
    showAdmin(fetcher);
    expect(await screen.findByRole('rowheader', { name: /Nguyễn An/u })).toBeTruthy();
    expect(screen.getByText('Có học trong 7 ngày qua')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(await screen.findByText('Trang 2 / 2')).toBeTruthy();
    expect(fetcher).toHaveBeenNthCalledWith(2, '/api/v1/admin/overview?page=2', expect.objectContaining({ credentials: 'include' }));
  });

  it('asks for confirmation before suspending an account', async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockImplementationOnce(async () => Response.json(overview))
      .mockImplementationOnce(async () => Response.json({ suspendedAt: '2026-12-12T00:00:00Z' }))
      .mockImplementationOnce(async () => Response.json({
        ...overview, users: [{ ...overview.users[0], suspendedAt: '2026-12-12T00:00:00Z' }],
      }));
    showAdmin(fetcher);
    fireEvent.click(await screen.findByRole('button', { name: 'Khóa tài khoản' }));
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Khóa tài khoản' })[0]!);
    expect(await screen.findByRole('button', { name: 'Mở khóa' })).toBeTruthy();
    expect(fetcher).toHaveBeenNthCalledWith(2, '/api/v1/admin/users/leader/status', expect.objectContaining({
      method: 'PATCH', body: '{"suspended":true}',
    }));
  });

  it('shows a permission denial without showing account data', async () => {
    const fetcher = vi.fn<typeof fetch>();
    showAdmin(fetcher, false);
    expect(fetcher).not.toHaveBeenCalled();
    expect(await screen.findByText('Tài khoản này chưa có quyền quản trị.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
