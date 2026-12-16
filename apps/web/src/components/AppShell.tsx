import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { isReviewPending } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import type { Route } from '../router.tsx';
import { useCourse, useProfile } from '../state.tsx';
import { initialOf } from './helpers.ts';
import { MobileNavigation, SectionLinks, Sidebar, navigationLocation, readSidebarPreference, saveSidebarPreference } from './AppNavigation.tsx';
import { NavIcon } from './NavIcon.tsx';
import './app-navigation.css';

function Bell() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape' && ref.current?.contains(document.activeElement)) {
          setOpen(false);
          trigger.current?.focus();
        }
        return;
      }
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  return (
    <div className="bell" ref={ref} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button ref={trigger} type="button" className="icon-btn" aria-label={t('shell.bell')} aria-expanded={open} aria-controls={open ? 'bell-panel' : undefined} onClick={() => setOpen(!open)}>
        <NavIcon name="bell" />
      </button>
      {open ? <div className="bell-panel" id="bell-panel" role="status"><b>{t('shell.bell')}</b><p>{t('shell.bellEmpty')}</p></div> : null}
    </div>
  );
}

/** Study navigation follows the same course paths on desktop and mobile. */
export function AppShell({ entry, route, children }: { readonly entry: CatalogEntry; readonly route: Route; readonly children: ReactNode }) {
  const { profile } = useProfile();
  const { progress, today } = useCourse();
  const due = Object.values(progress.vocab).filter((item) => isReviewPending(item, today)).length;
  const [collapsed, setCollapsed] = useState(readSidebarPreference);
  const location = navigationLocation(route);

  return (
    <div className="shell" data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
      <a href="#content" className="btn btn-primary skip-link">{t('shell.skipToContent')}</a>
      <Sidebar entry={entry} location={location} name={profile.displayName} collapsed={collapsed} due={due}
        setCollapsed={(value) => { setCollapsed(value); saveSidebarPreference(value); }} />
      <div className="main">
        <header className="topbar">
          <div className="crumb">
            <a className="app-mobile-brand logo" href="/" aria-label={t('shell.publicHome')}>S</a>
            <span className="crumb-root">{t('shell.crumbRoot')}</span>
            <span className="crumb-sep" aria-hidden="true">/</span>
            <b id="breadcrumb" aria-current="page">{t(location.crumb)}</b>
          </div>
          <div className="top-right">
            <Link to={paths.picker()} className="lang-pill" aria-label={t('shell.switchCourse')}>
              <span className="lang-glyph" lang={entry.bcp47} aria-hidden="true">{entry.glyph}</span>
              <span className="lang-pill-text">{entry.languageName} · {t('shell.switchCourse')}</span>
            </Link>
            <Bell />
            <span className="avatar app-top-profile" role="img" aria-label={t('shell.profileOf', { name: profile.displayName })}>
              {initialOf(profile.displayName)}
            </span>
          </div>
        </header>
        <main className="content" id="content" tabIndex={-1}>
          <SectionLinks entry={entry} location={location} />
          {children}
        </main>
      </div>
      <MobileNavigation entry={entry} location={location} name={profile.displayName} due={due} />
    </div>
  );
}
