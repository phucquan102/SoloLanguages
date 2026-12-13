import { useState } from 'react';
import type { FormEvent } from 'react';
import { goalKey, goalStages, GOAL_MINUTES_OPTIONS, resolveGoal } from '@solo/core';
import { t } from '../i18n/t.ts';
import { Link, paths } from '../router.tsx';
import { useCourse, useProfile } from '../state.tsx';
import { Select } from './Select.tsx';
import { stageLabel } from './helpers.ts';

export function useGoal() {
  const { entry } = useCourse();
  const { profile } = useProfile();
  const scope = { language: entry.language, course: entry.course };
  const stages = goalStages(entry.index);
  const goal = resolveGoal(profile, scope, stages.map((stage) => stage.id));
  const saved = profile.goals?.[goalKey(scope)];
  return { goal, stages, usingFallback: Boolean(saved && goal && saved.targetStageId !== goal.targetStageId) };
}

export function GoalEditor({ onDone }: { readonly onDone?: () => void }) {
  const { entry } = useCourse();
  const { dispatch, busy } = useProfile();
  const { goal, stages, usingFallback } = useGoal();
  const [stageId, setStageId] = useState(goal?.targetStageId ?? '');
  const [minutes, setMinutes] = useState(goal?.minutesPerDay ?? GOAL_MINUTES_OPTIONS[0]!);
  const [saved, setSaved] = useState(false);
  if (!goal) return null;
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!stages.some((stage) => stage.id === stageId)) return;
    dispatch({ type: 'set-goal', course: { language: entry.language, course: entry.course }, goal: { targetStageId: stageId, minutesPerDay: minutes } }, () => { setSaved(true); onDone?.(); });
  };
  return (
    <form className="goal-editor" onSubmit={save}>
      <div className="goal-field">
        <Select label={t('goal.targetLabel')} value={stageId} disabled={busy}
          items={stages.map((stage) => ({ value: stage.id, label: stageLabel(stage) }))}
          onChange={(value) => { setStageId(value); setSaved(false); }} />
        {usingFallback && !onDone ? <p className="goal-note">{t('goal.fallback')}</p> : null}
        {stages.length < entry.index.stages.length ? <Link className="link" to={paths.section(entry.language, entry.course, 'roadmap')}>{t('goal.viewRoadmap')}</Link> : null}
      </div>
      <div className="goal-field">
        <Select label={t('goal.minutesLabel')} value={String(minutes)} disabled={busy}
          items={GOAL_MINUTES_OPTIONS.map((value) => ({ value: String(value), label: t('goal.minutesOption', { minutes: value }) }))}
          onChange={(value) => { setMinutes(Number(value)); setSaved(false); }} />
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{t('goal.save')}</button>
        {onDone ? <button type="button" className="btn btn-ghost" onClick={onDone}>{t('goal.cancel')}</button> : null}
      </div>
      {saved && !onDone ? <p className="form-msg ok" role="status">{t('goal.saved')}</p> : null}
    </form>
  );
}
