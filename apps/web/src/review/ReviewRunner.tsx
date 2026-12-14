import { useReducer, useRef, useState } from 'react';
import { buildQuiz, isReviewPending, own, quizReducer, quizSummary, startQuiz } from '@solo/core';
import type { QuizGrade, QuizItem, QuizMode, QuizSession } from '@solo/core';
import { Notice } from '../components/Notice.tsx';
import { t } from '../i18n/t.ts';
import { randomSeed, useCourse, useServices, useStreak } from '../state.tsx';
import { useSpeech } from '../speech/SpeechProvider.tsx';
import { ItemView } from './ItemView.tsx';
import type { ReviewData } from './words.ts';
import { OnlineReviewRunner } from './OnlineReviewRunner.tsx';
import { SessionProgress } from './SessionProgress.tsx';

interface Run {
  readonly id: number;
  readonly items: readonly QuizItem[];
  readonly practice: boolean;
}

/** A review session: builds the questions, runs them, shows the result and offers "Luyện lại câu sai". */
type RunData = Pick<ReviewData, 'pool' | 'byId'>;

interface RunnerProps {
  readonly mode: QuizMode; readonly targetIds: readonly string[]; readonly onExit: () => void; readonly exitLabel: string;
  readonly daily?: boolean;
  readonly practice?: boolean;
  readonly data: RunData;
}

export function ReviewRunner(props: RunnerProps) {
  const { server } = useCourse();
  return server && props.mode === 'typed' && !props.practice ? <OnlineReviewRunner {...props} /> : <ClientReviewRunner {...props} />;
}

function ClientReviewRunner({ mode, targetIds, onExit, exitLabel, daily, practice, data }: RunnerProps) {
  const { server } = useCourse();
  const services = useServices();
  const speech = useSpeech();
  const canSpeak = targetIds.every((id) => {
    const word = data.byId.get(id);
    return word !== undefined && speech.canSpeak(word.text);
  });
  const [seed] = useState(() => (services.seed ?? randomSeed)());
  const [built] = useState(() => buildQuiz({ pool: data.pool, targetIds, mode, seed, canSpeak,
    daily: Boolean(daily || (practice && mode === 'typed')) }));
  const [run, setRun] = useState<Run | undefined>(() => (built.status === 'ok' ? { id: 0, items: built.items, practice: Boolean(practice || (server && !daily)) } : undefined));

  if (built.status === 'too-small') {
    return <><Notice tone="warn">{t('rv.tooSmallBody', { n: built.have })}</Notice><button type="button" className="btn btn-ghost" onClick={onExit}>{exitLabel}</button></>;
  }
  if (built.status === 'no-voice') {
    return <><Notice tone="warn">{t('rv.listenNoVoice')}</Notice><button type="button" className="btn btn-ghost" onClick={onExit}>{exitLabel}</button></>;
  }
  if (!run || run.items.length === 0) return <><Notice>{t('learning.noExercises')}</Notice><button type="button" className="btn btn-ghost" onClick={onExit}>{exitLabel}</button></>;
  return (<>
    {run.practice ? <Notice>{t('writing.practiceOnly')}</Notice> : null}
    <Session
      key={run.id} run={run} data={data} noAudio={!canSpeak && mode === 'mixed'} daily={Boolean(daily)}
      onExit={onExit} exitLabel={exitLabel}
      onRetry={(items) => setRun({ id: run.id + 1, items, practice: true })}
      onAgain={onExit}
    /></>
  );
}

function Session({ run, data, noAudio, daily, onExit, exitLabel, onRetry, onAgain }: {
  readonly run: Run; readonly data: RunData; readonly noAudio: boolean; readonly daily: boolean; readonly onExit: () => void; readonly exitLabel: string;
  readonly onRetry: (items: readonly QuizItem[]) => void; readonly onAgain: () => void;
}) {
  const { entry, dispatch, progress, today, server, sync } = useCourse();
  const streak = useStreak();
  const [session, act] = useReducer(quizReducer, run, (r: Run): QuizSession => startQuiz(r.items, r.practice));
  const item = session.items[session.index];

  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const lock = useRef(false);
  const answered = async (grade: QuizGrade, current: QuizItem, input?: number | string) => {
    if (lock.current || session.status !== 'answering') return;
    if (server && daily && !run.practice) {
      const selected = typeof input === 'number' ? current.options?.[input] : undefined;
      if (typeof input !== 'string' && !selected) return;
      setFailed(false); setSending(true); lock.current = true;
      try {
        const { answer } = typeof input === 'string'
          ? await server.review(current.wordId, input, true) : await server.reviewChoice(current.wordId, selected!);
        act({ type: 'answer', grade: { ...answer, wrongWordIds: answer.correct ? [] : [current.wordId] } });
      } catch { setFailed(true); }
      finally { setSending(false); lock.current = false; }
      return;
    }
    act({ type: 'answer', grade });
    if (run.practice) return;
    if (daily && !isReviewPending(own(progress.vocab, current.wordId), today)) return;
    const involved = current.type === 'matching' ? (current.pairs ?? []) : [current.wordId];
    for (const vocabId of involved) dispatch({ type: 'review-answered', vocabId, correct: !grade.wrongWordIds.includes(vocabId), at: today });
    if (daily) streak.record();
  };

  if (session.finished || !item) {
    return <Results session={session} data={data} practice={run.practice} onRetry={onRetry} onAgain={onAgain} onExit={onExit} exitLabel={exitLabel} />;
  }
  const last = session.index + 1 >= session.items.length;
  return (
    <section aria-label={t('rv.mode.mixed')}>
      {noAudio ? <Notice>{t('rv.mixedNoVoice')}</Notice> : null}
      <div className="quiz-top">
        <p className="progress-line">{t('rv.itemN', { n: session.index + 1, total: session.items.length })}</p>
        <p className="quiz-stats"><span>{t('rv.score', { n: session.score })}</span><span>{t('rv.streak', { n: session.streak })}</span></p>
      </div>
      <SessionProgress done={session.index + Number(session.status === 'feedback')} total={session.items.length} label={t('nav.review')} />
      {failed ? <Notice tone="warn">{t('sync.uncertain')} {sync?.error ? <button type="button" className="btn btn-link" onClick={sync.reload}>{t('sync.reload')}</button> : null}</Notice> : null}
      <ItemView
        key={item.id} item={item} data={data} lang={entry.bcp47} locked={session.status === 'feedback' || sending || Boolean(failed && sync?.error)}
        answer={session.status === 'feedback' ? session.answers[session.answers.length - 1] : undefined}
        last={last} onAnswer={(grade, input) => void answered(grade, item, input)} onNext={() => act({ type: 'next' })}
      />
      <p><button type="button" className="btn btn-link" onClick={onExit} disabled={sending}>{t('rv.exit')}</button></p>
    </section>
  );
}

function Results({ session, data, practice, onRetry, onAgain, onExit, exitLabel }: {
  readonly session: QuizSession; readonly data: RunData; readonly practice: boolean;
  readonly onRetry: (items: readonly QuizItem[]) => void; readonly onAgain: () => void; readonly onExit: () => void; readonly exitLabel: string;
}) {
  const { entry } = useCourse();
  const summary = quizSummary(session);
  const wrongWords = [...new Set(session.answers.flatMap((answer) => answer.wrongWordIds))].flatMap((id) => data.byId.get(id) ?? []);
  return (
    <section className={`result ${summary.wrongItems.length === 0 ? 'result-pass' : 'result-fail'}`} aria-label={t('rv.resultTitle')}>
      <div className="result-mark" aria-hidden="true">{summary.wrongItems.length === 0 ? '✓' : '↻'}</div>
      <h2>{t('rv.resultTitle')}</h2>
      <p className="score">{t('rv.resultScore', { correct: summary.correct, total: summary.total, percent: summary.percent })}</p>
      <p className="muted">{t('rv.resultGame', { score: session.score, streak: session.bestStreak })}</p>
      <Notice>{practice ? t('rv.practiceNote') : t('rv.resultNote')}</Notice>
      {wrongWords.length > 0 ? (
        <section className="review" aria-label={t('rv.wrongWords')}>
          <h3>{t('rv.wrongWords')}</h3>
          <ul>
            {wrongWords.map((word) => (
              <li key={word.id}>
                <p className="prompt"><b lang={entry.bcp47}>{word.text}</b>{word.reading ? <span className="muted"> · {word.reading}</span> : null} — {word.meaning}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="actions">
        {summary.wrongItems.length > 0 ? <button type="button" className="btn btn-primary" onClick={() => onRetry(summary.wrongItems)}>{t('rv.retryWrong')}</button> : null}
        <button type="button" className="btn btn-ghost" onClick={onAgain}>{t('rv.again')}</button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>{exitLabel}</button>
      </div>
    </section>
  );
}
