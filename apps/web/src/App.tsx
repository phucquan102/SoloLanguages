import { lazy, Suspense, useEffect, useState } from 'react';
import { CatalogProvider, loadAppCatalog, useCatalog } from './catalog.tsx';
import type { Catalog } from './catalog.tsx';
import { PlainShell } from './components/PlainShell.tsx';
import { t } from './i18n/t.ts';
import { CoursePicker } from './pages/CoursePicker.tsx';
import { CourseLoadBoundary } from './components/CourseLoadBoundary.tsx';
import { Onboarding } from './pages/Onboarding.tsx';
import { Link, navigate, parseRoute, paths, usePath } from './router.tsx';
import type { Route } from './router.tsx';
import { AppStateProvider, defaultServices, useProfile } from './state.tsx';
import type { Services } from './state.tsx';
import { AccountGate } from './account/AccountGate.tsx';

const AdminPage = lazy(() => import('./admin/AdminPage.tsx'));
const CourseShell = lazy(() => import('./pages/CourseShell.tsx').then((module) => ({ default: module.CourseShell })));

export interface AppProps {
  /** Defaults to the first-party modules discovered through the language registry. */
  readonly load?: () => Promise<Catalog>;
  readonly services?: Services;
}

/** `/` opens the last used course, or the course picker when there is none. */
function Home() {
  const state = useCatalog();
  const { profile } = useProfile();
  const target = profile.course && state.status === 'ready'
    && state.catalog.entries.some((entry) => entry.language === profile.course!.language && entry.course === profile.course!.course)
    ? paths.course(profile.course.language, profile.course.course) : undefined;
  const settled = state.status !== 'loading';
  useEffect(() => {
    if (!settled) return;
    navigate(target ?? paths.picker(), { replace: true });
  }, [settled, target]);
  return <PlainShell><p className="muted">{t('common.loading')}</p></PlainShell>;
}

function Routes({ route }: { readonly route: Exclude<Route, { readonly name: 'admin' }> }) {
  const { profile } = useProfile();
  // The first visit (and a restart from Cài đặt) shows onboarding on learning routes.
  if (!profile.onboarded) return <Onboarding />;
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'picker':
      return <CoursePicker />;
    case 'not-found':
      return <PlainShell><p>{t('common.notFound')}</p><Link className="btn btn-ghost" to={paths.picker()}>{t('common.home')}</Link></PlainShell>;
    default:
      return <CourseLoadBoundary><Suspense fallback={<PlainShell><p className="muted" role="status">{t('common.loading')}</p></PlainShell>}><CourseShell route={route} /></Suspense></CourseLoadBoundary>;
  }
}

function SessionApp({ load = loadAppCatalog, services }: AppProps) {
  const [resolved] = useState<Services>(() => services ?? defaultServices());
  const route = parseRoute(usePath());
  return (
    <AppStateProvider services={resolved}>
      {route.name === 'admin'
        ? <CourseLoadBoundary><Suspense fallback={<PlainShell><p className="muted" role="status">{t('common.loading')}</p></PlainShell>}><AdminPage /></Suspense></CourseLoadBoundary>
        : <CatalogProvider load={load}><Routes route={route} /></CatalogProvider>}
    </AppStateProvider>
  );
}

export function App(props: AppProps) {
  if (props.services) return <SessionApp {...props} />;
  return <AccountGate>{(services) => <SessionApp key={services.remote?.initial.user.id ?? 'device'} {...props} services={services} />}</AccountGate>;
}
