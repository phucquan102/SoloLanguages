import type { ReactNode } from 'react';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { useProfile } from '../state.tsx';
import { initialOf } from './helpers.ts';

/** Light page frame for screens that are not inside a course (course picker, not-found, loading). */
export function PlainShell({ backTo, children }: { readonly backTo?: string | undefined; readonly children: ReactNode }) {
  const { profile } = useProfile();
  return (
    <div className="plain-shell">
      <header className="topbar plain-top">
        <Link to={paths.home()} className="brand">
          <div className="logo" aria-hidden="true">S</div>
          <span>{t('app.name')}<small>{t('shell.tagline')}</small></span>
        </Link>
        <div className="top-right">
          {backTo ? <Link className="btn btn-ghost" to={backTo}>{t(backTo === paths.picker() ? 'shell.switchCourse' : 'picker.backToCourse')}</Link> : null}
          {profile.displayName ? <span className="avatar" aria-hidden="true">{initialOf(profile.displayName)}</span> : null}
        </div>
      </header>
      <main className="content plain-content" id="content">{children}</main>
    </div>
  );
}
