import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { computeGoalProgress, GOAL_MINUTES_OPTIONS, resolveGoal } from '@solo/core';
import type { CourseGoal, GoalProgress } from '@solo/core';
import { t } from '../i18n/t.ts';
import { useCourse, useProfile } from '../state.tsx';
import { stageLabel } from './helpers.ts';

/** The learner's goal for the open course (saved or default) and how far it is, from data only. */
export function useGoal(): { readonly goal: CourseGoal | undefined; readonly progress: GoalProgress | undefined } {
  const { entry, course } = useCourse();
  const { profile } = useProfile();
  const scope = { language: entry.language, course: entry.course };
  const goal = resolveGoal(profile, scope, entry.index.stages.map((stage) => stage.id));
  return { goal, progress: goal ? computeGoalProgress(entry.index, course, goal.targetStageId, goal.minutesPerDay) : undefined };
}

/** Select of the course's stages (in order) and minutes per day; saving writes the profile. */
export function GoalEditor({ onDone, idPrefix }: { readonly onDone?: () => void; readonly idPrefix: string }) {
  const { entry } = useCourse();
  const { dispatch, busy } = useProfile();
  const { goal } = useGoal();
  const [stageId, setStageId] = useState(goal?.targetStageId ?? '');
  const [minutes, setMinutes] = useState(goal?.minutesPerDay ?? GOAL_MINUTES_OPTIONS[0]!);
  const [saved, setSaved] = useState(false);
  const uid = useId();
  if (!goal) return null;
  const save = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: 'set-goal', course: { language: entry.language, course: entry.course }, goal: { targetStageId: stageId, minutesPerDay: minutes } }, () => { setSaved(true); onDone?.(); });
  };
  const stageField = `${idPrefix}-stage${uid}`;
  const minutesField = `${idPrefix}-minutes${uid}`;
  return (
    <form className="goal-editor" onSubmit={save}>
      <div className="goal-field">
        <label htmlFor={stageField}>{t('goal.targetLabel')}</label>
        <select id={stageField} className="text-input" value={stageId} onChange={(event) => { setStageId(event.target.value); setSaved(false); }}>
          {entry.index.stages.map((stage) => <option key={stage.id} value={stage.id}>{stageLabel(stage)}</option>)}
        </select>
      </div>
      <div className="goal-field">
        <label htmlFor={minutesField}>{t('goal.minutesLabel')}</label>
        <select id={minutesField} className="text-input" value={minutes} onChange={(event) => { setMinutes(Number(event.target.value)); setSaved(false); }}>
          {GOAL_MINUTES_OPTIONS.map((value) => <option key={value} value={value}>{t('goal.minutesOption', { minutes: value })}</option>)}
        </select>
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{t('goal.save')}</button>
        {onDone ? <button type="button" className="btn btn-ghost" onClick={onDone}>{t('goal.cancel')}</button> : null}
      </div>
      {saved && !onDone ? <p className="form-msg ok" role="status">{t('goal.saved')}</p> : null}
    </form>
  );
}
