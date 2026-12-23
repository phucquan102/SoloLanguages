import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { checkDisplayName } from '@solo/core';
import { CatalogProvider, loadAppCatalog, preloadVocabulary, useCatalog } from './catalog.tsx';
import type { Catalog } from './catalog.tsx';
import { PlainShell } from './components/PlainShell.tsx';
import { CourseSkeleton, LoadingSkeleton } from './components/LoadingSkeleton.tsx';
import { t } from './i18n/t.ts';
import { CoursePicker } from './pages/CoursePicker.tsx';
import { CourseLoadBoundary } from './components/CourseLoadBoundary.tsx';
import { Notice } from './components/Notice.tsx';
import { Onboarding } from './pages/Onboarding.tsx';
import { Link, navigate, courseContentFor, parseRoute, paths, RoutePrefetch, usePath } from './router.tsx';
import type { Route } from './router.tsx';
import { AppStateProvider, defaultServices, useProfile, useServices } from './state.tsx';
import type { Services } from './state.tsx';
import { AccountGate } from './account/AccountGate.tsx';
import { preloadLearningScreen } from './pages/learning-screens.tsx';
import { preloadAudioIndex } from './speech/audio-library.ts';

const VietnamesePage = lazy(() => import('./pages/VietnamesePage.tsx'));
const AdminPage = lazy(() => import('./admin/AdminPage.tsx'));
const importCourse = () => import('./pages/CourseShell.tsx');
const CourseShell = lazy(() => importCourse().then((module) => ({ default: module.CourseShell })));

function preloadCourse(route: Extract<Route, { language: string }>) {
  if (route.name === 'quest' || route.name === 'test' ||
    (route.name === 'section' && ['vocabulary', 'practice', 'listening', 'conversation', 'review', 'errors', 'placement'].includes(route.section))) {
    void preloadAudioIndex();
  }
  void loadAppCatalog(route.language, courseContentFor(route)).catch(() => {});
  void preloadLearningScreen(route);
  void importCourse().then((course) => course.preloadCourseRoute(route)).catch(() => {});
}

function prefetchLesson(to: string) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;
  const route = parseRoute(to);
  if (route.name === 'quest' || route.name === 'test') preloadCourse(route);
}

export interface AppProps {
  /** Defaults to the first-party modules discovered through the language registry. */
  readonly load?: () => Promise<Catalog>;
  readonly services?: Services;
}

/** `/app` opens the last used course, or the course picker when there is none. */
function Home() {
  const state = useCatalog();
  const { profile } = useProfile();
  const vietnamese = profile.course?.language === 'vi' && profile.course.course === 'primary';
  const target = vietnamese ? paths.vietnamese() : profile.course && state.status === 'ready'
    && state.catalog.entries.some((entry) => entry.language === profile.course!.language && entry.course === profile.course!.course)
    ? paths.course(profile.course.language, profile.course.course) : undefined;
  const settled = vietnamese || state.status !== 'loading';
  useEffect(() => {
    if (!settled) return;
    navigate(target ?? paths.picker(), { replace: true });
  }, [settled, target]);
  return <PlainShell><LoadingSkeleton kind="overview" /></PlainShell>;
}

function FirstCourse({ language, course }: { readonly language: string; readonly course: string }) {
  const catalog = useCatalog();
  const { profile, dispatch, error, busy } = useProfile();
  const submitted = useRef(false);
  const available = catalog.status === 'ready' && catalog.catalog.entries.some((item) => item.language === language && item.course === course);
  useEffect(() => {
    if (!available || error || busy || submitted.current) return;
    submitted.current = true;
    dispatch({ type: 'complete-onboarding', displayName: profile.displayName, course: { language, course } });
  }, [available, busy, course, dispatch, error, language, profile.displayName]);

  const problem = error || (catalog.status === 'error' ? catalog.message : catalog.status === 'ready' && !available ? t('common.notFound') : '');
  return <PlainShell>{problem ? (
    <>
      <Notice tone="warn">{problem}</Notice>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>{t('sync.reload')}</button>
        <Link className="btn btn-ghost" to={paths.home()}>{t('shell.switchCourse')}</Link>
      </div>
    </>
  ) : <LoadingSkeleton kind="overview" label={t('onboarding.openingCourse')} />}</PlainShell>;
}

function Routes({ route, firstCourse }: { readonly route: Exclude<Route, { readonly name: 'admin' }>; readonly firstCourse: boolean }) {
  const { profile } = useProfile();
  if (firstCourse && route.name === 'today') return <FirstCourse key={`${route.language}/${route.course}`} language={route.language} course={route.course} />;
  if (!profile.onboarded) return <Onboarding />;
  if (route.name === 'vietnamese') {
    return <PlainShell backTo={paths.picker()}><Suspense fallback={<LoadingSkeleton kind="overview" />}><VietnamesePage /></Suspense></PlainShell>;
  }
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'picker':
      return <CoursePicker />;
    case 'not-found':
      return <PlainShell><p>{t('common.notFound')}</p><Link className="btn btn-ghost" to={paths.picker()}>{t('common.home')}</Link></PlainShell>;
    default:
      return <CourseLoadBoundary><Suspense fallback={<PlainShell><CourseSkeleton route={route} /></PlainShell>}><CourseShell route={route} /></Suspense></CourseLoadBoundary>;
  }
}

function StudyRoutes({ route, load }: { readonly route: Exclude<Route, { readonly name: 'admin' }>; readonly load?: AppProps['load'] }) {
  const { profile } = useProfile();
  const { remote } = useServices();
  // A language landing page already supplies the course, and the account supplies the display name.
  const firstCourse = Boolean(remote) && !profile.onboarded && !profile.course && checkDisplayName(profile.displayName) === 'ok'
    && route.name === 'today' && route.dayId === undefined;
  const language = profile.onboarded || firstCourse ? ('language' in route ? route.language : route.name === 'home' ? profile.course?.language : undefined) : undefined;
  const mode = useMemo(() => profile.onboarded ? courseContentFor(route) : 'outline', [profile.onboarded, route]);
  const fetchCatalog = useMemo(() => load ?? (() => loadAppCatalog(language, mode)), [load, language, mode]);
  useEffect(() => {
    if (profile.onboarded) void preloadLearningScreen(route);
  }, [profile.onboarded, route]);
  return <RoutePrefetch.Provider value={load ? undefined : prefetchLesson}>
    <CatalogProvider load={fetchCatalog} language={language}><Routes route={route} firstCourse={firstCourse} /></CatalogProvider>
  </RoutePrefetch.Provider>;
}

function SessionApp({ load, services }: AppProps) {
  const [resolved] = useState<Services>(() => services ?? defaultServices());
  const path = usePath();
  const route = useMemo(() => parseRoute(path), [path]);
  return (
    <AppStateProvider services={resolved}>
      {route.name === 'admin'
        ? <CourseLoadBoundary><Suspense fallback={<PlainShell><LoadingSkeleton /></PlainShell>}><AdminPage /></Suspense></CourseLoadBoundary>
        : <StudyRoutes route={route} load={load} />}
    </AppStateProvider>
  );
}

export function App(props: AppProps) {
  useEffect(() => {
    if (props.load || props.services) return;
    const route = parseRoute(window.location.pathname);
    if (!('language' in route)) return;
    // A direct reload can download public, cacheable course data while the API checks the account.
    preloadCourse(route);
    if (route.name === 'section' && ['vocabulary', 'practice', 'listening'].includes(route.section)) {
      void preloadVocabulary(route.language, route.course)?.catch(() => {});
    }
  }, [props.load, props.services]);
  if (props.services) return <SessionApp {...props} />;
  return <AccountGate>{(services) => <SessionApp key={services.remote?.initial.user.id ?? 'device'} {...props} services={services} />}</AccountGate>;
}
