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
const review = [{ target: 'review', label: 'nav.review' }, { target: 'errors', label: 'nav.errors' }] as const satisfies readonly Leaf[];
const exams = [{ target: 'tests', label: 'nav.tests' }, { target: 'placement', label: 'nav.placement' }] as const satisfies readonly Leaf[];

type GroupId = 'roadmap' | 'review' | 'exams';

interface Group {
  readonly id: GroupId;
  readonly children: readonly Leaf[];
}

interface Direct {
  readonly id: NavIconName;
  readonly link: Leaf;
  readonly detail?: MessageKey;
}

const desktop = [
  { id: 'home', link: { target: 'home', label: 'nav.overview' } },
  { id: 'roadmap', children: roadmap },
  { id: 'vocabulary', link: { target: 'vocabulary', label: 'nav.words' } },
  { id: 'practice', link: { target: 'listening', label: 'nav.practice' }, detail: 'nav.listening' },
  { id: 'review', children: review },
  { id: 'exams', children: exams },
  { id: 'achievements', link: { target: 'progress', label: 'nav.achievements' }, detail: 'nav.progress' },
  { id: 'support', link: { target: 'feedback', label: 'nav.support' }, detail: 'nav.feedback' },
  { id: 'settings', link: { target: 'settings', label: 'nav.settings' } },
] as const satisfies readonly (Group | Direct)[];

const groupLabels = { roadmap: 'nav.roadmap', review: 'nav.reviewGroup', exams: 'nav.assessments' } as const;

const mobile = [
  { id: 'home', label: 'nav.overview', link: 'home' },
  { id: 'roadmap', label: 'nav.roadmapShort', link: 'roadmap' },
  { id: 'review', label: 'nav.reviewGroup', link: 'review' },
  { id: 'practice', label: 'nav.practice', link: 'listening' },
] as const;

const personal = [
  { id: 'vocabulary', target: 'vocabulary', label: 'nav.words' },
  { id: 'achievements', target: 'progress', label: 'nav.progress' },
  { id: 'support', target: 'feedback', label: 'nav.feedback' },
  { id: 'settings', target: 'settings', label: 'nav.settings' },
] as const satisfies readonly (Leaf & { id: NavIconName })[];

function itemTitle(id: GroupId, entry: CatalogEntry): string {
  return id === 'exams' && entry.examFramework
    ? t('nav.certification', { framework: entry.examFramework })
    : t(groupLabels[id]);
}

function href(entry: CatalogEntry, target: Target): string {
  return target === 'home' ? paths.course(entry.language, entry.course) : paths.section(entry.language, entry.course, target);
}

const titles = new Map(desktop.flatMap<readonly [Target, MessageKey]>((item) => 'link' in item
  ? [[item.link.target, 'detail' in item ? item.detail : item.link.label]]
  : item.children.map((leaf) => [leaf.target, leaf.label])));

export function navigationLocation(route: Route) {
  const target = route.name === 'section' ? route.section : route.name === 'quest' ? 'listening' : route.name === 'test' ? 'tests' : 'home';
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

export function Sidebar({ entry, location, collapsed, setCollapsed, name }: {
  readonly entry: CatalogEntry;
  readonly location: Location;
  readonly collapsed: boolean;
  readonly setCollapsed: (value: boolean) => void;
  readonly name: string;
}) {
  const path = usePath();
  const activeGroup = desktop.find((item) => 'children' in item && item.children.some((leaf) => leaf.target === location.target))?.id;
  const [visit, setVisit] = useState<{ path: string; expanded: GroupId | null }>();
  const expanded = visit?.path === path ? visit.expanded : activeGroup;
  const label = t(collapsed ? 'shell.expandSidebar' : 'shell.collapseSidebar');

  return <aside className="sidebar" id="sidebar">
    <div className="app-sidebar-header">
      <a className="brand app-sidebar-brand" href="/" aria-label={t('shell.publicHome')} title={collapsed ? t('app.name') : undefined}>
        <span className="logo" aria-hidden="true">S</span>
        <span className="app-sidebar-name">{t('app.name')}</span>
      </a>
      <button className="app-sidebar-toggle" type="button" aria-label={label} title={label}
        aria-controls="app-sidebar-navigation" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        <NavIcon name="sidebar" />
      </button>
    </div>
    <nav aria-label={t('shell.navLabel')} id="app-sidebar-navigation">
      <ul className="app-sidebar-list">
        {desktop.map((item) => {
          if ('link' in item) {
            const title = t(item.link.label);
            const isCurrent = current(location, item.link.target);
            return <li key={item.id}>
              <Link className="app-nav-row" data-active={isCurrent ? '' : undefined} aria-current={isCurrent}
                title={collapsed ? title : undefined} aria-label={collapsed ? title : undefined} to={href(entry, item.link.target)}>
                <NavIcon name={item.id} />
                <span className="app-nav-name">{title}{'detail' in item ? <small>{t(item.detail)}</small> : null}</span>
              </Link>
            </li>;
          }
          const isOpen = !collapsed && expanded === item.id;
          const title = itemTitle(item.id, entry);
          return <li key={item.id}>
            <button type="button" className="app-nav-row" data-active={activeGroup === item.id ? '' : undefined}
              aria-expanded={isOpen} aria-controls={`app-subnav-${item.id}`}
              title={collapsed ? title : undefined} aria-label={collapsed ? title : undefined}
              onClick={() => {
                if (collapsed) setCollapsed(false);
                setVisit({ path, expanded: isOpen ? null : item.id });
              }}>
              <NavIcon name={item.id} />
              <span className="app-nav-name">{title}</span>
              <span className="app-nav-chevron"><NavIcon name="chevron" /></span>
            </button>
            <ul className="app-subnav" id={`app-subnav-${item.id}`} hidden={!isOpen}>
              {item.children.map((leaf) => <li key={leaf.target}>
                <Link to={href(entry, leaf.target)} aria-current={current(location, leaf.target)}>{t(leaf.label)}</Link>
              </li>)}
            </ul>
          </li>;
        })}
      </ul>
    </nav>
    <div className="app-sidebar-profile">
      <span className="avatar" aria-hidden="true">{initialOf(name)}</span>
      <div className="app-profile-text"><b>{name}</b><small>{entry.languageName} · {entry.courseLabel}</small></div>
    </div>
  </aside>;
}

export function MobileSectionLinks({ entry, location }: { readonly entry: CatalogEntry; readonly location: Location }) {
  const group = [roadmap, review, exams].find((links) => links.some((leaf) => leaf.target === location.target));
  if (!group || !location.exact) return null;
  return <nav className="app-mobile-subnav" aria-label={t('shell.sectionNavigation')}>
    {group.map((leaf) => <Link key={leaf.target} to={href(entry, leaf.target)} aria-current={current(location, leaf.target)}>{t(leaf.label)}</Link>)}
  </nav>;
}

export function MobileNavigation({ entry, location, name }: {
  readonly entry: CatalogEntry;
  readonly location: Location;
  readonly name: string;
}) {
  const path = usePath();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const active = location.target === 'skills' ? 'roadmap' : location.target === 'errors' ? 'review' : location.target;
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
        aria-current={active === item.link ? current(location, item.link) ?? 'location' : undefined}>
        <NavIcon name={item.id} /><span>{t(item.label)}</span>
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
          <h3>{itemTitle('exams', entry)}</h3>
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
