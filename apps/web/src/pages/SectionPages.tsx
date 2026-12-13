import { GoalEditor } from '../components/GoalEditor.tsx';
import { lazy, useState } from 'react';
import { isAiDraft, normalizeDisplayName, percentOf, resolveText, checkDisplayName, NAME_MAX, NAME_MIN } from '@solo/core';
import type { DayState } from '@solo/core';
import type { FormEvent } from 'react';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { skillLabel, stageLabel, unitTitle } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t, tDynamic } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import type { Section } from '../router.tsx';
import { useCourse, useProfile } from '../state.tsx';
import { requestMessage, useAccount } from '../account/AccountGate.tsx';

const importPlacement = () => import('./PlacementPage.tsx');
const importVocabulary = () => import('./VocabularyPage.tsx');
const importReview = () => import('./ReviewPage.tsx');
const importErrors = () => import('./ErrorsPage.tsx');
const FeedbackPage = lazy(() => import('./FeedbackPage.tsx'));
const PlacementPage = lazy(() => importPlacement().then((mod) => ({ default: mod.PlacementPage })));
const VocabularyPage = lazy(() => importVocabulary().then((mod) => ({ default: mod.VocabularyPage })));
const ReviewPage = lazy(() => importReview().then((mod) => ({ default: mod.ReviewPage })));
const ErrorsPage = lazy(() => importErrors().then((mod) => ({ default: mod.ErrorsPage })));

export function preloadSection(section: Section): Promise<unknown> | undefined {
  switch (section) {
    case 'placement': return importPlacement();
    case 'vocabulary': return importVocabulary();
    case 'review':
    case 'listening': return importReview();
    case 'errors': return importErrors();
    default: return undefined;
  }
}

const phaseKey = (state: DayState): string => `roadmap.phase.${state.phase}`;

function PhaseBadge({ state }: { readonly state: DayState }) {
  const tone = state.phase === 'complete' ? 'passed' : state.phase === 'test-failed' ? 'failed' : state.phase === 'locked' ? 'locked' : 'available';
  return <span className={`badge badge-${tone}`}>{state.bypassed?t('placement.bypassed'):tDynamic(phaseKey(state))}</span>;
}

/** Lộ trình học: stages → units → days, with the real status of every day. */
export function RoadmapPage() {
  const { entry, stats } = useCourse();
  const scheduled = stats.stages.filter((summary) => summary.days.length > 0);
  const upcoming = stats.stages.filter((summary) => summary.days.length === 0);
  return (
    <div>
      <PageHeading title={t('roadmap.title')} subtitle={t('roadmap.subtitle', { stages: scheduled.length, days: stats.totalDays })} />
      <div className="notice-card">{t('roadmap.note')}</div>
      <div className="stage-list">
        {scheduled.map((summary, index) => (
          <section className={`card phase stage-${summary.status}`} key={summary.stage.id} aria-labelledby={`stage-${index}`}>
            <div className="card-head">
              <span className="phase-number">{t('roadmap.stage', { n: String(index + 1).padStart(2, '0') })}</span>
              <span className={`tag tag-${summary.status}`}>{summary.stage.availability === 'preview' ? t('roadmap.preview') : t(`roadmap.status.${summary.status}` as 'roadmap.status.done')}</span>
            </div>
            <h3 id={`stage-${index}`}>{stageLabel(summary.stage)}</h3>
            <p className="phase-meta">{t('roadmap.stageMeta', { done: summary.completedDays, total: summary.days.length })}</p>
            <div className="bar" role="progressbar" aria-label={stageLabel(summary.stage)} aria-valuemin={0} aria-valuemax={summary.days.length} aria-valuenow={summary.completedDays}>
              <i style={{ width: `${percentOf(summary.completedDays, summary.days.length)}%` }} />
            </div>
            <details className="stage-details" open={summary.status === 'current'}>
              <summary>{t('roadmap.showDays', { n: summary.days.length })}</summary>
              {summary.units.map((unit) => {
                const record = entry.index.units.get(unit.unitId);
                return (
                  <div className="unit" key={unit.unitId}>
                    <h4>{unitTitle(record, unit.unitId)}{isAiDraft(record) ? <DraftBadge /> : null}</h4>
                    {record && record.canDo.length > 0 ? <ul className="can-do">{record.canDo.map((item, i) => <li key={i}>{resolveText(item, UI_LOCALE)}</li>)}</ul> : null}
                    <ul className="day-rows">
                      {unit.days.map((state) => (
                        <li key={state.day.id} className={`day-row day-${state.phase}`}>
                          {state.unlocked
                            ? <Link to={paths.day(entry.language, entry.course, state.day.id)}>{t('today.day', { n: state.day.day })}</Link>
                            : <span>{t('today.day', { n: state.day.day })}</span>}
                          <PhaseBadge state={state} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </details>
          </section>
        ))}
      </div>
      {upcoming.length > 0 ? (
        <section className="card roadmap-upcoming" aria-labelledby="roadmap-upcoming-title">
          <h2 id="roadmap-upcoming-title">{t('roadmap.upcoming')}</h2>
          <ul>{upcoming.map(({ stage }) => <li key={stage.id} className="tag">{stageLabel(stage)}</li>)}</ul>
        </section>
      ) : null}
    </div>
  );
}

/** Kiểm tra: the Daily Test of every day with its real status. The placement entry is independent of Daily Test scores. */
export function TestsPage() {
  const { entry, course } = useCourse();
  const rows = course.days.filter((state) => state.test !== undefined);
  return (
    <div>
      <PageHeading title={t('tests.title')} subtitle={t('tests.subtitle')} />
      <p><Link className="btn btn-primary" to={paths.section(entry.language,entry.course,'placement')}>{t('placement.link')}</Link></p>
      <section className="card">
        <div className="card-head"><h2>{t('today.test')}</h2><span className="tag">{t('tests.count', { n: rows.length })}</span></div>
        {rows.length === 0 ? <p className="muted">{t('tests.none')}</p> : (
          <ul className="test-rows">
            {rows.map((state) => {
              const test = state.test!;
              const record = test.record;
              const examTitle = resolveText(entry.index.tests.get(test.testId)?.exam?.title, UI_LOCALE);
              const title = examTitle || t('today.day', { n: state.day.day });
              return (
                <li key={state.day.id} className="test-row" data-status={test.status}>
                  <div>
                    <strong>{title}</strong>
                    <small>{record?.bestExamScore?t('exam.bestPoints',{points: record.bestExamScore.points, maxPoints: record.bestExamScore.maxPoints, requiredPoints: record.bestExamScore.requiredPoints,attempts:record.attempts}):record ? t('tests.best', { correct: record.bestCorrect, total: record.bestTotal, attempts: record.attempts }) : t('tests.notTaken')}</small>
                  </div>
                  <span className={`badge badge-${test.status}`}>{t(`status.${test.status === 'passed' ? 'passed' : test.status === 'failed' ? 'failed' : test.status === 'locked' ? 'locked' : 'available'}`)}</span>
                  {test.status === 'locked' ? null : <Link className="btn btn-ghost" to={paths.test(entry.language, entry.course, test.testId)} aria-label={`${t('today.start')}: ${examTitle || `${t('test.title')} ${title}`}`}>{record ? t('today.redo') : t('today.start')}</Link>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <Placeholder section="tests" items={[ 'tests.soon2']} compact />
    </div>
  );
}

/** Tiến độ: real totals from the stored progress. No band or growth curve is invented. */
export function ProgressPage() {
  const { entry, stats } = useCourse();
  const tiles: readonly [string, string, string][] = [
    [t('progress.xp'), String(stats.earnedXp), t('progress.xpOf', { total: stats.totalXp })],
    [t('progress.days'), String(stats.completedDays), t('progress.of', { total: stats.totalDays })],
    [t('progress.quests'), String(stats.doneQuests), t('progress.of', { total: stats.totalQuests })],
    [t('progress.tests'), String(stats.testsPassed), t('progress.of', { total: stats.totalTests })],
  ];
  return (
    <div>
      <PageHeading title={t('progress.title')} subtitle={t('progress.subtitle')} />
      <div className="stats-grid">
        {tiles.map(([label, value, foot]) => (
          <div className="stat" key={label}><div className="stat-top">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{foot}</div></div>
        ))}
      </div>
      <div className="two-col">
        <section className="card">
          <div className="card-head"><h2>{t('progress.byStage')}</h2></div>
          {stats.stages.map((summary) => (
            <div className="skill" key={summary.stage.id}>
              <div className="small-row"><span>{stageLabel(summary.stage)}</span><span>{summary.completedDays}/{summary.days.length}</span></div>
              <div className="bar"><i style={{ width: `${percentOf(summary.completedDays, summary.days.length)}%` }} /></div>
            </div>
          ))}
        </section>
        <section className="card">
          <div className="card-head"><h2>{t('progress.bySkill')}</h2></div>
          {stats.skills.map((skill) => (
            <div className="skill" key={skill.skill}>
              <div className="small-row"><span>{skillLabel(entry, skill.skill)}</span><span>{t('dash.skillCount', { done: skill.done, total: skill.total })}</span></div>
              <div className="bar"><i style={{ width: `${percentOf(skill.done, skill.total)}%` }} /></div>
            </div>
          ))}
        </section>
      </div>
      <div className="notice-card">{t('progress.note')}</div>
    </div>
  );
}

type SoonKey = 'skills' | 'review' | 'tests';

/** "Đang phát triển": says plainly that the page does not exist yet and what it will hold. */
export function Placeholder({ section, items, compact = false }: { readonly section: SoonKey; readonly items: readonly Parameters<typeof tDynamic>[0][]; readonly compact?: boolean }) {
  const { entry } = useCourse();
  return (
    <section className="card soon-card" aria-labelledby={`soon-${section}`}>
      <div className="card-head"><h2 id={`soon-${section}`}>{compact ? t('soon.moreTitle') : t('soon.title')}</h2><span className="tag">{t('soon.tag')}</span></div>
      {compact ? null : <p className="sub">{tDynamic(`${section}.intro`)}</p>}
      <p className="soon-will">{t('soon.willHave')}</p>
      <ul className="soon-list">{items.map((key) => <li key={key}>{tDynamic(key)}</li>)}</ul>
      {compact ? null : <Link className="btn btn-primary" to={paths.course(entry.language, entry.course)}>{t('soon.back')}</Link>}
    </section>
  );
}

export function SkillsPage() {
  return (
    <div>
      <PageHeading title={t('skills.title')} subtitle={t('skills.subtitle')} />
      <Placeholder section="skills" items={['skills.soon1', 'skills.soon2', 'skills.soon3']} />
    </div>
  );
}

/** Cài đặt: display name, current course, restart onboarding, and a reset of this course's progress behind an in-page confirm step. */
export function SettingsPage() {
  const { entry, dispatch: progressDispatch, stats, sync } = useCourse();
  const { profile, dispatch, busy } = useProfile();
  const account = useAccount();
  const [accountError, setAccountError] = useState('');
  const [name, setName] = useState(profile.displayName);
  const [nameState, setNameState] = useState<'idle' | 'saved' | 'short' | 'long'>('idle');
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const saveName = (event: FormEvent) => {
    event.preventDefault();
    const check = checkDisplayName(name);
    if (check !== 'ok') { setNameState(check === 'too-short' ? 'short' : 'long'); return; }
    dispatch({ type: 'rename', displayName: name }, () => { setName(normalizeDisplayName(name)); setNameState('saved'); });
  };

  return (
    <div>
      <PageHeading title={t('settings.title')} subtitle={t(account.mode === 'server' ? 'settings.onlineSubtitle' : 'settings.subtitle')} />
      <section className="card settings-card">
        {account.openLogin || account.logout ? <div className="setting-row">
          <div className="setting-text"><b>{t('account.account')}</b><p>{account.email || t('account.deviceMode')}</p><p>{t(account.mode === 'server' ? 'account.cloudNote' : 'account.localNote')}</p>{accountError ? <p role="alert">{accountError}</p> : null}</div>
          {account.logout ? <button type="button" className="btn btn-ghost" disabled={account.busy || busy || sync?.busy} onClick={() => { setAccountError(''); void account.logout!().catch((error: unknown) => setAccountError(requestMessage(error))); }}>{t('account.logout')}</button>
            : <button type="button" className="btn btn-primary" onClick={account.openLogin}>{t('account.login')}</button>}
        </div> : null}
        {account.isAdmin ? <div className="setting-row">
          <b>{t('admin.title')}</b>
          <Link className="btn btn-ghost" to={paths.admin()}>{t('admin.open')}</Link>
        </div> : null}
        {account.googleLinked || account.googleLink || account.googleMessage ? <div className="setting-row">
          <div className="setting-text">
            <b>{t('account.google')}</b>
            {account.googleLinked ? <p>{t('account.googleConnected')}</p> : <p>{t('account.googleLinkHint')}</p>}
            {account.googleMessage && account.googleMessage !== t('account.googleConnected') ? <p role="status">{account.googleMessage}</p> : null}
          </div>
          {account.googleLink ? <a className="btn btn-ghost" href={account.googleLink()}>{t('account.googleConnect')}</a> : null}
        </div> : null}
        <form className="setting-row" onSubmit={saveName} noValidate>
          <div className="setting-text">
            <label htmlFor="settings-name"><b>{t('settings.name')}</b></label>
            <p id="settings-name-note">{t('onboarding.nameNote', { min: NAME_MIN, max: NAME_MAX })}</p>
            <input id="settings-name" className="text-input" value={name} autoComplete="nickname" aria-describedby="settings-name-note settings-name-msg"
              aria-invalid={nameState === 'short' || nameState === 'long' ? true : undefined}
              onChange={(event) => { setName(event.target.value); setNameState('idle'); }} />
            <p className={`form-msg${nameState === 'saved' ? ' ok' : ''}`} id="settings-name-msg" role={nameState === 'idle' ? undefined : 'status'}>
              {nameState === 'saved' ? t('settings.nameSaved') : nameState === 'short' ? t('onboarding.nameShort', { min: NAME_MIN }) : nameState === 'long' ? t('onboarding.nameLong', { max: NAME_MAX }) : ''}
            </p>
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>{t('settings.save')}</button>
        </form>
        <div className="setting-row">
          <div className="setting-text">
            <b>{t('settings.goal')}</b>
            <p>{t('settings.goalBody')}</p>
            <GoalEditor />
          </div>
        </div>
        <div className="setting-row">
          <div className="setting-text">
            <b>{t('settings.course')}</b>
            <p>{entry.languageName} · {entry.courseLabel}{entry.draft ? <DraftBadge /> : null}</p>
          </div>
          <Link className="btn btn-ghost" to={paths.picker()}>{t('shell.switchCourse')}</Link>
        </div>
        <div className="setting-row">
          <div className="setting-text"><b>{t('settings.restart')}</b><p>{t('settings.restartBody')}</p></div>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => dispatch({ type: 'restart-onboarding' })}>{t('settings.restartButton')}</button>
        </div>
        <div className="setting-row danger">
          <div className="setting-text">
            <b>{t('settings.reset')}</b>
            <p>{t('settings.resetBody', { course: `${entry.languageName} · ${entry.courseLabel}`, xp: stats.earnedXp, quests: stats.doneQuests })}</p>
            {resetDone ? <Notice>{t('settings.resetDone')}</Notice> : null}
            {confirming ? (
              <div className="confirm-box" role="alertdialog" aria-labelledby="reset-confirm-title" aria-describedby="reset-confirm-body">
                <b id="reset-confirm-title">{t('settings.confirmTitle')}</b>
                <p id="reset-confirm-body">{t('settings.confirmBody')}</p>
                <div className="actions">
                  <button type="button" className="btn btn-danger" disabled={sync?.busy} onClick={() => { progressDispatch({ type: 'reset' }, () => { setConfirming(false); setResetDone(true); }); }}>{t('settings.confirmYes')}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>{t('settings.confirmNo')}</button>
                </div>
              </div>
            ) : null}
          </div>
          {confirming ? null : <button type="button" className="btn btn-danger-ghost" onClick={() => { setResetDone(false); setConfirming(true); }}>{t('settings.resetButton')}</button>}
        </div>
      </section>
    </div>
  );
}

export function SectionPage({ section }: { readonly section: Section }) {
  switch (section) {
    case 'placement':return <PlacementPage/>;
    case 'roadmap': return <RoadmapPage />;
    case 'skills': return <SkillsPage />;
    case 'vocabulary': return <VocabularyPage />;
    case 'review': return <ReviewPage key="review" />;
    case 'listening': return <ReviewPage key="listening" initialMode="listen" />;
    case 'errors': return <ErrorsPage />;
    case 'tests': return <TestsPage />;
    case 'progress': return <ProgressPage />;
    case 'settings': return <SettingsPage />;
    case 'feedback': return <FeedbackPage />;
  }
}

