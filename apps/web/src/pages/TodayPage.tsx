import { useState } from 'react';
import { collectErrors, computeGoalProgress, dueWords, isAiDraft, isReviewPending, learnedWords, percentOf, resolveText } from '@solo/core';
import type { DayState } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { PhaseBanner } from '../components/PhaseBanner.tsx';
import { QuestList } from '../components/QuestList.tsx';
import { SystemBox, nextAction } from '../components/SystemBox.tsx';
import { TestRow } from '../components/TestRow.tsx';
import { GoalEditor, useGoal } from '../components/GoalEditor.tsx';
import { dayTopic, skillLabel, stageLabel, unitTitle } from '../components/helpers.ts';
import { t } from '../i18n/t.ts';
import { UI_LOCALE } from '../config.ts';
import { NavIcon } from '../components/NavIcon.tsx';
import './today-page.css';
import { Link, paths } from '../router.tsx';
import { useCourse, useProfile, useServices, useStreak } from '../state.tsx';
import { recentLessonQuest } from '../lesson/draft.ts';
import { useCourseWords } from '../review/words.ts';

function Welcome({ entry, name, fresh, complete }: {
  readonly entry: CatalogEntry; readonly name: string; readonly fresh: boolean; readonly complete: boolean;
}) {
  const greeting = entry.messages['feature.dashboard.greeting'];
  return (
    <header className="dash-welcome">
      <p className="dash-course">{entry.languageName} <span aria-hidden="true">·</span> {entry.courseLabel}</p>
      <h1>{greeting && !complete
        ? <><span lang={entry.bcp47}>{greeting}</span>, {name}! <span className="dash-wave" aria-hidden="true">👋</span></>
        : t(complete ? 'dash.greetingDone' : fresh ? 'dash.greetingNew' : 'dash.greeting', { name })}</h1>
      {!complete ? <p className="sub">{t(fresh ? 'dash.subtitle' : 'dash.welcomeBack')}</p> : null}
    </header>
  );
}

function LessonHero({ entry, state, dayView, resuming }: { readonly entry: CatalogEntry; readonly state: DayState; readonly dayView: boolean; readonly resuming: boolean }) {
  const { title, cta } = nextAction(entry, state);
  const nextQuest = state.mainQuests.find((item) => item.status === 'available');
  const unit = unitTitle(entry.index.units.get(state.day.unitId), '');
  const lessonOpen = state.next.kind === 'quest';
  const examTitle = state.next.kind === 'daily-test' ? resolveText(state.test?.test.exam?.title, UI_LOCALE) : '';
  const day = t('today.day', { n: state.day.day });
  const ctaTo = cta?.to ?? paths.section(entry.language, entry.course, 'roadmap');
  const ctaLabel = lessonOpen ? t(resuming || state.mainQuests.some((item) => item.status === 'done') ? 'dash.continueLesson' : 'dash.startLesson') : cta?.label;
  const step = state.mainQuests.findIndex((item) => item.status === 'available') + 1;

  return (
    <section className="dash-lesson" aria-label={t('dash.heroLabel')}>
      <div className="dash-lesson-copy">
        <p className="dash-lesson-label">{t(dayView ? 'dash.selectedLesson' : 'dash.todayLesson')}</p>
        <h2>{state.phase === 'complete' ? t('dash.sessionDone') : state.phase === 'locked' ? t('phase.locked.title') : examTitle || title}</h2>
        <p className="dash-lesson-context">{day}{unit ? ` · ${unit}` : ''}</p>
        {nextQuest ? <p className="dash-lesson-meta">
          <NavIcon name="clock" />
          {t('dash.lessonStep', { minutes: nextQuest.quest.minutes, step, total: state.mainQuests.length })}
        </p> : null}
        <Link className="dash-start" to={ctaTo} prefetch>{ctaLabel ?? t('dash.viewRoadmap')} <NavIcon name="arrow" /></Link>
      </div>
      <span className="dash-lesson-art" aria-hidden="true" lang={entry.bcp47}>{entry.glyph}</span>
    </section>
  );
}

function MomentumCard() {
  const { stats, entry } = useCourse();
  const { current, streak } = useStreak();
  return (
    <section className="card dash-momentum" aria-labelledby="momentum-title">
      <h2 id="momentum-title">{t('dash.momentum')}</h2>
      <div className="dash-momentum-row" data-stat="streak">
        <span className="dash-momentum-icon dash-momentum-icon-warm"><NavIcon name="flame" /></span>
        <div><span>{t('dash.streak')}</span><strong>{current > 0
          ? <><span className="stat-number">{current}</span> {t('dash.days')}</>
          : t('dash.streakStart')}</strong>
          {streak.best > 0 ? <small>{t('dash.streakBest', { n: streak.best })}</small> : null}
        </div>
      </div>
      <div className="dash-momentum-row" data-stat="xp">
        <span className="dash-momentum-icon"><NavIcon name="zap" /></span>
        <div><span>{t('dash.xp')}</span><strong>{stats.earnedXp > 0
          ? <><span className="stat-number">{stats.earnedXp}</span> XP</>
          : t('dash.xpStart')}</strong></div>
      </div>
      <Link className="link" to={paths.section(entry.language, entry.course, 'progress')}>{t('dash.viewProgress')}</Link>
    </section>
  );
}

function TodayCard({ entry, state, detailed }: { readonly entry: CatalogEntry; readonly state: DayState; readonly detailed: boolean }) {
  const { course } = useCourse();
  const doneCount = state.mainQuests.filter((item) => item.status === 'done').length;
  const showPhase = detailed || state.phase === 'test-failed' || state.phase === 'complete';
  return (
    <section className="card today-card" aria-labelledby="today-title">
      <div className="card-head">
        <h2 id="today-title">{t('today.title')}{isAiDraft(entry.index.units.get(state.day.unitId)) ? <DraftBadge /> : null}</h2>
        <span className="tag">{t('today.day', { n: state.day.day })}</span>
      </div>
      <p className="sub">{doneCount === 0
        ? t('dash.todayStep')
        : t('dash.mainDone', { done: doneCount, total: state.mainQuests.length })}</p>
      {course.complete && course.current?.day.id === state.day.id ? <Notice>{t(course.days.some(day=>day.bypassed)?'placement.routeDone':'today.courseDone')}</Notice> : null}
      {!state.unlocked ? <Notice tone="warn">{t('today.dayLocked')}</Notice> : null}
      {detailed ? <SystemBox entry={entry} state={state} /> : null}
      {showPhase ? <PhaseBanner entry={entry} state={state} /> : null}
      {!showPhase && state.phase === 'ready-for-test' ? <p className="dash-ready">{t('phase.ready-for-test.title')}</p> : null}

      <section aria-label={t('today.main')}>
        <QuestList entry={entry} items={state.mainQuests} />
      </section>

      {state.test ? (
        <section aria-label={t('today.test')}>
          <TestRow entry={entry} test={state.test} />
        </section>
      ) : null}

      {state.sideQuests.length > 0 ? (
        <details className="daily-optional">
          <summary>{t('today.side')}</summary>
          <p>{t('today.sideHint')}</p>
          <QuestList entry={entry} items={state.sideQuests} side />
        </details>
      ) : null}
    </section>
  );
}

function GoalCard() {
  const { entry, course, stats } = useCourse();
  const { goal, stages, usingFallback } = useGoal();
  const [editing, setEditing] = useState(false);
  const target = stages.find((stage) => stage.id === goal?.targetStageId);
  const current = stats.stages[Math.max(0, stats.currentStageIndex)]?.stage;
  const title = target ? stageLabel(target) : entry.courseLabel;
  const progress = goal ? computeGoalProgress(entry.index, course, goal.targetStageId, goal.minutesPerDay) : undefined;

  return (
    <section className="card target" aria-labelledby="goal-title">
      <div className="target-top"><h2 id="goal-title">{t('dash.goal')}</h2><span className="flag" aria-hidden="true">⚑</span></div>
      <div className="target-band"><strong className={title.length > 7 ? 'long' : undefined}>{title}</strong><span>{entry.languageName} · {entry.courseLabel}</span></div>
      {goal && progress ? (
        <div className="goal-summary">
          <p>{t('goal.pace', { minutes: goal.minutesPerDay })}</p>
          {usingFallback ? <p className="goal-note">{t('goal.fallback')}</p> : null}
          <p id="goal-progress-label">{progress.completedDays > 0
            ? t('goal.completedSessions', { done: progress.completedDays, total: progress.totalDays })
            : t('goal.firstSession')}</p>
          <div className="bar" role="progressbar" aria-labelledby="goal-progress-label" aria-valuemin={0}
            aria-valuemax={progress.totalDays} aria-valuenow={progress.completedDays}>
            <i style={{ width: `${percentOf(progress.completedDays, progress.totalDays)}%` }} />
          </div>
          {editing ? (
            <div className="goal-panel" role="group" aria-label={t('goal.panelTitle')}><GoalEditor onDone={() => setEditing(false)} /></div>
          ) : (
            <button type="button" className="btn btn-ghost goal-edit-button" onClick={() => setEditing(true)}>{t('goal.change')}</button>
          )}
        </div>
      ) : null}
      <div className="small-row"><span>{t('dash.currentStage')}</span><span>{current ? stageLabel(current) : '—'}</span></div>
      <details className="dash-skills">
        <summary>{t('dash.skills')}</summary>
        {stats.skills.map((skill) => (
          <div className="skill" key={skill.skill}>
            <div className="small-row"><span>{skillLabel(entry, skill.skill)}</span><span>{t('dash.skillCount', { done: skill.done, total: skill.total })}</span></div>
            <div className="bar" role="progressbar" aria-label={skillLabel(entry, skill.skill)} aria-valuemin={0} aria-valuemax={skill.total} aria-valuenow={skill.done}>
              <i style={{ width: `${percentOf(skill.done, skill.total)}%` }} />
            </div>
          </div>
        ))}
        <p className="target-caption foot">{t('dash.skillsNote')}</p>
      </details>
    </section>
  );
}

function ReviewCard() {
  const { entry, progress, today } = useCourse();
  const baseIds = new Set(entry.pack.vocab.map((word) => word.id));
  const { byId } = useCourseWords(Object.keys(progress.vocab).some((id) => !baseIds.has(id)));
  const known = (id: string): boolean => byId.has(id);
  const learned = learnedWords(progress, known).length;
  const due = dueWords(progress, today, known).filter((item) => isReviewPending(item, today)).length;
  const wrong = new Set(collectErrors(progress, (item) => (item.kind === 'question' ? (entry.outlineQuestionIds ?? entry.index.questions).has(item.ref) : known(item.ref))).map((item) => `${item.kind}:${item.ref}`));
  if (due === 0 && wrong.size === 0) return null;
  return (
    <section className="card" aria-labelledby="review-title">
      <div className="card-head"><h2 id="review-title">{t('nav.review')}</h2><span className="muted-icon" aria-hidden="true">↻</span></div>
      <div className="dash-review-copy">
        <strong>{learned === 0 ? t('dash.reviewNoLearned') : due > 0 ? t('dash.reviewDue', { n: due }) : t('dash.reviewNoneDue')}</strong>
        <p>{learned === 0 ? t('dash.reviewNoLearnedBody') : due > 0 ? t('dash.reviewDueBody') : t('dash.reviewNoneDueBody')}</p>
        {due > 0 ? <Link className="btn btn-ghost" to={paths.section(entry.language, entry.course, 'review')}>{t('dash.reviewStart')}</Link> : null}
        {wrong.size > 0 ? <p><strong>{t('dash.reviewWrong', { n: wrong.size })}</strong><br /><Link className="link" to={paths.section(entry.language, entry.course, 'review')}>{t('dash.reviewLink')}</Link></p> : null}
      </div>
    </section>
  );
}

function DayStrip({ entry, current, showPlacement }: { readonly entry: CatalogEntry; readonly current: DayState; readonly showPlacement: boolean }) {
  const { course } = useCourse();
  const unit = entry.index.units.get(current.day.unitId);
  const stage = entry.index.stages.find((item) => item.id === current.day.stageId);
  const unitDays = course.days.filter((state) => state.day.unitId === current.day.unitId);
  const index = unitDays.findIndex((state) => state.day.id === current.day.id);
  const start = Math.max(0, Math.min(index - 1, unitDays.length - 5));
  const nearby = unitDays.slice(start, start + 5);
  const completed = unitDays.filter((state) => state.phase === 'complete').length;
  const title = unitTitle(unit, dayTopic(current));
  return (
    <section className="card week-strip" aria-labelledby="strip-title">
      <div className="card-head">
        <h2 id="strip-title">{t('dash.stripTitle')}</h2>
        <Link className="link" to={paths.section(entry.language, entry.course, 'roadmap')}>{t('dash.viewRoadmap')}</Link>
      </div>
      {title ? <div className="dash-journey-unit">
        <span className="dash-journey-icon"><NavIcon name="roadmap" /></span>
        <div>{stage ? <small>{stageLabel(stage)}</small> : null}
          <strong>{title}</strong>
          <small>{completed > 0 ? t('roadmap.stageMeta', { done: completed, total: unitDays.length }) : t('roadmap.sessions', { n: unitDays.length })}</small>
        </div>
      </div> : null}
      <nav aria-label={t('today.days')}>
        <ul className="week-days">
          {nearby.map((item) => {
            const label = `D${item.day.day}`;
            const cls = `chip chip-${item.phase}${item.day.id === current.day.id ? ' current' : ''}`;
            return (
              <li key={item.day.id}>
                {item.unlocked ? (
                  <Link className={cls} to={paths.day(entry.language, entry.course, item.day.id)} aria-label={t('today.day', { n: item.day.day })} aria-current={item.day.id === current.day.id ? 'true' : undefined}>
                    {item.phase === 'complete' ? '✓' : label}
                  </Link>
                ) : (
                  <span className={cls} aria-disabled="true" aria-label={`${t('today.day', { n: item.day.day })}: ${t('status.locked')}`}>{label}</span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      {showPlacement ? <Link className="link dash-placement" to={paths.section(entry.language, entry.course, 'placement')}>{t('placement.link')}</Link> : null}
    </section>
  );
}

export function TodayPage({ dayId }: { readonly dayId?: string | undefined }) {
  const { entry, course, progress, stats } = useCourse();
  const { profile } = useProfile();
  const { remote } = useServices();
  const state = dayId ? course.days.find((day) => day.day.id === dayId) : course.current;
  if (course.days.length === 0) return <p>{t('today.noDays')}</p>;
  if (!state) return <Notice tone="warn">{t('common.notFound')}</Notice>;
  const fresh = stats.completedDays === 0 && stats.earnedXp === 0;
  const offerPlacement = !dayId && fresh && !progress.startingPoint;
  const available = new Map(course.days.flatMap((item) => item.next.kind === 'quest' ? [[item.next.questId, item] as const] : []));
  const recent = !dayId ? recentLessonQuest({ accountId: remote?.initial.user.id ?? null, language: entry.language, course: entry.course },
    (id) => available.has(id)) : undefined;
  const resume = recent ? available.get(recent) : undefined;
  return (
    <div className="dashboard">
      <Welcome entry={entry} name={profile.displayName} fresh={fresh} complete={course.complete} />
      <LessonHero entry={entry} state={resume ?? state} dayView={Boolean(dayId)} resuming={Boolean(resume)} />
      {offerPlacement ? <Link className="link dash-placement dash-placement-first" to={paths.section(entry.language, entry.course, 'placement')}>{t('placement.onboarding')}</Link> : null}
      <div className="dashboard-body">
        <div className="dashboard-stack">
          {!dayId ? <ReviewCard /> : null}
          <TodayCard entry={entry} state={state} detailed={Boolean(dayId)} />
          <DayStrip entry={entry} current={state} showPlacement={!offerPlacement} />
        </div>
        <aside className="dashboard-stack dashboard-aside" aria-label={t('dash.rail')}>
          <MomentumCard />
          <GoalCard />
          {dayId ? <ReviewCard /> : null}
        </aside>
      </div>
    </div>
  );
}
