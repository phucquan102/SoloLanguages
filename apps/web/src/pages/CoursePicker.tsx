import { useMemo } from 'react';
import type { CatalogEntry } from '../catalog.tsx';
import { useCatalog } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { PlainShell } from '../components/PlainShell.tsx';
import { LoadingSkeleton } from '../components/LoadingSkeleton.tsx';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { useProfile, useServices } from '../state.tsx';
import { PREFERRED_LANGUAGE } from '../config.ts';

function CourseCard({ entry, current }: { readonly entry: CatalogEntry; readonly current: boolean }) {
  const { store, remote } = useServices();
  const xp = useMemo(() => store.loadProgress({ language: entry.language, course: entry.course }).value.xp, [store, entry.language, entry.course]);
  return (
    <li className={`card course-card${current ? ' current' : ''}`}>
      <span className="lang-glyph big" lang={entry.bcp47} aria-hidden="true">{entry.glyph}</span>
      <div className="course-text">
        <h2>{entry.languageName}{entry.draft ? <DraftBadge /> : null}</h2>
        <p className="muted">{entry.courseLabel}</p>
        <p className="muted">{remote ? '' : `${t('common.xp', { n: xp })} · `}{t('picker.days', { n: entry.index.days.length })}</p>
        {current ? <span className="tag">{t('picker.current')}</span> : null}
      </div>
      <Link className="btn btn-primary" to={paths.course(entry.language, entry.course)} aria-label={`${t('picker.open')}: ${entry.languageName} · ${entry.courseLabel}`}>{t('picker.open')}</Link>
    </li>
  );
}

/** Đổi khóa học: courses with at least one authored lesson, from the modules discovered through the registry. */
export function CoursePicker() {
  const state = useCatalog();
  const { profile } = useProfile();
  const { remote } = useServices();
  if (state.status === 'loading') return <PlainShell><LoadingSkeleton /></PlainShell>;
  if (state.status === 'error') return <PlainShell><Notice tone="error">{state.message}</Notice></PlainShell>;
  const { entries, upcoming, issues } = state.catalog;
  const back = profile.course && entries.some((e) => e.language === profile.course!.language && e.course === profile.course!.course)
    ? paths.course(profile.course.language, profile.course.course) : undefined;
  return (
    <PlainShell backTo={back}>
      <section>
        <h1>{t('picker.title')}</h1>
        <p className="sub">{t(remote ? 'picker.onlineSubtitle' : 'picker.subtitle')}</p>
        {issues.map((issue) => <Notice key={issue} tone="warn">{issue}</Notice>)}
        {entries.length === 0 ? <p>{t('picker.empty')}</p> : (
          <ul className="grid">
            {entries.toSorted((a, b) => Number(b.language === PREFERRED_LANGUAGE) - Number(a.language === PREFERRED_LANGUAGE)).map((entry) => (
              <CourseCard key={`${entry.language}/${entry.course}`} entry={entry} current={profile.course?.language === entry.language && profile.course.course === entry.course} />
            ))}
            <li className="card course-card">
              <span className="lang-glyph big" aria-hidden="true">ă</span>
              <div className="course-text"><h2>Tiếng Việt</h2><p className="muted">Lớp 1 · Nhận mặt chữ, ghép vần và chính tả</p></div>
              <Link className="btn btn-primary" to={paths.vietnamese()}>Luyện tiếng Việt</Link>
            </li>
            {upcoming.map((item) => (
              <li className="card course-card soon" key={item.language}>
                <span className="lang-glyph big" aria-hidden="true">{item.glyph}</span>
                <div className="course-text"><h2>{item.languageName}</h2><p className="muted">{t('onboarding.upcomingInfo')}</p></div>
                <span className="tag">{t('onboarding.soonUpper')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PlainShell>
  );
}

