import { useEffect, useSyncExternalStore } from 'react';
import type { ComponentType } from 'react';
import { LoadingSkeleton } from '../components/LoadingSkeleton.tsx';
import type { Route } from '../router.tsx';

type ScreenState<P> =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly Component: ComponentType<P> }
  | { readonly status: 'failed'; readonly error: unknown };

/** A stable page type shared by touch preloading and rendering, with no Suspense reveal delay. */
function learningScreen<P extends object>(load: () => Promise<ComponentType<P>>) {
  let state: ScreenState<P> = { status: 'loading' };
  let pending: Promise<void> | undefined;
  const listeners = new Set<() => void>();
  const read = () => state;
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  const preload = () => pending ??= load().then(
    (Component) => { state = { status: 'ready', Component }; },
    (error: unknown) => { state = { status: 'failed', error }; },
  ).then(() => { listeners.forEach((listener) => listener()); });

  function Page(props: P) {
    const screen = useSyncExternalStore(subscribe, read, read);
    useEffect(() => { void preload(); }, []);
    if (screen.status === 'failed') throw screen.error;
    if (screen.status === 'loading') return <LoadingSkeleton kind="lesson" />;
    return <screen.Component {...props} />;
  }
  return { Page, preload };
}

const quest = learningScreen(() => import('./QuestPage.tsx').then((module) => module.QuestPage));
const test = learningScreen(() => import('./TestPage.tsx').then((module) => module.TestPage));
export const LearningQuest = quest.Page;
export const LearningTest = test.Page;

export function preloadLearningScreen(route: Route): Promise<void> | undefined {
  if (route.name === 'quest') return quest.preload();
  if (route.name === 'test') return test.preload();
  return undefined;
}
