import type {Lesson, Question} from '@solo/content-schema';
import {audioKey, gradeOutcome, lessonReducer, startLesson} from '@solo/core';
import type {AnswerInput, Grader, KeyValueStorage, LessonSession} from '@solo/core';

export type LessonEvent = {readonly type:'submit';readonly input:AnswerInput}
  | {readonly type:'start-practice'|'back-to-learn'|'retry'|'next'};
export interface LessonRun {
  readonly session:LessonSession;
  readonly events:readonly LessonEvent[];
  readonly answers:Readonly<Record<string,AnswerInput>>;
  readonly input?:AnswerInput|undefined;
  readonly scrollY:number;
  readonly awaitingFirstSave?: boolean;
}
export interface LessonDraftStore {
  readonly fingerprint:string;
  load():{readonly run:LessonRun|undefined;readonly status:'missing'|'ok'|'invalid'|'unavailable'};
  save(run:LessonRun):boolean;
  clear(seed:string):boolean;
}
const MAX_EVENTS=2000;
const DRAFT_PREFIX = 'solo:lesson-draft:v1:';
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function lessonDraftKey(scope:{accountId:string|null;language:string;course:string;questId:string;lessonId:string}):string {
  return `${DRAFT_PREFIX}${JSON.stringify([scope.accountId===null?['local']:['account',scope.accountId],scope.language,scope.course,scope.questId,scope.lessonId])}`;
}

/** The overview has no question content. Only read the scoped pointer; QuestPage validates and replays the draft. */
export function recentLessonQuest(scope: { accountId: string | null; language: string; course: string },
  canResume: (questId: string) => boolean): string | undefined {
  const account = scope.accountId === null ? ['local'] : ['account', scope.accountId];
  const prefix = DRAFT_PREFIX + JSON.stringify([account, scope.language, scope.course]).slice(0, -1) + ',';
  let latest: { id: string; time: number } | undefined;
  try {
    const storage = localStorage;
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const raw = storage.getItem(key);
      if (!raw || raw.length > 1_000_000) continue;
      try {
        const [, , , id] = JSON.parse(key.slice(DRAFT_PREFIX.length));
        const value: unknown = JSON.parse(raw);
        if (typeof id !== 'string' || !canResume(id) || !record(value) || value.version !== 1
          || !Array.isArray(value.events) || (value.events.length === 0 && !(Number(value.scrollY) > 0))) continue;
        const time = typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt) ? value.updatedAt : 0;
        if (!latest || time > latest.time) latest = { id, time };
      } catch { /* A corrupt storage entry cannot displace a useful pointer. */ }
    }
  } catch { /* Learning still starts from the current route if storage is blocked. */ }
  return latest?.id;
}
export function newLessonRun(lesson:Lesson,seed:string):LessonRun {
  return {session:startLesson(lesson.questions.length,seed),events:[],answers:{},scrollY:0};
}
function validInput(q:Question|undefined,input:unknown):input is AnswerInput {
  return Boolean(q&&(q.kind==='choice'
    ?typeof input==='number'&&Number.isInteger(input)&&input>=0&&input<q.options.length
    :typeof input==='string'&&input.length<=4000));
}
/** Replay real inputs through the current grader; never trust persisted correctness or cursor fields. */
export function advanceLessonRun(run:LessonRun,event:LessonEvent,lesson:Lesson,grader:Grader):LessonRun|undefined {
  if(run.session.phase==='done')return;
  const question=lesson.questions[run.session.index];
  let session:LessonSession;
  if(event.type==='submit'){
    if(!validInput(question,event.input)||typeof event.input==='string'&&!event.input.trim())return;
    const result=gradeOutcome(grader,question!,event.input);
    session=lessonReducer(run.session,{type:'submit',questionId:question!.id,correct:result.correct,feedback:result.feedback});
  }else session=lessonReducer(run.session,event);
  if(session===run.session)return;
  return {session,events:[...run.events,event],answers:event.type==='submit'?{...run.answers,[question!.id]:event.input}:run.answers,
    input:event.type==='submit'?event.input:undefined,scrollY:0};
}
export function lessonRunWithInput(run:LessonRun,input:AnswerInput,lesson:Lesson):LessonRun|undefined {
  return run.session.phase==='practice'&&run.session.status==='answering'&&validInput(lesson.questions[run.session.index],input)?{...run,input}:undefined;
}
export function createLessonDraftStore(storage:KeyValueStorage|undefined,key:string,lesson:Lesson,grader:Grader):LessonDraftStore {
  const questions=lesson.questions.map(({provenance:_p,review:_r,vocabIds:_v,...question})=>question);
  // An illustration has no answers or grading state. Preserve existing attempts when adding one.
  const blocks = lesson.blocks.filter((block) => block?.kind !== 'visual');
  const fingerprint=audioKey('lesson-draft-v1',JSON.stringify({id:lesson.id,skill:lesson.skill,blocks,questions}));
  function parse(value:unknown):LessonRun|undefined {
    if(!record(value)||value.version!==1||value.fingerprint!==fingerprint||typeof value.seed!=='string'||!value.seed.length||value.seed.length>200||!Array.isArray(value.events)||value.events.length>MAX_EVENTS)return;
    let run=newLessonRun(lesson,value.seed);
    for(const raw of value.events){
      if(!record(raw)||!['start-practice','back-to-learn','retry','next','submit'].includes(String(raw.type)))return;
      let event:LessonEvent;
      if(raw.type==='submit'){
        if(!validInput(lesson.questions[run.session.index],raw.input))return;
        event={type:'submit',input:raw.input};
      }else event={type:raw.type as Exclude<LessonEvent['type'],'submit'>};
      const next=advanceLessonRun(run,event,lesson,grader);
      if(!next||next.session.phase==='done')return;
      run=next;
    }
    if(value.input!==undefined){
      if(run.session.status==='answering'){
        const next=lessonRunWithInput(run,value.input as AnswerInput,lesson);if(!next)return;run=next;
      }else if(value.input!==run.input)return;
    }
    if(typeof value.scrollY!=='number'||!Number.isFinite(value.scrollY)||value.scrollY<0||value.scrollY>10_000_000)return;
    return {...run,scrollY:value.scrollY,awaitingFirstSave:value.awaitingFirstSave === true};
  }
  return {
    fingerprint,
    load(){
      if(!storage)return {run:undefined,status:'unavailable'};
      let raw:string|null;try{raw=storage.getItem(key);}catch{return {run:undefined,status:'unavailable'};}
      if(raw===null)return {run:undefined,status:'missing'};
      try{const run=raw.length<=1_000_000?parse(JSON.parse(raw)):undefined;return {run,status:run?'ok':'invalid'};}catch{return {run:undefined,status:'invalid'};}
    },
    save(run){
      if(!storage)return false;
      if(run.session.phase==='done')return this.clear(run.session.seed);
      if(run.events.length>MAX_EVENTS)return false;
      try{const raw=JSON.stringify({version:1,fingerprint,seed:run.session.seed,events:run.events,input:run.input,scrollY:run.scrollY,awaitingFirstSave:run.awaitingFirstSave,updatedAt:Date.now()});if(raw.length>1_000_000)return false;storage.setItem(key,raw);return true;}catch{return false;}
    },
    clear(seed){
      if(!storage)return false;
      try{const raw=storage.getItem(key);if(raw!==null){const saved:unknown=JSON.parse(raw);if(!record(saved)||saved.seed!==seed)return false;}storage.removeItem(key);return true;}catch{return false;}
    },
  };
}
