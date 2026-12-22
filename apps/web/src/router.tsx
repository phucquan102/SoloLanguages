import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';

const EVENT = 'solo:navigate';

function subscribe(listener: () => void): () => void {
  window.addEventListener('popstate', listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener('popstate', listener);
    window.removeEventListener(EVENT, listener);
  };
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname, () => '/');
}

export function navigate(to: string, { replace = false }: { replace?: boolean } = {}): void {
  if (replace) window.history.replaceState(null, '', to);
  else window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(EVENT));
  window.scrollTo?.(0, 0);
}

export function useNavigate(): typeof navigate {
  return useCallback(navigate, []);
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  readonly to: string;
  readonly children: ReactNode;
  readonly prefetch?: boolean;
}

export const RoutePrefetch = createContext<((to: string) => void) | undefined>(undefined);

export function Link({ to, children, onClick, onFocus, onPointerDown, onPointerEnter, prefetch, ...rest }: LinkProps) {
  const preload = useContext(RoutePrefetch);
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (prefetch) preload?.(to);
    navigate(to);
  };
  return <a href={to} onClick={handle}
    onFocus={(event) => {
      onFocus?.(event);
      if (prefetch && event.currentTarget.matches(':focus-visible')) preload?.(to);
    }}
    onPointerEnter={(event) => {
      onPointerEnter?.(event);
      if (prefetch && event.pointerType === 'mouse') preload?.(to);
    }}
    onPointerDown={(event) => {
      onPointerDown?.(event);
      if (prefetch && !event.defaultPrevented && event.isPrimary && event.button === 0 && event.pointerType !== 'mouse') preload?.(to);
    }} {...rest}>{children}</a>;
}

export const SECTIONS = ['placement', 'roadmap', 'skills', 'vocabulary', 'review', 'practice', 'listening', 'conversation', 'errors', 'tests', 'progress', 'settings', 'feedback'] as const;
export type Section = (typeof SECTIONS)[number];
const isSection = (value: string): value is Section => (SECTIONS as readonly string[]).includes(value);

export type Route =
  | { readonly name: 'home' }
  | { readonly name: 'picker' }
  | { readonly name: 'vietnamese' }
  | { readonly name: 'admin' }
  | { readonly name: 'today'; readonly language: string; readonly course: string; readonly dayId?: string }
  | { readonly name: 'section'; readonly language: string; readonly course: string; readonly section: Section }
  | { readonly name: 'quest'; readonly language: string; readonly course: string; readonly questId: string }
  | { readonly name: 'test'; readonly language: string; readonly course: string; readonly testId: string; readonly mock?: boolean }
  | { readonly name: 'not-found' };

export interface CourseDetail {
  readonly kind: 'quest' | 'test';
  readonly id: string;
}
export type CourseContent = 'outline' | 'full' | CourseDetail;

export function courseContentFor(route: Route): CourseContent {
  if (route.name === 'quest') return { kind: 'quest', id: route.questId };
  if (route.name === 'test') return { kind: 'test', id: route.testId };
  if (route.name === 'section' && route.section === 'errors') return 'full';
  return 'outline';
}

const decode = (segment: string): string | undefined => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return undefined;
  }
};

/** `/`, `/courses`, `/admin` and `/learn/:lang/:course[/day/:id | /quest/:id | /test/:id | /<section>]`. */
export function parseRoute(path: string): Route {
  const parts = path.split('/').filter(Boolean).map(decode);
  if (parts.some((part) => part === undefined)) return { name: 'not-found' };
  const [root, language, course, kind, id, ...extra] = parts as string[];
  if (root === undefined || (root === 'app' && language === undefined)) return { name: 'home' };
  if (root === 'admin') return language === undefined ? { name: 'admin' } : { name: 'not-found' };
  if (root === 'courses') return language === undefined ? { name: 'picker' } : { name: 'not-found' };
  if (root !== 'learn' || !language || !course || extra.length > 0) return { name: 'not-found' };
  if (language === 'vi' && course === 'primary' && !kind) return { name: 'vietnamese' };
  if (kind === undefined) return { name: 'today', language, course };
  if (id === undefined && isSection(kind)) return { name: 'section', language, course, section: kind };
  if (!id) return { name: 'not-found' };
  if (kind === 'day') return { name: 'today', language, course, dayId: id };
  if (kind === 'quest') return { name: 'quest', language, course, questId: id };
  if (kind === 'mock-exam') return { name: 'test', language, course, testId: id, mock: true };
  if (kind === 'test') return { name: 'test', language, course, testId: id };
  return { name: 'not-found' };
}

const base = (language: string, course: string): string => `/learn/${encodeURIComponent(language)}/${encodeURIComponent(course)}`;
export const paths = {
  home: (): string => '/app',
  vietnamese: (): string => '/learn/vi/primary',
  picker: (): string => '/courses',
  admin: (): string => '/admin',
  course: base,
  section: (language: string, course: string, section: Section): string => `${base(language, course)}/${section}`,
  day: (language: string, course: string, dayId: string): string => `${base(language, course)}/day/${encodeURIComponent(dayId)}`,
  quest: (language: string, course: string, questId: string): string => `${base(language, course)}/quest/${encodeURIComponent(questId)}`,
  mockExam: (language: string, course: string, testId: string): string => `${base(language, course)}/mock-exam/${encodeURIComponent(testId)}`,
  test: (language: string, course: string, testId: string): string => `${base(language, course)}/test/${encodeURIComponent(testId)}`,
};
