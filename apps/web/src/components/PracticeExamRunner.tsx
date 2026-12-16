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
import {useSpeech} from '../speech/SpeechProvider.tsx';
import {QuestionView} from './QuestionView.tsx';
import {freshExamDraft} from '../exam/draft.ts';
import type {ExamDraftStore} from '../exam/draft.ts';
interface Props {readonly previousSections?: readonly ExamSectionScore[] | undefined; readonly exam:ExamSettings;readonly questions:readonly Question[];readonly grader:Grader;readonly lang:string;readonly onSubmitted:(score:TestScore,answers:Answers)=>void|Promise<TestScore>;readonly onRetake:(score:TestScore)=>void;readonly online:boolean;readonly footer?:ReactNode;readonly draftStore?:ExamDraftStore;readonly writingReview?:ReactNode;}
const text=(value:Parameters<typeof resolveText>[0])=>resolveText(value,UI_LOCALE);
export function PracticeExamRunner({exam,questions,grader,lang,onSubmitted,onRetake,online,footer,draftStore,previousSections,writingReview}:Props){
 const speech = useSpeech();
 const missingAudio = questions.some(({ stimulus }) => stimulus && !speech.canSpeak(stimulus.text, stimulus.lang));
 const sectionResults = (scores: readonly ExamSectionScore[], label: string) => <ul aria-label={label}>{scores.map((score, index) => <li key={index}>{t('exam.sectionPoints', { name: text(exam.sections[index]?.title), ...score })}</li>)}</ul>;
 const [loaded]=useState(()=>draftStore?.load(Date.now()));
 const [initial]=useState(()=>loaded?.draft??freshExamDraft());
 const [session,setSession]=useState(initial.session);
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
  if (next.deadline !== current.current.deadline) setClock(event.now);
  current.current=next;
  if(draftStore&&next.phase!=='intro')setDraftError(!draftStore.save({session:next,seed,delivery:'idle'}));
  setSession(next);
 };
 const [pendingSection,setPendingSection]=useState<number>();
 const byId=useMemo(()=>new Map(questions.map(question=>[question.id,question])),[questions]);
 const valid=exam.sections.every(section=>section.questionIds.every(id=>byId.has(id)));
 const submissions=useMemo(()=>questions.map(question=>({questionId:question.id,input:session.inputs[question.id]??''})),[questions,session.inputs]);
 const localScore=useMemo(()=>session.phase==='finished'&&valid?scoreTest(questions.map((question,i)=>({questionId:question.id,...gradeOutcome(grader,question,submissions[i]!.input)})),undefined,exam):undefined,[session.phase,questions,submissions,grader,exam,valid]);
 useEffect(()=>{
  if(session.phase!=='active')return;
  const tick=()=>{const now=Date.now();setClock(now);dispatch({type:'tick',now});};
  tick();const timer=window.setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
  return ()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
 },[session.phase]);
 useEffect(()=>{
  if(!localScore||sent.current)return;sent.current=true;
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
 },[localScore,onSubmitted,submissions,draftStore,session,seed]);
 const discardDraft=()=>{
  if(draftStore&&!draftStore.clear(seed)){setDraftError(true);return;}
  const fresh=freshExamDraft();current.current=fresh.session;setSession(fresh.session);setSeed(fresh.seed);setRestored(false);setInvalidDraft(false);sent.current=false;setSaveError(false);setBlockedSubmission(false);setDiscard(false);setPendingSection(undefined);
 };
 const draftNotice=<>{draftError?<Notice tone="warn">{t('exam.draftUnavailable')}</Notice>:invalidDraft?<Notice tone="warn">{t('exam.draftInvalid')}</Notice>:restored?<Notice tone="info">{t('exam.restored')}</Notice>:null}</>;
 const review=<details><summary>{t('exam.review')}</summary>{questions.map((question,i)=><section key={question.id} className="exam-review">
    <h3>{t('exam.question',{n:i+1})}</h3><p>{text(question.prompt)}</p>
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
  <ul>{exam.sections.map((section,i)=><li key={i}>{t('exam.sectionInfo',{name:text(section.title),questions:section.questionIds.length,minutes:section.durationSeconds/60})}</li>)}</ul>
  <p>{t('exam.boundary')}</p><p className="muted">{t('exam.timerNotice')}</p>
  {previousSections?.length === exam.sections.length ? sectionResults(previousSections, t('exam.previousSections')) : null}
  {missingAudio ? <Notice tone="warn">{t('exam.audioRequired')}</Notice> : null}
  <button className="btn btn-primary" disabled={missingAudio} onClick={()=>{setInvalidDraft(false);dispatch({type:'start',now:Date.now()});}}>{t('exam.start')}</button>{footer}
  {writingReview}
 </section>;
 const score=online?confirmed:saveError?undefined:localScore;
 if(session.phase==='finished'){
  if(!score)return <>{draftNotice}<Notice tone={saveError?'warn':'info'}>{t(blockedSubmission?'exam.submissionBlocked':saveError?'exam.submissionUnconfirmed':'sync.saving')}</Notice>{saveError?<>{review}{discard?<div role="group" aria-label={t('exam.discardWarning')}><p>{t('exam.discardWarning')}</p><button className="btn btn-primary" onClick={discardDraft}>{t('exam.confirmDiscard')}</button><button className="btn btn-ghost" onClick={()=>setDiscard(false)}>{t('exam.keepDraft')}</button></div>:<button className="btn btn-ghost" onClick={()=>setDiscard(true)}>{t('exam.discard')}</button>}</>:null}{footer}</>;
  return <section className={`result ${score.passed?'result-pass':'result-fail'}`} aria-label={t('exam.result')}>
   {draftNotice}<h2>{t(score.passed?'test.passed':'test.failed')}</h2>
   <p className="score">{t('exam.points',{points:score.points??0,maxPoints:score.maxPoints??0,requiredPoints:score.requiredPoints??0})}</p>
   <p>{t('exam.accuracy',{correct:score.correct,total:score.total})}</p>
   {score.sectionScores ? sectionResults(score.sectionScores, t('exam.sectionResults')) : null}
   <p className="muted">{t('exam.resultNotice')}</p>
   <button className="btn btn-primary" onClick={()=>{if(draftStore&&!draftStore.clear(seed)){setDraftError(true);return;}onRetake(score);}}>{t('exam.retake')}</button>{footer}
   {review}
   {writingReview}
  </section>;
 }
 const section=exam.sections[session.section]!,qid=section.questionIds[session.index]!,question=byId.get(qid)!;
 const remaining=Math.max(0,Math.ceil((session.deadline-clock)/1000)),display=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
 const answered=section.questionIds.filter(id=>session.inputs[id]!==undefined&&session.inputs[id]!=='').length;
 return <section>{draftNotice}
  <h2>{text(section.title)}</h2><p><span role="timer" aria-label={t('exam.timeLeft')}>{display}</span> · {t('exam.progress',{answered,total:section.questionIds.length})}</p>
  <nav className="exam-nav" aria-label={text(section.title)}>{section.questionIds.map((id,i)=><button key={id} className="btn btn-ghost" aria-current={i===session.index?'step':undefined} aria-pressed={session.inputs[id]!==undefined&&session.inputs[id]!==''} onClick={()=>dispatch({type:'go',questionId:id,now:Date.now()})}>{i+1}</button>)}</nav>
  <QuestionView key={qid} question={question} lang={lang} locked={false} submitLabel={t('exam.saveNext')} listening={false} requireAudio seed={seed} initialInput={session.inputs[qid]} onInput={input=>dispatch({type:'record',questionId:qid,input,now:Date.now()})} onSubmit={input=>dispatch({type:'answer',questionId:qid,input,now:Date.now()})}/>
  <p className="muted">{t('exam.boundary')}</p>{pendingSection===session.section?<div role="group" aria-label={t('exam.confirmBoundary')}><p>{t('exam.confirmBoundary')}</p><button className="btn btn-primary" onClick={()=>{dispatch({type:'next-section',section:pendingSection,now:Date.now()});setPendingSection(undefined);}}>{t('exam.confirm')}</button><button className="btn btn-ghost" onClick={()=>setPendingSection(undefined)}>{t('exam.continue')}</button></div>:<button className="btn btn-primary" onClick={()=>setPendingSection(session.section)}>{t(session.section===exam.sections.length-1?'exam.finish':'exam.nextSection')}</button>}
 </section>;
}
