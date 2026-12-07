import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createProgressStore } from '@solo/core';
import { AppStateProvider } from '../src/state.tsx';
import { CourseLoadBoundary } from '../src/components/CourseLoadBoundary.tsx';

function FailedRoute(): never { throw new Error('Failed to load course chunk'); }

describe('course route recovery', () => {
  it('keeps a reload action and route to the picker when the course cannot render', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<AppStateProvider services={{ store: createProgressStore(createMemoryStorage()), now: () => new Date('2026-12-02T00:00:00Z') }}><CourseLoadBoundary><FailedRoute /></CourseLoadBoundary></AppStateProvider>);
      expect(screen.getByRole('alert').textContent).toContain('Không mở được màn hình học');
      expect(screen.getByRole('button', { name: 'Tải lại trang' })).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Về trang chọn khóa học' }).getAttribute('href')).toBe('/courses');
    } finally { error.mockRestore(); }
  });
});
