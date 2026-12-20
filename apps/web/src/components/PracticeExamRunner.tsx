import { writingCriteria } from '@solo/api-contract';
import type { WritingFeedback, WritingFeedbackInput } from '@solo/api-contract';
import {useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import type {ExamSettings,Question} from '@solo/content-schema';
import {gradeOutcome,reduceExamSession,resolveText,scoreTest} from '@solo/core';
import type {ExamSectionScore,Grader,TestScore} from '@solo/core';
import type {Answers} from '../api/client.ts';
import {UI_LOCALE} from '../config.ts';
import {t} from '../i18n/t.ts';
import {Notice} from './Notice.tsx';
import {SpeakButton} from './SpeakButton.tsx';
import {stopCurrentSound} from '../speech/sound-bus.ts';
import {useSpeech} from '../speech/SpeechProvider.tsx';
import {QuestionView} from './QuestionView.tsx';
import {freshExamDraft} from '../exam/draft.ts';
import type {ExamDraftStore} from '../exam/draft.ts';
interface Props {readonly gradeWriting?: ((input: WritingFeedbackInput, signal: AbortSignal) => Promise<WritingFeedback>) | undefined; readonly practiceOnly?: boolean; readonly previousSections?: readonly ExamSectionScore[] | undefined; readonly exam:ExamSettings;readonly questions:readonly Question[];readonly grader:Grader;readonly lang:string;readonly onSubmitted:(score:TestScore,answers:Answers)=>void|Promise<TestScore>;readonly onRetake:(score:TestScore)=>void;readonly online:boolean;readonly footer?:ReactNode;readonly draftStore?:ExamDraftStore;readonly writingReview?:ReactNode;}
const text=(value:Parameters<typeof resolveText>[0])=>resolveText(value,UI_LOCALE);
export function PracticeExamRunner({exam,questions,grader,lang,onSubmitted,onRetake,online,footer,draftStore,previousSections,writingReview,practiceOnly=false,gradeWriting}:Props){
 const speech = useSpeech();
 const missingAudio = questions.some(({ stimulus }) => stimulus && !speech.canSpeak(stimulus.text, stimulus.lang));
 const sectionResults = (scores: readonly ExamSectionScore[], label: string) => <ul aria-label={label}>{scores.map((score, index) => <li key={index}>{t('exam.sectionPoints', { name: text(exam.sections[index]?.title), ...score })}</li>)}</ul>;
 const [loaded]=useState(()=>draftStore?.load(Date.now()));
 const [initial]=useState(()=>loaded?.draft??freshExamDraft());
 const [session,setSession]=useState(initial.session);
 const writingIds = exam.selfScoredWriting ?? [];
 const selfScored = writingIds.length > 0;
 const [writingPoints, setWritingPoints] = useState(initial.writingPoints ?? {});
 const [writingFeedback, setWritingFeedback] = useState(initial.writingFeedback ?? {});
 const [grading, setGrading] = useState<string>();
 const [gradeError, setGradeError] = useState<{ id: string; message: 'exam.gradeDisabled' | 'exam.gradeLimit' | 'exam.gradeFailed' }>();
 const gradeRequest = useRef<AbortController | undefined>(undefined);
 useEffect(() => () => gradeRequest.current?.abort(), []);
 const writingSection = exam.sections.findIndex(section => selfScored && section.questionIds[0] === writingIds[0]);
 const writingMax = writingIds.reduce((sum, id) => sum + exam.weights[id]!, 0);
 const hasWritten = (id: string) => Boolean(String(session.inputs[id] ?? '').trim());
 const writingRated = writingIds.every(id => !hasWritten(id) || writingPoints[id] !== undefined || writingFeedback[id] !== undefined);
 const writingTotal = writingIds.reduce((sum, id) => sum + (hasWritten(id)
   ? writingFeedback[id]?.criteria.reduce((points, row) => points + row.points, 0) ?? writingPoints[id] ?? 0 : 0), 0);
 const hasAutoGrades = writingIds.some(id => writingFeedback[id] !== undefined);
 const current=useRef(session);
 const [seed,setSeed]=useState(initial.seed),[restored,setRestored]=useState(Boolean(loaded?.draft)),[invalidDraft,setInvalidDraft]=useState(loaded?.status==='invalid');
 const [draftError,setDraftError]=useState(loaded?.status==='unavailable');
 const [blockedSubmission,setBlockedSubmission]=useState(false),[discard,setDiscard]=useState(false);
 const [clock,setClock]=useState(Date.now),[confirmed,setConfirmed]=useState<TestScore>(),[saveError,setSaveError]=useState(initial.delivery==='pending');
 // A persisted pending marker means the server may already have committed. Never replay it on remount.
 const sent=useRef(initial.delivery==='pending');
 const dispatch=(event:Parameters<typeof reduceExamSession>[2])=>{
  const next=reduceExamSession(current.current,exam,event);
  if(next===current.current)return;
  if (next.section !== current.current.section || next.index !== current.current.index || next.phase === 'finished') stopCurrentSound();
  if (next.deadline !== current.current.deadline) setClock(event.now);
  current.current=next;
  if(draftStore&&next.phase!=='intro')setDraftError(!draftStore.save({session:next,seed,delivery:'idle'}));
  setSession(next);
 };
 const [pendingSection,setPendingSection]=useState<number>();
 const [missesOnly, setMissesOnly] = useState(false);
 const byId=useMemo(()=>new Map(questions.map(question=>[question.id,question])),[questions]);
 const positions = useMemo(() => new Map(exam.sections.flatMap(section => section.questionIds.map((id, index) =>
   [id, { name: text(section.title), number: index + 1 }] as const))), [exam.sections]);
 const valid=exam.sections.every(section=>section.questionIds.every(id=>byId.has(id)));
 const submissions=useMemo(()=>questions.map(question=>({questionId:question.id,input:session.inputs[question.id]??''})),[questions,session.inputs]);
 const localScore=useMemo(()=>session.phase==='finished'&&valid?scoreTest(questions.map((question,i)=>({questionId:question.id,correct: !writingIds.includes(question.id) && gradeOutcome(grader,question,submissions[i]!.input).correct})),undefined,exam):undefined,[session.phase,questions,submissions,grader,exam,valid]);
 useEffect(()=>{
  if(session.phase!=='active')return;
  const tick=()=>{const now=Date.now();setClock(now);dispatch({type:'tick',now});};
  tick();const timer=window.setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
  return ()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
 },[session.phase]);
 useEffect(()=>{
  if(practiceOnly||!localScore||sent.current)return;sent.current=true;
  // Persist the marker before sending: refreshing during a lost response must not count a second attempt.
  if(draftStore&&!draftStore.save({session,seed,delivery:'pending'})){
   setDraftError(true);setSaveError(true);setBlockedSubmission(true);return;
  }
  const saved=()=>{if(draftStore&&!draftStore.clear(seed))setDraftError(true);};
  try {
   const response=onSubmitted(localScore,submissions);
   if(response)void response.then(score=>{saved();setConfirmed(score);}).catch(()=>setSaveError(true));
   else saved();
  }catch {setSaveError(true);}
 },[localScore,onSubmitted,submissions,draftStore,session,seed,practiceOnly]);
 const updateWritingPoints = (id: string, raw: string) => {
  const points = { ...writingPoints };
  if (!raw) delete points[id];
  else {
   const value = Number(raw);
   if (!Number.isInteger(value) || value < 0 || value > exam.weights[id]!) return;
   points[id] = value;
  }
  setWritingPoints(points);
  if (draftStore) setDraftError(!draftStore.save({ session, seed, delivery: 'idle', writingPoints: points, writingFeedback }));
 };
 const requestWritingGrade = async (id: string, input: WritingFeedbackInput) => {
  if (!gradeWriting || gradeRequest.current) return;
  const controller = new AbortController();
  gradeRequest.current = controller;
  setGrading(id);
  setGradeError(undefined);
  try {
   const result = await gradeWriting(input, controller.signal);
   if (controller.signal.aborted) return;
   const feedback = { ...writingFeedback, [id]: result };
   setWritingFeedback(feedback);
   if (draftStore) setDraftError(!draftStore.save({ session, seed, delivery: 'idle', writingPoints, writingFeedback: feedback }));
  } catch (error) {
   if (controller.signal.aborted) return;
   const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
   setGradeError({ id, message: code === 'writing_disabled' ? 'exam.gradeDisabled'
     : code === 'writing_limit' ? 'exam.gradeLimit' : 'exam.gradeFailed' });
  } finally {
   gradeRequest.current = undefined;
   if (!controller.signal.aborted) setGrading(undefined);
  }
 };
 const discardDraft=()=>{
  if(draftStore&&!draftStore.clear(seed)){setDraftError(true);return;}
  const fresh=freshExamDraft();current.current=fresh.session;setSession(fresh.session);setSeed(fresh.seed);setRestored(false);setInvalidDraft(false);sent.current=false;setSaveError(false);setBlockedSubmission(false);setDiscard(false);setPendingSection(undefined);setWritingPoints({});setWritingFeedback({});setGradeError(undefined);
 };
 const draftNotice=<>{draftError?<Notice tone="warn">{t('exam.draftUnavailable')}</Notice>:invalidDraft?<Notice tone="warn">{t('exam.draftInvalid')}</Notice>:restored?<Notice tone="info">{t('exam.restored')}</Notice>:null}</>;
 const review=<details><summary>{t('exam.review')}</summary>
   {localScore ? <label><input type="checkbox" checked={missesOnly} onChange={event => setMissesOnly(event.currentTarget.checked)} /> {t('exam.onlyMisses')}</label> : null}
   {missesOnly && localScore && !localScore.wrongQuestionIds.some(id => !writingIds.includes(id)) ? <p>{t('exam.noMisses')}</p> : null}
   {questions.map((question,i)=>writingIds.includes(question.id) || (missesOnly && !localScore?.wrongQuestionIds.includes(question.id)) ? null : <section key={question.id} className="exam-review">
    <h3>{selfScored ? `${positions.get(question.id)?.name ?? ''} · ` : ''}{t('exam.question',{n:selfScored ? positions.get(question.id)?.number ?? i+1 : i+1})}</h3><p>{text(question.prompt)}</p>
    {question.stimulus ? <div>
      <p lang={question.stimulus.lang ?? lang}>{question.stimulus.text}</p>
      <SpeakButton text={question.stimulus.text} lang={question.stimulus.lang} />
    </div> : question.passage ? <p lang={lang}>{question.passage}</p> : null}
    <p>{t('exam.yourAnswer',{answer:typeof session.inputs[question.id]==='number'&&question.kind==='choice'?text(question.options[session.inputs[question.id] as number]!):String(session.inputs[question.id]||t('exam.unanswered'))})}</p>
    {question.kind==='choice'?<p>{t('exam.rightAnswer',{answer:text(question.options[question.correctIndex]!)})}</p>:null}
    {question.explanations?<p>{text(question.explanations)}</p>:null}
   </section>)}</details>;

 if(!valid)return <Notice tone="warn">{t('test.missing',{n:questions.length})}</Notice>;
 if(session.phase==='intro')return <section>{draftNotice}
  <p>{text(exam.instructions)}</p>
  {practiceOnly ? <p className="muted">{t('exam.mockScope')}</p> : null}
  <ul>{exam.sections.map((section,i)=><li key={i}>{t('exam.sectionInfo',{name:text(section.title),questions:section.questionIds.length,minutes:section.durationSeconds/60})}</li>)}</ul>
  <p>{t('exam.boundary')}</p><p className="muted">{t('exam.timerNotice')}</p>
  {previousSections?.length === exam.sections.length ? sectionResults(previousSections, t('exam.previousSections')) : null}
  {missingAudio ? <Notice tone={speech.availability === 'loading' ? 'info' : 'warn'}>{t(speech.availability === 'loading' ? 'speech.loading' : 'exam.audioRequired')}</Notice> : null}
  <button className="btn btn-primary" disabled={missingAudio} onClick={()=>{setInvalidDraft(false);dispatch({type:'start',now:Date.now()});}}>{t('exam.start')}</button>{footer}
  {writingReview}
 </section>;
 const score=online?confirmed:saveError?undefined:localScore;
 if(session.phase==='finished'){
  if(!score)return <>{draftNotice}<Notice tone={saveError?'warn':'info'}>{t(blockedSubmission?'exam.submissionBlocked':saveError?'exam.submissionUnconfirmed':'sync.saving')}</Notice>{saveError?<>{review}{discard?<div role="group" aria-label={t('exam.discardWarning')}><p>{t('exam.discardWarning')}</p><button className="btn btn-primary" onClick={discardDraft}>{t('exam.confirmDiscard')}</button><button className="btn btn-ghost" onClick={()=>setDiscard(false)}>{t('exam.keepDraft')}</button></div>:<button className="btn btn-ghost" onClick={()=>setDiscard(true)}>{t('exam.discard')}</button>}</>:null}{footer}</>;
  return <section className={`result ${selfScored ? '' : score.passed ? 'result-pass' : 'result-fail'}`} aria-label={t('exam.result')}>
   {draftNotice}<h2>{t(selfScored ? 'exam.mockSummary' : practiceOnly ? (score.passed ? 'exam.mockReached' : 'exam.mockBelow') : (score.passed ? 'test.passed' : 'test.failed'))}</h2>
   {selfScored ? <p className="score">{t('exam.objectivePoints', { points: score.points ?? 0, total: (score.maxPoints ?? 0) - writingMax })}</p> : <p className="score">{t('exam.points',{points:score.points??0,maxPoints:score.maxPoints??0,requiredPoints:score.requiredPoints??0})}</p>}
   <p>{t('exam.accuracy',{correct:score.correct,total:score.total - writingIds.length})} · {t('exam.skipped', {
     n: submissions.filter(({input}) => typeof input === 'string' && !input.trim()).length,
   })}</p>
   {score.sectionScores ? selfScored
    ? <ul aria-label={t('exam.sectionResults')}>{score.sectionScores.map((sectionScore, index) => index === writingSection ? null
      : <li key={index}>{t('exam.sectionPoints', { name: text(exam.sections[index]?.title), ...sectionScore })}</li>)}</ul>
    : sectionResults(score.sectionScores, t('exam.sectionResults')) : null}
   {selfScored ? <section aria-label={t('exam.writingReview')}>
     <h3>{t('exam.writingReview')}</h3>
     <p>{t('exam.selfScoreNote')}</p>
     <p>{t(gradeWriting ? 'exam.gradePrivacy' : 'exam.gradeSignIn')}</p>
     {writingIds.map((id, i) => {
      const item = byId.get(id);
      if (item?.kind !== 'typed') return null;
      const answer = String(session.inputs[id] ?? '').trim();
      const questionNumber = ([51, 52, 53, 54] as const)[i];
      const feedback = writingFeedback[id];
      return <details key={id} className="exam-review">
        <summary>{text(item.prompt)} · {exam.weights[id]} điểm</summary>
        <p className="passage" lang={lang}>{item.passage}</p>
        <p>{t('exam.writingYours')}</p>
        <p className="passage" lang={lang}>{answer || t('exam.unanswered')}</p>
        <p>{t('exam.writingModel')}</p>
        <p className="passage" lang={lang}>{item.acceptedAnswers[0]}</p>
        <p>{text(item.explanations)}</p>
        {answer && questionNumber && gradeWriting && !feedback ? <>
          <button type="button" className="btn btn-primary" disabled={grading !== undefined}
            onClick={() => void requestWritingGrade(id, { questionNumber, answer })}>{t(grading === id ? 'exam.grading' : 'exam.autoGrade')}</button>
          {gradeError?.id === id ? <Notice tone="warn">{t(gradeError.message)}</Notice> : null}
        </> : null}
        {feedback && questionNumber ? <div className="writing-feedback" aria-live="polite">
          <p><strong>{t('exam.gradedPoints', { points: feedback.criteria.reduce((sum, row) => sum + row.points, 0), max: exam.weights[id] ?? 0 })}</strong></p>
          <ul>{feedback.criteria.map(({ points, reason }, index) => {
            const criterion = writingCriteria[questionNumber][index]!;
            return <li key={criterion.label}><strong>{criterion.label} · {points}/{criterion.max}</strong><p>{reason}</p></li>;
          })}</ul>
          {feedback.corrections.length > 0 ? <ul>{feedback.corrections.map(({ quote, issue, suggestion }, index) =>
            <li key={index}>{quote ? <blockquote lang="ko">{quote}</blockquote> : <strong>{t('exam.writingOmission')}</strong>}
              <p>{issue}</p><p>{t('exam.writingSuggestion', { suggestion })}</p></li>)}</ul> : null}
          <p>{t('exam.writingNext', { nextStep: feedback.nextStep })}</p>
        </div> : answer ? <label>{t('exam.selfScoreInput', { n: i + 51, max: exam.weights[id] ?? 0 })}{' '}
          <input type="number" min={0} max={exam.weights[id]} step={1} disabled={grading !== undefined} value={writingPoints[id] ?? ''}
            onChange={event => updateWritingPoints(id, event.currentTarget.value)} />
        </label> : <p>{t('exam.blankWriting')}</p>}
      </details>;
     })}
     {writingRated
       ? <p role="status">{t(hasAutoGrades ? 'exam.combinedWritingScore' : 'exam.combinedSelfScore', { writing: writingTotal, writingMax,
         total: (score.points ?? 0) + writingTotal, max: score.maxPoints ?? 0 })}</p>
       : <p>{t('exam.writingPending')}</p>}
   </section> : null}
   <p className="muted">{t('exam.resultNotice')}</p>
   <button className="btn btn-primary" disabled={grading !== undefined} onClick={()=>{if(draftStore&&!draftStore.clear(seed)){setDraftError(true);return;}onRetake(score);}}>{t('exam.retake')}</button>{footer}
   {review}
   {writingReview}
  </section>;
 }
 const section=exam.sections[session.section]!,qid=section.questionIds[session.index]!,question=byId.get(qid)!;
 const remaining=Math.max(0,Math.ceil((session.deadline-clock)/1000)),display=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
 const answered=section.questionIds.filter(id=>session.inputs[id]!==undefined&&session.inputs[id]!=='').length;
 const navigation = <nav className="exam-nav" aria-label={text(section.title)}>{section.questionIds.map((id,i)=><button key={id} className="btn btn-ghost" aria-current={i===session.index?'step':undefined} aria-pressed={session.inputs[id]!==undefined&&session.inputs[id]!==''} onClick={()=>dispatch({type:'go',questionId:id,now:Date.now()})}>{i+1}</button>)}</nav>;
 return <section>{draftNotice}
  <h2>{text(section.title)}</h2><p><span role="timer" aria-label={t('exam.timeLeft')}>{display}</span> · {t('exam.progress',{answered,total:section.questionIds.length})}</p>
  {selfScored ? <details><summary>{t('exam.jumpTo', { n: session.index + 1, total: section.questionIds.length })}</summary>{navigation}</details> : navigation}
  {writingIds.includes(qid) ? <div key={qid} className="exam-writing-review">
    <p className="passage" lang={lang}>{question.passage}</p>
    <label htmlFor="exam-writing-answer" lang={lang}>{text(question.prompt)}</label>
    <textarea id="exam-writing-answer" lang={lang} rows={8} maxLength={4000} value={String(session.inputs[qid] ?? '')}
      onChange={event => dispatch({type:'record',questionId:qid,input:event.currentTarget.value,now:Date.now()})} />
    <p>{t('exam.writingLength', { n: [...String(session.inputs[qid] ?? '').replaceAll('\n', '')].length })}</p>
    <button type="button" className="btn btn-primary" onClick={() => dispatch({type:'answer',questionId:qid,
      input:session.inputs[qid] ?? '',now:Date.now()})}>{t('exam.saveNext')}</button>
   </div> : <QuestionView key={qid} question={question} lang={lang} locked={false} submitLabel={t('exam.saveNext')} listening={false} requireAudio seed={seed} initialInput={session.inputs[qid]} onInput={input=>dispatch({type:'record',questionId:qid,input,now:Date.now()})} onSubmit={input=>dispatch({type:'answer',questionId:qid,input,now:Date.now()})}/>}
  <p className="muted">{t('exam.boundary')}</p>{pendingSection===session.section?<div role="group" aria-label={t('exam.confirmBoundary')}><p>{t('exam.confirmBoundary')}</p><button className="btn btn-primary" onClick={()=>{dispatch({type:'next-section',section:pendingSection,now:Date.now()});setPendingSection(undefined);}}>{t('exam.confirm')}</button><button className="btn btn-ghost" onClick={()=>setPendingSection(undefined)}>{t('exam.continue')}</button></div>:<button className="btn btn-primary" onClick={()=>setPendingSection(session.section)}>{t(session.section===exam.sections.length-1?'exam.finish':'exam.nextSection')}</button>}
 </section>;
}
