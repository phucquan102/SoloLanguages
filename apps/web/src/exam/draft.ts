import { validateWritingFeedback, writingFeedbackInput } from '@solo/api-contract';
import type { WritingFeedback } from '@solo/api-contract';
import type {ExamSettings,Question} from '@solo/content-schema';
import {audioKey,newExamSession,reduceExamSession} from '@solo/core';
import type {ExamSession,KeyValueStorage} from '@solo/core';

export interface ExamDraft {readonly session:ExamSession;readonly seed:string;readonly delivery:'idle'|'pending';readonly writingPoints?:Readonly<Record<string,number>>;readonly writingFeedback?:Readonly<Record<string,WritingFeedback>>;}
export interface ExamDraftStore {
  load(now:number):{draft:ExamDraft|undefined;status:'missing'|'ok'|'invalid'|'unavailable'};
  save(draft:ExamDraft):boolean;
  clear(seed?:string):boolean;
}
export function examDraftKey(scope:{accountId:string|null;language:string;course:string;testId:string}):string {
  return `solo:exam-draft:v1:${JSON.stringify([scope.accountId===null?['local']:['account',scope.accountId],scope.language,scope.course,scope.testId])}`;
}
export function sessionDraftStorage():KeyValueStorage|undefined {
  try{return window.sessionStorage;}catch{return undefined;}
}
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
/** Per-tab draft, isolated by account/course/test. This is recovery, not a trusted exam timer. */
export function createExamDraftStore(storage:KeyValueStorage|undefined,key:string,exam:ExamSettings,questions:readonly Question[]):ExamDraftStore {
  const fingerprint=audioKey('exam-draft-v1',JSON.stringify({exam,questions}));
  const byId=new Map(questions.map(q=>[q.id,q]));
  function parse(value:unknown):ExamDraft|undefined {
    if(!record(value)||value.version!==1||value.fingerprint!==fingerprint||typeof value.seed!=='string'||value.seed.length<1||value.seed.length>200||!['idle','pending'].includes(String(value.delivery)))return;
    const s=value.session;
    if(!record(s)||!['active','finished'].includes(String(s.phase))||!Number.isSafeInteger(s.section)||!Number.isSafeInteger(s.index)||!Number.isSafeInteger(s.deadline)||(s.deadline as number)<=0||!record(s.inputs))return;
    const section=exam.sections[s.section as number];
    if(!section||(s.index as number)<0||(s.index as number)>=section.questionIds.length||value.delivery==='pending'&&s.phase!=='finished')return;
    const available=new Set(exam.sections.slice(0,(s.section as number)+1).flatMap(part=>part.questionIds));
    for(const [id,input]of Object.entries(s.inputs)){
      const q=byId.get(id);
      if(!q||!available.has(id))return;
      if(q.kind==='choice'?typeof input!=='number'||!Number.isInteger(input)||input<0||input>=q.options.length:typeof input!=='string'||input.length>4000)return;
    }
    const points=value.writingPoints;
    if(points!==undefined && (s.phase!=='finished'||!record(points)||Object.entries(points).some(([id,score])=>
      !exam.selfScoredWriting?.includes(id)||!Number.isInteger(score)||Number(score)<0||Number(score)>exam.weights[id]!)))return;
    const feedback=value.writingFeedback;
    const validatedFeedback: Record<string, WritingFeedback> = {};
    if (feedback !== undefined) {
      if (s.phase !== 'finished' || !record(feedback)) return;
      for (const [id, grade] of Object.entries(feedback)) {
        const writingIndex = exam.selfScoredWriting?.indexOf(id) ?? -1;
        const input = writingFeedbackInput.safeParse({ questionNumber: 51 + writingIndex, answer: s.inputs[id] });
        const checked = input.success ? validateWritingFeedback(grade, input.data) : undefined;
        if (!checked) return;
        validatedFeedback[id] = checked;
      }
    }
    return {...(feedback === undefined ? {} : {writingFeedback: validatedFeedback}),...(points === undefined ? {} : { writingPoints: points as Record<string, number> }),seed:value.seed,delivery:value.delivery as ExamDraft['delivery'],session:{phase:s.phase as 'active'|'finished',section:s.section as number,index:s.index as number,deadline:s.deadline as number,inputs:Object.fromEntries(Object.entries(s.inputs)) as ExamSession['inputs']}};
  }
  return {
    load(now){
      if(!storage)return {draft:undefined,status:'unavailable'};
      let raw:string|null;try{raw=storage.getItem(key);}catch{return {draft:undefined,status:'unavailable'};}
      if(raw===null)return {draft:undefined,status:'missing'};
      try{
        const draft=raw.length<=1_000_000?parse(JSON.parse(raw)):undefined;
        if(!draft)return {draft:undefined,status:'invalid'};
        return {draft:{...draft,session:reduceExamSession(draft.session,exam,{type:'tick',now})},status:'ok'};
      }catch{return {draft:undefined,status:'invalid'};}
    },
    save(draft){
      if(!storage)return false;
      try{storage.setItem(key,JSON.stringify({version:1,fingerprint,...draft}));return true;}catch{return false;}
    },
    clear(seed){
      if(!storage)return false;
      try{
        // A late response from an abandoned attempt cannot delete a newer attempt's draft.
        const raw=storage.getItem(key);
        if(seed!==undefined&&raw!==null&&JSON.parse(raw).seed!==seed)return true;
        storage.removeItem(key);return true;
      }catch{return false;}
    },
  };
}
export const freshExamDraft=():ExamDraft=>({session:newExamSession(),seed:`exam-${Date.now()}-${Math.random()}`,delivery:'idle'});
