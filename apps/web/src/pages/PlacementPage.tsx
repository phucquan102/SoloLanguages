import {useEffect,useMemo,useState} from 'react';
import {evaluatePlacement,resolveText} from '@solo/core';
import type {AnswerInput,PlacementResult} from '@solo/core';
import type {Answers} from '../api/client.ts';
import {useCourse,useServices} from '../state.tsx';
import {SpeechProvider,useSpeech} from '../speech/SpeechProvider.tsx';
import {QuestionView} from '../components/QuestionView.tsx';
import {PageHeading} from '../components/PageHeading.tsx';
import {Notice} from '../components/Notice.tsx';
import {ReadingSupport} from '../components/ReadingSupport.tsx';
import {stageLabel} from '../components/helpers.ts';
import {navigate,paths} from '../router.tsx';
import {t} from '../i18n/t.ts';
import {UI_LOCALE} from '../config.ts';

interface Draft {answers:Answers;usedTranscript:boolean;seed:string;pending?:{questionId:string;input:number}}
const fresh=():Draft=>({answers:[],usedTranscript:false,seed:globalThis.crypto?.randomUUID?.()??String(Date.now())});

export function PlacementPage(){
 const {entry}=useCourse();
 return <ReadingSupport.Provider value={undefined}><SpeechProvider speech={entry.speech}><PlacementContent/></SpeechProvider></ReadingSupport.Provider>;
}
function PlacementContent(){
 const {entry,progress,course,dispatch,today,server,sync}=useCourse(),services=useServices(),speech=useSpeech();
 const plan=entry.placement;
 const signature=JSON.stringify({plan,questions:plan?.checkpoints.flatMap(b=>b.questionIds.map(id=>entry.index.questions.get(id)))});
 const key=`solo:placement:${services.remote?.initial.user.id??'local'}:${entry.language}:${entry.course}`;
 const [draft,setDraft]=useState<Draft>(()=>{
  try{
   const saved=JSON.parse(localStorage.getItem(key)??'null');
   if(plan&&saved?.signature===signature&&Array.isArray(saved.answers)&&saved.answers.length<=16&&typeof saved.seed==='string'&&saved.answers.every((a:{questionId?:unknown;input?:unknown})=>typeof a.questionId==='string'&&typeof a.input==='number'&&Number.isInteger(a.input)&&a.input>=0&&a.input<=1000)){
    const checked=evaluatePlacement(entry.index,plan,saved.answers,entry.grader);
    const pending=saved.pending?.questionId===checked.nextQuestionId&&Number.isInteger(saved.pending.input)&&saved.pending.input>=0&&saved.pending.input<=1000?{questionId:saved.pending.questionId as string,input:saved.pending.input as number}:undefined;
    return {answers:saved.answers,seed:saved.seed,usedTranscript:saved.usedTranscript===true,...(pending?{pending}:{})};
   }
  }catch{/* Unavailable or stale local drafts do not prevent taking the screen. */}
  return fresh();
 });
 const [started,setStarted]=useState(draft.answers.length>0||Boolean(draft.pending)),[showTranscript,setShowTranscript]=useState(false);
 const [picked,setPicked]=useState(progress.startingPoint?.dayId??course.current?.day.id??entry.index.days[0]?.id??'');
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const evaluation=useMemo(()=>plan?evaluatePlacement(entry.index,plan,draft.answers,entry.grader):undefined,[draft.answers,entry,plan]);
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify({...draft,signature}));}catch{/* Learning and manual placement remain usable without local storage. */}},[draft,key,signature]);
 useEffect(()=>{if(evaluation?.complete&&!progress.startingPoint)setPicked(evaluation.recommendedDayId);},[evaluation?.complete,evaluation?.recommendedDayId,progress.startingPoint]);
 const question=evaluation?.nextQuestionId?entry.index.questions.get(evaluation.nextQuestionId):undefined;
 const textMode=question?.stimulus?.kind==='audio'&&(showTranscript||speech.availability!=='ready');
 const displayed=(()=>{if(question&&textMode&&question.stimulus?.kind==='audio'){const {stimulus,...rest}=question;return {...rest,passage:stimulus.text,prompt:{vi:t('placement.readInstead')}};}return question;})();
 const label=(id:string)=>{
  const day=entry.index.days.find(d=>d.id===id);if(!day)return id;
  const stage=entry.index.stages.find(s=>s.id===day.stageId);
  const quest=entry.index.quests.get(day.mainQuestIds[0]!);
  const lesson=quest?entry.index.lessons.get(quest.lessonIds[0]!):undefined;
  return `${stage?stageLabel(stage):''} · ${t('today.day',{n:day.day})}${lesson?` · ${resolveText(lesson.titles,UI_LOCALE)}`:''}`;
 };
 const answer=(input:AnswerInput)=>{
  if(!question||busy)return;
  setDraft(d=>{const {pending,...rest}=d;return {...rest,answers:[...d.answers,{questionId:question.id,input}],usedTranscript:d.usedTranscript||Boolean(textMode)};});
  setShowTranscript(false);
 };
 const start=(dayId:string,source:'manual'|'assessment')=>{
  if(!entry.index.days.some(d=>d.id===dayId)||busy||sync?.busy)return;
  dispatch({type:'starting-point-set',dayId,source,at:today},()=>navigate(paths.day(entry.language,entry.course,dayId)));
 };
 const applyRecommendation=async()=>{
  if(!evaluation?.complete||!plan||busy||sync?.busy)return;
  setBusy(true);setError('');
  try{
   let result:PlacementResult=evaluation;
   if(server){const saved=await server.placement(plan.testId,draft.answers,draft.usedTranscript);result=saved.progress.placement!;}
   else dispatch({type:'placement-evaluated',result:{testId:evaluation.testId,recommendedDayId:evaluation.recommendedDayId,bands:evaluation.bands,usedTranscript:draft.usedTranscript},at:today});
   // Result grading and selecting the route are separate writes; keep the current route until explicitly confirmed.
   dispatch({type:'starting-point-set',dayId:result.recommendedDayId,source:'assessment',at:today},()=>navigate(paths.day(entry.language,entry.course,result.recommendedDayId)));
  }catch{setError(t('placement.saveError'));}finally{setBusy(false);}
 };
 return <div className="stack">
  <PageHeading title={t('placement.title')} subtitle={t('placement.subtitle')}/>
  <Notice>{t('placement.honest')}</Notice>
  {error?<Notice tone="error">{error}</Notice>:null}
  {plan&&!started?<section className="card stack">
   <h2>{t('placement.quickTitle')}</h2><p>{t('placement.quickBody')}</p><p>{t('placement.scope')}</p><p>{t('placement.unknownNote')}</p>
   <button className="btn btn-primary" onClick={()=>setStarted(true)}>{draft.answers.length?t('placement.resume'):t('placement.take')}</button>
  </section>:null}
  {plan&&started&&question&&displayed?<section className="card stack">
   <p role="status">{t('placement.question',{n:draft.answers.length+1,total:plan.checkpoints.reduce((n,b)=>n+b.questionIds.length,0)})}</p>
   <h2>{resolveText(plan.checkpoints.find(b=>b.questionIds.includes(question.id))?.labels,UI_LOCALE)}</h2>
   {textMode?<Notice>{t('placement.textMode')}</Notice>:null}
   {question.stimulus?.kind==='audio'&&!textMode?<button className="btn btn-ghost" onClick={()=>{setShowTranscript(true);setDraft(d=>({...d,usedTranscript:true}));}}>{t('placement.showTranscript')}</button>:null}
   <QuestionView key={question.id} question={displayed} lang={entry.bcp47} locked={busy} listening={false} seed={draft.seed} submitLabel={t('placement.next')} onSubmit={answer} initialInput={draft.pending?.questionId===question.id?draft.pending.input:undefined} onInput={input=>{if(typeof input==='number')setDraft(d=>({...d,pending:{questionId:question.id,input},usedTranscript:d.usedTranscript||Boolean(textMode)}));}}/>
   <button className="btn btn-ghost" disabled={busy} onClick={()=>answer(1000)}>{t('placement.unknown')}</button>
  </section>:null}
  {started&&evaluation?.complete?<section className="card stack" aria-label={t('placement.result')}>
   <h2>{t('placement.result')}</h2><p>{t('placement.recommend')}</p><strong>{label(evaluation.recommendedDayId)}</strong>
   <ul>{evaluation.bands.map(b=><li key={b.id}>{resolveText(plan?.checkpoints.find(p=>p.id===b.id)?.labels,UI_LOCALE)}: {b.correct}/{b.total}</li>)}</ul>
   {draft.usedTranscript?<p>{t('placement.transcriptNote')}</p>:null}<p>{t('placement.adjustNote')}</p>
   <button className="btn btn-primary" disabled={busy||sync?.busy} onClick={()=>void applyRecommendation()}>{t(busy||sync?.busy?'sync.saving':'placement.apply')}</button>
   <button className="btn btn-ghost" disabled={busy||sync?.busy} onClick={()=>{setDraft(fresh());setStarted(true);}}>{t('placement.retake')}</button>
  </section>:null}
  <section className="card stack">
   <h2>{t('placement.manualTitle')}</h2><p>{t('placement.manualBody')}</p>
   <fieldset><legend>{t('placement.stageShortcuts')}</legend><div className="actions">
    {entry.index.stages.flatMap(stage=>{const first=entry.index.days.find(d=>d.stageId===stage.id);return first?[<button key={stage.id} type="button" className="btn btn-ghost" aria-pressed={entry.index.days.find(d=>d.id===picked)?.stageId===stage.id} onClick={()=>setPicked(first.id)}>{stageLabel(stage)}</button>]:[];})}
   </div></fieldset>
   {progress.startingPoint?<p>{t('placement.current')}: {label(progress.startingPoint.dayId)}</p>:null}
   <label htmlFor="starting-day">{t('placement.choose')}</label>
   <select id="starting-day" className="text-input" style={{width:'100%'}} value={picked} onChange={e=>setPicked(e.target.value)}>
    {entry.index.stages.filter(s=>entry.index.days.some(d=>d.stageId===s.id)).map(s=><optgroup key={s.id} label={stageLabel(s)}>{entry.index.days.filter(d=>d.stageId===s.id).map(d=><option key={d.id} value={d.id}>{label(d.id)}</option>)}</optgroup>)}
   </select>
   <button className="btn btn-primary" disabled={busy||sync?.busy||!picked} onClick={()=>start(picked,'manual')}>{t('placement.manualApply')}</button>
   <p className="muted">{t('placement.noReward')}</p>
  </section>
 </div>;
}
