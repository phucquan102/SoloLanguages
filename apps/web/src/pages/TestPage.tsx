import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DAILY_TEST_XP, examScoreRecord, findTestAccess, getLocalStorage, own, resolveTestQuestions, resolveText, resolveThreshold, scoreTest,
} from '@solo/core';
import type { TestScore } from '@solo/core';
import { validateWritingFeedback } from '@solo/api-contract';
import type { WritingFeedbackInput } from '@solo/api-contract';
import type { Question } from '@solo/content-schema';
import {createExamDraftStore,examDraftKey,sessionDraftStorage} from '../exam/draft.ts';
import {continueDailyTest,createDailyTestDraftStore,dailyTestDraftKey,dailyTestWithInput,newDailyTestRun,submitDailyTestInput} from '../daily-test/draft.ts';
import type {DailyTestDraftStore,DailyTestRun} from '../daily-test/draft.ts';
import {UI_LOCALE} from '../config.ts';
import type { Answers } from '../api/client.ts';
import { LessonWritingTask } from '../components/LessonWritingTask.tsx';
import { NearMissNote } from '../components/NearMissNote.tsx';
import { Notice } from '../components/Notice.tsx';
import {PracticeExamRunner} from '../components/PracticeExamRunner.tsx';
import { ReadingSupport } from '../components/ReadingSupport.tsx';
import { QuestionView } from '../components/QuestionView.tsx';
import { DailyTestReview } from '../components/ReviewList.tsx';
import { t } from '../i18n/t.ts';
import { lessonDraftKey } from '../lesson/draft.ts';
import { SpeechProvider } from '../speech/SpeechProvider.tsx';
import { Link, paths } from '../router.tsx';
import { useCourse, useStreak, useServices } from '../state.tsx';

/** Daily Test: one pass through the day's questions, 85% (or the test's own ratio) to pass, XP only on the first pass. */
export function TestPage({ testId, mock = false }: { readonly testId: string; readonly mock?: boolean }) {
  const { entry, course } = useCourse();
  const access = findTestAccess(course, testId);
  const test = entry.index.tests.get(testId);
  const back = <Link className="btn btn-ghost" to={paths.course(entry.language, entry.course)}>{t('test.backToToday')}</Link>;
  if (!test || (mock ? !test.exam : !access)) return <><Notice tone="warn">{t('test.notFound')}</Notice>{back}</>;
  if (!mock && !access?.open) return <><Notice tone="warn">{t('test.locked')}</Notice>{back}</>;
  const runner = <TestRunner testId={testId} dayId={access?.dayId ?? ''} mock={mock} />;
  return mock ? <ReadingSupport.Provider value={undefined}>{runner}</ReadingSupport.Provider> : runner;
}

function TestRunner({ testId, dayId, mock }: { readonly testId: string; readonly dayId: string; readonly mock: boolean }) {
  const { entry, progress, dispatch, course, server } = useCourse();
  const streak = useStreak();
  const {remote}=useServices();
  const test = entry.index.tests.get(testId)!;
  const resolved = useMemo(() => resolveTestQuestions(entry.index, test), [entry.index, test]);
  const scope = { accountId: remote?.initial.user.id ?? null, language: entry.language, course: entry.course };
  const examKey = examDraftKey({ ...scope, testId: mock ? `mock/${testId}` : testId });
  const draftStore=useMemo(()=>test.exam?createExamDraftStore(sessionDraftStorage(),examKey,test.exam,resolved.questions):undefined,[test,examKey,resolved.questions]);
  const dailyKey=dailyTestDraftKey({ ...scope, testId });
  const dailyDraft=useMemo(()=>createDailyTestDraftStore(getLocalStorage(),dailyKey,test.passRatio,resolved.questions,entry.grader),[dailyKey,test.passRatio,resolved.questions,entry.grader]);
  const [attempt, setAttempt] = useState(0);
  // True once the test has been passed at any time; from then on no attempt pays XP.
  const passedBefore = useRef(own(progress.tests, testId)?.passed ?? false);
  const dayIndex = course.days.findIndex((day) => day.day.id === dayId);
  const nextDayId = course.days[dayIndex + 1]?.day.id;
  const writingLessons = test.exam ? (course.days[dayIndex]?.day.mainQuestIds ?? []).flatMap(questId =>
    (entry.index.quests.get(questId)?.lessonIds ?? []).flatMap(lessonId => {
      const lesson = entry.index.lessons.get(lessonId);
      const task = lesson?.guide?.writing;
      return task ? [{ draftKey: lessonDraftKey({ ...scope, questId, lessonId }), title: lesson?.titles, task }] : [];
    })
  ) : [];
  const writingReview = writingLessons.length ? (
    <section className="exam-writing-review" aria-label={t('exam.writingReview')}>
      <h3>{t('exam.writingReview')}</h3>
      <p>{t('exam.writingReviewNote')}</p>
      {writingLessons.map(({ draftKey, title, task }) => (
        <details key={draftKey}>
          <summary>{resolveText(title, UI_LOCALE)}</summary>
          <LessonWritingTask task={task} lang={entry.bcp47} draftKey={draftKey} />
        </details>
      ))}
    </section>
  ) : null;
  const today = streak.today;
  const record = streak.record;

  const submitted = useCallback((score: TestScore, answers: Answers): void | Promise<TestScore> => {
    if (mock) return;
    if (server) return server.test(testId, answers).then((result) => result.score);
    const examScore = examScoreRecord(score);
    dispatch({
      type: 'test-submitted', testId, correct: score.correct, total: score.total, passed: score.passed,
      ...(examScore ? { examScore } : {}),
      wrongQuestionIds: score.wrongQuestionIds, at: today,
    });
    record();
  }, [dispatch, testId, today, record, server, mock]);

  const gradeWriting = mock && test.exam?.selfScoredWriting && remote
    ? async (input: WritingFeedbackInput, signal: AbortSignal) => {
        const raw = await remote.client.request<unknown>('/v1/topik-writing-feedback', 'POST', input, signal);
        const result = validateWritingFeedback(raw, input);
        if (!result) throw new Error('Invalid writing feedback');
        return result;
      }
    : undefined;
  const backPath = mock ? paths.section(entry.language, entry.course, 'tests') : paths.day(entry.language, entry.course, dayId);
  const back = <Link className="btn btn-ghost" to={backPath}>{t(mock ? 'exam.backToTests' : 'test.backToToday')}</Link>;
  return (
    <SpeechProvider speech={entry.speech} recordedOnly={mock && entry.language === 'ko'}>
      <div className="lesson-wrap">
      <p className="lesson-top"><Link className="back-link" to={backPath}><span aria-hidden="true">← </span>{t('test.exit')}</Link></p>
      <article className="test card-lg">
        <h1>{test.exam?.title ? resolveText(test.exam.title, UI_LOCALE) : t(test.exam ? 'exam.title' : 'test.title')}</h1>
        {resolved.missing.length > 0 ? <Notice tone="warn">{t('test.missing', { n: resolved.missing.length })}</Notice> : null}
        {resolved.questions.length === 0 ? <><Notice tone="warn">{t('test.empty')}</Notice>{back}</> : (
          test.exam?<PracticeExamRunner key={`${examKey}:${attempt}`} {...(draftStore?{draftStore}:{})} exam={test.exam} practiceOnly={mock} gradeWriting={gradeWriting} previousSections={mock ? undefined : own(progress.tests, testId)?.lastExamScore?.sectionScores} questions={resolved.questions} grader={entry.grader} lang={entry.language} onSubmitted={submitted} online={!mock && Boolean(server)} onRetake={(score)=>{passedBefore.current=passedBefore.current||score.passed;setAttempt(attempt+1);}} footer={back} writingReview={writingReview}/>:<Attempt
            key={`${dailyKey}:${dailyDraft.fingerprint}:${attempt}`}
            draftStore={dailyDraft}
            passRatio={test.passRatio}
            hasSavedResult={own(progress.tests, testId) !== undefined}
            questions={resolved.questions}
            paysXp={!passedBefore.current}
            online={Boolean(server)}
            dayId={dayId}
            nextDayId={nextDayId}
            onSubmitted={submitted}
            onDiscard={()=>setAttempt(attempt+1)}
            onRetake={(score) => { passedBefore.current = passedBefore.current || score.passed; setAttempt(attempt + 1); }}
          />
        )}
      </article>
      </div>
    </SpeechProvider>
  );
}

interface AttemptProps {
  readonly draftStore:DailyTestDraftStore;
  readonly passRatio: number;
  readonly hasSavedResult: boolean;
  readonly questions: readonly Question[];
  /** False when the test was passed earlier: this attempt earns no XP. */
  readonly paysXp: boolean;
  readonly dayId: string;
  readonly nextDayId: string | undefined;
  readonly onSubmitted: (score: TestScore, answers: Answers) => void | Promise<TestScore>;
  readonly online: boolean;
  readonly onRetake: (score: TestScore) => void;
  readonly onDiscard:()=>void;
}

function Attempt({ passRatio, hasSavedResult, questions, paysXp, dayId, nextDayId, onSubmitted, onRetake, onDiscard, online, draftStore }: AttemptProps) {
  const { entry, course } = useCourse();
  const [loaded] = useState(() => {
    const stored = draftStore.load();
    return !hasSavedResult && stored.run?.delivery === 'confirmed'
      ? { status: 'missing' as const, run: undefined }
      : stored;
  });
  const [run,setRun]=useState(()=>loaded.run??newDailyTestRun(questions,`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`));
  const live=useRef(run);
  const {session,pending,seed}=run;
  const reported = useRef(run.delivery !== 'active');
  const [confirmedScore, setConfirmedScore] = useState<TestScore>();
  const [saveError, setSaveError] = useState(run.delivery==='pending');
  const [draftError,setDraftError]=useState(loaded.status==='unavailable');
  const [discard,setDiscard]=useState(false);
  const persist=(next:DailyTestRun)=>{const saved=draftStore.save(next);setDraftError(!saved);return saved;};
  const update=(next:DailyTestRun|undefined)=>{if(!next)return;live.current=next;persist(next);setRun(next);};
  useEffect(()=>{if(live.current.delivery==='active')setDraftError(!draftStore.save(live.current));},[draftStore]);
  const localScore = useMemo(() => (session.finished ? scoreTest(session.answers, passRatio) : undefined), [session, passRatio]);
  const score = confirmedScore ?? (run.delivery === 'confirmed' ? localScore : undefined);
  const question = questions[session.index];

  useEffect(() => {
    if (!localScore || reported.current) return;
    reported.current = true;
    // A reload while the server response is pending must not submit this attempt twice.
    if(online&&!draftStore.save(live.current)){setDraftError(true);setSaveError(true);return;}
    const saved = (result: TestScore) => {
      const current = draftStore.load().run;
      if (!current || current.seed === seed) {
        const completed: DailyTestRun = { ...live.current, delivery: 'confirmed' };
        setDraftError(!draftStore.save(completed));
        live.current = completed;
      }
      setConfirmedScore(result);
    };
    try{
      const response = onSubmitted(localScore, live.current.answers);
      if (response) void response.then(saved).catch(() => setSaveError(true));
      else saved(localScore);
    }catch{setSaveError(true);}
  }, [localScore, onSubmitted,online,draftStore,seed]);

  if (localScore && !score) return <>
    <Notice tone={saveError?'warn':'info'}>{t(saveError?'test.submissionUnconfirmed':'sync.saving')}</Notice>
    {saveError?<>
      <details><summary>{t('test.savedAnswers')}</summary>{run.answers.map((answer,index)=>{const q=questions[index]!;const text=typeof answer.input==='number'&&q.kind==='choice'?resolveText(q.options[answer.input]!,UI_LOCALE):String(answer.input);return <p key={answer.questionId}>{t('test.savedAnswer',{n:index+1,answer:text})}</p>;})}</details>
      {discard?<div role="group" aria-label={t('test.discardWarning')}><p>{t('test.discardWarning')}</p><button className="btn btn-ghost" onClick={()=>setDiscard(false)}>{t('exam.keepDraft')}</button><button className="btn btn-primary" onClick={()=>{if(draftStore.clear(seed))onDiscard();else setDraftError(true);}}>{t('exam.confirmDiscard')}</button></div>:<button className="btn btn-ghost" onClick={()=>setDiscard(true)}>{t('exam.discard')}</button>}
      <Link className="btn btn-ghost" to={paths.day(entry.language,entry.course,dayId)}>{t('test.backToToday')}</Link>
    </>:null}
    {draftError?<Notice tone="warn">{t('test.draftUnavailable')}</Notice>:null}
  </>;

  if (score) {
    const percent = Math.round(resolveThreshold(passRatio) * 100);
    const nextDay = course.days.find((day) => day.day.id === nextDayId);
    return (
      <section className={`result ${score.passed ? 'result-pass' : 'result-fail'}`} aria-label={t('test.result')}>
        <div className="result-mark" aria-hidden="true">{score.passed ? '✓' : '↻'}</div>
        <h2>{score.passed ? t('test.passed') : t('test.failed')}</h2>
        <p className="score">{t('test.score', { correct: score.correct, total: score.total, percent: score.percent })}</p>
        <p className="muted">{t('test.threshold', { percent, required: score.required, total: score.total })}</p>
        <Notice tone={score.passed ? 'info' : 'warn'}>
          {loaded.run?.delivery === 'confirmed' ? t('test.resultRestored') : score.passed && paysXp ? t('test.xpFirst', { n: DAILY_TEST_XP }) : t('test.xpNone')}
        </Notice>
        {draftError ? <Notice tone="warn">{t('test.draftUnavailable')}</Notice> : null}
        <DailyTestReview entry={entry} questions={questions} answers={run.answers} wrongQuestionIds={score.wrongQuestionIds} />
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={() => {
            const current = draftStore.load().run;
            if (!current || current.seed !== seed || draftStore.clear(seed)) onRetake(score);
            else setDraftError(true);
          }}>{t('test.retake')}</button>
          {score.passed && nextDay?.unlocked ? <Link className="btn btn-ghost" to={paths.day(entry.language, entry.course, nextDay.day.id)}>{t('test.nextDay')}</Link> : null}
          <Link className="btn btn-primary" to={paths.day(entry.language, entry.course, dayId)}>{t('test.backToToday')}</Link>
        </div>
      </section>
    );
  }

  if (!question) return null;
  const last = session.index + 1 >= session.total;
  return (
    <section aria-label={t('test.title')}>
      {draftError?<Notice tone="warn">{t('test.draftUnavailable')}</Notice>:<p className="muted" role="status">{t(loaded.status==='ok'?'test.restored':'test.autosave')}</p>}
      {loaded.status==='invalid'?<Notice tone="warn">{t('test.draftInvalid')}</Notice>:null}
      {session.index === 0 ? <p className="muted">{t('test.intro')}</p> : null}
      <p className="progress-line">{t('lesson.question', { n: session.index + 1, total: session.total })}</p>
      <div className="bar test-bar" role="progressbar" aria-label={t('test.title')} aria-valuemin={0} aria-valuemax={session.total} aria-valuenow={session.index}>
        <i style={{ width: `${(session.index / Math.max(session.total, 1)) * 100}%` }} />
      </div>
      <QuestionView
        key={question.id}
        question={question} lang={entry.bcp47} listening={question.category === 'listening'} seed={seed}
        locked={pending !== undefined} submitLabel={last ? t('test.submit') : t('test.next')}
        initialInput={live.current.input}
        onInput={(input)=>{const next=dailyTestWithInput(live.current,input,questions);if(next){live.current=next;persist(next);}}}
        onSubmit={(input) => update(submitDailyTestInput(live.current,input,questions,entry.grader))}
      >
        {pending ? (
          <div className={`feedback ${pending.correct ? 'feedback-correct' : 'feedback-wrong'}`} role="status">
            <p><strong>{pending.correct ? t('lesson.correct') : t('test.noted')}</strong></p>
            <NearMissNote feedback={pending.feedback} />
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={() => update(continueDailyTest(live.current,questions))}>
                {last ? t('test.submit') : t('test.next')}
              </button>
            </div>
          </div>
        ) : null}
      </QuestionView>
    </section>
  );
}
