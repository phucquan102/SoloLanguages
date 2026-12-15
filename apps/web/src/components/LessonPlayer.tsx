import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Lesson, Question } from '@solo/content-schema';
import { explanationVisible, getLocalStorage, isAiDraft, resolveText } from '@solo/core';
import type { AnswerInput, Grader } from '@solo/core';
import { UI_LOCALE } from '../config.ts';
import { t } from '../i18n/t.ts';
import { DraftBadge } from './DraftBadge.tsx';
import type { ReadingAidResolver } from './ReadingAid.tsx';
import { BlockView } from './BlockView.tsx';
import { Inline } from './Inline.tsx';
import { LessonOverview } from './LessonOverview.tsx';
import { NearMissNote } from './NearMissNote.tsx';
import { Notice } from './Notice.tsx';
import { QuestionView } from './QuestionView.tsx';
import { SpeechNotice } from './SpeakButton.tsx';
import {advanceLessonRun,createLessonDraftStore,lessonRunWithInput,newLessonRun} from '../lesson/draft.ts';
import type {LessonDraftStore,LessonEvent,LessonRun} from '../lesson/draft.ts';
import type { LessonOverview as Overview } from '../lesson/overview.ts';

export interface LessonSummary {
  readonly lessonId: string;
  readonly mistakes: number;
  readonly wrongQuestionIds: readonly string[];
  readonly answers: readonly { readonly questionId: string; readonly input: AnswerInput }[];
}

export interface LessonPlayerProps {
  readonly lesson: Lesson;
  readonly lang: string;
  readonly readingAid?: ReadingAidResolver | undefined;
  readonly grader: Grader;
  readonly title: string;
  /** Called once when the learner reaches the "Hoàn thành" step. */
  readonly onComplete: (summary: LessonSummary) => void;
  /** Rendered in the "Hoàn thành" step (XP note, next-step buttons). */
  readonly done: ReactNode;
  readonly draftStore?: LessonDraftStore | undefined;
  readonly writingDraftKey?: string | undefined;
  readonly overview?: Overview | undefined;
}

export const isListening = (lesson: Lesson, question: Question): boolean => lesson.skill === 'listening' || question.category === 'listening';

/** Fresh per lesson run (mount); kept in the session so option order is stable across re-renders. */
const newSessionId = (): string => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const STEPS = ['lesson.learn', 'lesson.practice', 'lesson.done'] as const;

/** Học -> Luyện -> Hoàn thành. A wrong answer shows its explanation and must be retried; XP is decided by the caller. */
export function LessonPlayer({ lesson, lang, readingAid, grader, title, onComplete, done, draftStore, overview, writingDraftKey }: LessonPlayerProps) {
  const [loaded] = useState(()=>draftStore?.load());
  const [recovery,setRecovery]=useState(loaded?.status);
  const [run,setRun] = useState(()=>loaded?.run??newLessonRun(lesson,newSessionId()));
  const [referencesOpen, setReferencesOpen] = useState(false);
  const live=useRef(run);
  const session=run.session;
  const restored = recovery === 'ok' && Boolean(loaded?.run && (loaded.run.events.length > 0 || loaded.run.scrollY > 0));
  const [saveFailed,setSaveFailed]=useState(loaded?.status==='unavailable');
  const reported = useRef(false);
  const articleRef = useRef<HTMLElement>(null);
  const practiceRef = useRef<HTMLElement>(null);
  const moveToNewStep = useRef(false);
  const question = lesson.questions[session.index];
  const stepIndex = session.phase === 'learn' ? 0 : session.phase === 'practice' ? 1 : 2;
  const persist=useCallback((next:LessonRun)=>{if(draftStore)setSaveFailed(!draftStore.save(next));},[draftStore]);
  const dispatch=(event:LessonEvent)=>{
    const next=advanceLessonRun(live.current,event,lesson,grader);
    if(!next)return;
    if(recovery==='invalid')setRecovery('missing');
    moveToNewStep.current = next.session.phase !== live.current.session.phase || next.session.index !== live.current.session.index;
    live.current=next;setRun(next);
    if(next.session.phase!=='done')persist(next);
  };

  useLayoutEffect(() => {
    if (!moveToNewStep.current) return;
    moveToNewStep.current = false;
    const target = practiceRef.current ?? articleRef.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: 'start' });
  }, [session.phase, session.index]);

  useEffect(()=>{
    if(!draftStore)return;
    if(loaded?.run&&loaded.run.scrollY>0)window.scrollTo(0,loaded.run.scrollY);
    let timer:ReturnType<typeof setTimeout>|undefined;
    const flush=()=>{
      if(timer!==undefined){clearTimeout(timer);timer=undefined;}
      if(live.current.session.phase==='done')return;
      live.current={...live.current,scrollY:Math.max(0,window.scrollY)};persist(live.current);
    };
    const scroll=()=>{if(timer===undefined)timer=setTimeout(flush,100);};
    persist(live.current);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('pagehide',flush);
    return ()=>{flush();window.removeEventListener('scroll',scroll);window.removeEventListener('pagehide',flush);};
  },[draftStore,loaded,persist]);

  useEffect(() => {
    if (session.phase !== 'done' || reported.current) return;
    reported.current = true;
    draftStore?.clear(session.seed);
    onComplete({ lessonId: lesson.id, mistakes: session.mistakes, wrongQuestionIds: session.wrongIds, answers: Object.entries(live.current.answers).map(([questionId,input])=>({questionId,input})) });
  }, [session.phase, session.mistakes, session.wrongIds, session.seed, lesson.id, onComplete,draftStore]);

  const hasVisual = Boolean(overview) || lesson.blocks.some((block) => block?.kind === 'visual');
  const hasAudio = hasVisual || lesson.blocks.some((block) => block?.kind === 'example') || lesson.questions.some((q) => !q.stimulus && isListening(lesson, q));
  const explanation = question && explanationVisible(session.status, session.attempts) ? resolveText(question.explanations, UI_LOCALE) : '';
  const explanationNode = explanation ? <p><span className="label">{t('lesson.explanation')}</span> <Inline text={explanation} /></p> : null;

  const submit = (input: AnswerInput) => {
    if (!question) return;
    dispatch({ type: 'submit', input });
  };

  return (
    <article className="lesson card-lg" ref={articleRef} tabIndex={-1}>
      <h1>{title}{isAiDraft(lesson) ? <DraftBadge /> : null}</h1>
      {draftStore&&session.phase!=='done'?<>
        {saveFailed?<Notice tone="warn">{t('lesson.draftUnavailable')}</Notice>:<p className="muted" role="status">{t(restored?'lesson.restored':'lesson.autosave')}</p>}
        {recovery==='invalid'?<Notice tone="warn">{t('lesson.draftInvalid')}</Notice>:null}
        {run.events.length > 0 ? <button type="button" className="btn btn-link" onClick={()=>{
          draftStore.clear(live.current.session.seed);
          const fresh=newLessonRun(lesson,newSessionId());live.current=fresh;setRun(fresh);setRecovery('missing');reported.current=false;persist(fresh);window.scrollTo(0,0);
        }}>{t('lesson.restart')}</button> : null}
      </>:null}
      {isAiDraft(lesson) ? <Notice>{t('draft.notice')}</Notice> : null}
      <ol className="steps" aria-label={t('lesson.steps')}>
        {STEPS.map((key, i) => (
          <li key={key} className={i === stepIndex ? 'current' : i < stepIndex ? 'past' : ''} aria-current={i === stepIndex ? 'step' : undefined}>
            <span className="step-dot" aria-hidden="true">{i < stepIndex ? '✓' : i + 1}</span>{t(key)}
          </li>
        ))}
      </ol>

      {session.phase === 'learn' ? (
        <section aria-label={t('lesson.learn')}>
          {!hasVisual ? lesson.blocks.map((block, i) => block?.kind === 'objective'
            ? <BlockView key={i} block={block} lang={lang} readingAid={readingAid} /> : null) : null}
          {!hasVisual && lesson.questions.length > 0 && lesson.blocks.some((block) => block?.kind === 'objective') ? (
            <button type="button" className="btn btn-ghost lesson-quick-practice" onClick={() => dispatch({ type: 'start-practice' })}>{t('lesson.jumpToPractice')}</button>
          ) : null}
          {hasAudio ? <SpeechNotice /> : null}
          {overview ? <LessonOverview overview={overview} lang={lang} readingAid={readingAid} writingDraftKey={writingDraftKey} /> : null}
          {lesson.blocks.map((block, i) => block?.kind === 'visual' || (!hasVisual && block?.kind !== 'objective')
            ? <BlockView key={i} block={block} lang={lang} readingAid={readingAid} /> : null)}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => dispatch({ type: 'start-practice' })}>
            {lesson.questions.length > 0 ? t(run.events.some(event=>event.type==='start-practice')?'lesson.continuePractice':'lesson.startPractice') : t('lesson.finish')}
          </button>
          {hasVisual ? <details className="lesson-visual-reference" open={referencesOpen} onToggle={(event) => setReferencesOpen(event.currentTarget.open)}>
            <summary>{t('visual.reference')}</summary>
            {referencesOpen ? <div>
              {lesson.blocks.map((block, i) => block?.kind !== 'visual'
                ? <BlockView key={i} block={block} lang={lang} readingAid={readingAid} /> : null)}
            </div> : null}
          </details> : null}
        </section>
      ) : null}

      {session.phase === 'practice' && question ? (
        <section className="lesson-practice" ref={practiceRef} tabIndex={-1} aria-label={t('lesson.practice')}>
          {hasAudio ? <SpeechNotice /> : null}
          <p className="progress-line">{t('lesson.question', { n: session.index + 1, total: session.total })}</p>
          <QuestionView
            key={question.id}
            question={question} lang={lang} listening={isListening(lesson, question)} seed={session.seed}
            locked={session.status !== 'answering'} submitLabel={t('lesson.check')} onSubmit={submit}
            initialInput={live.current.input} onInput={(input)=>{
              const next=lessonRunWithInput(live.current,input,lesson);if(next){live.current=next;persist(next);}
            }}
          >
            {session.status === 'wrong' ? (
              <div className="feedback feedback-wrong" role="alert">
                <p><strong>{explanation ? t('lesson.wrongExplained') : t('lesson.wrong')}</strong></p>
                <NearMissNote feedback={session.feedback} />
                {explanationNode}
                <div className="actions">
                  <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: 'retry' })}>{t('lesson.retry')}</button>
                  <button type="button" className="btn btn-link" onClick={() => dispatch({ type: 'back-to-learn' })}>{t('lesson.backToLearn')}</button>
                </div>
              </div>
            ) : null}
            {session.status === 'correct' ? (
              <div className="feedback feedback-correct" role="status">
                <p><strong>{t('lesson.correct')}</strong></p>
                <NearMissNote feedback={session.feedback} />
                {explanationNode}
                <div className="actions">
                  <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: 'next' })}>
                    {session.index + 1 >= session.total ? t('lesson.finish') : t('lesson.next')}
                  </button>
                </div>
              </div>
            ) : null}
            {session.status === 'answering' && explanation ? <div className="feedback feedback-hint">{explanationNode}</div> : null}
          </QuestionView>
        </section>
      ) : null}

      {session.phase === 'done' ? (
        <section className="done" aria-label={t('lesson.done')}>
          <div className="done-mark" aria-hidden="true">✓</div>
          <h2>{t('lesson.doneTitle')}</h2>
          <Notice tone={session.mistakes > 0 ? 'warn' : 'info'}>
            {session.mistakes > 0 ? t('lesson.mistakes', { n: session.mistakes }) : t('lesson.noMistakes')}
          </Notice>
          {done}
        </section>
      ) : null}
    </article>
  );
}

/** A separate keyed frame prevents one account or content revision from inheriting another in-memory run. */
export function PersistedLessonPlayer({draftKey,...props}:Omit<LessonPlayerProps,'draftStore'|'writingDraftKey'>&{readonly draftKey:string}){
  const store=useMemo(()=>createLessonDraftStore(getLocalStorage(),draftKey,props.lesson,props.grader),[draftKey,props.lesson,props.grader]);
  return <LessonPlayer key={`${draftKey}:${store.fingerprint}`} {...props} draftStore={store} writingDraftKey={draftKey}/>;
}
