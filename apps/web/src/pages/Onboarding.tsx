import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { checkDisplayName, NAME_MAX, NAME_MIN, normalizeDisplayName } from '@solo/core';
import { useCatalog } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { initialOf, stageLabel } from '../components/helpers.ts';
import { t } from '../i18n/t.ts';
import { navigate, paths } from '../router.tsx';
import { useProfile, useServices } from '../state.tsx';
import { PREFERRED_LANGUAGE } from '../config.ts';

type View = 'welcome' | 'account' | 'name' | 'language' | 'ready';
const VIEWS: readonly View[] = ['welcome', 'account', 'name', 'language', 'ready'];

const reducedMotion = (): boolean => typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveals `text` progressively. The full text is always in the DOM (the not-yet-typed tail is only hidden),
 * so assistive technology reads the whole message and layout does not jump. Reduced motion shows it at once.
 */
function useTypewriter(text: string): number {
  const [count, setCount] = useState(() => (reducedMotion() ? text.length : 0));
  useEffect(() => {
    if (reducedMotion()) { setCount(text.length); return undefined; }
    setCount(0);
    const id = setInterval(() => setCount((value) => {
      if (value >= text.length) { clearInterval(id); return value; }
      return value + 2;
    }), 18);
    return () => clearInterval(id);
  }, [text]);
  return Math.min(count, text.length);
}

function TypedParagraphs({ paragraphs }: { readonly paragraphs: readonly string[] }) {
  const total = paragraphs.join('').length;
  const visible = useTypewriter(paragraphs.join(''));
  let used = 0;
  const last = paragraphs.length - 1;
  return (
    <div className="system-copy">
      {paragraphs.map((text, index) => {
        const take = Math.max(0, Math.min(text.length, visible - used));
        used += text.length;
        const shown = visible >= total ? text : text.slice(0, take);
        const rest = visible >= total ? '' : text.slice(take);
        return (
          <p key={index} className={index === last ? 'last-line' : undefined}>
            {shown}{rest ? <span className="untyped">{rest}</span> : null}
          </p>
        );
      })}
    </div>
  );
}

function Steps({ active }: { readonly active: number }) {
  const labels = [t('onboarding.step1'), t('onboarding.step2'), t('onboarding.step3'), t('onboarding.step4'), t('onboarding.step5')];
  return (
    <ol className="portal-steps" aria-label={t('onboarding.stepsLabel')}>
      {labels.map((label, index) => (
        <li key={label} className={index === active ? 'active' : undefined} aria-current={index === active ? 'step' : undefined}>
          {String(index + 1).padStart(2, '0')} · {label}
        </li>
      ))}
    </ol>
  );
}

function Shell({ wide = false, children }: { readonly wide?: boolean; readonly children: ReactNode }) {
  return (
    <div className="portal">
      <header className="portal-top">
        <div className="portal-brand"><div className="logo" aria-hidden="true">S</div>{t('app.name')}</div>
        <span className="system-online">{t('onboarding.online')}</span>
      </header>
      <main className={`portal-center${wide ? ' wide' : ''}`}>{children}</main>
      <footer className="portal-bottom"><span>{t('onboarding.footerLeft')}</span><span>{t('onboarding.footerRight')}</span></footer>
    </div>
  );
}

/** Moves focus to the heading of each new step so keyboard and screen-reader users land on the new content. */
function useStepFocus(view: View) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); }, [view]);
  return ref;
}

const courseKey = (entry: { language: string; course: string }): string => `${entry.language}/${entry.course}`;

/** Local onboarding: welcome → profile on this device → name → language → start. No sign-in exists; nothing leaves the browser. */
export function Onboarding() {
  const { profile, dispatch, status, busy, error } = useProfile();
  const online = Boolean(useServices().remote);
  const catalog = useCatalog();
  const returning = profile.displayName !== '' && profile.course !== undefined;
  const [view, setView] = useState<View>('welcome');
  const [name, setName] = useState(profile.displayName);
  const [nameError, setNameError] = useState('');
  const [picked, setPicked] = useState<string | undefined>(profile.course ? courseKey(profile.course) : undefined);
  const heading = useStepFocus(view);
  const entries = catalog.status === 'ready' ? catalog.catalog.entries.toSorted((a, b) => Number(b.language === PREFERRED_LANGUAGE) - Number(a.language === PREFERRED_LANGUAGE)) : [];
  const entry = entries.find((item) => courseKey(item) === picked);
  const go = (next: View) => setView(next);

  const finish = (target: { language: string; course: string }, displayName: string, open: boolean|'placement' = true) => {
    dispatch({ type: 'complete-onboarding', displayName, course: { language: target.language, course: target.course } }, () => {
      if (open) navigate(open==='placement'?paths.section(target.language,target.course,'placement'):paths.course(target.language, target.course), { replace: true });
    });
  };

  const submitName = (event: FormEvent) => {
    event.preventDefault();
    const check = checkDisplayName(name);
    if (check !== 'ok') { setNameError(check === 'too-short' ? t('onboarding.nameShort', { min: NAME_MIN }) : t('onboarding.nameLong', { max: NAME_MAX })); return; }
    setName(normalizeDisplayName(name));
    setNameError('');
    go('language');
  };

  const welcome = (
    <>
      <div className="portal-kicker">{t('onboarding.kicker')}</div>
      <div className="summon-icon" aria-hidden="true"><span>✧</span></div>
      <h1 tabIndex={-1} ref={heading}>{t('onboarding.title1')}<br /><em>{t('onboarding.title2')}</em></h1>
      <p className="portal-intro">{t('onboarding.intro1')}<br />{t('onboarding.intro2')}</p>
      <section className="system-message" aria-label={t('onboarding.messageLabel')}>
        <div className="system-line"><span>{t('onboarding.messageFrom')}</span><span>{t('onboarding.messageStatus')}</span></div>
        <TypedParagraphs paragraphs={[t('onboarding.p1'), t('onboarding.p2'), t('onboarding.p3')]} />
      </section>
      <div className="system-rewards">
        <span>✧ <b>{t('onboarding.reward1')}</b></span><span>ϟ <b>{t('onboarding.reward2')}</b></span><span>♧ <b>{t('onboarding.reward3')}</b></span>
      </div>
      <div className="portal-actions">
        <button type="button" className="primary" onClick={() => go(online ? 'name' : 'account')}>{t('onboarding.accept')} <span aria-hidden="true">→</span></button>
        <p className="portal-small">{t('onboarding.acceptNote')}</p>
        {returning ? (
          <button type="button" className="link" onClick={() => finish(profile.course!, profile.displayName, false)}>{t('onboarding.cancelRestart')}</button>
        ) : null}
      </div>
    </>
  );

  const account = (
    <>
      <Steps active={1} />
      <section className="auth-card">
        <div className="portal-kicker">{t('onboarding.accountKicker')}</div>
        <h2 tabIndex={-1} ref={heading}>{t('onboarding.accountTitle')}</h2>
        <p>{t('onboarding.accountBody')}</p>
        <Notice tone="info">{t('onboarding.accountHonest')}</Notice>
        {status === 'unavailable' ? <Notice tone="warn">{t('storage.unavailable')}</Notice> : null}
        <button type="button" className="primary full" onClick={() => go('name')}>{t('onboarding.accountContinue')} <span aria-hidden="true">→</span></button>
        <button type="button" className="google-button" disabled>
          <span className="google-g" aria-hidden="true">G</span>{t('onboarding.accountOnline')} <span className="soon-tag">{t('onboarding.soon')}</span>
        </button>
        <p className="portal-small">{t('onboarding.accountNote')}</p>
      </section>
      <div className="portal-actions"><button type="button" className="link" onClick={() => go('welcome')}>{t('onboarding.backWelcome')}</button></div>
    </>
  );

  const identity = (
    <>
      <Steps active={2} />
      <section className="auth-card">
        <div className="portal-kicker">{t('onboarding.nameKicker')}</div>
        <h2 tabIndex={-1} ref={heading}>{t('onboarding.nameTitle')}</h2>
        <p>{t('onboarding.nameBody1')}<br />{t('onboarding.nameBody2')}</p>
        <div className="name-preview">
          <div className="name-avatar" aria-hidden="true">{normalizeDisplayName(name) ? initialOf(name) : '✧'}</div>
          <span className="system-line centered">{t('onboarding.nameLabel')}</span>
        </div>
        <form onSubmit={submitName} noValidate>
          <label className="auth-label" htmlFor="display-name">{t('onboarding.nameField')}</label>
          <input
            id="display-name" name="username" autoComplete="nickname" placeholder={t('onboarding.namePlaceholder')} value={name}
            aria-invalid={nameError ? true : undefined} aria-describedby="name-note name-error"
            onChange={(event) => { setName(event.target.value); if (nameError) setNameError(''); }}
          />
          <div className="field-note" id="name-note">{t('onboarding.nameNote', { min: NAME_MIN, max: NAME_MAX })}</div>
          <p className="auth-error" id="name-error" role="alert">{nameError}</p>
          <button type="submit" className="primary full">{t('onboarding.nameSubmit')} <span aria-hidden="true">→</span></button>
        </form>
      </section>
      <div className="portal-actions"><button type="button" className="link" onClick={() => go('account')}>{t('onboarding.back')}</button></div>
    </>
  );

  const upcoming = catalog.status === 'ready' ? catalog.catalog.upcoming : [];
  const language = (
    <>
      <Steps active={3} />
      <h1 tabIndex={-1} ref={heading}>{normalizeDisplayName(name)},<br /><em>{t('onboarding.langTitle')}</em></h1>
      <p className="portal-intro">{t('onboarding.langIntro1')}<br />{t('onboarding.langIntro2')}</p>
      {catalog.status === 'loading' ? <p className="portal-small">{t('common.loading')}</p> : null}
      {catalog.status === 'error' ? <Notice tone="error">{catalog.message}</Notice> : null}
      {catalog.status === 'ready' ? catalog.catalog.issues.map((issue) => <Notice key={issue} tone="warn">{issue}</Notice>) : null}
      {catalog.status === 'ready' && entries.length === 0 ? <p className="portal-small">{t('picker.empty')}</p> : null}
      <ul className="choice-grid course-grid">
        {entries.map((item) => (
          <li key={courseKey(item)}>
            <button
              type="button" className="choice-card" aria-pressed={picked === courseKey(item)}
              aria-label={`${item.languageName} · ${item.courseLabel}, ${t('onboarding.courseInfo', { days: item.index.days.length, lessons: item.lessonCount })}${item.draft ? `, ${t('draft.badge')}` : ''}`}
              onClick={() => { setPicked(courseKey(item)); go('ready'); }}>
              <span className="choice-symbol course-glyph" lang={item.bcp47} aria-hidden="true">{item.glyph}</span>
              <h2>{item.languageName} · {item.courseLabel}{item.draft ? <DraftBadge /> : null}</h2>
              <p>{t('onboarding.courseInfo', { days: item.index.days.length, lessons: item.lessonCount })}</p>
            </button>
          </li>
        ))}
        {upcoming.map((item) => (
          <li key={item.language}>
            <button type="button" className="choice-card" disabled aria-label={`${item.languageName}, ${t('onboarding.soonUpper')}. ${t('onboarding.upcomingInfo')}`}>
              <span className="recommend soon">{t('onboarding.soonUpper')}</span>
              <span className="choice-symbol course-glyph" aria-hidden="true">{item.glyph}</span>
              <h2>{item.languageName}</h2>
              <p>{t('onboarding.upcomingInfo')}</p>
            </button>
          </li>
        ))}
      </ul>
      <p className="portal-small">{t('onboarding.langNote')}</p>
      <div className="portal-actions"><button type="button" className="link" onClick={() => go('name')}>{t('onboarding.back')}</button></div>
    </>
  );

  const first = entry?.index.stages[0];
  const ready = entry ? (
    <>
      <Steps active={4} />
      <div className="portal-kicker">{t('onboarding.readyKicker')}</div>
      <div className="summon-icon" aria-hidden="true"><span>✓</span></div>
      <h1 tabIndex={-1} ref={heading}>{t('onboarding.readyTitle1', { name: normalizeDisplayName(name) })}<br /><em>{t('onboarding.readyTitle2')}</em></h1>
      <section className="system-message" aria-label={t('onboarding.readyLabel')}>
        <div className="system-line"><span>{t('onboarding.readyProfile')}</span><span>READY</span></div>
        <p className="result-summary">
          {t('onboarding.readyCourse')} <strong>{entry.languageName} · {entry.courseLabel}</strong><br />
          {t('onboarding.readyStart')} <strong>{first ? stageLabel(first) : '—'}</strong>
        </p>
        <div className="portal-notice">{t('onboarding.readyHonest')}</div>
        <div className="system-copy"><p className="last-line">{t('onboarding.readyQuote1')}<br /><strong>{t('onboarding.readyQuote2')}</strong></p></div>
      </section>
      <div className="portal-actions">
        <button type="button" className="primary" disabled={busy} onClick={() => finish(entry, name)}>{t(busy ? 'sync.saving' : 'onboarding.enter')}</button>
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>finish(entry,name,'placement')}>{t('placement.onboarding')}</button>
        <p className="portal-small">{t(online ? 'account.cloudNote' : 'onboarding.readyNote')}</p>
        <button type="button" className="link" onClick={() => go('language')}>{t('onboarding.changeLang')}</button>
      </div>
    </>
  ) : null;

  const wide = view === 'language';
  return (
    <Shell wide={wide}>
      {error ? <Notice tone="warn">{error} <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>{t('sync.reload')}</button></Notice> : null}
      {view === 'welcome' ? welcome : null}
      {view === 'account' ? account : null}
      {view === 'name' ? identity : null}
      {view === 'language' ? language : null}
      {view === 'ready' ? (ready ?? language) : null}
      <p className="sr-only" aria-live="polite">{t('onboarding.progress', { n: VIEWS.indexOf(view) + 1, total: VIEWS.length })}</p>
    </Shell>
  );
}
