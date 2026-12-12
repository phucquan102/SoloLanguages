import { useState } from 'react';
import { selectReviewIds, DEFAULT_SIZE, MIN_POOL } from '@solo/core';
import type { PoolEntry, QuizMode } from '@solo/core';
import { Notice } from '../components/Notice.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { SpeechNotice } from '../components/SpeakButton.tsx';
import { t, tDynamic } from '../i18n/t.ts';
import { ReviewRunner } from '../review/ReviewRunner.tsx';
import { useReviewData } from '../review/words.ts';
import type { ReviewData } from '../review/words.ts';
import { SpeechProvider, useSpeech } from '../speech/SpeechProvider.tsx';
import { useCourse } from '../state.tsx';
import { WritingPractice } from '../components/WritingPractice.tsx';

const MODES = ['mixed', 'meaning', 'typed', 'listen', 'writing'] as const;
type ReviewMode = typeof MODES[number];

/** Ôn tập thông minh. `initialMode` lets the "Luyện nghe" shortcut open the same page in listening mode. */
export function ReviewPage({ initialMode = 'mixed' }: { readonly initialMode?: QuizMode }) {
  const { entry } = useCourse();
  return (
    <SpeechProvider speech={entry.speech}>
      <ReviewContent initialMode={initialMode} />
    </SpeechProvider>
  );
}

function ReviewContent({ initialMode }: { readonly initialMode: QuizMode }) {
  const { progress, today, server } = useCourse();
  const data = useReviewData();
  const speech = useSpeech();
  const [mode, setMode] = useState<ReviewMode>(server && initialMode === 'mixed' ? 'typed' : initialMode);
  const [session, setSession] = useState<{ readonly mode: ReviewMode; readonly ids: readonly string[] } | undefined>(undefined);
  const listenIds = mode === 'listen' ? new Set(data.pool.filter((word) => speech.canSpeak(word.text)).map((word) => word.id)) : undefined;
  const canListen = !listenIds || listenIds.size > 0;
  const dueCount = listenIds?.size ? data.due.filter(({ id }) => listenIds.has(id)).length : data.due.length;
  const enough = mode === 'writing' ? data.learned.length > 0 : mode === 'typed' && server ? data.pool.length > 0 : data.pool.length >= MIN_POOL;
  const blockedListen = mode === 'listen' && !canListen;

  const start = () => {
    const ids = mode === 'writing' ? data.learned.map((word) => word.id) : selectReviewIds(progress, today, DEFAULT_SIZE, (id) => listenIds?.has(id) ?? data.byId.has(id));
    setSession({ mode, ids });
  };

  if (session) {
    return (
      <div>
        <PageHeading title={t('review.title')} subtitle={t('review.subtitle')} />
        <section className="card quiz-card">
          {session.mode === 'writing' ? <><p>{t('writing.guide')}</p><button type="button" className="btn btn-ghost" onClick={() => setSession(undefined)}>{t('rv.backToReview')}</button><WritingPractice words={session.ids.flatMap((id) => data.byId.get(id) ?? [])} onClose={() => setSession(undefined)} /></>
            : <ReviewRunner mode={session.mode} targetIds={session.ids} onExit={() => setSession(undefined)} exitLabel={t('rv.backToReview')} />}
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHeading title={t('review.title')} subtitle={t('review.subtitle')} />
      {data.bankStatus === 'loading' ? <p className="muted" role="status">{t('vocab.loadingBank')}</p> : null}
      {data.learned.length === 0 && data.bankStatus === 'loading' ? null : data.learned.length === 0 ? (
        <section className="card empty"><h3>{t('rv.noneLearned')}</h3><p>{t('rv.noneLearnedBody')}</p></section>
      ) : (
        <section className="card review-start" aria-labelledby="rv-start-title">
          <div className="card-head">
            <h2 id="rv-start-title">{data.due.length > 0 ? t('rv.due', { n: data.due.length }) : t('rv.dueNone')}</h2>
            <span className="tag">{t('rv.learned', { n: data.learned.length, active: data.reviewing.length, paused: data.paused.length })}</span>
          </div>
          <div className="mode-chips" role="group" aria-label={t('rv.modeLabel')}>
            {MODES.map((value) => (
              <button key={value} type="button" className={`mode-chip${mode === value ? ' on' : ''}`} aria-pressed={mode === value} onClick={() => setMode(value)}>
                {value === 'writing' ? t('writing.open') : tDynamic(`rv.mode.${value}`)}
              </button>
            ))}
          </div>
          <p className="sub">{mode === 'writing' ? t('writing.guide') : tDynamic(`rv.modeHint.${mode}`)}</p>
          {server ? <Notice>{t('writing.typedOnly')}</Notice> : null}
          {blockedListen ? (speech.availability === 'loading' ? <p className="muted" role="status">{t('rv.listenLoading')}</p>
            : speech.availability === 'ready' ? <Notice tone="warn">{t('rv.listenNoVoice')}</Notice> : <SpeechNotice />) : null}
          {!enough ? <Notice tone="warn"><b>{t('rv.tooSmallTitle')}.</b> {t('rv.tooSmallBody', { n: data.pool.length })}</Notice> : null}
          <div className="actions">
            <button type="button" className="btn btn-primary btn-lg" disabled={!enough || blockedListen} onClick={start}>
              {dueCount > 0 ? t('rv.startDue', { n: Math.min(dueCount, DEFAULT_SIZE) }) : t('rv.start')}
            </button>
          </div>
        </section>
      )}
      {data.learned.length > 0 ? <WordLists data={data} /> : null}
    </div>
  );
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

/** "Tạm bỏ ôn" list with "Thêm lại", plus the active words with "Tạm bỏ ôn" next to each. */
function WordLists({ data }: { readonly data: ReviewData }) {
  const { entry } = useCourse();
  return (
    <>
      <section className="card paused-card" aria-labelledby="rv-paused-title">
        <div className="card-head"><h2 id="rv-paused-title">{t('rv.pausedTitle')}</h2><span className="tag">{data.paused.length}</span></div>
        <p className="sub">{t('rv.pausedBody')}</p>
        {data.paused.length === 0 ? <p className="muted">{t('rv.pausedEmpty')}</p> : (
          <ul className="word-rows">
            {data.paused.map((item) => <WordRow key={item.id} word={data.byId.get(item.id)!} entry={item} paused lang={entry.bcp47} />)}
          </ul>
        )}
      </section>
      {data.reviewing.length > 0 ? (
        <details className="card active-card">
          <summary>{t('rv.activeTitle', { n: data.reviewing.length })}</summary>
          <ul className="word-rows">
            {data.reviewing.map((item) => <WordRow key={item.id} word={data.byId.get(item.id)!} entry={item} paused={false} lang={entry.bcp47} />)}
          </ul>
        </details>
      ) : null}
    </>
  );
}
