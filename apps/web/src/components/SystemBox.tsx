import type { DayState } from '@solo/core';
import { resolveThreshold } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { t, tDynamic } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { questTitle } from './helpers.ts';

export interface NextAction {
  readonly title: string;
  readonly cta: { readonly to: string; readonly label: string } | undefined;
}

/** What the "Hệ thống" suggests next, as a title and (when there is somewhere to go) a link. */
export function nextAction(entry: CatalogEntry, state: DayState): NextAction {
  const { next } = state;
  const { language, course } = entry;
  if (next.kind === 'quest') {
    const quest = entry.index.quests.get(next.questId);
    return { title: quest ? questTitle(quest) : next.questId, cta: { to: paths.quest(language, course, next.questId), label: t('today.start') } };
  }
  if (next.kind === 'daily-test') {
    return { title: t('test.title'), cta: { to: paths.test(language, course, next.testId), label: next.reason === 'test-retry' ? t('system.retryTest') : t('system.doTest') } };
  }
  if (next.kind === 'next-day') {
    const target = entry.index.days.find((day) => day.id === next.dayId);
    return { title: t('today.day', { n: target?.day ?? '' }), cta: { to: paths.day(language, course, next.dayId), label: t('system.goDay', { n: target?.day ?? '' }) } };
  }
  if (next.kind === 'previous-day') {
    const target = entry.index.days.find((day) => day.id === next.dayId);
    return { title: t('today.day', { n: target?.day ?? '' }), cta: { to: paths.day(language, course, next.dayId), label: t('system.goPrev', { n: target?.day ?? '' }) } };
  }
  return { title: t('today.courseDone'), cta: undefined };
}

/** The "Hệ thống" box: exactly one next task, with the reason it is next. */
export function SystemBox({ entry, state }: { readonly entry: CatalogEntry; readonly state: DayState }) {
  const { next } = state;
  const percent = Math.round(resolveThreshold(state.test?.test.passRatio) * 100);
  const { title, cta } = nextAction(entry, state);
  const done = next.kind === 'none' || state.phase === 'complete';
  return (
    <section className={`qs-guide${done ? ' done' : ''}`} aria-label={t('system.title')}>
      <span className="qs-sys">{t('system.title').toUpperCase()}</span>
      <div>
        <p className="system-next"><span className="label">{t('system.next')}</span> <b>{title}</b></p>
        <p className="system-reason"><span className="label">{t('system.reason')}</span> <small>{tDynamic(`system.reason.${next.reason}`, { percent })}</small></p>
        {state.phase === 'complete' && state.optionalLeft.length > 0 ? <small>{t('system.optional', { n: state.optionalLeft.length })}</small> : null}
      </div>
      {cta ? <Link className="btn btn-primary" to={cta.to} prefetch>{cta.label}</Link> : null}
    </section>
  );
}
