import { useState } from 'react';
import { isAiDraft, percentOf, resolveText } from '@solo/core';
import type { DayState, StageSummary, UnitGroup } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { DraftBadge } from '../components/DraftBadge.tsx';
import { NavIcon } from '../components/NavIcon.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { nextAction } from '../components/SystemBox.tsx';
import { dayTopic, stageLabel, unitTitle } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t, tDynamic } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { useCourse } from '../state.tsx';
import './roadmap-page.css';

function stageStatus(summary: StageSummary) {
  return summary.stage.availability === 'preview' ? t('roadmap.preview') : t(`roadmap.status.${summary.status}`);
}

function stageProgress(summary: StageSummary) {
  return summary.completedDays > 0 ? t('roadmap.stageMeta', { done: summary.completedDays, total: summary.days.length })
    : t('roadmap.sessions', { n: summary.days.length });
}

function RoadmapDay({ entry, state, isCurrent }: { readonly entry: CatalogEntry; readonly state: DayState; readonly isCurrent: boolean }) {
  const number = t('today.day', { n: state.day.day });
  const title = dayTopic(state);
  const tone = state.phase === 'complete' ? 'passed' : state.phase === 'test-failed' ? 'failed' : state.phase === 'locked' ? 'locked' : 'available';
  const status = state.bypassed ? t('roadmap.earlierSession') : tDynamic(`roadmap.phase.${state.phase}`);
  const row = <>
    <span className="roadmap-day-copy"><span>{number}</span>{title ? <strong>{title}</strong> : null}</span>
    <span className="badge roadmap-day-status" data-tone={tone}>{status}</span>
    {state.unlocked ? <span className="roadmap-day-arrow"><NavIcon name="chevron" /></span> : null}
  </>;
  return <li className="roadmap-day" data-current={isCurrent || undefined}>
    {state.unlocked
      ? <Link to={paths.day(entry.language, entry.course, state.day.id)} aria-label={[number, title, status].filter(Boolean).join(' · ')}
          aria-current={isCurrent ? 'step' : undefined}>{row}</Link>
      : <div className="roadmap-day-locked">{row}</div>}
  </li>;
}

function RoadmapUnit({ entry, unit, currentDayId, open }: {
  readonly entry: CatalogEntry; readonly unit: UnitGroup; readonly currentDayId: string | undefined; readonly open: boolean;
}) {
  const record = entry.index.units.get(unit.unitId);
  const done = unit.days.filter((state) => state.phase === 'complete').length;
  return <details className="roadmap-unit" open={open}>
    <summary>
      <span className="roadmap-unit-icon"><NavIcon name="vocabulary" /></span>
      <span className="roadmap-unit-copy">
        <strong>{unitTitle(record, t('roadmap.unitFallback'))}</strong>
        <span>{done > 0 ? t('roadmap.stageMeta', { done, total: unit.days.length }) : t('roadmap.sessions', { n: unit.days.length })}</span>
      </span>
      <span className="roadmap-unit-chevron"><NavIcon name="chevron" /></span>
    </summary>
    <ul className="roadmap-days">
      {unit.days.map((state) => <RoadmapDay key={state.day.id} entry={entry} state={state} isCurrent={state.day.id === currentDayId} />)}
    </ul>
    {record && record.canDo.length > 0 ? <div className="roadmap-outcomes">
      <strong>{t('roadmap.outcomes')}{isAiDraft(record) ? <DraftBadge /> : null}</strong>
      <ul>{record.canDo.map((item, index) => <li key={index}>{resolveText(item, UI_LOCALE)}</li>)}</ul>
    </div> : isAiDraft(record) ? <div className="roadmap-outcomes"><DraftBadge /></div> : null}
  </details>;
}

export default function RoadmapPage() {
  const { entry, course, stats } = useCourse();
  const [selected, setSelected] = useState<string>();
  const available = stats.stages.filter((summary) => summary.days.length > 0);
  const upcoming = stats.stages.filter((summary) => summary.days.length === 0);
  const current = course.current;
  const currentStage = stats.stages[stats.currentStageIndex]?.stage;
  const active = available.find((summary) => summary.stage.id === (selected ?? current?.day.stageId)) ?? available[0];
  const currentInStage = current?.day.stageId === active?.stage.id ? current : undefined;
  const unitToOpen = currentInStage?.day.unitId ?? active?.units[0]?.unitId;
  const next = current && !course.complete ? nextAction(entry, current) : undefined;
  const examTitle = current?.next.kind === 'daily-test' ? resolveText(current.test?.test.exam?.title, UI_LOCALE) : '';
  const placement = paths.section(entry.language, entry.course, 'placement');

  return <div className="course-roadmap">
    <PageHeading title={t('roadmap.title')} subtitle={t('roadmap.subtitle')} />

    {next?.cta && current ? <section className="roadmap-resume" aria-labelledby="roadmap-resume-title">
      <span className="roadmap-resume-icon"><NavIcon name="roadmap" /></span>
      <div>
        <p>{t('roadmap.nextStep')} · {currentStage ? `${stageLabel(currentStage)} · ` : ''}{t('today.day', { n: current.day.day })}</p>
        <h2 id="roadmap-resume-title">{examTitle || next.title}</h2>
      </div>
      <Link className="btn" to={next.cta.to} prefetch>{current.next.kind === 'quest' ? t('roadmap.openLesson') : next.cta.label}<NavIcon name="arrow" /></Link>
    </section> : null}

    {active ? <>
      <div className="roadmap-picker-heading">
        <h2 id="roadmap-picker-label">{t('roadmap.pickStage')}</h2>
        <Link className="link" to={paths.section(entry.language, entry.course, 'skills')}>{t('nav.skills')}</Link>
        <Link className="link" to={placement}>{t('placement.onboarding')}</Link>
      </div>
      <div className="roadmap-picker" role="group" aria-labelledby="roadmap-picker-label">
        {available.map((summary) => <button
          key={summary.stage.id} type="button" aria-pressed={summary === active} aria-controls="roadmap-stage"
          onClick={() => setSelected(summary.stage.id)}>
          <span className="roadmap-stage-state" data-status={summary.stage.availability === 'preview' ? 'preview' : summary.status}>{stageStatus(summary)}</span>
          <strong>{stageLabel(summary.stage)}</strong>
          <span className="roadmap-stage-count">{stageProgress(summary)}</span>
        </button>)}
      </div>

      <section id="roadmap-stage" className="card roadmap-stage" aria-labelledby="roadmap-stage-title" key={active.stage.id}>
        <header>
          <div>
            <h2 id="roadmap-stage-title">{stageLabel(active.stage)}</h2>
            <p>{t('roadmap.stageOutline', { units: active.units.length, days: active.days.length })}</p>
          </div>
          <span className="tag">{stageStatus(active)}</span>
        </header>
        {active.completedDays > 0 ? <div className="roadmap-progress">
          <span>{stageProgress(active)}</span>
          <div className="bar" role="progressbar" aria-label={t('roadmap.progress')} aria-valuemin={0}
            aria-valuemax={active.days.length} aria-valuenow={active.completedDays}>
            <i style={{ width: `${percentOf(active.completedDays, active.days.length)}%` }} />
          </div>
        </div> : null}
        {active.status === 'locked' ? <p className="roadmap-stage-note">{t('roadmap.lockedStage')}</p> : null}
        <div className="roadmap-units">
          {active.units.map((unit) => <RoadmapUnit key={unit.unitId} entry={entry} unit={unit}
            currentDayId={current?.day.id} open={unit.unitId === unitToOpen} />)}
        </div>
      </section>
    </> : <p className="muted">{t('today.noDays')}</p>}

    {upcoming.length > 0 ? <section className="roadmap-upcoming" aria-labelledby="roadmap-upcoming-title">
      <h2 id="roadmap-upcoming-title">{t('roadmap.upcoming')}</h2>
      <ul>{upcoming.map(({ stage }) => <li className="tag" key={stage.id}>{stageLabel(stage)}</li>)}</ul>
    </section> : null}
  </div>;
}
