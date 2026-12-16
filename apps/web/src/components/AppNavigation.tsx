import { useCallback, useEffect, useRef, useState } from 'react';
import type { CatalogEntry } from '../catalog.tsx';
import type { MessageKey } from '../i18n/app-messages.ts';
import { t } from '../i18n/t.ts';
import { Link, paths, usePath } from '../router.tsx';
import type { Route, Section } from '../router.tsx';
import { NavIcon } from './NavIcon.tsx';
import type { NavIconName } from './NavIcon.tsx';
import { initialOf } from './helpers.ts';

type Target = 'home' | Section;

interface Leaf {
  readonly target: Target;
  readonly label: MessageKey;
}

const roadmap = [{ target: 'roadmap', label: 'nav.roadmapDays' }, { target: 'skills', label: 'nav.skills' }] as const satisfies readonly Leaf[];
const exams = [{ target: 'tests', label: 'nav.tests' }, { target: 'placement', label: 'nav.placement' }] as const satisfies readonly Leaf[];
const reviewLinks = [{ target: 'review', label: 'nav.reviewGroup' }, { target: 'errors', label: 'nav.errors' }] as const satisfies readonly Leaf[];
interface MainLink extends Leaf { readonly icon: NavIconName }
const home = { target: 'home', label: 'nav.overview', icon: 'home' } as const satisfies MainLink;
const conversation = { target: 'conversation', label: 'conversation.nav', icon: 'practice' } as const satisfies MainLink;
const practiceLinks = [{ target: 'practice', label: 'nav.practice' }, { target: 'listening', label: 'nav.listening' }, conversation] as const satisfies readonly Leaf[];
const study = [
  { target: 'roadmap', label: 'nav.roadmap', icon: 'roadmap' },
  { target: 'vocabulary', label: 'nav.words', icon: 'vocabulary' },
  { target: 'practice', label: 'nav.practice', icon: 'practice' },
  conversation,
  { target: 'review', label: 'nav.reviewGroup', icon: 'review' },
] as const satisfies readonly MainLink[];
const exam = { target: 'tests', label: 'nav.assessments', icon: 'exams' } as const satisfies MainLink;
const account = [
  { target: 'progress', label: 'nav.progress', icon: 'achievements' },
  { target: 'settings', label: 'nav.settings', icon: 'settings' },
] as const satisfies readonly MainLink[];
const support = { target: 'feedback', label: 'nav.support', icon: 'support' } as const satisfies MainLink;

const mobile = [
  { id: 'home', label: 'nav.overview', link: 'home' },
  { id: 'roadmap', label: 'nav.roadmapShort', link: 'roadmap' },
  { id: 'review', label: 'nav.reviewGroup', link: 'review' },
  { id: 'practice', label: 'nav.practice', link: 'practice' },
] as const;

const personal = [
  { id: 'vocabulary', target: 'vocabulary', label: 'nav.words' },
  { id: 'achievements', target: 'progress', label: 'nav.progress' },
  { id: 'support', target: 'feedback', label: 'nav.feedback' },
  { id: 'settings', target: 'settings', label: 'nav.settings' },
] as const satisfies readonly (Leaf & { id: NavIconName })[];

function examTitle(entry: CatalogEntry): string {
  return entry.examFramework ? t('nav.certification', { framework: entry.examFramework }) : t('nav.assessments');
}

function href(entry: CatalogEntry, target: Target): string {
  return target === 'home' ? paths.course(entry.language, entry.course) : paths.section(entry.language, entry.course, target);
}

const leaves: readonly Leaf[] = [home, ...study, ...account, support, ...roadmap, ...exams,
  { target: 'listening', label: 'nav.listening' }, { target: 'errors', label: 'nav.errors' }];
const titles = new Map<Target, MessageKey>(leaves.map(({ target, label }) => [target, label]));
const parentOf = (target: Target): Target => target === 'skills' ? 'roadmap' : target === 'errors' ? 'review'
  : target === 'listening' || target === 'conversation' ? 'practice' : target === 'placement' ? 'tests' : target;

export function navigationLocation(route: Route) {
  const target: Target = route.name === 'section' ? route.section : route.name === 'quest' ? 'practice' : route.name === 'test' ? 'tests' : 'home';
  const crumb = route.name === 'quest' ? 'shell.crumbQuest' : route.name === 'test' ? 'shell.crumbTest' :
    route.name === 'today' && route.dayId ? 'shell.crumbDay' : target === 'roadmap' ? 'nav.roadmap' :
    target === 'vocabulary' ? 'nav.vocabulary' : titles.get(target) ?? 'nav.overview';
  return { target, crumb, exact: route.name === 'section' || (route.name === 'today' && !route.dayId) };
}

type Location = ReturnType<typeof navigationLocation>;

function current(location: Location, target: Target) {
  return location.target === target ? location.exact ? 'page' : 'location' : undefined;
}

const sidebarPreference = 'solo:sidebar-collapsed';

export function readSidebarPreference() {
  try { return localStorage.getItem(sidebarPreference) === 'true'; } catch { return false; }
}

export function saveSidebarPreference(value: boolean) {
  try { localStorage.setItem(sidebarPreference, String(value)); } catch { /* Navigation still works in private mode. */ }
}

export function Sidebar({ entry, location, collapsed, setCollapsed, name, due }: {
  readonly entry: CatalogEntry;
  readonly location: Location;
  readonly collapsed: boolean;
  readonly setCollapsed: (value: boolean) => void;
  readonly name: string;
  readonly due: number;
}) {
  const label = t(collapsed ? 'shell.expandSidebar' : 'shell.collapseSidebar');
  const row = (item: MainLink) => {
    const title = item.target === 'tests' ? examTitle(entry) : t(item.label);
    const active = current(location, item.target) ?? (parentOf(location.target) === item.target ? 'location' : undefined);
    const count = item.target === 'review' ? due : 0;
    return <li key={item.target}><Link className="app-nav-row" data-active={active ? '' : undefined} aria-current={active}
      title={collapsed ? title : undefined} aria-label={count ? t('learning.reviewBadge', { n: count, title }) : collapsed ? title : undefined}
      to={href(entry, item.target)}>
      <NavIcon name={item.icon} /><span className="app-nav-name">{title}</span>
      {count > 0 ? <span className="app-nav-count" aria-hidden="true">{Math.min(count, 99)}{count > 99 ? '+' : ''}</span> : null}
    </Link></li>;
  };

  return <aside className="sidebar" id="sidebar">
    <div className="app-sidebar-header">
      <a className="brand app-sidebar-brand" href="/" aria-label={t('shell.publicHome')} title={collapsed ? t('app.name') : undefined}>
        <span className="logo" aria-hidden="true">S</span><span className="app-sidebar-name">{t('app.name')}</span>
      </a>
      <button className="app-sidebar-toggle" type="button" aria-label={label} title={label}
        aria-controls="app-sidebar-navigation" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        <NavIcon name="sidebar" />
      </button>
    </div>
    <nav aria-label={t('shell.navLabel')} id="app-sidebar-navigation" className="app-sidebar-navigation">
      <ul className="app-sidebar-list">{row(home)}</ul>
      <div className="app-nav-group"><h2>{t('learning.nav.study')}</h2><ul className="app-sidebar-list">{study.filter(item => item.target !== 'conversation' || entry.loadConversationBank).map(row)}</ul></div>
      <div className="app-nav-group"><h2>{t('learning.nav.check')}</h2><ul className="app-sidebar-list">{row(exam)}</ul></div>
      <div className="app-nav-group"><h2>{t('nav.personal')}</h2><ul className="app-sidebar-list">{account.map(row)}</ul></div>
      <ul className="app-sidebar-list app-sidebar-support">{row(support)}</ul>
    </nav>
    <div className="app-sidebar-profile">
      <span className="avatar" aria-hidden="true">{initialOf(name)}</span>
      <div className="app-profile-text"><b>{name}</b><small>{entry.languageName} · {entry.courseLabel}</small></div>
    </div>
  </aside>;
}

export function SectionLinks({ entry, location }: { readonly entry: CatalogEntry; readonly location: Location }) {
  const group = [roadmap, exams, practiceLinks, reviewLinks].find((links) => links.some((leaf) => leaf.target === location.target));
  if (!group || !location.exact) return null;
  return <nav className="app-section-nav" aria-label={t('shell.sectionNavigation')}>
    {group.filter(leaf => leaf.target !== 'conversation' || entry.loadConversationBank).map((leaf) =>
      <Link key={leaf.target} to={href(entry, leaf.target)} aria-current={current(location, leaf.target)}>{t(leaf.label)}</Link>)}
  </nav>;
}

export function MobileNavigation({ entry, location, name, due }: {
  readonly entry: CatalogEntry;
  readonly location: Location;
  readonly name: string;
  readonly due: number;
}) {
  const path = usePath();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const active = parentOf(location.target);
  const isPersonal = !mobile.some((item) => item.link === active);
  const close = useCallback((restoreFocus: boolean) => {
    const panel = dialog.current;
    if (!panel?.open) return;
    if (typeof panel.close === 'function') panel.close();
    else panel.removeAttribute('open');
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }, []);

  useEffect(() => { close(false); }, [close, path]);
  useEffect(() => {
    const narrow = window.matchMedia?.('(max-width: 800px)');
    const resize = (event: MediaQueryListEvent) => { if (!event.matches) close(false); };
    narrow?.addEventListener('change', resize);
    return () => narrow?.removeEventListener('change', resize);
  }, [close]);

  return <div className="app-mobile-navigation">
    <nav className="app-bottom-nav" aria-label={t('shell.mobileNavigation')}>
      {mobile.map((item) => <Link key={item.id} to={href(entry, item.link)}
        aria-label={item.id === 'review' && due > 0 ? t('learning.reviewBadge', { n: due, title: t(item.label) }) : undefined}
        aria-current={active === item.link ? current(location, item.link) ?? 'location' : undefined}>
        <NavIcon name={item.id} /><span>{t(item.label)}</span>
        {item.id === 'review' && due ? <span className="app-nav-count" aria-hidden="true">{Math.min(99, due)}{due > 99 ? '+' : ''}</span> : null}
      </Link>)}
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-controls="app-personal-menu"
        aria-expanded={open} aria-current={isPersonal ? 'location' : undefined} onClick={() => {
          const panel = dialog.current;
          if (!panel || panel.open) return;
          trigger.current?.focus();
          if (typeof panel.showModal === 'function') panel.showModal();
          else panel.setAttribute('open', '');
          setOpen(true);
        }}>
        <NavIcon name="personal" /><span>{t('nav.personal')}</span>
      </button>
    </nav>
    <dialog ref={dialog} id="app-personal-menu" className="app-personal-sheet" aria-labelledby="app-personal-title"
      onClose={() => setOpen(false)} onCancel={(event) => { event.preventDefault(); close(true); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(true); }}>
      <div className="app-personal-inner">
        <div className="app-personal-header">
          <span className="avatar" aria-hidden="true">{initialOf(name)}</span>
          <div><h2 id="app-personal-title">{t('nav.personal')}</h2><p>{name}</p></div>
          <button type="button" className="app-close-menu" aria-label={t('shell.closePersonal')} onClick={() => close(true)}><NavIcon name="close" /></button>
        </div>
        <nav aria-label={t('nav.personal')}>
          <ul className="app-personal-links">
            {personal.map((leaf) => <li key={leaf.target}><Link to={href(entry, leaf.target)} aria-current={current(location, leaf.target)} onClick={() => close(false)}>
              <NavIcon name={leaf.id} /><span>{t(leaf.label)}</span><NavIcon name="chevron" />
            </Link></li>)}
          </ul>
          <h3>{examTitle(entry)}</h3>
          <ul className="app-personal-links">
            {exams.map((leaf) => <li key={leaf.target}><Link to={href(entry, leaf.target)} aria-current={current(location, leaf.target)} onClick={() => close(false)}>
              <NavIcon name="exams" /><span>{t(leaf.label)}</span><NavIcon name="chevron" />
            </Link></li>)}
          </ul>
        </nav>
      </div>
    </dialog>
  </div>;
}
