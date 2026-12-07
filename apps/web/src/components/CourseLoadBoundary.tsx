import { Component } from 'react';
import type { ReactNode } from 'react';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { PlainShell } from './PlainShell.tsx';

/** A stale or unavailable route chunk must leave a usable recovery screen. */
export class CourseLoadBoundary extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return <PlainShell><section className="card" role="alert">
      <p>{t('course.loadFailed')}</p>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>{t('common.reload')}</button>
        <Link className="btn btn-ghost" to={paths.picker()}>{t('common.home')}</Link>
      </div>
    </section></PlainShell>;
  }
}
