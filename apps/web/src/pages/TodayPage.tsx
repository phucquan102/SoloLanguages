import { useState } from 'react';
import { collectErrors, dueCount, isAiDraft, learnedWords, percentOf } from '@solo/core';
import type { DayState } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { Notice } from '../components/Notice.tsx';
import { PhaseBanner } from '../components/PhaseBanner.tsx';
import { QuestList } from '../components/QuestList.tsx';
import { SystemBox, nextAction } from '../components/SystemBox.tsx';
import { TestRow } from '../components/TestRow.tsx';
import { GoalEditor, useGoal } from '../components/GoalEditor.tsx';
import { skillLabel, stageLabel } from '../components/helpers.ts';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { useCourse, useProfile, useStreak } from '../state.tsx';
import { useCourseWords } from '../review/words.ts';

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 230 200" focusable="false">
        <circle cx="143" cy="99" r="84" fill="#e8e0fb" opacity=".6" />
        <ellipse cx="137" cy="176" rx="81" ry="11" fill="#ded4f3" opacity=".5" />
        <path d="M45 155 Q135 160 101 111 Q60 65 157 62" stroke="#c8b8eb" fill="none" strokeWidth="2" strokeDasharray="5 5" />
        <path d="M48 142h48v25H48z" fill="#bdabe9" />
        <path d="M95 113h48v54H95z" fill="#a28bdc" />
        <path d="M142 81h48v86h-48z" fill="#8770cc" />
        <path d="M160 81V24" stroke="#675196" strokeWidth="3" />
        <path d="M161 25h38l-9 12 9 12h-38z" fill="#6953b4" />
        <circle cx="58" cy="133" r="16" fill="white" stroke="#b4a0de" />
        <path d="m54 133 3 3 6-7" stroke="#8c73c6" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m205 91 3-7 3 7 7 3-7 3-3 7-3-7-7-3z" fill="#bca6e4" />
        <circle cx="72" cy="40" r="4" fill="#d5c4ed" />
        <path d="m119 26 2-5 2 5 5 2-5 2-2 5-2-5-5-2z" fill="#c0acde" />
      </svg>
    </div>
  );
}

function Hero({ entry, state }: { readonly entry: CatalogEntry; readonly state: DayState }) {
  const { stats, course } = useCourse();
  const stage = entry.index.stages.find((item) => item.id === state.day.stageId);
  const minutes = state.mainQuests.reduce((sum, item) => sum + item.quest.minutes, 0);
  const started = state.mainQuests.some((item) => item.status === 'done') || state.test?.record !== undefined;
  const fresh = stats.completedDays === 0 && stats.earnedXp === 0;
  const { cta } = nextAction(entry, state);
  const ctaLabel = state.next.kind === 'quest' ? t(started ? 'dash.continueDay' : 'dash.startDay', { n: state.day.day }) : cta?.label;
  const ctaTo = cta?.to ?? paths.section(entry.language, entry.course, 'roadmap');
  return (
    <section className="hero" aria-label={t('dash.heroLabel')}>
      <div className="hero-copy">
        <div className="eyebrow">{t('dash.stage', { n: (stage?.order ?? 0) + 1 })}{stage ? ` · ${stageLabel(stage)}` : ''}</div>
        <h2>{course.complete ? <>{t('dash.heroDone1')}<br />{t('dash.heroDone2')}</> : fresh ? <>{t('dash.hero1')}<br />{t('dash.hero2')}</> : <>{t('dash.heroKeep1')}<br />{t('dash.heroKeep2')}</>}</h2>
        <p>{fresh ? <>{t('dash.heroBody1')}<br />{t('dash.heroBody2')}</> : t('dash.heroBodyKeep')}</p>
        <div className="hero-actions">
          <Link className="primary" to={ctaTo} prefetch>{ctaLabel ?? t('dash.viewRoadmap')} <span aria-hidden="true">→</span></Link>
          <span className="hero-time"><span aria-hidden="true">◷ </span>{t('dash.heroMeta', { minutes, n: state.mainQuests.length })}</span>
        </div>
      </div>
      <HeroArt />
    </section>
  );
}

function StatCards() {
  const { stats, entry } = useCourse();
  const streak = useStreak();
  const stage = stats.stages[Math.max(0, stats.currentStageIndex)]?.stage;
  const remaining = Math.max(0, stats.totalXp - stats.earnedXp);
  return (
    <div className="stats-row">
      <div className="stat" data-stat="level">
        <div className="stat-top">{t('dash.level')} <span className="stat-icon" aria-hidden="true">♧</span></div>
        <div className="stat-value">{Math.max(0, stats.currentStageIndex) + 1} <small>/ {stats.stages.length}</small></div>
        <div className="stat-foot">{stage ? stageLabel(stage) : entry.courseLabel}{stage?.levelCode && stage.levelCode !== stageLabel(stage) ? ` · ${stage.levelCode}` : ''}</div>
      </div>
      <div className="stat" data-stat="xp">
        <div className="stat-top">{t('dash.xp')} <span className="stat-icon" aria-hidden="true">ϟ</span></div>
        <div className="stat-value"><span className="stat-number">{stats.earnedXp}</span> <small>/ {t('common.xp', { n: stats.totalXp })}</small></div>
        <div className="bar" role="progressbar" aria-label={t('dash.xp')} aria-valuemin={0} aria-valuemax={stats.totalXp} aria-valuenow={Math.min(stats.earnedXp, stats.totalXp)}>
          <i style={{ width: `${percentOf(stats.earnedXp, stats.totalXp)}%` }} />
        </div>
        <div className="stat-foot">{remaining > 0 ? t('dash.xpLeft', { n: remaining }) : t('dash.xpAll')}</div>
      </div>
      <div className="stat" data-stat="streak">
        <div className="stat-top">{t('dash.streak')} <span className="stat-icon warm" aria-hidden="true">♨</span></div>
        <div className="stat-value"><span className="stat-number">{streak.current}</span> <small>{t('dash.days')}</small></div>
        <div className="stat-foot">{streak.streak.best > 0 ? t('dash.streakBest', { n: streak.streak.best }) : t('dash.streakStart')}</div>
      </div>
    </div>
  );
}

function TodayCard({ entry, state }: { readonly entry: CatalogEntry; readonly state: DayState }) {
  const { course } = useCourse();
  const doneCount = state.mainQuests.filter((item) => item.status === 'done').length;
  return (
    <section className="card today-card" aria-labelledby="today-title">
      <div className="card-head">
        <h2 id="today-title">{t('today.title')}{isAiDraft(entry.index.units.get(state.day.unitId)) ? <DraftBadge /> : null}</h2>
        <span className="tag">{t('today.dayOf', { n: state.day.day, total: course.days.length })}</span>
      </div>
      <p className="sub">{t('dash.mainDone', { done: doneCount, total: state.mainQuests.length })} · {t('dash.slow')}</p>
      {course.complete && course.current?.day.id === state.day.id ? <Notice>{t(course.days.some(day=>day.bypassed)?'placement.routeDone':'today.courseDone')}</Notice> : null}
      {!state.unlocked ? <Notice tone="warn">{t('today.dayLocked')}</Notice> : null}
      <SystemBox entry={entry} state={state} />
      <PhaseBanner entry={entry} state={state} />

      <section aria-label={t('today.main')}>
        <div className="qs-section"><b>{t('today.main').toUpperCase()}</b><span>{t('today.mainHint')}</span></div>
        <QuestList entry={entry} items={state.mainQuests} />
      </section>

      {state.test ? (
        <section aria-label={t('today.test')}>
          <div className="qs-section"><b>{t('today.test').toUpperCase()}</b><span>{t('dash.testAfter')}</span></div>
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
  const { entry, stats } = useCourse();
  const { goal: savedGoal, progress: progressGoal } = useGoal();
  const [editing, setEditing] = useState(false);
  const first = stats.stages[0]?.stage;
  const target = stats.stages.find((summary) => summary.stage.id === progressGoal?.targetStageId)?.stage;
  const lastAuthored = stats.stages.find((summary) => summary.stage.id === progressGoal?.lastAuthoredStageId)?.stage;
  const current = stats.stages[Math.max(0, stats.currentStageIndex)]?.stage;
  const goal = target ? stageLabel(target) : entry.courseLabel;
  const last = target;
  return (
    <section className="card target" aria-labelledby="goal-title">
      <div className="target-top"><h2 id="goal-title">{t('dash.goal')}</h2><span className="flag" aria-hidden="true">⚑</span></div>
      <div className="target-band"><strong className={goal.length > 7 ? 'long' : undefined}>{goal}</strong><span>{entry.languageName} · {entry.courseLabel}</span></div>
      <div className="target-caption">{t('dash.goalCaption')}</div>
      {progressGoal && savedGoal ? (
        <div className="goal-summary">
          <div className="small-row"><span>{t('goal.daysAuthored', { done: progressGoal.completedDays, total: progressGoal.totalDays })}</span></div>
          {progressGoal.targetAuthored ? (
            <p>{progressGoal.estimatedDays > 0 ? t('goal.estimate', { days: progressGoal.estimatedDays, minutes: savedGoal.minutesPerDay }) : t('goal.estimateDone')}</p>
          ) : (
            <p className="goal-note" role="note">
              {lastAuthored ? t('goal.notAuthored', { target: goal, last: stageLabel(lastAuthored) }) : t('goal.notAuthoredNone', { target: goal })}
            </p>
          )}
          {progressGoal.targetAuthored ? null : <p>{t('goal.estimate', { days: progressGoal.estimatedDays, minutes: savedGoal.minutesPerDay })}</p>}
          {editing ? (
            <div className="goal-panel" role="group" aria-label={t('goal.panelTitle')}><GoalEditor idPrefix="card" onDone={() => setEditing(false)} /></div>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>{t('goal.change')}</button>
          )}
        </div>
      ) : null}
      <div className="small-row"><span>{first ? stageLabel(first) : ''}</span><span>{last ? stageLabel(last) : ''}</span></div>
      <div className="bar" role="progressbar" aria-label={t('dash.goalProgress')} aria-valuemin={0} aria-valuemax={stats.totalDays} aria-valuenow={stats.completedDays}>
        <i style={{ width: `${percentOf(stats.completedDays, stats.totalDays)}%` }} />
      </div>
      <div className="small-row"><span>{t('dash.currentStage')}</span><span>{current ? stageLabel(current) : '—'}</span></div>
      <div className="small-row"><span>{t('dash.daysDone')}</span><span>{stats.completedDays}/{stats.totalDays}</span></div>
      <div className="small-row"><span>{t('dash.assessed')}</span><span>{t('dash.notAssessed')}</span></div>
      <div className="divider" />
      <div className="eyebrow small">{t('dash.skills')}</div>
      {stats.skills.map((skill) => (
        <div className="skill" key={skill.skill}>
          <div className="small-row"><span>{skillLabel(entry, skill.skill)}</span><span>{t('dash.skillCount', { done: skill.done, total: skill.total })}</span></div>
          <div className="bar" role="progressbar" aria-label={skillLabel(entry, skill.skill)} aria-valuemin={0} aria-valuemax={skill.total} aria-valuenow={skill.done}>
            <i style={{ width: `${percentOf(skill.done, skill.total)}%` }} />
          </div>
        </div>
      ))}
      <p className="target-caption foot">{t('dash.skillsNote')}</p>
    </section>
  );
}

function ReviewCard() {
  const { entry, progress, today } = useCourse();
  const baseIds = new Set(entry.pack.vocab.map((word) => word.id));
  const { byId } = useCourseWords(Object.keys(progress.vocab).some((id) => !baseIds.has(id)));
  const known = (id: string): boolean => byId.has(id);
  const learned = learnedWords(progress, known).length;
  const due = dueCount(progress, today, known);
  const wrong = new Set(collectErrors(progress, (item) => (item.kind === 'question' ? (entry.outlineQuestionIds ?? entry.index.questions).has(item.ref) : known(item.ref))).map((item) => `${item.kind}:${item.ref}`));
  return (
    <section className="card" aria-labelledby="review-title">
      <div className="card-head"><h2 id="review-title">{t('nav.review')}</h2><span className="muted-icon" aria-hidden="true">↻</span></div>
      <div className="review-empty">
        <div className="round-icon" aria-hidden="true">▣</div>
        <strong>{learned === 0 ? t('dash.reviewNoLearned') : due > 0 ? t('dash.reviewDue', { n: due }) : t('dash.reviewNoneDue')}</strong>
        <p>{learned === 0 ? t('dash.reviewNoLearnedBody') : due > 0 ? t('dash.reviewDueBody') : t('dash.reviewNoneDueBody')}</p>
        {learned > 0 ? <Link className="btn btn-primary" to={paths.section(entry.language, entry.course, 'review')}>{t('dash.reviewStart')}</Link> : null}
        {wrong.size > 0 ? <p><strong>{t('dash.reviewWrong', { n: wrong.size })}</strong><br /><Link className="link" to={paths.section(entry.language, entry.course, 'errors')}>{t('dash.reviewLink')}</Link></p> : null}
      </div>
    </section>
  );
}

function DayStrip({ entry, current }: { readonly entry: CatalogEntry; readonly current: DayState }) {
  const { course, stats } = useCourse();
  const streak = useStreak();
  return (
    <section className="card week-strip" aria-labelledby="strip-title">
      <div>
        <strong id="strip-title"><span aria-hidden="true">✧ </span>{t('dash.stripTitle')}</strong>
        <p>{t('dash.stripBody', { done: stats.completedDays, total: stats.totalDays })}{streak.current > 0 ? ` · ${t('stats.streakDays', { n: streak.current })}` : ''}</p>
      </div>
      <nav aria-label={t('today.days')}>
        <ul className="week-days">
          {course.days.map((item) => {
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
    </section>
  );
}

/** Tổng quan: greeting, hero, stats, today's quests, goal and review on the right, day strip below. */
export function TodayPage({ dayId }: { readonly dayId?: string | undefined }) {
  const { entry, course, stats } = useCourse();
  const { profile } = useProfile();
  const state = dayId ? course.days.find((day) => day.day.id === dayId) : course.current;
  if (course.days.length === 0) return <p>{t('today.noDays')}</p>;
  if (!state) return <Notice tone="warn">{t('common.notFound')}</Notice>;
  const fresh = stats.completedDays === 0 && stats.earnedXp === 0;
  return (
    <div className="dashboard">
      <div className="heading">
        <div>
          <div className="eyebrow">{entry.languageName} · {entry.courseLabel}</div>
          <h1>{course.complete ? t('dash.greetingDone', { name: profile.displayName }) : t(fresh ? 'dash.greetingNew' : 'dash.greeting', { name: profile.displayName })}</h1>
          <p className="sub">{t('dash.subtitle')}</p>
        </div>
      </div>
      <p><Link className="btn btn-ghost" to={paths.section(entry.language,entry.course,'placement')}>{t('placement.link')}</Link></p>
      <div className="layout">
        <div className="stack">
          <Hero entry={entry} state={state} />
          <StatCards />
          <TodayCard entry={entry} state={state} />
          <DayStrip entry={entry} current={state} />
        </div>
        <aside className="stack right-rail" aria-label={t('dash.rail')}>
          <GoalCard />
          <ReviewCard />
          <section className="quote"><strong>{t('dash.quote')}</strong><p>{t('dash.quoteBody1')}<br />{t('dash.quoteBody2')}</p></section>
        </aside>
      </div>
    </div>
  );
}
