import { useEffect, useState } from 'react';
import { DEFAULT_SIZE, MIN_POOL } from '@solo/core';
import type { PoolEntry, QuizMode } from '@solo/core';
import type { CourseIndex } from '@solo/core';
import { loadAppCatalog } from '../catalog.tsx';
import { NavIcon } from '../components/NavIcon.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { WritingPractice } from '../components/WritingPractice.tsx';
import { t } from '../i18n/t.ts';
import { ReviewRunner } from '../review/ReviewRunner.tsx';
import { FlashcardSession } from '../review/FlashcardSession.tsx';
import { useFlashcardDeck } from '../review/flashcard-draft.ts';
import { reviewMistakes, useReviewData } from '../review/words.ts';
import type { ReviewData } from '../review/words.ts';
import { Link, paths } from '../router.tsx';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';
import { ErrorsContent } from './ErrorsPage.tsx';

export function ReviewPage() {
  const { entry } = useCourse();
  return <SpeechProvider speech={entry.speech} recordedOnly={entry.language === 'ko'}><ReviewContent /></SpeechProvider>;
}

function ReviewContent() {
  const { entry, progress } = useCourse();
  const data = useReviewData();
  const speech = useSpeech();
  const deck = useFlashcardDeck('review', data.vocabById);
  const [session, setSession] = useState<{ readonly mode: QuizMode | 'writing'; readonly ids: readonly string[]; readonly daily: boolean }>();
  const [errorsOpen, setErrorsOpen] = useState(false);
  const mistakes = reviewMistakes(progress, data, entry.index, entry.outlineQuestionIds);
  const needsQuestions = mistakes.errors.some((item) => item.kind === 'question' && !entry.index.questions.has(item.ref));
  const href = (target: 'vocabulary' | 'practice') => paths.section(entry.language, entry.course, target);
  const due = data.pending.slice(0, DEFAULT_SIZE).map(({ id }) => id);
  const audible = due.filter((id) => speech.canSpeak(data.byId.get(id)?.text ?? ''));
  const total = data.pending.length + data.reviewedToday;
  const start = (mode: QuizMode | 'writing', ids = due, daily = true) => setSession({ mode, ids, daily });

  return <div className="learning-page">
    <PageHeading title={t('review.title')} subtitle={t('review.subtitle')} />
    {session ? <section className="card learning-session">
      {session.mode === 'writing'
        ? <WritingPractice words={session.ids.flatMap((id) => data.byId.get(id) ?? [])} onClose={() => setSession(undefined)} />
        : <ReviewRunner data={data} mode={session.mode} targetIds={session.ids} daily={session.daily} onExit={() => setSession(undefined)} exitLabel={t('rv.backToReview')} />}
    </section> : <>
      <dl className="learning-stat-grid">
        <div><NavIcon name="clock" /><dt>{t('learning.dueToday')}</dt><dd>{data.pending.length}</dd></div>
        <div><NavIcon name="review" /><dt>{t('learning.inReview')}</dt><dd>{data.reviewing.length}</dd></div>
        <div><NavIcon name="vocabulary" /><dt>{t('learning.learned')}</dt><dd>{data.learned.length}</dd></div>
      </dl>
      <div className="learning-review-body">
        <div className="learning-review-column">
          <section className="card learning-daily" aria-labelledby="rv-start-title">
            <div><h2 id="rv-start-title">{due.length ? t('rv.due', { n: data.pending.length }) : t(data.learned.length ? 'learning.dailyDone' : 'rv.noneLearned')}</h2>
              <p className="muted">{t(due.length ? 'learning.smartHint' : data.learned.length ? 'learning.dailyDoneHint' : 'rv.noneLearnedBody')}</p>
              {total ? <div className="learning-session-progress"><p>{t('learning.dailyProgress', { done: data.reviewedToday, total })}</p>
                <progress max={total} value={data.reviewedToday} aria-label={t('learning.dueToday')} /></div> : null}
              {due.length ? <p className="muted">{t('learning.estimate', { n: Math.ceil(due.length / 3) })}</p> : null}
            </div>
            <div className="actions">
              {due.length ? <button type="button" className="btn btn-primary" onClick={() => start('mixed')}>{t('learning.startReview')}</button>
                : <Link className="btn btn-primary" to={href('vocabulary')}>{t('learning.exploreWords')}</Link>}
              {deck.resumable ? <button type="button" className="btn btn-ghost" onClick={deck.resume}>{t('flashcards.resume')}</button> : null}
            </div>
          </section>
          {data.bankStatus === 'loading' ? <p className="muted" role="status">{t('vocab.loadingBank')}</p> : null}
          {due.length || data.learned.length ? <details className="learning-accordion">
            <summary>{t('learning.customize')}</summary>
            <div className="actions">
              <button type="button" className="btn btn-ghost" disabled={!due.length} onClick={() => start('meaning')}>{t('rv.mode.meaning')}</button>
              <button type="button" className="btn btn-ghost" disabled={!due.length} onClick={() => start('typed')}>{t('rv.mode.typed')}</button>
              <button type="button" className="btn btn-ghost" disabled={!audible.length} onClick={() => start('listen', audible)}>{t('rv.mode.listen')}</button>
              <button type="button" className="btn btn-ghost" disabled={!data.learned.length} onClick={() => start('writing', data.learned.map(({ id }) => id), false)}>{t('writing.open')}</button>
              <button type="button" className="btn btn-ghost" disabled={!due.length}
                onClick={() => deck.start(due.flatMap((id) => data.vocabById.get(id) ?? []))}>{t('flashcards.start')}</button>
              <Link className="btn btn-link" to={href('practice')}>{t('nav.practice')}</Link>
            </div>
          </details> : null}
        </div>
        <div className="learning-review-column">
          <section className="card learning-mistakes" aria-labelledby="learning-errors-title">
            <h2 id="learning-errors-title">{t('errors2.title')}</h2>
            <p className="muted">{mistakes.errors.length ? t('learning.errorCount', { n: mistakes.errors.length }) : t('errors.empty')}</p>
            {mistakes.targets.length > 0 && data.pool.length >= MIN_POOL ? <button type="button" className="btn btn-ghost"
              onClick={() => start('mixed', mistakes.targets, false)}>{t('errors2.practice')}</button> : null}
            {mistakes.errors.length > 0 ? <details className="learning-accordion" open={errorsOpen} onToggle={(event) => setErrorsOpen(event.currentTarget.open)}>
              <summary>{t('learning.seeMistakes')}</summary>
              {errorsOpen ? needsQuestions ? <FullErrors data={data} /> : <ErrorsContent data={data} embedded /> : null}
            </details> : null}
          </section>
          {data.learned.length > 0 ? <WordLists data={data} /> : null}
        </div>
      </div>
    </>}
    {deck.draft ? <FlashcardSession words={data.vocabById} draft={deck.draft} onSave={deck.save} onClose={deck.close} onFinish={deck.finish} scheduled /> : null}
  </div>;
}

function FullErrors({ data }: { readonly data: ReviewData }) {
  const { entry } = useCourse();
  const [index, setIndex] = useState<CourseIndex>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void loadAppCatalog(entry.language, 'full').then((catalog) => {
      if (!active) return;
      const complete = catalog.entries.find(({ language, course }) => language === entry.language && course === entry.course);
      if (complete) setIndex(complete.index); else setFailed(true);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [entry]);
  if (failed) return <Link className="btn btn-link" to={paths.section(entry.language, entry.course, 'errors')}>{t('errors2.title')}</Link>;
  return index ? <ErrorsContent data={data} index={index} embedded /> : <p role="status">{t('common.loading')}</p>;
}

function WordRow({ word, entry, paused, lang }: { readonly word: ReviewData['words'][number]; readonly entry: PoolEntry; readonly paused: boolean; readonly lang: string }) {
  const { dispatch, today, sync } = useCourse();
  return (
    <li className="word-row">
      <div>
        <b lang={lang}>{word.text}</b>{word.reading ? <span className="muted"> · {word.reading}</span> : null}
        <small>{word.meaning}{paused ? '' : ` · ${t('rv.box', { n: entry.box })} · ${entry.due <= today ? t('rv.dueToday') : t('rv.dueOn', { date: entry.due })}`}</small>
      </div>
      <button
        type="button" className="btn btn-ghost" disabled={Boolean(sync?.busy || sync?.error)} aria-label={`${paused ? t('rv.resume') : t('rv.pause')}: ${word.text}`}
        onClick={() => dispatch({ type: 'vocab-state', vocabId: entry.id, state: paused ? 'reviewing' : 'paused' })}
      >{paused ? t('rv.resume') : t('rv.pause')}</button>
    </li>
  );
}

function WordLists({ data }: { readonly data: ReviewData }) {
  const { entry } = useCourse();
  const [limit, setLimit] = useState(25);
  return <details className="learning-accordion">
    <summary>{t('learning.manageWords')}</summary>
    {[{ words: data.reviewing, paused: false }, { words: data.paused, paused: true }].map(({ words, paused }) => words.length ? (
      <details key={String(paused)} className="learning-accordion">
        <summary>{t(paused ? 'rv.pausedTitle' : 'rv.activeTitle', { n: words.length })}{paused ? ` (${words.length})` : ''}</summary>
        <ul className="word-rows">{words.slice(0, limit).map((item) => <WordRow key={item.id} word={data.byId.get(item.id)!} entry={item} paused={paused} lang={entry.bcp47} />)}</ul>
        {words.length > limit ? <button type="button" className="btn btn-link" onClick={() => setLimit(limit + 25)}>{t('vocab.more')}</button> : null}
      </details>
    ) : null)}
  </details>;
}
