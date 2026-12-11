import type { DayState } from '@solo/core';
import { resolveThreshold } from '@solo/core';
import type { CatalogEntry } from '../catalog.tsx';
import { t, tDynamic } from '../i18n/t.ts';
import { ReviewList } from './ReviewList.tsx';
import { questTitle } from './helpers.ts';

/** The four states after the Daily Test (docs/product-notes.md), plus a day that is still closed. Green: done. Orange: needs review. */
export function PhaseBanner({ entry, state }: { readonly entry: CatalogEntry; readonly state: DayState }) {
  const record = state.test?.record;
  const threshold = Math.round(resolveThreshold(state.test?.test.passRatio) * 100);
  const nextQuest = state.mainQuests.find((item) => item.status !== 'done');
  const params = {
    title: nextQuest ? questTitle(nextQuest.quest) : '',
    correct: record?.lastCorrect ?? 0,
    total: record?.lastTotal ?? 0,
    percent: record && record.lastTotal > 0 ? Math.round((record.lastCorrect / record.lastTotal) * 100) : 0,
    threshold,
  };
  const tone = state.phase === 'complete' ? 'done' : state.phase === 'test-failed' ? 'review' : 'neutral';
  const label = state.phase === 'complete' ? t('phase.labelDone') : state.phase === 'test-failed' ? t('phase.labelReview') : t('phase.label');
  return (
    <section className={`day-status phase-${tone}${tone === 'done' ? ' ready' : tone === 'review' ? ' review' : ''}`} data-phase={state.phase}>
      <span className="day-status-label">{label}</span>
      <h3>{tDynamic(`phase.${state.phase}.title`)}</h3>
      <p>{record?.lastExamScore?t('exam.savedPoints',{points: record.lastExamScore.points, maxPoints: record.lastExamScore.maxPoints, requiredPoints: record.lastExamScore.requiredPoints}):tDynamic(`phase.${state.phase}.body`, params)}</p>
      {state.phase === 'test-failed' && record ? <ReviewList entry={entry} questionIds={record.wrongQuestionIds} /> : null}
    </section>
  );
}
