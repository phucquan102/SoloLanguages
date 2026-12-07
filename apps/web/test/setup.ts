import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Load the real route dependency graph before DOM query timeouts begin. The app still renders it via lazy/Suspense.
await import('../src/pages/CourseShell.tsx');

beforeEach(() => {
  window.scrollTo = () => {};
  for(const key of Object.keys(window.localStorage))if(key.startsWith('solo:lesson-draft:v1:')||key.startsWith('solo:daily-test-draft:v1:'))window.localStorage.removeItem(key);
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});
