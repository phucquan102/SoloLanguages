import { useMemo, useState } from 'react';
import { collectErrors, own, questionErrorKey, resolveText, wordErrorKey, MIN_POOL } from '@solo/core';
import type { ErrorEntry } from '@solo/core';
import { Inline } from '../components/Inline.tsx';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { correctAnswerText } from '../components/helpers.ts';
import { UI_LOCALE } from '../config.ts';
import { t, tDynamic } from '../i18n/t.ts';
import { ReviewRunner } from '../review/ReviewRunner.tsx';
import { WordDetail } from '../review/ItemView.tsx';
import { useReviewData } from '../review/words.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';

/** Sổ lỗi: wrong answers from lessons, Daily Tests and review quizzes, grouped by word or question. */
export function ErrorsPage() {
  const { entry } = useCourse();
  return <SpeechProvider speech={entry.speech}><ErrorsContent /></SpeechProvider>;
}

function ErrorsContent() {
  const { entry, progress, dispatch, sync } = useCourse();
  const data = useReviewData();
  const [practice, setPractice] = useState<readonly string[] | undefined>(undefined);
  const errors = useMemo(() => collectErrors(progress, (item) => (item.kind === 'word' ? data.byId.has(item.ref) : entry.index.questions.has(item.ref))), [progress, data.byId, entry.index]);
  const wordErrors = errors.filter((item) => item.kind === 'word');
  const questionErrors = errors.filter((item) => item.kind === 'question');

  // Words to practise: words missed in reviews, and words tied to missed questions, if they are still "Đang ôn".
  const reviewing = new Set(data.reviewing.map((word) => word.id));
  const targets = [...new Set(errors.flatMap((item) => (item.kind === 'word' ? [item.ref] : entry.index.questions.get(item.ref)?.vocabIds ?? [])))].filter((id) => reviewing.has(id));
  const canPractice = targets.length > 0 && data.pool.length >= MIN_POOL;

  if (practice) {
    return (
      <div>
        <PageHeading title={t('errors2.title')} subtitle={t('errors2.subtitle')} />
        <section className="card quiz-card">
          <ReviewRunner mode="mixed" targetIds={practice} onExit={() => setPractice(undefined)} exitLabel={t('errors2.back')} />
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
      <PageHeading title={t('errors2.title')} subtitle={t('errors2.subtitle')} />
      {errors.length === 0 ? (
        <section className="card empty"><h3>{t('errors.empty')}</h3><p>{t('errors2.emptyBody')}</p></section>
      ) : (
        <>
          <section className="card errors-top">
            <div className="actions">
              <button type="button" className="btn btn-primary btn-lg" disabled={!canPractice} onClick={() => setPractice(targets)}>{t('errors2.practice')}</button>
            </div>
            {!canPractice ? <Notice tone="warn">{t('errors2.practiceNone')}</Notice> : null}
          </section>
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
                  const question = entry.index.questions.get(item.ref)!;
                  const related = (question.vocabIds ?? []).flatMap((id) => data.byId.get(id) ?? []);
                  return (
                    <li key={`q:${item.ref}`}>
                      <p className="prompt"><Inline text={resolveText(question.prompt, UI_LOCALE)} /></p>
                      <p><span className="label">{t('errors2.correct')}</span> <span lang={entry.bcp47}>{correctAnswerText(question)}</span></p>
                      {question.explanations ? <p className="muted"><Inline text={resolveText(question.explanations, UI_LOCALE)} /></p> : null}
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
