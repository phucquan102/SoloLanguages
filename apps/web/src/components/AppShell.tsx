import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { CatalogEntry } from '../catalog.tsx';
import type { MessageKey } from '../i18n/app-messages.ts';
import { t } from '../i18n/t.ts';
import { Link, paths, usePath } from '../router.tsx';
import type { Route, Section } from '../router.tsx';
import { useProfile } from '../state.tsx';
import { initialOf } from './helpers.ts';

type NavId = 'overview' | Section;

interface NavItem {
  readonly id: NavId;
  readonly label: MessageKey;
  readonly icon: string;
}

const STUDY: readonly NavItem[] = [
  { id: 'overview', label: 'nav.overview', icon: '▦' },
  { id: 'roadmap', label: 'nav.roadmap', icon: '⌁' },
  { id: 'skills', label: 'nav.skills', icon: '♧' },
  { id: 'vocabulary', label: 'nav.vocabulary', icon: '▤' },
  { id: 'review', label: 'nav.review', icon: '↻' },
  { id: 'listening', label: 'nav.listening', icon: '♫' },
  { id: 'errors', label: 'nav.errors', icon: '▧' },
];
const ASSESS: readonly NavItem[] = [
  { id: 'tests', label: 'nav.tests', icon: '☷' },
  { id: 'placement', label: 'nav.placement', icon: '↗' },
  { id: 'progress', label: 'nav.progress', icon: '▥' },
  { id: 'feedback', label: 'nav.feedback', icon: '✉' },
  { id: 'settings', label: 'nav.settings', icon: '⚙' },
];

export const sectionTitle = (section: Section): MessageKey => ([...STUDY, ...ASSESS].find((item) => item.id === section)?.label ?? 'nav.overview');

function currentNav(route: Route): { id: NavId | undefined; crumb: MessageKey } {
  switch (route.name) {
    case 'section': return { id: route.section, crumb: sectionTitle(route.section) };
    case 'quest': return { id: 'overview', crumb: 'shell.crumbQuest' };
    case 'test': return { id: 'overview', crumb: 'shell.crumbTest' };
    default: return { id: 'overview', crumb: 'nav.overview' };
  }
}

function Sidebar({ entry, active, open }: { readonly entry: CatalogEntry; readonly active: NavId | undefined; readonly open: boolean }) {
  const { profile } = useProfile();
  const to = (id: NavId): string => (id === 'overview' ? paths.course(entry.language, entry.course) : paths.section(entry.language, entry.course, id));
  const group = (label: MessageKey, items: readonly NavItem[]) => (
    <>
      <div className="nav-label" id={`nav-${label}`}>{t(label)}</div>
      <ul className="nav" aria-labelledby={`nav-${label}`}>
        {items.map((item) => (
          <li key={item.id}>
            <Link to={to(item.id)} className={item.id === active ? 'active' : undefined} aria-current={item.id === active ? 'page' : undefined}>
              <span className="ico" aria-hidden="true">{item.icon}</span>{t(item.label)}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <aside className={`sidebar${open ? ' open' : ''}`} id="sidebar">
      <div className="brand">
        <div className="logo" aria-hidden="true">S</div>
        <span>{t('app.name')}<small>{t('shell.tagline')}</small></span>
      </div>
      <nav aria-label={t('shell.navLabel')}>
        {group('nav.groupStudy', STUDY)}
        {group('nav.groupAssess', ASSESS)}
      </nav>
      <div className="side-bottom">
        <div className="side-goal">
          <strong>{t('shell.goalTitle')}</strong>
          <p>{t('shell.goalBody')}</p>
          <Link className="link" to={paths.section(entry.language, entry.course, 'roadmap')}>{t('shell.goalLink')}</Link>
        </div>
        <div className="profile">
          <div className="avatar" aria-hidden="true">{initialOf(profile.displayName)}</div>
          <div className="profile-text"><b>{profile.displayName}</b><small>{entry.languageName} · {entry.courseLabel}</small></div>
        </div>
      </div>
    </aside>
  );
}

function Bell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) { if (event.key === 'Escape') setOpen(false); return; }
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  return (
    <div className="bell" ref={ref}>
      <button type="button" className="icon-btn" aria-label={t('shell.bell')} aria-expanded={open} aria-controls="bell-panel" onClick={() => setOpen(!open)}>
        <span aria-hidden="true">♧</span>
      </button>
      {open ? <div className="bell-panel" id="bell-panel" role="status"><b>{t('shell.bell')}</b><p>{t('shell.bellEmpty')}</p></div> : null}
    </div>
  );
}

/** Sidebar + top bar around the pages of one course. On narrow screens the sidebar is a drawer. */
export function AppShell({ entry, route, children }: { readonly entry: CatalogEntry; readonly route: Route; readonly children: ReactNode }) {
  const { profile } = useProfile();
  const path = usePath();
  const [open, setOpen] = useState(false);
  const { id, crumb } = currentNav(route);
  useLayoutEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div className="shell">
      <Sidebar entry={entry} active={id} open={open} />
      {open ? <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" /> : null}
      <div className="main">
        <header className="topbar">
          <div className="crumb">
            <button type="button" className="mobile-menu" aria-label={t('shell.openNav')} aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>☰</button>
            <span className="crumb-root">{t('shell.crumbRoot')}</span>
            <span className="crumb-sep" aria-hidden="true">/</span>
            <b id="breadcrumb" aria-current="page">{t(crumb)}</b>
          </div>
          <div className="top-right">
            <Link to={paths.picker()} className="lang-pill" aria-label={t('shell.switchCourse')}>
              <span className="lang-glyph" lang={entry.bcp47} aria-hidden="true">{entry.glyph}</span>
              <span className="lang-pill-text">{entry.languageName} · {t('shell.switchCourse')}</span>
            </Link>
            <Bell />
            <Link to={paths.section(entry.language, entry.course, 'settings')} className="avatar" aria-label={t('shell.profileOf', { name: profile.displayName })}>
              {initialOf(profile.displayName)}
            </Link>
          </div>
        </header>
        <main className="content" id="content">{children}</main>
      </div>
    </div>
  );
}
