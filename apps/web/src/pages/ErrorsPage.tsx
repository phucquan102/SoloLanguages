import { useMemo, useState } from 'react';
import { gradeOutcome, own, questionErrorKey, resolveText, wordErrorKey, MIN_POOL } from '@solo/core';
import type { CourseIndex, ErrorEntry, GradeOutcome } from '@solo/core';
import type { Question } from '@solo/content-schema';
import { Inline } from '../components/Inline.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { QuestionView } from '../components/QuestionView.tsx';
import { correctAnswerText } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t, tDynamic } from '../i18n/t.ts';
import { ReviewRunner } from '../review/ReviewRunner.tsx';
import { WordDetail } from '../review/ItemView.tsx';
import { reviewMistakes, useReviewData } from '../review/words.ts';
import type { ReviewData } from '../review/words.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';

/** Sổ lỗi: wrong answers from lessons, Daily Tests and review quizzes, grouped by word or question. */
export function ErrorsPage() {
  const { entry } = useCourse();
  const data = useReviewData();
  return <SpeechProvider speech={entry.speech}><ErrorsContent data={data} /></SpeechProvider>;
}

function RetryQuestion({ question }: { readonly question: Question }) {
  const { entry } = useCourse();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<GradeOutcome>();
  if (!open) return <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>{t('learning.retryQuestion')}</button>;
  return <>
    <QuestionView question={question} lang={entry.bcp47} listening={question.category === 'listening'} seed="saved-error"
      locked={Boolean(answer)} submitLabel={t('lesson.check')} onSubmit={(input) => setAnswer(gradeOutcome(entry.grader, question, input))}>
      {answer ? <Notice tone={answer.correct ? 'info' : 'warn'}>{t(answer.correct ? 'lesson.correct' : 'lesson.wrong')}
        {question.explanations ? <p><Inline text={resolveText(question.explanations, UI_LOCALE)} /></p> : null}
      </Notice> : null}
    </QuestionView>
    <button type="button" className="btn btn-link" onClick={() => { setOpen(false); setAnswer(undefined); }}>{t('rv.exit')}</button>
  </>;
}

export function ErrorsContent({ data, index, embedded = false }: {
  readonly data: ReviewData; readonly index?: CourseIndex; readonly embedded?: boolean;
}) {
  const { entry, progress, dispatch, sync } = useCourse();
  const questionIndex = index ?? entry.index;
  const [practice, setPractice] = useState<readonly string[] | undefined>(undefined);
  const { errors, targets } = useMemo(() => reviewMistakes(progress, data, questionIndex), [progress, data, questionIndex]);
  const wordErrors = errors.filter((item) => item.kind === 'word');
  const questionErrors = errors.filter((item) => item.kind === 'question');

  // Words to practise: words missed in reviews, and words tied to missed questions, if they are still "Đang ôn".
  const canPractice = targets.length > 0 && data.pool.length >= MIN_POOL;

  if (practice) {
    return (
      <div>
        {!embedded ? <PageHeading title={t('errors2.title')} subtitle={t('errors2.subtitle')} /> : null}
        <section className="card quiz-card">
          <ReviewRunner data={data} mode="mixed" targetIds={practice} onExit={() => setPractice(undefined)} exitLabel={t('errors2.back')} />
        </section>
      </div>
    );
  }

  const dismiss = (item: ErrorEntry) => {
    const key = item.kind === 'question' ? questionErrorKey(item.ref) : wordErrorKey(item.ref);
    dispatch({ type: 'error-dismiss', key });
  };
  const dismissButton = (item: ErrorEntry) => (own(progress.errors, item.kind === 'question' ? questionErrorKey(item.ref) : wordErrorKey(item.ref))
    ? <button type="button" className="btn btn-link" disabled={Boolean(sync?.busy || sync?.error)} onClick={() => dismiss(item)}>{t('errors2.dismiss')}</button> : null);
  const meta = (item: ErrorEntry) => `${t('errors2.times', { n: item.count })} · ${item.sources.map((source) => tDynamic(`errors2.from.${source}`)).join(', ')}`;

  return (
    <div>
      {!embedded ? <PageHeading title={t('errors2.title')} subtitle={t('errors2.subtitle')} /> : null}
      {errors.length === 0 ? (
        <section className="card empty"><h3>{t('errors.empty')}</h3><p>{t('errors2.emptyBody')}</p></section>
      ) : (
        <>
          {!embedded ? <section className="card errors-top">
            <div className="actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={!canPractice} onClick={() => setPractice(targets)}>{t('errors2.practice')}</button>
            </div>
            {!canPractice ? <Notice tone="warn">{t('errors2.practiceNone')}</Notice> : null}
          </section> : null}
          {wordErrors.length > 0 ? (
            <section className="card" aria-label={t('errors2.words')}>
              <div className="card-head"><h2>{t('errors2.words')}</h2><span className="tag">{wordErrors.length}</span></div>
              <ul className="error-list">
                {wordErrors.map((item) => (
                  <li key={`w:${item.ref}`}>
                    <WordDetail word={data.byId.get(item.ref)!} lang={entry.bcp47} />
                    <p className="muted">{meta(item)}</p>
                    {dismissButton(item)}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {questionErrors.length > 0 ? (
            <section className="card" aria-label={t('errors2.questions')}>
              <div className="card-head"><h2>{t('errors2.questions')}</h2><span className="tag">{questionErrors.length}</span></div>
              <ul className="error-list">
                {questionErrors.map((item) => {
                  const question = questionIndex.questions.get(item.ref)!;
                  const related = (question.vocabIds ?? []).flatMap((id) => data.byId.get(id) ?? []);
                  return (
                    <li key={`q:${item.ref}`}>
                      <p className="prompt"><Inline text={resolveText(question.prompt, UI_LOCALE)} /></p>
                      <RetryQuestion question={question} />
                      <details><summary>{t('overview.checkYourself')}</summary>
                        <p><span className="label">{t('errors2.correct')}</span> <span lang={entry.bcp47}>{correctAnswerText(question)}</span></p>
                        {question.explanations ? <p className="muted"><Inline text={resolveText(question.explanations, UI_LOCALE)} /></p> : null}
                      </details>
                      {related.length > 0 ? <p className="muted">{t('errors2.relatedWords')}: {related.map((word) => `${word.text} (${word.meaning})`).join(', ')}</p> : null}
                      <p className="muted">{meta(item)}</p>
                      {dismissButton(item)}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
