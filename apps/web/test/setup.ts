import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// JSDOM does not lay out elements. Floating controls still need the observer interface.
if (typeof ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Load the real route dependency graph before DOM query timeouts begin.
const { preloadCourseRoute } = await import('../src/pages/CourseShell.tsx');
const scope = { language: 'xx', course: 'test' };
await Promise.all([
  preloadCourseRoute({ ...scope, name: 'today' }),
  preloadCourseRoute({ ...scope, name: 'quest', questId: 'test' }),
  preloadCourseRoute({ ...scope, name: 'test', testId: 'test' }),
  ...(['placement', 'vocabulary', 'review', 'errors'] as const).map((section) => preloadCourseRoute({ ...scope, name: 'section', section })),
]);

beforeEach(() => {
  window.scrollTo = () => {};
  for(const key of Object.keys(window.localStorage))if(key.startsWith('solo:lesson-draft:v1:')||key.startsWith('solo:daily-test-draft:v1:'))window.localStorage.removeItem(key);
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});
