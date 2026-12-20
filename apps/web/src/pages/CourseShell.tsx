import { lazy, Suspense, useEffect } from 'react';
import { useCatalog } from '../catalog.tsx';
import { ReadingSupport } from '../components/ReadingSupport.tsx';
import { AppShell } from '../components/AppShell.tsx';
import { Notice } from '../components/Notice.tsx';
import { PlainShell } from '../components/PlainShell.tsx';
import { CourseSkeleton } from '../components/LoadingSkeleton.tsx';
import { t } from '../i18n/t.ts';
import { Link, courseContentFor, paths } from '../router.tsx';
import type { Route } from '../router.tsx';
import { CourseProvider, useCourse, useProfile } from '../state.tsx';
import { LearningQuest, LearningTest, preloadLearningScreen } from './learning-screens.tsx';

type CourseRoute = Extract<Route, { language: string }>;

const screens = {
  today: () => import('./TodayPage.tsx'),
  section: () => import('./SectionPages.tsx'),
};
const TodayPage = lazy(() => screens.today().then((mod) => ({ default: mod.TodayPage })));
const SectionPage = lazy(() => screens.section().then((mod) => ({ default: mod.SectionPage })));

export function preloadCourseRoute(route: CourseRoute) {
  if (route.name === 'section') return screens.section().then((mod) => mod.preloadSection(route.section));
  return route.name === 'today' ? screens.today() : preloadLearningScreen(route);
}


function StorageNotices() {
  const { storage, sync } = useCourse();
  const { status, saveFailed, error: profileError } = useProfile();
  return (
    <>
      {sync?.busy ? <p role="status">{t('sync.saving')}</p> : null}
      {sync?.error ? <Notice tone="warn">{sync.error} <button type="button" className="btn btn-ghost" disabled={sync.busy} onClick={sync.reload}>{t('sync.reload')}</button></Notice> : null}
      {profileError ? <Notice tone="warn">{profileError} <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>{t('sync.reload')}</button></Notice> : null}
      {storage.loadStatus === 'corrupt' ? <Notice tone="warn">{t('storage.corrupt')}</Notice> : null}
      {storage.loadStatus === 'unavailable' ? <Notice tone="warn">{t('storage.unavailable')}</Notice> : null}
      {storage.saveFailed && storage.loadStatus !== 'unavailable' ? <Notice tone="error">{t('storage.saveFailed')}</Notice> : null}
      {status === 'corrupt' ? <Notice tone="warn">{t('storage.profileCorrupt')}</Notice> : null}
      {saveFailed && storage.loadStatus !== 'unavailable' ? <Notice tone="error">{t('storage.saveFailed')}</Notice> : null}
    </>
  );
}

/** Remembers the last opened course so the app opens on it next time. */
function RememberCourse({ language, course }: { readonly language: string; readonly course: string }) {
  const { dispatch } = useProfile();
  useEffect(() => { dispatch({ type: 'select-course', course: { language, course } }); }, [dispatch, language, course]);
  return null;
}

/** Looks the course up in the catalog and scopes progress to it. Keyed per course so state never leaks between courses. */
export function CourseShell({ route }: { readonly route: CourseRoute }) {
  const state = useCatalog();
  const placeholder = <CourseSkeleton route={route} />;
  if (state.status === 'loading') return <PlainShell>{placeholder}</PlainShell>;
  if (state.status === 'error') return <PlainShell><Notice tone="error">{state.message}</Notice></PlainShell>;
  const entry = state.catalog.entries.find((item) => item.language === route.language && item.course === route.course);
  if (!entry) return <PlainShell><Notice tone="warn">{t('common.notFound')}</Notice><Link className="btn btn-ghost" to={paths.picker()}>{t('common.home')}</Link></PlainShell>;
  const content = courseContentFor(route);
  const pendingDetails = entry.outlineQuestionIds && (content === 'full'
    || (typeof content === 'object' && (entry.detail?.kind !== content.kind || entry.detail.id !== content.id)));
  return (
    <CourseProvider key={`${entry.language}/${entry.course}`} entry={entry} loading={<PlainShell>{placeholder}</PlainShell>}>
      <RememberCourse language={entry.language} course={entry.course} />
      <ReadingSupport.Provider value={entry.readingAid}><AppShell entry={entry} route={route}>
        <StorageNotices />
        <Suspense fallback={placeholder}>
          {pendingDetails ? placeholder : <>
            {route.name === 'today' ? <TodayPage dayId={route.dayId} /> : null}
            {route.name === 'section' ? <SectionPage section={route.section} /> : null}
            {route.name === 'quest' ? <LearningQuest key={route.questId} questId={route.questId} /> : null}
            {route.name === 'test' ? <LearningTest key={`${route.mock ? 'mock' : 'course'}:${route.testId}`} testId={route.testId} mock={Boolean(route.mock)} /> : null}
          </>}
        </Suspense>
      </AppShell></ReadingSupport.Provider>
    </CourseProvider>
  );
}
