import { useEffect, useRef, useState } from 'react';
import { checkDisplayName, NAME_MAX, NAME_MIN, normalizeDisplayName, type ProfileCourse } from '@solo/core';
import { useCatalog } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { PREFERRED_LANGUAGE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { navigate, paths } from '../router.tsx';
import { useProfile, useServices } from '../state.tsx';

const primaryVietnamese = {
  language: 'vi', course: 'primary', languageName: 'Tiếng Việt',
  courseLabel: 'Lớp 1 · Đọc và chính tả', glyph: 'ă', bcp47: 'vi-VN', draft: false,
};

export function Onboarding() {
  const { profile, dispatch, status, busy, error } = useProfile();
  const { remote } = useServices();
  const catalog = useCatalog();
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.displayName);
  const [nameError, setNameError] = useState('');
  const hasName = checkDisplayName(profile.displayName) === 'ok';
  const returning = hasName && profile.course;
  const entries = catalog.status === 'ready' ? catalog.catalog.entries.toSorted((a, b) =>
    Number(b.language === PREFERRED_LANGUAGE) - Number(a.language === PREFERRED_LANGUAGE)) : [];

  useEffect(() => { heading.current?.focus(); }, []);

  function start({ language, course }: ProfileCourse) {
    const displayName = normalizeDisplayName(name) || (remote || hasName ? '' : t('onboarding.guest'));
    const check = checkDisplayName(displayName);
    if (check !== 'ok') {
      setNameError(check === 'too-short' ? t('onboarding.nameShort', { min: NAME_MIN }) : t('onboarding.nameLong', { max: NAME_MAX }));
      input.current?.focus();
      return;
    }
    dispatch({ type: 'complete-onboarding', displayName, course: { language, course } }, () => {
      navigate(paths.course(language, course), { replace: true });
    });
  }

  return (
    <main className="start-page">
      <section className="start-panel" aria-labelledby="start-title">
        <div className="start-brand"><span className="logo" aria-hidden="true">S</span>{t('app.name')}</div>
        <h1 id="start-title" tabIndex={-1} ref={heading}>{t('onboarding.title')}</h1>
        <p>{t('onboarding.hint')}</p>
        {error ? <Notice tone="warn">{error} <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>{t('sync.reload')}</button></Notice> : null}
        {!hasName ? (
          <div className="start-name">
            <label htmlFor="display-name">{t('onboarding.nameField')}</label>
            {!remote ? <span> · {t('onboarding.optional')}</span> : null}
            <input id="display-name" ref={input} autoComplete="nickname" placeholder={t('onboarding.namePlaceholder')}
              value={name} disabled={busy} aria-invalid={Boolean(nameError)} aria-describedby={nameError ? 'name-error' : undefined}
              onChange={event => { setName(event.target.value); setNameError(''); }} />
            {nameError ? <div id="name-error" role="alert">{nameError}</div> : null}
          </div>
        ) : null}
        {status === 'unavailable' ? <Notice tone="warn">{t('storage.unavailable')}</Notice> : null}
        {catalog.status === 'loading' ? <p role="status">{t('common.loading')}</p> : null}
        {catalog.status === 'error' ? <Notice tone="error">{catalog.message}</Notice> : null}
        {catalog.status === 'ready' ? catalog.catalog.issues.map(issue => <Notice key={issue} tone="warn">{issue}</Notice>) : null}
        <ul className="start-courses">
          {catalog.status !== 'loading' && [...entries, primaryVietnamese].map(item => (
            <li key={item.language + '/' + item.course}>
              <button type="button" disabled={busy} onClick={() => start(item)}>
                <span className="start-symbol" lang={item.bcp47} aria-hidden="true">{item.glyph}</span>
                <span><strong>{item.languageName}{item.draft ? <DraftBadge /> : null}</strong>{item.courseLabel}</span>
                <span aria-hidden="true">→</span>
              </button>
            </li>
          ))}
        </ul>
        {busy ? <p role="status">{t('sync.saving')}</p> : null}
        {remote ? <p className="start-storage">Tiến độ Tiếng Việt lớp 1 được lưu trên trình duyệt này.</p> : null}
        {!remote && status !== 'unavailable' ? <p className="start-storage">{t('onboarding.device')}</p> : null}
        {returning ? <button type="button" className="link" disabled={busy}
          onClick={() => dispatch({ type: 'complete-onboarding', displayName: profile.displayName, course: returning })}>
          {t('onboarding.cancelRestart')}
        </button> : null}
      </section>
    </main>
  );
}
